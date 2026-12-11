# dsh-mcp-monitor（DSH 监工）

[English](./README.md) | 简体中文

> 把 **DeepSeek Harness (`dsh`)** 无头子代理封装成 **Antigravity 原生 MCP App**：调用时聊天区直接亮出 Apple iOS HIG 实时计时卡片，右侧分屏与左侧边栏随时点开「DSH 监工」总看板。
> **DSH Monitor** — Antigravity native MCP App (SEP-1865) dashboard & 3-tier provider fallback bridge for DeepSeek Harness.

## 为什么做它

主 Agent 调度本地 `dsh` 当子代理时，过程往往是黑盒——到底有没有真正调用、当前走到哪条通道、耗时多少、历史跑过什么，都不够直观。这个服务基于 Antigravity 原生 MCP App（`ui://` 资源 + `@modelcontextprotocol/ext-apps`）把每次调度直接可视化。

## 核心特性

- **聊天内嵌实时任务卡片**：调用 `dsh_run` 时立即显示呼吸蓝点、任务摘要、目标目录与 `0.1s` 实时计时器；结束后展示命中通道、模型名、耗时与可折叠的指令/返回全文。
- **侧边栏 & 分屏总看板（`dsh_monitor`）**：自动注册 `aux_pane` 与 `global` 入口，每 2 秒轮询运行中任务，展示今日/累计统计、三通道积分刷新与近 100 条本地持久化历史（`dsh-history.json`）。
- **三段式通道自动降级**：按 `WorkBuddy 国内版 → Qoder Global → 阿里云百炼` 依次兜底尝试，并在子进程环境中显式剔除 `DEEPSEEK_API_KEY`，防止误耗官方自费余额。
- **Apple iOS HIG 极简视觉**：默认浅色分组卡片（`#F2F2F7` + 纯白无边框卡片 + `#007AFF`），右上角支持手动浅/深色切换，单文件打包 `monitor.html` 满足严格 CSP。

## 目录结构

```text
dsh-mcp-monitor/
├── mcp_server.mjs           # MCP stdio 服务端（Tools + ui:// 资源 + 历史持久化）
├── run_dsh.mjs              # dsh 无头调用与三通道降级引擎
├── ui/
│   ├── app.js               # 基于 @modelcontextprotocol/ext-apps 的前端交互逻辑
│   ├── template.html        # 单文件 Apple HIG 样式骨架
│   └── build.mjs            # esbuild 单文件打包脚本
├── monitor.html             # 已构建的单文件 MCP App 页面
├── patch-workbuddy.yml      # dsh 模型补丁：WorkBuddy 国内版
├── patch-qoder-global.yml   # dsh 模型补丁：Qoder Global
├── patch-bailian.yml        # dsh 模型补丁：阿里云百炼
├── mcp_config.example.json  # Antigravity mcp_config.json 示例
├── package.json
├── .gitignore
├── LICENSE
└── README.md
```

## 快速开始

### 1. 安装依赖并构建前端

要求 Node.js >= 20，以及本机已安装 `@deepseek-ai/dsh` 运行环境：

```bash
npm install
npm run build
```

### 2. 配置 Antigravity `mcp_config.json`

参考 `mcp_config.example.json` 添加 MCP 服务：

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

### 3. 可用环境变量与工具说明

| 环境变量 | 说明 | 默认值 |
| :--- | :--- | :--- |
| `DSH_WORKER_WORKSPACE` | `dsh` 默认隔离工作目录 | `~/dsh-worker-sandbox` |
| `DSH_FORBIDDEN_DIRS` | 禁止 `dsh` 进入的目录前缀列表（用 `;` 分隔） | 空 |
| `DSH_BIN` | 本地 `@deepseek-ai/dsh/lib/bin.js` 绝对路径 | 默认安装路径 |

提供工具：`dsh_run`（派发任务并渲染卡片）、`dsh_credits`（查三通道积分）、`dsh_workspace_files`（列出隔离区文件）、`dsh_monitor`（打开监工总看板）、`dsh_monitor_state`（App 内部轮询/刷新积分/清空历史）。

## 许可证

[MIT License](./LICENSE)
