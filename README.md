# dsh-mcp-monitor

English | [简体中文](./README.zh-CN.md)

> Turn local **DeepSeek Harness (`dsh`)** headless runs into a **native Antigravity MCP App (SEP-1865)**: live Apple iOS HIG task cards inline in chat, plus a real-time **DSH Monitor** dashboard in the side pane and sidebar.

## Why Build This?

When your main AI coding agent delegates work to a local `dsh` subagent, execution is normally a black box — you can't easily tell whether `dsh` was actually invoked, which provider is currently running, or how long it took. This MCP server surfaces every run live inside Antigravity using MCP App `ui://` resources and `@modelcontextprotocol/ext-apps`.

## Features

- **Inline Live Task Cards**: Calling `dsh_run` immediately renders a pulsing status card with task summary, target workspace, fallback chain (`WorkBuddy CN → Qoder Global → Bailian`), and a live `0.1s` timer; once finished, it shows the winning provider, model, duration, and collapsible prompt/output logs.
- **Side Pane & Sidebar Dashboard (`dsh_monitor`)**: Registers `aux_pane` and `global` entrypoints with 2s auto-polling for active runs, today/total stats, live provider credit refresh, and persistent history (`dsh-history.json`, up to 100 entries).
- **3-Tier Provider Fallback & Key Isolation**: Automatically falls back across `WorkBuddy CN -> Qoder Global -> Alibaba Cloud Bailian` while stripping `DEEPSEEK_API_KEY` from the child environment so paid official credits are never touched.
- **Apple iOS HIG Bilingual UI**: Default light mode (`#F2F2F7` + borderless `#FFFFFF` cards + `#007AFF`), manual Light/Dark toggle, and automatic `EN / 中文` language detection + one-click switch in the top bar.

## Directory Structure

```text
dsh-mcp-monitor/
├── mcp_server.mjs           # MCP stdio server (Tools + ui:// resource + history persistence)
├── run_dsh.mjs              # dsh headless runner & 3-tier fallback engine
├── ui/
│   ├── app.js               # Bilingual MCP App frontend (@modelcontextprotocol/ext-apps)
│   ├── template.html        # Single-file Apple HIG HTML/CSS shell
│   └── build.mjs            # esbuild single-file bundler
├── monitor.html             # Prebuilt self-contained MCP App UI
├── patch-workbuddy.yml      # dsh model patch: WorkBuddy CN
├── patch-qoder-global.yml   # dsh model patch: Qoder Global
├── patch-bailian.yml        # dsh model patch: Alibaba Cloud Bailian
├── mcp_config.example.json  # Sample Antigravity mcp_config.json entry
├── package.json
├── .gitignore
├── LICENSE
├── README.md
└── README.zh-CN.md
```

## Quick Start

### 1. Install Dependencies & Build UI

Requires Node.js >= 20 and local `@deepseek-ai/dsh` CLI:

```bash
npm install
npm run build
```

### 2. Configure `mcp_config.json`

Add the server to `~/.gemini/config/mcp_config.json` (see `mcp_config.example.json`):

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

### 3. Environment Variables & Tools

| Variable | Description | Default |
| :--- | :--- | :--- |
| `DSH_WORKER_WORKSPACE` | Isolated sandbox directory for `dsh` | `~/dsh-worker-sandbox` |
| `DSH_FORBIDDEN_DIRS` | Semicolon-separated forbidden directory prefixes | Empty |
| `DSH_BIN` | Absolute path to `@deepseek-ai/dsh/lib/bin.js` | Default install path |

Exposed tools: `dsh_run` (execute task + live card), `dsh_credits` (query provider credits), `dsh_workspace_files` (list sandbox files), `dsh_monitor` (open dashboard), `dsh_monitor_state` (app-only polling/credit refresh/history clear).

## License

[MIT License](./LICENSE)
