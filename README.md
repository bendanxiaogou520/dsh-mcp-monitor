<div align="center">
  <img src="./assets/logo.svg" alt="dsh-mcp-monitor logo" width="96" height="96" />
  <h1>dsh-mcp-monitor</h1>
  <p><b>Native Antigravity MCP App (SEP-1865) live monitor &amp; 3-tier fallback bridge for DeepSeek Harness (<code>dsh</code>)</b></p>
  <p>Inline real-time task cards · Side-pane &amp; sidebar dashboard · Bilingual EN/中文 UI · Paid API key isolation</p>

  <p>
    <a href="https://github.com/bendanxiaogou520/dsh-mcp-monitor/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/bendanxiaogou520/dsh-mcp-monitor/ci.yml?style=flat-square&logo=githubactions&logoColor=white&label=CI" alt="CI Status" /></a>
    <a href="https://github.com/bendanxiaogou520/dsh-mcp-monitor/stargazers"><img src="https://img.shields.io/github/stars/bendanxiaogou520/=flat-square&logo=github" alt="GitHub Stars" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-007AFF?style=flat-square" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/MCP%20App-SEP--1865-34C759?style=flat-square" alt="MCP App SEP-1865" />
    <img src="https://img.shields.io/badge/Node.js-%3E%3D20-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js >= 20" />
    <img src="https://img.shields.io/badge/UI-EN%20%2F%20%E4%B8%AD%E6%96%87-0A84FF?style=flat-square" alt="Bilingual UI" />
  </p>

  <p>English | <a href="./README.zh-CN.md">简体中文</a></p>
</div>

<p align="center">
  <img src="./assets/preview.svg" alt="DSH Monitor dual-view preview" width="760" />
</p>

---

## Why `dsh-mcp-monitor`?

| Pain Point | Plain `dsh` Subagent | With `dsh-mcp-monitor` |
| :--- | :--- | :--- |
| **Black-box delegation** | You can't tell whether the main agent actually called `dsh` or did it itself | Every `dsh_run` renders an inline live card with `0.1s` timer, target dir, and active provider |
| **Hidden fallbacks & quotas** | Provider rate-limits and silent fallbacks are buried in raw stdout logs | Dashboard tracks WorkBuddy CN → Qoder Global → Bailian credits and full fallback traces |
| **Accidental paid API spend** | Child processes might pick up `DEEPSEEK_API_KEY` from the host environment | Strips `DEEPSEEK_API_KEY` from every worker spawn and enforces configured free/quota providers |

## Architecture & Fallback Flow

```mermaid
flowchart LR
  AGY["Antigravity Host"] <-->|"stdio JSON-RPC + ui://monitor.html"| MCP["mcp_server.mjs"]
  MCP -->|"1st try"| WB["WorkBuddy CN"]
  WB -- rate-limited / fail --> QD["2nd try: Qoder Global"]
  QD -- fail --> BL["3rd try: Alibaba Bailian"]
  MCP -->|"Persist last 100 runs"| HIST["dsh-history.json"]
```

## Quick Start

```bash
git clone https://github.com/bendanxiaogou520/dsh-mcp-monitor.git
cd dsh-mcp-monitor
npm install
npm run build
```

Add `dsh_worker` to `~/.gemini/config/mcp_config.json` (see [`mcp_config.example.json`](./mcp_config.example.json)):

```json
{
  "mcpServers": {
    "dsh_worker": {
      "command": "node",
      "args": ["C:/path/to/dsh-mcp-monitor/mcp_server.mjs"],
      "env": {
        "DSH_WORKER_WORKSPACE": "C:/path/to/dsh-worker-sandbox",
        "DSH_FORBIDDEN_DIRS": ""
      }
    }
  }
}
```

Restart or refresh MCP servers in Antigravity — you will immediately see **DSH 监工 / DSH Monitor** in the side pane `+` menu and sidebar, and live cards on every `dsh_run`.

## Tools & Environment Variables

| Tool | Role | Visibility |
| :--- | :--- | :--- |
| `dsh_run` | Run a task in `dsh` and render live inline task card | Model + UI |
| `dsh_credits` | Query remaining credits across the 3 allowed providers | Model + UI |
| `dsh_workspace_files` | List top-level entries inside `DSH_WORKER_WORKSPACE` | Model |
| `dsh_monitor` | Open the **DSH Monitor** dashboard (`aux_pane` & `global`) | Model + UI |
| `dsh_monitor_state` | 2s polling, credit refresh, and history clear actions | App-only (`visibility: ["app"]`) |

| Variable | Description | Default |
| :--- | :--- | :--- |
| `DSH_WORKER_WORKSPACE` | Isolated sandbox directory for `dsh` | `~/dsh-worker-sandbox` |
| `DSH_FORBIDDEN_DIRS` | Semicolon-separated forbidden directory prefixes | Empty |
| `DSH_BIN` | Path to `@deepseek-ai/dsh/lib/bin.js` | Default install path |

## FAQ

- **Does `monitor.html` require external internet access?** No. `@modelcontextprotocol/ext-apps` is bundled into a single self-contained HTML file with zero external CDNs, strictly complying with Antigravity's default CSP.
- **How do I switch between English and Chinese in the UI?** It auto-detects `navigator.language`, and you can click the `EN / 中文` button in the top bar at any time.

## Contributing & License

Issues and PRs are welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md). Licensed under the [MIT License](./LICENSE).
