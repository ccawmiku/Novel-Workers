# Workers Chat · 在线 AI

运行在 Cloudflare Workers 上的单用户文本聊天应用。使用自备的 OpenAI 兼容服务商，管理同一对话的不同分支，执行写作辅助任务，并可按需在关闭页面后继续后台生成。

- 在浏览器中编辑和分支消息，比较独立对话窗口，管理分组、归档和回收站。
- 管理服务商与模型，可选 Worker 后台生成或浏览器直连。先保存服务商，再手动获取模型并启用要使用的模型。
- 支持补充提问、写前分析、追问建议、重写提示和摘要。正文样式与字数要求在当前聊天中使用。[插件说明](docs/PLUGINS.md)
- 聊天可按当前路线导出 Markdown，也可导出完整消息树 JSON。设置备份单独管理，默认排除服务商 API Key。[备份和恢复](docs/DEPLOYMENT.md#恢复)

## 本地运行

需要 Node.js 22.18 或更新版本。CI 使用 Node.js 24。

```sh
npm ci
npm run dev:init
npm run dev
```

生产环境通过 Cloudflare Access 登录；API 会验证 Access 签名。普通本地开发环境不能直接伪造生产 Access 令牌，自动化测试使用隔离的模拟签名。`dev:init` 生成本地 `.dev.vars` 并应用待执行的 D1 迁移；数据库状态保存在 `.cloudflare/state/v3`。浏览器测试会写入本地聊天和配置，使用单独的测试检出可保留现有开发数据。

## 架构与部署

React、TypeScript 和 Vite 负责界面。Worker 提供 `/api/*`，D1 保存聊天、设置和任务记录，`Progress` Durable Object 协调进度，`Generation` 和 `TitleGeneration` Workflows 处理生成和标题后台任务。

[cloudflare.config.ts](cloudflare.config.ts) 声明 Worker 和绑定，[database.config.ts](database.config.ts) 指定 D1，[migrations/](migrations/) 保存按序迁移。部署使用项目锁定的 `cf` CLI。首次部署、已有环境升级和迁移按[部署指南](docs/DEPLOYMENT.md)执行，沿用现有 D1 身份并先核对尚未应用的迁移。

| Worker Secret | 用途 |
| --- | --- |
| `PASSWORD_HASH`、`RECOVERY_HASH` | 旧密码散列仅用于查看或导出服务商密钥时的二次确认；不用于站点登录。 |
| `ENCRYPTION_KEY` | 加密服务商凭据。恢复数据时保留原密钥。 |
| `CF_ANALYTICS_TOKEN`、`CF_ANALYTICS_ACCOUNT_ID` | 可选账号级额度面板的只读查询配置。 |

现有部署应保留原密码散列和加密密钥，以免影响敏感密钥确认或已有数据。上游连通性脚本使用 `UPSTREAM_BASE_URL`、`UPSTREAM_API_KEY`、`TEST_OPENAI_MODEL`。这些变量的用途和运行时 Worker secrets 分别见 [.env.example](.env.example) 与部署指南。

## 开发与验证

```sh
npm run check
npx playwright install chromium webkit
npm run test:browser
python -m unittest discover -s tests -p '*_test.py'
npm run deploy:dry
```

`npm run check` 运行类型检查、Svelte 组件检查、Vitest 与生产构建。Vitest 覆盖本地 workerd、D1、Durable Objects 和 Workflows。Playwright 包含 Chromium 和 WebKit 手机视口。线上验收范围见 [验收检查](docs/ACCEPTANCE.md) 和 [生产验证记录](docs/PRODUCTION.md)。

- [项目规格](SPEC.md) · [工程约束](AGENTS.md) · [维护状态](docs/PROGRESS.md)
- [插件上下文](docs/PLUGIN_CONTEXT.md) · [双窗口对比](docs/CACHE_COMPARISON.md) · [运行时依据](docs/RUNTIME.md)
- OpenWebUI、Svelte Flow 等组件的来源和许可见 [第三方说明](docs/THIRD_PARTY.md)。
