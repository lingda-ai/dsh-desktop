# 补丁清单（patch-package 存量）

本表由 `patches/*.patch` 直接解析生成，改动量为 unified diff 的增删行数，用于季度清理与升级评估。每次上游版本变动后重新生成本表，与上一版对比即可看出「新增了哪些补丁、哪些补丁可以撤」。

- 补丁总数：**47**
- 涉及上游包：**47**
- 净改动：**+2191 / -286** 行

## 判断口径

每个补丁只回答三个问题，答案决定去留：

1. **上游修了吗**——在上游当前 tag 的源码里搜同一处，已修则删补丁，改为升级依赖。
2. **能降级成插件吗**——宿主插件（`packages/dsh-desktop-*`）能覆盖的能力，不再占用补丁额度。
3. **在启动路径上吗**——影响启动、认证、持久化的补丁必须保留并加回归测试；只影响界面的优先撤。

## 明细

| 包 | 版本 | 文件 | + | - | 触及文件（首个） | 分级 |
|---|---|---|---|---|---|---|
| `@deepseek-ai/dsh-api-session-controller` | 0.2.3-alpha.3 | 5 | 494 | 24 | `client.js` | A｜大补丁，优先评估 |
| `@deepseek-ai/dsh-plugin-manager` | 0.2.3-alpha.3 | 3 | 315 | 60 | `index.js` | A｜大补丁，优先评估 |
| `@deepseek-ai/dsh-app-boot` | 0.2.3-alpha.3 | 4 | 269 | 27 | `index.js` | A｜大补丁，优先评估 |
| `@deepseek-ai/dsh-client-ui-agent-preset` | 0.2.3-alpha.3 | 1 | 139 | 1 | `client.js` | A｜大补丁，优先评估 |
| `@deepseek-ai/dsh-client-ui-deliverables` | 0.2.3-alpha.3 | 3 | 85 | 2 | `client.js` | A｜大补丁，优先评估 |
| `@deepseek-ai/libreoffice-kit` | 0.2.3 | 5 | 76 | 16 | `cli.js` | A｜大补丁，优先评估 |
| `@deepseek-ai/dsh-client-ui-workspace` | 0.2.3-alpha.3 | 5 | 67 | 7 | `client.js` | A｜大补丁，优先评估 |
| `@deepseek-ai/dsh-client-ui-sidebar` | 0.2.3-alpha.3 | 4 | 52 | 24 | `client.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/cordis-plugin-loader` | 1.2.0-alpha.2 | 1 | 50 | 2 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-client-ui-conversation` | 0.2.3-alpha.3 | 8 | 50 | 9 | `client.js` | A｜大补丁，优先评估 |
| `@deepseek-ai/dsh-workspace` | 0.2.3-alpha.3 | 3 | 47 | 0 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-client-ui-chat` | 0.2.3-alpha.3 | 5 | 44 | 10 | `client.js` | A｜大补丁，优先评估 |
| `@deepseek-ai/dsh-session-persistence-jsonl` | 0.2.3-alpha.3 | 1 | 38 | 4 | `index.js` | B｜中补丁，按需保留 |
| `undici` | 8.12.4 | 1 | 38 | 1 | `dispatcher1-wrapper.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-llm-pi-ai` | 0.2.3-alpha.3 | 1 | 36 | 16 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-subprocess-local` | 0.2.3-alpha.3 | 2 | 33 | 2 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-mcp-client` | 0.2.3-alpha.3 | 2 | 32 | 14 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-http-proxy` | 0.2.3-alpha.3 | 1 | 27 | 1 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-session-persistence` | 0.2.3-alpha.3 | 2 | 27 | 0 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-skill` | 0.2.3-alpha.3 | 2 | 27 | 3 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-system-prompt` | 0.2.3-alpha.3 | 2 | 27 | 2 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-client-ui-settings` | 0.2.3-alpha.3 | 1 | 25 | 1 | `slots.d.ts` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-client-modules` | 0.2.3-alpha.3 | 2 | 24 | 5 | `client.js` | B｜中补丁，按需保留 |
| `pnpm` | 10.34.5 | 1 | 23 | 1 | `pnpm.cjs` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh` | 0.2.3-alpha.3 | 4 | 18 | 1 | `bin-W6I3O0EG.js` | B｜中补丁，按需保留 |
| `node-pty` | 1.2.0-beta.15 | 2 | 17 | 4 | `unixTerminal.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-config-editor` | 0.2.3-alpha.3 | 2 | 16 | 9 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-settings` | 0.2.3-alpha.3 | 1 | 13 | 0 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-client-ui-primitives` | 0.2.3-alpha.3 | 2 | 11 | 2 | `client.js` | B｜中补丁，按需保留 |
| `sherpa-onnx-node` | 1.13.8 | 1 | 10 | 3 | `addon.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-client-file-upload` | 0.2.3-alpha.3 | 2 | 9 | 0 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-client-ui-input-trigger` | 0.2.3-alpha.3 | 4 | 9 | 1 | `client.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-client-ui-layout` | 0.2.3-alpha.3 | 3 | 8 | 2 | `client.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-client-ui-settings-general` | 0.2.3-alpha.3 | 2 | 6 | 3 | `client.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/node-addon-system` | 0.1.2 | 1 | 6 | 1 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-agent-loop` | 0.2.3-alpha.3 | 1 | 4 | 5 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-office-kit` | 0.2.3-alpha.3 | 2 | 4 | 2 | `index.js` | B｜中补丁，按需保留 |
| `@deepseek-ai/dsh-client-ui-attachment` | 0.2.3-alpha.3 | 2 | 3 | 3 | `client.js` | C｜微补丁，可上报上游或插件化 |
| `@deepseek-ai/dsh-llm-deepseek` | 0.2.3-alpha.3 | 1 | 3 | 2 | `index.js` | C｜微补丁，可上报上游或插件化 |
| `@deepseek-ai/dsh-api-remotes` | 0.2.3-alpha.3 | 1 | 2 | 2 | `client.js` | C｜微补丁，可上报上游或插件化 |
| `@deepseek-ai/dsh-client-ui-trajectory` | 0.2.3-alpha.3 | 1 | 2 | 2 | `client.js` | C｜微补丁，可上报上游或插件化 |
| `@deepseek-ai/dsh-client-shortcuts` | 0.2.3-alpha.3 | 1 | 1 | 1 | `client.js` | C｜微补丁，可上报上游或插件化 |
| `@deepseek-ai/dsh-client-ui-model-selection` | 0.2.3-alpha.3 | 1 | 1 | 1 | `client.js` | C｜微补丁，可上报上游或插件化 |
| `@deepseek-ai/dsh-client-ui-sidebar-browser` | 0.2.3-alpha.3 | 1 | 1 | 1 | `client.js` | C｜微补丁，可上报上游或插件化 |
| `@deepseek-ai/dsh-client-ui-skill` | 0.2.3-alpha.3 | 1 | 1 | 1 | `client.js` | C｜微补丁，可上报上游或插件化 |
| `@deepseek-ai/dsh-web-frontend` | 0.2.3-alpha.3 | 1 | 1 | 1 | `index-BeE8uOOg.js` | C｜微补丁，可上报上游或插件化 |
| `@earendil-works/pi-ai` | 1.3.0 | 6 | 0 | 7 | `anthropic-messages.js` | A｜大补丁，优先评估 |

## 分级汇总

- 大补丁（≥60 行或多文件）：10 个
- 中补丁：28 个
- 微补丁（≤3 行）：9 个

## 清理目标

- 一个季度清一批：每季度把 A 档里「上游已修」与「可插件化」的补丁撤掉，撤一个补一个回归用例。
- 一年内把总数压到 20 个以内；压不下去的补丁，说明能力本身应该由上游提供，写成 issue 而不是长期背补丁。
- 每次升上游版本先跑 `npm run pretest` 前必须全量 `npx patch-package`；只打单包名会静默跳过一个补丁，历史上已经踩过。
