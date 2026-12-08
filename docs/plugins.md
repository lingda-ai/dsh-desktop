# 插件矩阵

DSH Desktop 是 DeepSeek Harness 的桌面宿主，能力来自插件。本页记录灵搭（lingda-ai）在 Harness 生态里维护的一组开源插件：它们解决的是同一个问题域——**花得清楚、改得回来、出事能查**。

## 一览

| 面板 | 包名 | 解决的问题 |
|---|---|---|
| 空港 Skyport | `dsh-plugin-skyport` | 驾驶舱：今天花了多少、预算剩多少、上次改动能不能退回 |
| 账本 Ledger | `dsh-plugin-ledger` | 会话成本账本：tokens、花费、缓存命中率、预算守卫，附 `ledger_query` 工具 |
| 航油 Quota | `dsh-plugin-quota` | 周期预算与熔断：日/周/月额度，到线通知或降级模型 |
| 黑匣子 Replay | `dsh-plugin-replay` | 会话回放：时间轴、热点归因、会话对比，只记结构不记内容 |
| 机库 Vault | `dsh-plugin-vault` | 配置备份与回滚：装插件/改 profile 前拍快照，一条命令退回，凭据永不复制 |
| 塔台 Tower | `dsh-plugin-tower` | 任务塔台：工作项、依赖与交付流可视化 |
| 数据链 Hublink | `dsh-plugin-hublink` | LingPort 采集端：outbox、批量幂等写入、白名单脱敏、0600 凭据 |

元包 `dsh-plugin-skyport-kit` 一次装齐空港、黑匣子、航油、机库、账本五件。塔台偏任务管理、数据链需要显式 `hubUrl`，两者不在元包内。

## 安装

1. 在 DSH Desktop 的插件中心按包名搜索并安装（包名与仓库同名）。
2. 或在本机开发：把插件目录放进 profile 的插件路径后重启 Harness。
3. 元包同样按包名安装，安装后五个面板同时出现。

插件装在用户数据目录下的 profile 中，不写安装目录；升级桌面端不覆盖插件与配置。

## 数据与权限

- 账本、航油、黑匣子只读取会话的结构化统计，不落存会话正文。
- 机库的备份快照不含凭据文件，恢复时也不会覆盖凭据。
- 数据链只按白名单字段上报，凭据文件权限固定 0600；未配置 `hubUrl` 时拒绝启动，避免静默发到默认地址。
- 所有插件都受 Harness 权限策略约束：读文件、执行命令仍要走审批。

## 仓库

- `https://github.com/lingda-ai/dsh-plugin-skyport`
- `https://github.com/lingda-ai/dsh-plugin-ledger`
- `https://github.com/lingda-ai/dsh-plugin-quota`
- `https://github.com/lingda-ai/dsh-plugin-replay`
- `https://github.com/lingda-ai/dsh-plugin-vault`
- `https://github.com/lingda-ai/dsh-plugin-tower`
- `https://github.com/lingda-ai/dsh-plugin-hublink`
- `https://github.com/lingda-ai/dsh-plugin-skyport-kit`

## 许可

各插件仓库独立声明许可证，以各自仓库为准；本仓库的 MIT 许可不覆盖插件代码。
