import { App } from '@modelcontextprotocol/ext-apps';

const app = new App({ name: 'DSH 监工', version: '0.2.0' });

const ICONS = {
  radar: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v4M12 12l4.5-4.5"/><circle cx="12" cy="12" r="2"/></svg>`,
  refresh: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>`,
  theme: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`,
  folder: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`,
  chevron: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
  trash: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>`,
  list: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
};

const ROUTE_CHAIN = [
  { id: 'workbuddy', label: 'WorkBuddy 国内版' },
  { id: 'qoder-global', label: 'Qoder Global' },
  { id: 'bailian', label: '阿里云百炼' },
];

const state = {
  theme: 'light',
  mode: 'loading', // 'loading' | 'run' | 'dashboard'
  run: null,
  dashboard: null,
  expandedIds: new Set(),
  confirmClear: false,
  refreshingCredits: false,
  pollTimer: null,
  tickTimer: null,
  connected: false,
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '0.0s';
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  const m = Math.floor(ms / 60000);
  const s = ((ms % 60000) / 1000).toFixed(0).padStart(2, '0');
  return `${m}m${s}s`;
}

function fmtTime(iso) {
  if (!iso) return '--:--';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function setTheme(theme) {
  state.theme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
}

function stopTimers() {
  if (state.tickTimer) {
    clearInterval(state.tickTimer);
    state.tickTimer = null;
  }
  if (state.pollTimer) {
    clearInterval(state.pollTimer);
    state.pollTimer = null;
  }
}

function ensureTicker() {
  const needsTick =
    (state.mode === 'run' && state.run?.status === 'running') ||
    (state.mode === 'dashboard' && (state.dashboard?.activeRuns?.length || 0) > 0);
  if (needsTick && !state.tickTimer) {
    state.tickTimer = setInterval(() => {
      document.querySelectorAll('[data-live-start]').forEach((el) => {
        const start = Number(el.getAttribute('data-live-start'));
        if (Number.isFinite(start)) {
          el.textContent = fmtDuration(Date.now() - start);
        }
      });
    }, 100);
  } else if (!needsTick && state.tickTimer) {
    clearInterval(state.tickTimer);
    state.tickTimer = null;
  }
}

function ensurePoller() {
  const shouldPoll =
    state.connected &&
    ((state.mode === 'dashboard') || (state.mode === 'run' && state.run?.status === 'running'));
  if (shouldPoll && !state.pollTimer) {
    state.pollTimer = setInterval(() => {
      pollSnapshot();
    }, 2000);
  } else if (!shouldPoll && state.pollTimer) {
    clearInterval(state.pollTimer);
    state.pollTimer = null;
  }
}

function canCallServerTools() {
  const caps = app.getHostCapabilities?.();
  return !caps || caps.serverTools !== false;
}

async function pollSnapshot(action = 'snapshot') {
  if (!state.connected || !canCallServerTools()) return;
  try {
    if (action === 'refresh_credits') {
      state.refreshingCredits = true;
      render();
    }
    const res = await app.callServerTool({
      name: 'dsh_monitor_state',
      arguments: { action },
    });
    const sc = res?.structuredContent;
    if (!sc) return;
    if (state.mode === 'run' && state.run?.status === 'running') {
      const match = (sc.activeRuns || []).find((r) => {
        if (state.run.id && r.id === state.run.id) return true;
        return r.task === state.run.task;
      });
      if (match) {
        state.run = { ...state.run, ...match };
        render();
      }
      return;
    }
    if (sc.view === 'dashboard') {
      state.dashboard = sc;
      if (state.mode === 'loading') state.mode = 'dashboard';
      render();
    }
  } catch {
    // Ignore transient polling failures
  } finally {
    if (action === 'refresh_credits') {
      state.refreshingCredits = false;
      render();
    }
  }
}

function renderTopbar(subtitle) {
  return `
    <div class="topbar">
      <div class="brand">
        <div class="brand-icon">${ICONS.radar}</div>
        <div style="min-width:0">
          <div class="brand-title">DSH 监工</div>
          ${subtitle ? `<div class="brand-sub">${esc(subtitle)}</div>` : ''}
        </div>
      </div>
      <div class="actions">
        ${state.mode === 'dashboard' ? `
          <button class="btn" data-action="refresh-all" title="刷新状态">
            ${ICONS.refresh}<span>刷新</span>
          </button>
        ` : ''}
        <button class="btn" data-action="toggle-theme" title="切换浅色/深色">
          ${ICONS.theme}<span>${state.theme === 'dark' ? '浅色' : '深色'}</span>
        </button>
      </div>
    </div>
  `;
}

function renderRouteChain(run) {
  const attemptsMap = new Map();
  for (const a of run.attempts || []) {
    attemptsMap.set(a.provider, a);
  }
  return `
    <div class="route-pills">
      ${ROUTE_CHAIN.map((p) => {
        const att = attemptsMap.get(p.id);
        let cls = 'route-step';
        let suffix = '';
        if (att?.ok) {
          cls += ' done';
          suffix = ' · 命中';
        } else if (att && att.ok === false) {
          cls += ' fail';
          suffix = ' · 降级';
        } else if (run.status === 'running' && run.currentProvider === p.id) {
          cls += ' active';
          suffix = ' · 执行中';
        }
        return `<span class="${cls}">${esc(p.label)}${suffix}</span>`;
      }).join('')}
    </div>
  `;
}

function renderRunView() {
  const run = state.run || {};
  const isRunning = run.status === 'running';
  const isCancelled = run.status === 'cancelled';
  const ok = run.ok === true;

  let badgeHtml = `<span class="badge badge-running"><span class="dot dot-pulse"></span>DSH 正在执行</span>`;
  if (!isRunning) {
    if (isCancelled) {
      badgeHtml = `<span class="badge badge-warn"><span class="dot"></span>已取消</span>`;
    } else if (ok) {
      badgeHtml = `<span class="badge badge-ok"><span class="dot"></span>DSH 已完成</span>`;
    } else {
      badgeHtml = `<span class="badge badge-err"><span class="dot"></span>DSH 执行失败</span>`;
    }
  }

  const startedMs = run.startedAt ? new Date(run.startedAt).getTime() : Date.now();
  const timerHtml = isRunning
    ? `<span class="timer" data-live-start="${startedMs}">${fmtDuration(Date.now() - startedMs)}</span>`
    : `<span class="timer timer-done">${fmtDuration(run.durationMs ?? 0)}</span>`;

  const providerBadge = run.providerLabel || run.currentProviderLabel
    ? `<span class="badge badge-neutral">${esc(run.providerLabel || run.currentProviderLabel)}</span>`
    : '';

  const modelText = run.model ? `<span class="meta-item">模型: ${esc(run.model)}</span>` : '';
  const cwdText = run.cwd ? `<span class="meta-item">${ICONS.folder} ${esc(run.cwd)}</span>` : '';

  const detailsHtml = !isRunning ? `
    <div class="details-group">
      ${run.error ? `
        <details open>
          <summary><span>错误与降级原因</span>${ICONS.chevron}</summary>
          <pre class="pre-box">${esc(run.error)}</pre>
        </details>
      ` : ''}
      ${run.text ? `
        <details>
          <summary><span>DSH 返回全文（${run.text.length} 字）</span>${ICONS.chevron}</summary>
          <pre class="pre-box">${esc(run.text)}</pre>
        </details>
      ` : ''}
      <details>
        <summary><span>下发给 DSH 的指令</span>${ICONS.chevron}</summary>
        <pre class="pre-box">${esc(run.task || '')}</pre>
      </details>
    </div>
  ` : '';

  const footerBtn = canCallServerTools()
    ? `<button class="btn btn-ghost" data-action="open-dashboard">${ICONS.list}<span>查看全部历史与积分</span></button>`
    : '';

  return `
    ${renderTopbar(isRunning ? '子代理实时监工中' : `执行于 ${fmtTime(run.finishedAt || run.startedAt)}`)}
    <div class="card">
      <div class="run-head">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          ${badgeHtml}
          ${providerBadge}
        </div>
        ${timerHtml}
      </div>
      <div class="task-box">${esc(run.task || '正在加载任务...')}</div>
      <div class="meta-row">
        ${cwdText}
        ${modelText}
        ${run.sessionId ? `<span class="meta-item">会话: ${esc(String(run.sessionId).slice(0, 8))}</span>` : ''}
      </div>
      ${renderRouteChain(run)}
      ${detailsHtml}
      <div class="card-footer">
        <span class="brand-sub">${isRunning ? '三段通道自动兜底 · 硬禁官方付费 Key' : '本地执行已留档'}</span>
        ${footerBtn}
      </div>
    </div>
  `;
}

function renderDashboardView() {
  const d = state.dashboard || {};
  const stats = d.stats || { todayCount: 0, totalCount: 0, successRate: 100, avgDurationMs: 0 };
  const activeRuns = d.activeRuns || [];
  const history = d.history || [];
  const credits = d.credits || {};
  const providers = credits.providers || {};

  const activeHtml = activeRuns.length > 0
    ? activeRuns.map((r) => {
        const startMs = new Date(r.startedAt).getTime();
        return `
          <div class="card">
            <div class="run-head">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <span class="badge badge-running"><span class="dot dot-pulse"></span>运行中</span>
                ${r.currentProviderLabel ? `<span class="badge badge-neutral">${esc(r.currentProviderLabel)}</span>` : ''}
              </div>
              <span class="timer" data-live-start="${startMs}">${fmtDuration(Date.now() - startMs)}</span>
            </div>
            <div class="task-box">${esc(r.task)}</div>
            <div class="meta-row">
              <span class="meta-item">${ICONS.folder} ${esc(r.cwd)}</span>
              <span class="meta-item">开始: ${fmtTime(r.startedAt)}</span>
            </div>
          </div>
        `;
      }).join('')
    : `
      <div class="idle-bar">
        <span style="display:inline-flex;align-items:center;gap:6px">
          <span class="dot" style="color:var(--green-dot)"></span>
          当前空闲 · 未在后台运行 DSH 任务
        </span>
        <span>每 2 秒自动巡检</span>
      </div>
    `;

  const wb = providers.workbuddy || {};
  const qd = providers['qoder-global'] || {};
  const bl = providers.bailian || {};

  const historyHtml = history.length === 0
    ? `<div class="history-list"><div class="empty-box">暂无调用记录，下次调用 dsh_run 会自动出现在这里</div></div>`
    : `<div class="history-list">${history.map((item) => {
        const open = state.expandedIds.has(item.id);
        const badge = item.ok
          ? `<span class="badge badge-ok" style="padding:2px 8px;font-size:11px">成功</span>`
          : `<span class="badge badge-err" style="padding:2px 8px;font-size:11px">失败</span>`;
        return `
          <div class="history-item" data-toggle-id="${esc(item.id)}">
            <div class="history-head">
              ${badge}
              <div class="history-title">${esc(item.task)}</div>
              <span class="timer timer-done" style="font-size:11px">${fmtDuration(item.durationMs)}</span>
            </div>
            <div class="history-meta">
              <span>${fmtTime(item.startedAt)}</span>
              <span>·</span>
              <span>${esc(item.providerLabel || '未命中')}</span>
              <span>·</span>
              <span>${esc(item.cwd)}</span>
            </div>
            ${open ? `
              <div class="history-detail">
                ${renderRouteChain(item)}
                ${item.error ? `<pre class="pre-box">${esc(item.error)}</pre>` : ''}
                ${item.text ? `<pre class="pre-box">${esc(item.text)}</pre>` : ''}
                <details style="margin-top:6px">
                  <summary><span>完整指令</span>${ICONS.chevron}</summary>
                  <pre class="pre-box">${esc(item.task)}</pre>
                </details>
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}</div>`;

  const clearArea = history.length > 0
    ? (state.confirmClear
      ? `<span class="confirm-bar">
           <button class="btn btn-danger" data-action="confirm-clear">确认清空</button>
           <button class="btn" data-action="cancel-clear">取消</button>
         </span>`
      : `<button class="btn" data-action="ask-clear">${ICONS.trash}<span>清空记录</span></button>`)
    : '';

  return `
    ${renderTopbar(credits.updatedAt ? `积分同步于 ${fmtTime(credits.updatedAt)}` : '本地实时监工台')}
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">今日调用</div>
        <div class="stat-value">${stats.todayCount}</div>
        <div class="stat-sub">次派单</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">累计调用</div>
        <div class="stat-value">${stats.totalCount}</div>
        <div class="stat-sub">保留近 100 条</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">成功率 / 均时</div>
        <div class="stat-value">${stats.successRate}%</div>
        <div class="stat-sub">平均 ${fmtDuration(stats.avgDurationMs)}</div>
      </div>
    </div>

    ${activeHtml}

    <div class="section-title">
      <span>三通道余量（硬禁官方付费 Key）</span>
      <button class="btn btn-ghost" data-action="refresh-credits" ${state.refreshingCredits ? 'disabled' : ''}>
        ${ICONS.refresh}<span>${state.refreshingCredits ? '查询中...' : '刷新积分'}</span>
      </button>
    </div>
    <div class="provider-list">
      <div class="provider-row">
        <div>
          <div class="provider-name">1. WorkBuddy 国内版</div>
          <div class="provider-model">主通道 · deepseek-v4.1-flash</div>
        </div>
        <div class="provider-val" style="color:${wb.remainingCredit != null ? 'var(--green)' : 'var(--text-sec)'}">
          ${wb.remainingCredit != null ? `${wb.remainingCredit} 积分` : (credits.updatedAt ? '未知 / 待查' : '点右上刷新')}
        </div>
      </div>
      <div class="provider-row">
        <div>
          <div class="provider-name">2. Qoder Global</div>
          <div class="provider-model">备选一 · dfmodel</div>
        </div>
        <div class="provider-val" style="color:${qd.remainingCredit != null ? 'var(--blue)' : 'var(--text-sec)'}">
          ${qd.remainingCredit != null ? `${qd.remainingCredit} 积分` : (qd.statusSummary ? esc(qd.statusSummary) : '点右上刷新')}
        </div>
      </div>
      <div class="provider-row">
        <div>
          <div class="provider-name">3. 阿里云百炼</div>
          <div class="provider-model">备选二 · deepseek-v4.1-flash</div>
        </div>
        <div class="provider-val" style="color:${bl.keyConfigured ? 'var(--green)' : 'var(--text-sec)'}">
          ${bl.keyConfigured === true ? '密钥就绪' : (bl.keyConfigured === false ? '未配置密钥' : '点右上刷新')}
        </div>
      </div>
    </div>

    <div class="section-title">
      <span>历史调用记录</span>
      ${clearArea}
    </div>
    ${historyHtml}
  `;
}

function render() {
  const root = document.getElementById('app');
  if (!root) return;
  if (state.mode === 'run') {
    root.innerHTML = renderRunView();
  } else if (state.mode === 'dashboard') {
    root.innerHTML = renderDashboardView();
  } else {
    root.innerHTML = `
      ${renderTopbar('正在连接 DSH 监工服务...')}
      <div class="card">
        <div class="badge badge-running"><span class="dot dot-pulse"></span>等待数据同步</div>
      </div>
    `;
  }
  ensureTicker();
  ensurePoller();
}

document.addEventListener('click', async (ev) => {
  const actionEl = ev.target.closest('[data-action]');
  if (actionEl) {
    const action = actionEl.getAttribute('data-action');
    if (action === 'toggle-theme') {
      setTheme(state.theme === 'dark' ? 'light' : 'dark');
      render();
    } else if (action === 'open-dashboard') {
      state.mode = 'dashboard';
      render();
      await pollSnapshot('snapshot');
    } else if (action === 'refresh-all') {
      await pollSnapshot('snapshot');
    } else if (action === 'refresh-credits') {
      await pollSnapshot('refresh_credits');
    } else if (action === 'ask-clear') {
      state.confirmClear = true;
      render();
    } else if (action === 'cancel-clear') {
      state.confirmClear = false;
      render();
    } else if (action === 'confirm-clear') {
      state.confirmClear = false;
      await pollSnapshot('clear_history');
    }
    return;
  }

  const toggleEl = ev.target.closest('[data-toggle-id]');
  if (toggleEl && !ev.target.closest('details, pre, button')) {
    const id = toggleEl.getAttribute('data-toggle-id');
    if (state.expandedIds.has(id)) {
      state.expandedIds.delete(id);
    } else {
      state.expandedIds.add(id);
    }
    render();
  }
});

// Register all handlers BEFORE connect()
app.ontoolinput = ({ arguments: args }) => {
  if (args && typeof args.task === 'string' && args.task.trim()) {
    state.mode = 'run';
    state.run = {
      id: '',
      status: 'running',
      task: args.task,
      cwd: args.cwd || '~/dsh-worker-sandbox',
      currentProvider: args.provider || 'workbuddy',
      currentProviderLabel: args.provider ? args.provider : 'WorkBuddy 国内版',
      startedAt: new Date().toISOString(),
      attempts: [],
    };
  } else {
    state.mode = 'dashboard';
  }
  render();
};

app.ontoolresult = (result) => {
  const sc = result?.structuredContent;
  if (sc?.view === 'run' && sc.run) {
    state.mode = 'run';
    state.run = sc.run;
    render();
    return;
  }
  if (sc?.view === 'dashboard') {
    state.mode = 'dashboard';
    state.dashboard = sc;
    render();
    return;
  }
  const text = result?.content?.[0]?.text || '';
  if (state.mode === 'run' && state.run) {
    state.run = {
      ...state.run,
      status: result?.isError ? 'error' : 'done',
      ok: !result?.isError,
      finishedAt: new Date().toISOString(),
      text: result?.isError ? '' : text,
      error: result?.isError ? text : '',
    };
    render();
  }
};

app.ontoolcancelled = ({ reason }) => {
  if (state.mode === 'run' && state.run) {
    state.run = {
      ...state.run,
      status: 'cancelled',
      ok: false,
      finishedAt: new Date().toISOString(),
      error: reason || '操作已取消',
    };
    render();
  }
  stopTimers();
};

app.onhostcontextchanged = () => {
  // Keep user-controlled light/dark preference (do not auto-darken)
};

async function init() {
  setTheme('light');
  render();
  await app.connect();
  state.connected = true;
  if (state.mode === 'loading') {
    state.mode = 'dashboard';
    render();
    await pollSnapshot('snapshot');
  } else {
    ensurePoller();
  }
}

init().catch((err) => {
  const root = document.getElementById('app');
  if (root) {
    root.innerHTML = `<div class="wrap"><div class="card">DSH 监工初始化失败: ${esc(err?.message || String(err))}</div></div>`;
  }
});
