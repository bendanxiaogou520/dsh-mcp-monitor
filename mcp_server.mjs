import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { DEFAULT_WORKSPACE, checkProvidersStatus, runDshTask } from './run_dsh.mjs';

const BRIDGE_DIR = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const MONITOR_HTML_PATH = path.join(BRIDGE_DIR, 'monitor.html');
const HISTORY_FILE = path.join(BRIDGE_DIR, 'dsh-history.json');
const MAX_HISTORY = 100;
const APP_URI = 'ui://dsh-worker/monitor.html';
const APP_MIME_TYPE = 'text/html;profile=mcp-app';

const SERVER_INFO = { name: 'dsh-worker', version: '0.2.0' };
const PROTOCOL_VERSION = '2024-11-05';

const activeRuns = new Map();
let cachedCredits = { updatedAt: null, providers: {} };

function truncateText(str, maxLen) {
  const s = String(str ?? '');
  if (s.length <= maxLen) return s;
  return `${s.slice(0, maxLen)}\n...(已截断，共 ${s.length} 字)`;
}

function loadHistory() {
  try {
    if (!fs.existsSync(HISTORY_FILE)) return [];
    const data = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
    return Array.isArray(data) ? data.slice(0, MAX_HISTORY) : [];
  } catch {
    return [];
  }
}

function saveHistory(list) {
  const trimmed = list.slice(0, MAX_HISTORY);
  const tmpPath = `${HISTORY_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(trimmed, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, HISTORY_FILE);
}

function appendHistory(record) {
  const list = loadHistory();
  list.unshift(record);
  saveHistory(list);
}

function computeStats(history) {
  const todayPrefix = new Date().toISOString().slice(0, 10);
  let todayCount = 0;
  let okCount = 0;
  let totalDuration = 0;
  for (const item of history) {
    if (String(item.startedAt || '').slice(0, 10) === todayPrefix) {
      todayCount += 1;
    }
    if (item.ok) okCount += 1;
    if (Number.isFinite(item.durationMs)) totalDuration += item.durationMs;
  }
  const totalCount = history.length;
  return {
    todayCount,
    totalCount,
    successRate: totalCount > 0 ? Math.round((okCount / totalCount) * 100) : 100,
    avgDurationMs: totalCount > 0 ? Math.round(totalDuration / totalCount) : 0,
  };
}

function buildDashboardState() {
  const history = loadHistory();
  return {
    view: 'dashboard',
    activeRuns: Array.from(activeRuns.values()),
    history,
    stats: computeStats(history),
    credits: cachedCredits,
  };
}

function readMonitorHtml() {
  if (fs.existsSync(MONITOR_HTML_PATH)) {
    return fs.readFileSync(MONITOR_HTML_PATH, 'utf8');
  }
  return '<!doctype html><html lang="zh-CN"><body style="font-family:system-ui;padding:16px">monitor.html 尚未构建，请运行 npm run build。</body></html>';
}

const TOOLS = [
  {
    name: 'dsh_run',
    description:
      'Delegate a task to local DeepSeek Harness (dsh) in isolated workspace (default ~/dsh-worker-sandbox). ' +
      'Strictly routes through WorkBuddy CN -> Qoder Global -> Bailian (deepseek-v4.1-flash, max reasoning, max context) ' +
      'and never uses the paid official DeepSeek key.',
    inputSchema: {
      type: 'object',
      properties: {
        task: { type: 'string', description: 'Clear task prompt for dsh to execute.' },
        cwd: {
          type: 'string',
          description: 'Optional working directory (defaults to DSH_WORKER_WORKSPACE).',
        },
        session_id: {
          type: 'string',
          description: 'Optional existing session ID in the same cwd to continue a multi-turn task.',
        },
        provider: {
          type: 'string',
          enum: ['workbuddy', 'qoder-global', 'bailian'],
          description: 'Optional explicit provider override among the 3 allowed providers.',
        },
        timeout_seconds: {
          type: 'number',
          description: 'Optional timeout in seconds per attempt (default 240).',
        },
      },
      required: ['task'],
    },
    _meta: {
      ui: { resourceUri: APP_URI },
    },
  },
  {
    name: 'dsh_credits',
    description:
      'Check remaining credits and readiness for WorkBuddy CN, Qoder Global, and Bailian (read-only, no secrets).',
    inputSchema: { type: 'object', properties: {} },
    _meta: {
      ui: { resourceUri: APP_URI },
    },
  },
  {
    name: 'dsh_workspace_files',
    description: 'List top-level files and folders inside DSH_WORKER_WORKSPACE.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'dsh_monitor',
    description:
      'Open the DSH Monitor dashboard showing active DSH subagent tasks, provider credits, and call history.',
    inputSchema: { type: 'object', properties: {} },
    _meta: {
      ui: { resourceUri: APP_URI },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: 'DSH 监工' },
          { type: 'global', title: 'DSH 监工' },
        ],
      },
    },
  },
  {
    name: 'dsh_monitor_state',
    description: 'App-only tool for DSH Monitor UI polling, credit refresh, and clearing history.',
    inputSchema: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['snapshot', 'refresh_credits', 'clear_history'],
        },
      },
    },
    _meta: {
      ui: { visibility: ['app'] },
    },
  },
];

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function reply(id, result) {
  send({ jsonrpc: '2.0', id, result });
}

function replyError(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } });
}

async function handleToolCall(name, args = {}) {
  if (name === 'dsh_run') {
    const runId = crypto.randomUUID();
    const startedMs = Date.now();
    const startedAt = new Date(startedMs).toISOString();
    const resolvedCwd = args.cwd || DEFAULT_WORKSPACE;

    const activeEntry = {
      id: runId,
      status: 'running',
      task: truncateText(args.task, 2000),
      cwd: resolvedCwd,
      startedAt,
      currentProvider: args.provider || 'workbuddy',
      currentProviderLabel: args.provider || 'WorkBuddy 国内版',
      attempts: [],
    };
    activeRuns.set(runId, activeEntry);

    try {
      const timeoutMs = Number.isFinite(args.timeout_seconds) && args.timeout_seconds > 0
        ? Math.min(args.timeout_seconds, 600) * 1000
        : 240_000;
      const result = await runDshTask({
        task: args.task,
        cwd: resolvedCwd,
        sessionId: args.session_id || null,
        provider: args.provider || null,
        timeoutMs,
        onAttemptStart: (item) => {
          const cur = activeRuns.get(runId);
          if (cur) {
            cur.currentProvider = item.id;
            cur.currentProviderLabel = item.label;
          }
        },
      });

      const finishedMs = Date.now();
      const record = {
        id: runId,
        status: result.ok ? 'done' : 'error',
        ok: Boolean(result.ok),
        task: truncateText(args.task, 2000),
        cwd: result.cwd || resolvedCwd,
        provider: result.provider || null,
        providerLabel: result.providerLabel || null,
        model: result.model || null,
        sessionId: result.sessionId || null,
        startedAt,
        finishedAt: new Date(finishedMs).toISOString(),
        durationMs: finishedMs - startedMs,
        text: truncateText(result.text || '', 6000),
        error: result.error ? truncateText(result.error, 2000) : '',
        attempts: Array.isArray(result.attempts) ? result.attempts : [],
      };
      appendHistory(record);

      return {
        isError: !result.ok,
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        structuredContent: { view: 'run', run: record },
      };
    } catch (err) {
      const finishedMs = Date.now();
      const errMsg = err?.message || String(err);
      const record = {
        id: runId,
        status: 'error',
        ok: false,
        task: truncateText(args.task, 2000),
        cwd: resolvedCwd,
        provider: null,
        providerLabel: null,
        model: null,
        sessionId: null,
        startedAt,
        finishedAt: new Date(finishedMs).toISOString(),
        durationMs: finishedMs - startedMs,
        text: '',
        error: truncateText(errMsg, 2000),
        attempts: [],
      };
      appendHistory(record);
      return {
        isError: true,
        content: [{ type: 'text', text: JSON.stringify({ ok: false, error: errMsg }, null, 2) }],
        structuredContent: { view: 'run', run: record },
      };
    } finally {
      activeRuns.delete(runId);
    }
  }

  if (name === 'dsh_credits') {
    const status = await checkProvidersStatus();
    cachedCredits = {
      updatedAt: new Date().toISOString(),
      providers: status,
    };
    const dashboard = buildDashboardState();
    return {
      content: [{ type: 'text', text: JSON.stringify(status, null, 2) }],
      structuredContent: dashboard,
    };
  }

  if (name === 'dsh_workspace_files') {
    const entries = fs.existsSync(DEFAULT_WORKSPACE)
      ? fs.readdirSync(DEFAULT_WORKSPACE, { withFileTypes: true }).map((e) => ({
          name: e.name,
          type: e.isDirectory() ? 'dir' : 'file',
          path: path.join(DEFAULT_WORKSPACE, e.name),
        }))
      : [];
    return {
      content: [{ type: 'text', text: JSON.stringify({ workspace: DEFAULT_WORKSPACE, entries }, null, 2) }],
    };
  }

  if (name === 'dsh_monitor') {
    const dashboard = buildDashboardState();
    const summaryText =
      `DSH 监工状态：运行中 ${dashboard.activeRuns.length} 个，` +
      `今日调用 ${dashboard.stats.todayCount} 次，累计 ${dashboard.stats.totalCount} 次。`;
    return {
      content: [{ type: 'text', text: summaryText }],
      structuredContent: dashboard,
    };
  }

  if (name === 'dsh_monitor_state') {
    const action = args?.action || 'snapshot';
    if (action === 'refresh_credits') {
      const status = await checkProvidersStatus();
      cachedCredits = {
        updatedAt: new Date().toISOString(),
        providers: status,
      };
    } else if (action === 'clear_history') {
      saveHistory([]);
    }
    const dashboard = buildDashboardState();
    return {
      content: [{ type: 'text', text: JSON.stringify(dashboard.stats) }],
      structuredContent: dashboard,
    };
  }

  throw new Error(`Unknown tool: ${name}`);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }
  const { id, method, params } = req;
  if (id === undefined) return; // Notification, no response needed.

  try {
    if (method === 'initialize') {
      reply(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {}, resources: {} },
        serverInfo: SERVER_INFO,
      });
    } else if (method === 'ping') {
      reply(id, {});
    } else if (method === 'tools/list') {
      reply(id, { tools: TOOLS });
    } else if (method === 'resources/list') {
      reply(id, {
        resources: [
          {
            uri: APP_URI,
            name: 'DSH 监工面板',
            description: '实时查看 DSH 子代理运行状态、三通道积分与历史调用记录',
            mimeType: APP_MIME_TYPE,
            _meta: { ui: { prefersBorder: false } },
          },
        ],
      });
    } else if (method === 'resources/read') {
      if (params?.uri !== APP_URI) {
        replyError(id, -32602, `Resource not found: ${params?.uri}`);
        return;
      }
      reply(id, {
        contents: [
          {
            uri: APP_URI,
            mimeType: APP_MIME_TYPE,
            text: readMonitorHtml(),
            _meta: { ui: { prefersBorder: false } },
          },
        ],
      });
    } else if (method === 'tools/call') {
      const res = await handleToolCall(params?.name, params?.arguments || {});
      reply(id, res);
    } else {
      replyError(id, -32601, `Method not found: ${method}`);
    }
  } catch (err) {
    replyError(id, -32000, err?.message || String(err));
  }
});
