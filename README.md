# 灵坞 Lingda Dock

跨平台桌面 Agent 客户端：基于 DeepSeek Harness 运行时，装完即用。

> 灵坞是灵搭（Lingda）基于 DeepSeek Harness 构建的独立桌面应用，与深度求索不存在隶属、合作、授权或背书关系。"DeepSeek Harness" 为深度求索公司注册商标，此处仅用于说明技术来源与兼容性。

## 是什么

灵坞是 DeepSeek Harness 的桌面宿主。Harness 提供完整的智能体运行时（模型、工具、会话、沙箱、调度、插件），灵坞负责把它做成一个可直接安装、可直接使用的桌面应用：启动时自动拉起本地 Harness 实例，管理端口与进程生命周期，打开即进入完整界面。

- 不需要单独安装 Node 或命令行工具。
- 数据独立于安装目录存放，升级不会丢失配置与会话。
- 界面与运行时分离：桌面端只做宿主，Agent 能力仍由 Harness 及其插件提供。

## 基础能力

### 一键安装与运行

下载安装即完成部署。应用启动时自动启动本地 Harness 实例，负责端口分配、进程存活与退出清理。

### 模型接入

内置主流模型服务商的配置入口：选择服务商、填入 API Key，路由与模型列表自动生成，无需手填模型 ID。支持 OpenAI 兼容端点。密钥只写入本地凭据存储。

### 插件体系

沿用 Harness 的插件机制：模型、工具、技能、会话、沙箱、调度、界面都可以插件形式替换或扩展。可在插件中心浏览、安装、启停插件，也可以导入本地开发的插件。

### 会话与工作区

- 会话、设置与凭据保存在本机用户数据目录，应用升级不覆盖。
- 支持选择工作区目录；Agent 在工作区内读写文件、执行命令。
- 权限策略约束敏感操作，需要审批时界面会先询问。

### 本地数据与安全边界

- 会话与配置保存在本机用户数据目录。
- 渲染进程启用沙箱与上下文隔离，不向页面暴露文件系统或原生接口。
- 外部链接交由系统浏览器打开。
- Agent 的文件与命令操作受权限策略约束；请只安装可信来源的插件。

## 灵搭插件矩阵

DSH Desktop 本身只负责宿主，真正的能力来自插件。灵搭（lingda-ai）在 DeepSeek Harness 生态里开源了一组面向「成本、恢复、观测」的插件，均已收录在 DSH 插件目录中，可按包名在插件中心安装或直接导入本地包。

| 插件 | 包名 | 作用 |
|---|---|---|
| 账本 | `dsh-plugin-ledger` | 会话成本账本：侧边栏实时显示本次会话的 tokens、花费、缓存命中率与预算守卫，并提供 `ledger_query` 工具供 Agent 自查 |
| 航油 | `dsh-plugin-quota` | 周期预算与熔断：按日/周/月给 Agent 花费设额度，到线后通知或自动降级模型 |
| 黑匣子 | `dsh-plugin-replay` | 会话回放：时间轴、热点归因、会话对比；只记结构不记内容 |
| 机库 | `dsh-plugin-vault` | 配置备份与回滚：装插件、改 profile 前自动拍快照，改坏了用一条命令退回；凭据永不复制 |
| 空港 | `dsh-plugin-skyport` | 驾驶舱：一屏看清今天花了多少、预算还剩多少、上次改动能不能退回 |
| 塔台 | `dsh-plugin-tower` | 任务塔台：把工作项、依赖关系与交付流可视化 |
| 数据链 | `dsh-plugin-hublink` | LingPort 采集端：outbox、批量幂等写入、白名单脱敏、0600 凭据 |

如果只想用面板而不想逐个装，可以直接装元包：

```
dsh-plugin-skyport-kit
```

元包一次装齐空港、黑匣子、航油、机库、账本五个面板。塔台与数据链不在元包内：塔台偏任务管理，数据链需要显式配置 `hubUrl`，缺配置会拒绝启动。

### 装完能看到什么

装完元包后，界面多出五个面板，分布在四个位置，不需要额外开窗口。

![插件面板在界面里的位置](https://cdn.jsdelivr.net/gh/lingda-ai/dsh-desktop@main/docs/assets/plugin-panel-map.png)

> 上图是桌面端的布局示意，用来看清每个面板落在哪。web profile 下五个面板都在右栏，可以并存多个 tab。

| 位置 | 面板 | 第一眼看到的东西 |
|---|---|---|
| 侧边栏 | 账本 | 本次会话累计 tokens、折算花费、缓存命中率；接近预算时变色 |
| 侧边栏 | 航油 | 今日 / 本周 / 本月额度的剩余比例，以及是否已触发熔断降级 |
| 主区域 | 空港 | 一张总览卡：花费、预算、最近一次改动的可回滚状态 |
| 任务详情 | 黑匣子 | 一条时间轴，标出最耗时的步骤；可切换到两个会话做对比 |
| 设置 | 机库 | 快照列表，每条带时间与改动摘要，点一下即可回滚 |

没有装任何插件时，DSH Desktop 就是一个干净的桌面宿主；装了插件才长出这些区域，卸载后界面回到原样。

### 真的装上跑一遍

以下不是示意图，是在一台 Linux 机器上装完、真发会话、真花钱之后的截图。宿主是 DeepSeek Harness `0.2.3-alpha.3` 的 `web` profile，插件是 `@lingda-ai/dsh-plugin-skyport-kit@0.1.1`，模型 `DeepSeek-V4.1-Flash`。桌面端与它是同一套宿主、同一份插件。

右栏展开后的五个入口：

![右栏里的五个面板入口](https://cdn.jsdelivr.net/gh/lingda-ai/dsh-desktop@main/docs/assets/panel-rail.png)

<table>
<tr>
<td width="50%"><img src="https://cdn.jsdelivr.net/gh/lingda-ai/dsh-desktop@main/docs/assets/panel-ledger.png" width="360"><br><sub>账本：2 次调用 ¥0.0124，缓存命中 11,776 tok 占输入 50%，省下 ¥0.0115</sub></td>
<td width="50%"><img src="https://cdn.jsdelivr.net/gh/lingda-ai/dsh-desktop@main/docs/assets/panel-skyport.png" width="360"><br><sub>空港：今日 5 个会话、¥0.0124、预算用掉 0.2%，三个站点全 online</sub></td>
</tr>
<tr>
<td><img src="https://cdn.jsdelivr.net/gh/lingda-ai/dsh-desktop@main/docs/assets/panel-fuel.png" width="360"><br><sub>航油：本周期已用 ¥0.0488 / ¥20.00，到线策略是降级到 v4-flash</sub></td>
<td><img src="https://cdn.jsdelivr.net/gh/lingda-ai/dsh-desktop@main/docs/assets/panel-blackbox.png" width="360"><br><sub>黑匣子：2 步的逐步成本，最贵一步 ¥0.0119，只记结构不记内容</sub></td>
</tr>
<tr>
<td><img src="https://cdn.jsdelivr.net/gh/lingda-ai/dsh-desktop@main/docs/assets/panel-hangar.png" width="360"><br><sub>机库：54 文件 / 71.1KB 快照，状态 intact，附一条可直接复制的回滚命令</sub></td>
<td><b>安装、验证、踩坑的完整记录</b><br><br>含四条实测结论：凭据 <code>refs</code> 存的是密钥本身而非指针；账号侧鉴权不是 401 的根因（实测可共存）；面板入口在右栏 tab 条；价格表不认识新模型时会「有花费、无金额」。<br><br><a href="docs/verified-install.md">docs/verified-install.md</a></td>
</tr>
</table>

账本还会向模型注册一个 `ledger_query` 工具，会话里可以直接问自己花了多少 —— 实测返回：

```
成本：0.004270 CNY
Token：input 2715 / output 322 / cacheRead 45568 / cacheWrite 0
```

### 插件从哪来、装到哪

- 插件与桌面端解耦：同一份插件既能在 DSH Desktop 里跑，也能在纯 CLI 的 Harness 里跑。
- 插件默认落在本机用户数据目录下的 profile 里，不写入安装目录，升级桌面端不会丢。
- 只安装可信来源的插件。插件可以读写工作区文件、执行命令，能力边界由 Harness 的权限策略约束。

### 平台支持

| 平台 | 分发形式 | 状态 |
|---|---|---|
| macOS Apple Silicon | DMG / ZIP（构建配置已就绪） | 待发布（尚无正式安装包） |
| macOS Intel | DMG / ZIP（构建配置已就绪） | 待发布（尚无正式安装包） |
| Windows x64 | NSIS 安装包（构建配置已就绪） | 待发布（尚无正式安装包） |
| Linux x64 | deb（仅开发构建） | 实验性 |
| HarmonyOS PC（2in1） | HAP | 适配中，见 `apps/ohos` |

> 当前仓库没有任何 Release，安装包尚未产出；上表只描述构建配置状态，不代表已发布可用。

### 能力边界

不同平台能力不完全一致，请按实际需要选择：

| 能力 | macOS / Windows | HarmonyOS PC |
|---|---|---|
| 会话、工具、插件、工作台 | 支持 | 支持 |
| 成本与可观测面板（账本 / 航油 / 空港） | 支持 | 支持 |
| 会话来路回放与配置回滚（黑匣子 / 机库） | 支持 | 支持 |
| Office 三件套 / PPT 生成 | 支持 | 不提供 |
| Computer Use（操控其他窗口） | 支持 | 不提供 |
| 本地终端命令 | 支持 | 不提供 |

Harness 包含目标平台的原生依赖，因此每个安装包都在对应操作系统与架构上构建。

## 用户群

装不上、想聊两句、要内测，都从这里进。

- 微信搜一搜公众号 **「林正深研」**（ID `linzhengview`），关注后回复 **「群」** 拿入群方式。公众号码是静态码，不会过期，仓库这边不用跟着换图。
- 用法问题请开 [Discussions](https://github.com/lingda-ai/dsh-desktop/discussions)。能被搜到，后来的人不用重复问。
- 只想看装完是什么样：见 [安装实录](docs/verified-install.md)。

<img src="https://cdn.jsdelivr.net/gh/lingda-ai/dsh-desktop@main/docs/assets/wechat-official-account.png" width="200" alt="林正深研 公众号">

## 开发与架构

工程说明见 `docs/`：

- `docs/development.md` — 本地环境、验证、补丁维护与原生平台打包
- `docs/architecture.md` — 启动流程、持久化数据、安全边界、故障恢复与更新

提交修改前请运行 `npm test`、`npm run typecheck` 与 `npm run build`，并实际操作受影响的应用流程。请勿在 Issue、日志、截图或测试数据中提交真实 API Key。

## 许可证

本项目采用 MIT License。上游代码与第三方依赖仍遵循各自许可证，版权与许可声明保留在 `LICENSE` 与 `THIRD_PARTY_NOTICES.md` 中。
