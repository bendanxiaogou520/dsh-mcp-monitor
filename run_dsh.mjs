import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const DEFAULT_WORKSPACE = process.env.DSH_WORKER_WORKSPACE || path.join(os.homedir(), 'dsh-worker-sandbox');
export const FORBIDDEN_CWD_ROOTS = (process.env.DSH_FORBIDDEN_DIRS || '').split(';').map((s) => s.trim()).filter(Boolean);
export const DSH_BIN = process.env.DSH_BIN || path.join('C:\\deepseek harness', 'resources', 'app', 'dsh', 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js');
export const DSH_PROFILE = 'antigravity-worker';
const BRIDGE_DIR = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const CREDENTIALS_PATH = path.join(os.homedir(), '.dsh', '.credentials.yaml');

export const PROVIDERS = [
  {
    id: 'workbuddy',
    label: 'WorkBuddy 国内版',
    model: 'deepseek-v4.1-flash',
    patchFile: path.join(BRIDGE_DIR, 'patch-workbuddy.yml'),
    needsDashscopeKey: false,
  },
  {
    id: 'qoder-global',
    label: 'Qoder Global',
    model: 'dfmodel',
    patchFile: path.join(BRIDGE_DIR, 'patch-qoder-global.yml'),
    needsDashscopeKey: false,
  },
  {
    id: 'bailian',
    label: '阿里云百炼',
    model: 'deepseek-v4.1-flash',
    patchFile: path.join(BRIDGE_DIR, 'patch-bailian.yml'),
    needsDashscopeKey: true,
  },
];

const WORKBUDDY_BIN = path.join(
  os.homedir(),
  '.dsh', 'profiles', 'desktop', 'node_modules', 'dsh-connect-workbuddy', 'lib', 'bin.js',
);
const QODER_BIN = path.join(
  os.homedir(),
  '.dsh', 'profiles', 'desktop', 'node_modules', '@dmh2002', 'dsh-connect-qoder', 'lib', 'bin.js',
);

/** Read refs.DASHSCOPE_API_KEY in memory without logging or persisting it. */
function readDashscopeApiKey() {
  if (!fs.existsSync(CREDENTIALS_PATH)) return null;
  const lines = fs.readFileSync(CREDENTIALS_PATH, 'utf8').split(/\r?\n/);
  let inRefs = false;
  for (const line of lines) {
    if (/^refs:\s*$/.test(line)) {
      inRefs = true;
      continue;
    }
    if (inRefs) {
      if (/^\S/.test(line)) break;
      const match = line.match(/^\s+DASHSCOPE_API_KEY:\s*(.+?)\s*$/);
      if (match) {
        let val = match[1];
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        return val || null;
      }
    }
  }
  return null;
}

/** Run a short Node CLI script and capture stdout/stderr without throwing. */
function execNode(args, options = {}) {
  const { cwd = DEFAULT_WORKSPACE, env = process.env, timeoutMs = 180_000, stdinText = null } = options;
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, {
      cwd,
      env,
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try { child.kill('SIGTERM'); } catch {}
    }, timeoutMs);

    child.stdout.on('data', (d) => { stdout += d.toString('utf8'); });
    child.stderr.on('data', (d) => { stderr += d.toString('utf8'); });
    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({ code: -1, stdout, stderr: `${stderr}\n${err.message}`.trim(), timedOut });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code: code ?? -1, stdout, stderr, timedOut });
    });

    if (stdinText !== null) {
      child.stdin.write(stdinText);
    }
    child.stdin.end();
  });
}

/** Query remaining credits/status for all three allowed providers (read-only). */
export async function checkProvidersStatus() {
  const wbRes = fs.existsSync(WORKBUDDY_BIN)
    ? await execNode([WORKBUDDY_BIN, 'status'], { timeoutMs: 15_000 })
    : { code: -1, stdout: '', stderr: 'workbuddy plugin missing' };
  const qdRes = fs.existsSync(QODER_BIN)
    ? await execNode([QODER_BIN, 'status', '--region', 'global'], { timeoutMs: 15_000 })
    : { code: -1, stdout: '', stderr: 'qoder plugin missing' };

  const wbCnBlock = wbRes.stdout.match(/CN \(domestic\):[^\n]*(?:\r?\n\s+[^\n]*)*/i)?.[0] || '';
  const wbMatch = wbCnBlock.match(/Remaining credit:\s*([0-9.]+)/i);
  const qdGlobalBlock = qdRes.stdout.match(/\[global\][^\n]*(?:\r?\n\s+[^\n]*)*/i)?.[0] || '';
  const qdMatch = qdGlobalBlock.match(/upstream:\s*([^\r\n]+)/i);
  const qdCreditMatch = qdGlobalBlock.match(/credits\s+([0-9.]+)/i);
  const bailianReady = Boolean(readDashscopeApiKey());

  return {
    workbuddy: {
      label: 'WorkBuddy 国内版',
      remainingCredit: wbMatch ? Number(wbMatch[1]) : null,
      rawSummary: wbCnBlock.replace(/\r?\n\s+/g, ' | ').trim(),
    },
    'qoder-global': {
      label: 'Qoder Global',
      remainingCredit: qdCreditMatch ? Number(qdCreditMatch[1]) : null,
      statusSummary: qdMatch ? qdMatch[1].trim() : qdRes.stderr.trim() || 'unknown',
    },
    bailian: {
      label: '阿里云百炼',
      keyConfigured: bailianReady,
    },
  };
}

function parseNdjsonEvents(stdout) {
  let sessionId = null;
  let finalText = '';
  let textChunks = [];
  let reason = null;
  let usage = null;
  const errors = [];

  for (const rawLine of stdout.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line.startsWith('{')) continue;
    try {
      const ev = JSON.parse(line);
      if (ev.sessionId) sessionId = ev.sessionId;
      if (ev.type === 'text' && typeof ev.text === 'string') textChunks.push(ev.text);
      if (ev.type === 'status' && ev.usage) usage = ev.usage;
      if (ev.type === 'error') errors.push(ev.message || ev.error || JSON.stringify(ev));
      if (ev.type === 'final') {
        if (typeof ev.text === 'string') finalText = ev.text;
        if (ev.reason) reason = ev.reason;
      }
    } catch {}
  }
  return {
    sessionId,
    text: finalText || textChunks.join(''),
    reason,
    usage,
    errors,
  };
}

/**
 * Execute a task in DEFAULT_WORKSPACE via dsh headless with strict 3-tier fallback:
 * workbuddy (CN) -> qoder-global -> bailian. Never uses official paid DeepSeek API.
 */
export async function runDshTask({
  task,
  cwd = DEFAULT_WORKSPACE,
  sessionId = null,
  provider = null,
  timeoutMs = 240_000,
  onAttemptStart = null,
} = {}) {
  if (!task || !String(task).trim()) {
    throw new Error('task 不能为空');
  }
  const resolvedCwd = path.resolve(cwd || DEFAULT_WORKSPACE);
  const normCwd = resolvedCwd.replace(/[\\/]+$/, '').toLowerCase();
  for (const root of FORBIDDEN_CWD_ROOTS) {
    const normRoot = path.resolve(root).replace(/[\\/]+$/, '').toLowerCase();
    if (normCwd === normRoot || normCwd.startsWith(`${normRoot}\\`) || normCwd.startsWith(`${normRoot}/`)) {
      throw new Error(`禁止在外部目录 "${resolvedCwd}" 调用 dsh；请使用专属工作空间 ${DEFAULT_WORKSPACE}`);
    }
  }
  if (!fs.existsSync(resolvedCwd)) {
    throw new Error(`工作目录不存在: ${resolvedCwd}`);
  }

  let candidates = PROVIDERS;
  if (provider) {
    const found = PROVIDERS.find((p) => p.id === provider);
    if (!found) {
      throw new Error(`禁止使用未授权提供方 "${provider}"；仅允许: ${PROVIDERS.map((p) => p.id).join(', ')}`);
    }
    candidates = [found];
  }

  const attempts = [];
  for (const item of candidates) {
    try {
      onAttemptStart?.(item);
    } catch {}
    const childEnv = { ...process.env };
    // Hard-block official DeepSeek key from leaking into child process.
    delete childEnv.DEEPSEEK_API_KEY;
    delete childEnv.DASHSCOPE_API_KEY;

    if (item.needsDashscopeKey) {
      const apiKey = readDashscopeApiKey();
      if (!apiKey) {
        attempts.push({ provider: item.id, label: item.label, ok: false, error: '未找到 DASHSCOPE_API_KEY' });
        continue;
      }
      childEnv.DASHSCOPE_API_KEY = apiKey;
    }

    const args = [
      DSH_BIN,
      '--profile', DSH_PROFILE,
      '--patch', item.patchFile,
      '--json',
      '--permission-mode', 'workspace-write',
      '--approval-policy', 'never',
    ];
    if (sessionId) {
      args.push('--session-id', sessionId);
    }
    args.push('-');

    const res = await execNode(args, {
      cwd: resolvedCwd,
      env: childEnv,
      timeoutMs,
      stdinText: String(task),
    });

    const parsed = parseNdjsonEvents(res.stdout);
    const completed = res.code === 0 && !res.timedOut && parsed.text && parsed.reason?.kind !== 'error';

    if (completed) {
      attempts.push({ provider: item.id, label: item.label, ok: true });
      return {
        ok: true,
        provider: item.id,
        providerLabel: item.label,
        model: item.model,
        cwd: resolvedCwd,
        sessionId: parsed.sessionId,
        text: parsed.text,
        usage: parsed.usage,
        attempts,
      };
    }

    const errMsg = res.timedOut
      ? `执行超时 (${timeoutMs}ms)`
      : (parsed.errors.join('; ') || res.stderr.trim() || res.stdout.trim() || `exit code ${res.code}`);
    attempts.push({ provider: item.id, label: item.label, ok: false, error: errMsg.slice(0, 400) });
  }

  return {
    ok: false,
    cwd: resolvedCwd,
    attempts,
    error: `所有允许的提供方均调用失败: ${attempts.map((a) => `${a.label}(${a.error})`).join(' -> ')}`,
  };
}

// Allow CLI usage: node run_dsh.mjs [--provider workbuddy|qoder-global|bailian] [--session <id>] "task"
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  const args = process.argv.slice(2);
  let provider = null;
  let sessionId = null;
  const taskParts = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--provider' && args[i + 1]) {
      provider = args[++i];
    } else if (args[i] === '--session' && args[i + 1]) {
      sessionId = args[++i];
    } else if (args[i] === '--status') {
      const st = await checkProvidersStatus();
      console.log(JSON.stringify(st, null, 2));
      process.exit(0);
    } else {
      taskParts.push(args[i]);
    }
  }
  const task = taskParts.join(' ').trim();
  const result = await runDshTask({ task, provider, sessionId });
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.ok ? 0 : 1);
}
