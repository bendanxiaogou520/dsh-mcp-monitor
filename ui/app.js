import { App } from '@modelcontextprotocol/ext-apps';

const app = new App({ name: 'DSH Monitor', version: '0.2.1' });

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
  { id: 'workbuddy', zh: 'WorkBuddy 国内版', en: 'WorkBuddy CN' },
  { id: 'qoder-global', zh: 'Qoder Global', en: 'Qoder Global' },
  { id: 'bailian', zh: '阿里云百炼', en: 'Bailian' },
];

const I18N = {
  zh: {
    title: 'DSH 监工',
    refresh: '刷新',
    dark: '深色',
    light: '浅色',
    langBtn: 'EN',
    hit: ' · 命中',
    fallback: ' · 降级',
    active: ' · 执行中',
    runningBadge: 'DSH 正在执行',
    cancelledBadge: '已取消',
    doneBadge: 'DSH 已完成',
    errBadge: 'DSH 执行失败',
    loadingTask: '正在加载任务...',
    modelPrefix: '模型: ',
    sessionPrefix: '会话: ',
    errSummary: '错误与降级原因',
    outputSummary: (n) => `DSH 返回全文（${n} 字）`,
    promptSummary: '下发给 DSH 的指令',
    openDashboard: '查看全部历史与积分',
    subRunning: '子代理实时监工中',
    subDoneAt: (t) => `执行于 ${t}`,
    footerRunning: '三段通道自动兜底 · 硬禁官方付费 Key',
    footerDone: '本地执行已留档',
    runningShort: '运行中',
    startedAt: '开始: ',
    idleText: '当前空闲 · 未在后台运行 DSH 任务',
    pollHint: '每 2 秒自动巡检',
    okTag: '成功',
    errTag: '失败',
    noHit: '未命中',
    fullPrompt: '完整指令',
    emptyHistory: '暂无调用记录，下次调用 dsh_run 会自动出现在这里',
    confirmClear: '确认清空',
    cancel: '取消',
    clearHistory: '清空记录',
    creditsUpdated: (t) => `积分同步于 ${t}`,
    localDash: '本地实时监工台',
    todayCount: '今日调用',
    runsUnit: '次派单',
    totalCount: '累计调用',
    keep100: '保留近 100 条',
    successRate: '成功率 / 均时',
    avgPrefix: '平均 ',
    providersTitle: '三通道余量（硬禁官方付费 Key）',
    refreshing: '查询中...',
    refreshCredits: '刷新积分',
    wbTitle: '1. WorkBuddy 国内版',
    wbSub: '主通道 · deepseek-v4.1-flash',
    qdTitle: '2. Qoder Global',
    qdSub: '备选一 · dfmodel',
    blTitle: '3. 阿里云百炼',
    blSub: '备选二 · deepseek-v4.1-flash',
    creditUnit: ' 积分',
    unknownCredit: '未知 / 待查',
    clickRefresh: '点右上刷新',
    keyReady: '密钥就绪',
    keyMissing: '未配置密钥',
    historyTitle: '历史调用记录',
    connecting: '正在连接 DSH 监工服务...',
    waitingSync: '等待数据同步',
    cancelledReason: '操作已取消',
    initFailed: 'DSH 监工初始化失败: ',
  },
  en: {
    title: 'DSH Monitor',
    refresh: 'Refresh',
    dark: 'Dark',
    light: 'Light',
    langBtn: '中文',
    hit: ' · Hit',
    fallback: ' · Fallback',
    active: ' · Active',
    runningBadge: 'DSH Running',
    cancelledBadge: 'Cancelled',
    doneBadge: 'DSH Done',
    errBadge: 'DSH Failed',
    loadingTask: 'Loading task...',
    modelPrefix: 'Model: ',
    sessionPrefix: 'Session: ',
    errSummary: 'Error & Fallback Details',
    outputSummary: (n) => `DSH Output (${n} chars)`,
    promptSummary: 'Prompt Sent to DSH',
    openDashboard: 'View All History & Credits',
    subRunning: 'Live Subagent Monitor',
    subDoneAt: (t) => `Executed at ${t}`,
    footerRunning: '3-tier fallback · Paid official API key blocked',
    footerDone: 'Saved to local run history',
    runningShort: 'Running',
    startedAt: 'Started: ',
    idleText: 'Idle · No active DSH subagent task',
    pollHint: 'Auto-polling every 2s',
    okTag: 'OK',
    errTag: 'ERR',
    noHit: 'Unmatched',
    fullPrompt: 'Full Prompt',
    emptyHistory: 'No run history yet. Calls to dsh_run will appear here.',
    confirmClear: 'Confirm Clear',
    cancel: 'Cancel',
    clearHistory: 'Clear',
    creditsUpdated: (t) => `Credits synced at ${t}`,
    localDash: 'Local Live Monitor',
    todayCount: 'Today',
    runsUnit: 'runs',
    totalCount: 'Total Runs',
    keep100: 'Last 100 kept',
    successRate: 'Success / Avg',
    avgPrefix: 'Avg ',
    providersTitle: 'Provider Credits (Official Paid Key Blocked)',
    refreshing: 'Checking...',
    refreshCredits: 'Refresh Credits',
    wbTitle: '1. WorkBuddy CN',
    wbSub: 'Primary · deepseek-v4.1-flash',
    qdTitle: '2. Qoder Global',
    qdSub: 'Fallback 1 · dfmodel',
    blTitle: '3. Alibaba Bailian',
    blSub: 'Fallback 2 · deepseek-v4.1-flash',
    creditUnit: ' credits',
    unknownCredit: 'Unknown',
    clickRefresh: 'Click refresh',
    keyReady: 'Key Ready',
    keyMissing: 'No Key',
    historyTitle: 'Run History',
    connecting: 'Connecting to DSH Monitor...',
    waitingSync: 'Waiting for sync',
    cancelledReason: 'Cancelled',
    initFailed: 'DSH Monitor failed to initialize: ',
  },
};

const defaultLang = String(navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';

const state = {
  lang: defaultLang,
  theme: 'light',
  mode: 'loading',
  run: null,
  dashboard: null,
  expandedIds: new Set(),
  confirmClear: false,
  refreshingCredits: false,
  pollTimer: null,
  tickTimer: null,
  connected: false,
};

function t() {
  return I18N[state.lang] || I18N.en;
}

function providerLabelFor(id, fallback) {
  const item = ROUTE_CHAIN.find((p) => p.id === id);
  if (!item) return fallback || '';
  return state.lang === 'zh' ? item.zh : item.en;
}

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
    (state.mode === 'dashboard' || (state.mode === 'run' && state.run?.status === 'running'));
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
  const L = t();
  return `
    <div class="topbar">
      <div class="brand">
        <div class="brand-icon">${ICONS.radar}</div>
        <div style="min-width:0">
          <div class="brand-title">${esc(L.title)}</div>
          ${subtitle ? `<div class="brand-sub">${esc(subtitle)}</div>` : ''}
        </div>
      </div>
      <div class="actions">
        ${state.mode === 'dashboard' ? `
          <button class="btn" data-action="refresh-all" title="${esc(L.refresh)}">
            ${ICONS.refresh}<span>${esc(L.refresh)}</span>
          </button>
        ` : ''}
        <button class="btn" data-action="toggle-lang" title="Switch Language">${esc(L.langBtn)}</button>
        <button class="btn" data-action="toggle-theme" title="Toggle Theme">
          ${ICONS.theme}<span>${esc(state.theme === 'dark' ? L.light : L.dark)}</span>
        </button>
      </div>
    </div>
  `;
}

function renderRouteChain(run) {
  const L = t();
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
          suffix = L.hit;
        } else if (att && att.ok === false) {
          cls += ' fail';
          suffix = L.fallback;
        } else if (run.status === 'running' && run.currentProvider === p.id) {
          cls += ' active';
          suffix = L.active;
        }
        const label = state.lang === 'zh' ? p.zh : p.en;
        return `<span class="${cls}">${esc(label)}${esc(suffix)}</span>`;
      }).join('')}
    </div>
  `;
}

function renderRunView() {
  const L = t();
  const run = state.run || {};
  const isRunning = run.status === 'running';
  const isCancelled = run.status === 'cancelled';
  const ok = run.ok === true;

  let badgeHtml = `<span class="badge badge-running"><span class="dot dot-pulse"></span>${esc(L.runningBadge)}</span>`;
  if (!isRunning) {
    if (isCancelled) {
      badgeHtml = `<span class="badge badge-warn"><span class="dot"></span>${esc(L.cancelledBadge)}</span>`;
    } else if (ok) {
      badgeHtml = `<span class="badge badge-ok"><span class="dot"></span>${esc(L.doneBadge)}</span>`;
    } else {
      badgeHtml = `<span class="badge badge-err"><span class="dot"></span>${esc(L.errBadge)}</span>`;
    }
  }

  const startedMs = run.startedAt ? new Date(run.startedAt).getTime() : Date.now();
  const timerHtml = isRunning
    ? `<span class="timer" data-live-start="${startedMs}">${fmtDuration(Date.now() - startedMs)}</span>`
    : `<span class="timer timer-done">${fmtDuration(run.durationMs ?? 0)}</span>`;

  const pName = providerLabelFor(run.provider || run.currentProvider, run.providerLabel || run.currentProviderLabel);
  const providerBadge = pName ? `<span class="badge badge-neutral">${esc(pName)}</span>` : '';

  const modelText = run.model ? `<span class="meta-item">${esc(L.modelPrefix)}${esc(run.model)}</span>` : '';
  const cwdText = run.cwd ? `<span class="meta-item">${ICONS.folder} ${esc(run.cwd)}</span>` : '';

  const detailsHtml = !isRunning ? `
    <div class="details-group">
      ${run.error ? `
        <details open>
          <summary><span>${esc(L.errSummary)}</span>${ICONS.chevron}</summary>
          <pre class="pre-box">${esc(run.error)}</pre>
        </details>
      ` : ''}
      ${run.text ? `
        <details>
          <summary><span>${esc(L.outputSummary(run.text.length))}</span>${ICONS.chevron}</summary>
          <pre class="pre-box">${esc(run.text)}</pre>
        </details>
      ` : ''}
      <details>
        <summary><span>${esc(L.promptSummary)}</span>${ICONS.chevron}</summary>
        <pre class="pre-box">${esc(run.task || '')}</pre>
      </details>
    </div>
  ` : '';

  const footerBtn = canCallServerTools()
    ? `<button class="btn btn-ghost" data-action="open-dashboard">${ICONS.list}<span>${esc(L.openDashboard)}</span></button>`
    : '';

  return `
    ${renderTopbar(isRunning ? L.subRunning : L.subDoneAt(fmtTime(run.finishedAt || run.startedAt)))}
    <div class="card">
      <div class="run-head">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          ${badgeHtml}
          ${providerBadge}
        </div>
        ${timerHtml}
      </div>
      <div class="task-box">${esc(run.task || L.loadingTask)}</div>
      <div class="meta-row">
        ${cwdText}
        ${modelText}
        ${run.sessionId ? `<span class="meta-item">${esc(L.sessionPrefix)}${esc(String(run.sessionId).slice(0, 8))}</span>` : ''}
      </div>
      ${renderRouteChain(run)}
      ${detailsHtml}
      <div class="card-footer">
        <span class="brand-sub">${esc(isRunning ? L.footerRunning : L.footerDone)}</span>
        ${footerBtn}
      </div>
    </div>
  `;
}

function renderDashboardView() {
  const L = t();
  const d = state.dashboard || {};
  const stats = d.stats || { todayCount: 0, totalCount: 0, successRate: 100, avgDurationMs: 0 };
  const activeRuns = d.activeRuns || [];
  const history = d.history || [];
  const credits = d.credits || {};
  const providers = credits.providers || {};

  const activeHtml = activeRuns.length > 0
    ? activeRuns.map((r) => {
        const startMs = new Date(r.startedAt).getTime();
        const pLabel = providerLabelFor(r.currentProvider, r.currentProviderLabel);
        return `
          <div class="card">
            <div class="run-head">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <span class="badge badge-running"><span class="dot dot-pulse"></span>${esc(L.runningShort)}</span>
                ${pLabel ? `<span class="badge badge-neutral">${esc(pLabel)}</span>` : ''}
              </div>
              <span class="timer" data-live-start="${startMs}">${fmtDuration(Date.now() - startMs)}</span>
            </div>
            <div class="task-box">${esc(r.task)}</div>
            <div class="meta-row">
              <span class="meta-item">${ICONS.folder} ${esc(r.cwd)}</span>
              <span class="meta-item">${esc(L.startedAt)}${fmtTime(r.startedAt)}</span>
            </div>
          </div>
        `;
      }).join('')
    : `
      <div class="idle-bar">
        <span style="display:inline-flex;align-items:center;gap:6px">
          <span class="dot" style="color:var(--green-dot)"></span>
          ${esc(L.idleText)}
        </span>
        <span>${esc(L.pollHint)}</span>
      </div>
    `;

  const wb = providers.workbuddy || {};
  const qd = providers['qoder-global'] || {};
  const bl = providers.bailian || {};

  const historyHtml = history.length === 0
    ? `<div class="history-list"><div class="empty-box">${esc(L.emptyHistory)}</div></div>`
    : `<div class="history-list">${history.map((item) => {
        const open = state.expandedIds.has(item.id);
        const badge = item.ok
          ? `<span class="badge badge-ok" style="padding:2px 8px;font-size:11px">${esc(L.okTag)}</span>`
          : `<span class="badge badge-err" style="padding:2px 8px;font-size:11px">${esc(L.errTag)}</span>`;
        const pLabel = providerLabelFor(item.provider, item.providerLabel) || L.noHit;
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
              <span>${esc(pLabel)}</span>
              <span>·</span>
              <span>${esc(item.cwd)}</span>
            </div>
            ${open ? `
              <div class="history-detail">
                ${renderRouteChain(item)}
                ${item.error ? `<pre class="pre-box">${esc(item.error)}</pre>` : ''}
                ${item.text ? `<pre class="pre-box">${esc(item.text)}</pre>` : ''}
                <details style="margin-top:6px">
                  <summary><span>${esc(L.fullPrompt)}</span>${ICONS.chevron}</summary>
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
           <button class="btn btn-danger" data-action="confirm-clear">${esc(L.confirmClear)}</button>
           <button class="btn" data-action="cancel-clear">${esc(L.cancel)}</button>
         </span>`
      : `<button class="btn" data-action="ask-clear">${ICONS.trash}<span>${esc(L.clearHistory)}</span></button>`)
    : '';

  return `
    ${renderTopbar(credits.updatedAt ? L.creditsUpdated(fmtTime(credits.updatedAt)) : L.localDash)}
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">${esc(L.todayCount)}</div>
        <div class="stat-value">${stats.todayCount}</div>
        <div class="stat-sub">${esc(L.runsUnit)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${esc(L.totalCount)}</div>
        <div class="stat-value">${stats.totalCount}</div>
        <div class="stat-sub">${esc(L.keep100)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${esc(L.successRate)}</div>
        <div class="stat-value">${stats.successRate}%</div>
        <div class="stat-sub">${esc(L.avgPrefix)}${fmtDuration(stats.avgDurationMs)}</div>
      </div>
    </div>

    ${activeHtml}

    <div class="section-title">
      <span>${esc(L.providersTitle)}</span>
      <button class="btn btn-ghost" data-action="refresh-credits" ${state.refreshingCredits ? 'disabled' : ''}>
        ${ICONS.refresh}<span>${esc(state.refreshingCredits ? L.refreshing : L.refreshCredits)}</span>
      </button>
    </div>
    <div class="provider-list">
      <div class="provider-row">
        <div>
          <div class="provider-name">${esc(L.wbTitle)}</div>
          <div class="provider-model">${esc(L.wbSub)}</div>
        </div>
        <div class="provider-val" style="color:${wb.remainingCredit != null ? 'var(--green)' : 'var(--text-sec)'}">
          ${wb.remainingCredit != null ? `${wb.remainingCredit}${esc(L.creditUnit)}` : esc(credits.updatedAt ? L.unknownCredit : L.clickRefresh)}
        </div>
      </div>
      <div class="provider-row">
        <div>
          <div class="provider-name">${esc(L.qdTitle)}</div>
          <div class="provider-model">${esc(L.qdSub)}</div>
        </div>
        <div class="provider-val" style="color:${qd.remainingCredit != null ? 'var(--blue)' : 'var(--text-sec)'}">
          ${qd.remainingCredit != null ? `${qd.remainingCredit}${esc(L.creditUnit)}` : esc(qd.statusSummary || L.clickRefresh)}
        </div>
      </div>
      <div class="provider-row">
        <div>
          <div class="provider-name">${esc(L.blTitle)}</div>
          <div class="provider-model">${esc(L.blSub)}</div>
        </div>
        <div class="provider-val" style="color:${bl.keyConfigured ? 'var(--green)' : 'var(--text-sec)'}">
          ${esc(bl.keyConfigured === true ? L.keyReady : (bl.keyConfigured === false ? L.keyMissing : L.clickRefresh))}
        </div>
      </div>
    </div>

    <div class="section-title">
      <span>${esc(L.historyTitle)}</span>
      ${clearArea}
    </div>
    ${historyHtml}
  `;
}

function render() {
  const L = t();
  const root = document.getElementById('app');
  if (!root) return;
  if (state.mode === 'run') {
    root.innerHTML = renderRunView();
  } else if (state.mode === 'dashboard') {
    root.innerHTML = renderDashboardView();
  } else {
    root.innerHTML = `
      ${renderTopbar(L.connecting)}
      <div class="card">
        <div class="badge badge-running"><span class="dot dot-pulse"></span>${esc(L.waitingSync)}</div>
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
    } else if (action === 'toggle-lang') {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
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
      currentProviderLabel: args.provider ? args.provider : 'WorkBuddy CN',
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
      error: reason || t().cancelledReason,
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
    root.innerHTML = `<div class="wrap"><div class="card">${esc(t().initFailed)}${esc(err?.message || String(err))}</div></div>`;
  }
});
