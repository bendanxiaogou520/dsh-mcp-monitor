<div align="center">
  <img src="./assets/logo.svg" alt="dsh-mcp-monitor logo" width="96" height="96" />
  <h1>dsh-mcp-monitor</h1>
  <p><b>Antigravity 原生 MCP App（SEP-1865）「DSH 监工」面板与三通道无头桥接</b></p>
  <p>聊天内嵌实时计时卡片 · 分屏与侧边栏总看板 · 中英双语切换 · 硬隔离官方付费密钥</p>

  <p>
    <a href="https://github.com/bendanxiaogou520/dsh-mcp-monitor/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/bendanxiaogou520/dsh-mcp-monitor/ci.yml?style=flat-square&logo=githubactions&logoColor=white&label=CI" alt="CI Status" /></a>
    <a href="https://github.com/bendanxiaogou520/dsh-mcp-monitor/stargazers"><img src="https://img.shields.io/github/stars/bendanxiaogou520/=flat-square&logo=github" alt="GitHub Stars" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-007AFF?style=flat-square" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/MCP%20App-SEP--1865-34C759?style=flat-square" alt="MCP App SEP-1865" />
    <img src="https://img.shields.io/badge/Node.js-%3E%3D20-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js >= 20" />
    <img src="https://img.shields.io/badge/UI-EN%20%2F%20%E4%B8%AD%E6%96%87-0A84FF?style=flat-square" alt="Bilingual UI" />
  </p>

  <p>简体中文 | <a href="./README.en.md">English</a></p>
</div>

<p align="center">
  <img src="./assets/preview.svg" alt="DSH 监工双视图预览" width="760" />
</p>

---

## 为什么做 `dsh-mcp-monitor`？

| 痛点 | 普通 `dsh` 调用 | 装上 `dsh-mcp-monitor` |
| :--- | :--- | :--- |
| **黑盒不可见** | 看不出主 Agent 到底有没有调用 `dsh` 子代理 | 每次 `dsh_run` 直接在聊天区亮出呼吸蓝点 + `0.1s` 实时计时卡片 |
| **降级与积分不透明** | 通道限流、自动降级和耗时全埋在原始日志里 | 总看板每 2 秒自动巡检，一键刷新三通道余量与近 100 条历史 |
| **误烧自费余额** | 子进程可能继承环境里的 `DEEPSEEK_API_KEY` | 启动子进程前强行剔除官方付费密钥，只走配额/免费三通道 |

## 架构与三段降级流程

```mermaid
flowchart LR
  AGY["Antigravity 宿主"] <-->|"stdio JSON-RPC + ui://monitor.html"| MCP["mcp_server.mjs"]
  MCP -->|"首选"| WB["WorkBuddy 国内版"]
  WB -- 限流/失败 --> QD["备选一: Qoder Global"]
  QD -- 失败 --> BL["备选二: 阿里云百炼"]
  MCP -->|"持久化近 100 条"| HIST["dsh-history.json"]
```

## 快速开始

```bash
git clone https://github.com/bendanxiaogou520/dsh-mcp-monitor.git
cd dsh-mcp-monitor
npm install
npm run build
```

将配置加入 `~/.gemini/config/mcp_config.json`（参见 [`mcp_config.example.json`](./mcp_config.example.json)）：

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

在 Antigravity 里刷新 MCP 服务后，右侧分屏 `+` 菜单和左侧边栏就会出现 **「DSH 监工」** 入口，调用 `dsh_run` 时聊天区同步亮卡。

## 工具与环境变量说明

| 工具 | 作用 | 可见范围 |
| :--- | :--- | :--- |
| `dsh_run` | 在 `dsh` 沙盒执行任务并渲染实时卡片 | 模型 + UI |
| `dsh_credits` | 查询三通道剩余积分与密钥就绪状态 | 模型 + UI |
| `dsh_workspace_files` | 列出 `DSH_WORKER_WORKSPACE` 顶层文件 | 模型 |
| `dsh_monitor` | 打开「DSH 监工」总看板（分屏 & 侧边栏入口） | 模型 + UI |
| `dsh_monitor_state` | 2 秒轮询、刷新积分、清空历史 | 仅 App 可调 |

| 环境变量 | 说明 | 默认值 |
| :--- | :--- | :--- |
| `DSH_WORKER_WORKSPACE` | `dsh` 专属隔离工作区路径 | `~/dsh-worker-sandbox` |
| `DSH_FORBIDDEN_DIRS` | 禁止 `dsh` 进入的目录前缀（`;` 分隔） | 空 |
| `DSH_BIN` | 本地 `@deepseek-ai/dsh/lib/bin.js` 路径 | 默认安装路径 |

## 常见问题

- **面板会发外部网络请求吗？** 不会，`@modelcontextprotocol/ext-apps` 已完整打进单文件 `monitor.html`，零外链依赖，严格符合 Antigravity 默认 CSP。
- **怎么切换面板语言？** 默认随系统语言自动选择，顶栏右侧随时可点 **`EN / 中文`** 一键切换。

## 参与贡献与许可证

欢迎提 Issue 或 PR，参见 [CONTRIBUTING.md](./CONTRIBUTING.md)。基于 [MIT License](./LICENSE) 开源。
