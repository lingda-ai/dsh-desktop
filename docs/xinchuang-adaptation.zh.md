# 信创环境适配评估（DSH Desktop）

评估对象：`lingda-ai/dsh-desktop` `main@f9bbb94`（v0.12.1）。本文只写代码里能验证的事实与由此推出的工作量，不含未实测的结论。

## 一、结论

**能支持，但不能「直接装」，要分三档做。**

| 档 | 目标环境 | 现状 | 结论 |
|---|---|---|---|
| A | 海光 / 兆芯（x86_64）+ 麒麟 V10 / 统信 UOS | 打包目标就是 `linux-x64` deb，代码路径已存在 | **1–2 周可出兼容包**，主要风险是 glibc 与沙箱能力需实测 |
| B | 鲲鹏 / 飞腾（arm64）+ 麒麟 / UOS | 构建白名单**直接拒绝** arm64 Linux；Office 运行时没有 arm64 资产 | **2–8 周**，取决于是否砍掉 Office/PPT |
| C | 龙芯 loongarch64 | Electron 无官方构建 | **不建议投入**，除非换壳方案 |

## 二、现状事实（可核对）

1. **平台是硬白名单**：`scripts/release/runtime-requirements.cjs:9` 只接受 `darwin-arm64 / darwin-x64 / linux-x64 / win32-x64`，其余直接 `throw new Error('Unsupported runtime target')`。
2. **Office / PPT 运行时只有 x64**：`scripts/office-runtime/lock.json` 的 `targets` 是 `linux-x64 / win-x64 / mac-arm64 / mac-x64`，没有 `linux-arm64`。
3. **Linux 只出 deb，且只有 x64**：`package.json` 的 `build.linux.target` 是 `deb` + `arch:["x64"]`。
4. **Linux 没有应用内更新**：`src/shared/desktop-platform.ts` 里 linux 的 `officialUpdates: false`。对信创客户反而是好事（内网离线更新），但必须在交付文档里写明升级方式。
5. **Linux 沙箱依赖 bwrap / Landlock**：`docs/landlock-asar-patch.md` 明确写了「bwrap 不可用时 Landlock fallback」，且「不得用测试代替内核隔离验收」。Landlock 需要较新内核，麒麟 V10 常见 4.19 内核，**这一项必须真机实测**，不支持时只能降级到 Safe Mode 策略。
6. **语音引擎覆盖层只认 Linux x64 ELF**：`scripts/release/sherpa-linux-overlay.cjs` 会校验 ELF 机器类型，arm64 打包会直接抛错。
7. **无遥测、无境外回传**：`src/main/shell/product-patch.ts` 关闭 `desktop-product-telemetry` 与 `product-analytics`，三平台 `officialDiagnostics: false`。这是信创准入的硬加分项，已有。
8. **cloudflared 已有 linux-arm64 资产**：`src/main/mobile/cloudflared-tunnel.ts` 里已列出 arm64 目标，arm64 路线在这项上不缺件。

## 三、A 档：x86_64 信创兼容包（1–2 周）

不需要改架构，只需要在真机上把四件事验掉：

1. **glibc 实测**：麒麟 V10 / UOS 20 的 glibc 版本普遍低于主流发行版，Electron 45 的二进制对 glibc 有下限要求。先装一次，起不来就是这一条，处理方式只有降 Electron 大版本或改用系统自带运行时，属于构建层决策。
2. **deb 依赖**：确认 `libgtk-3-0`、`libnss3`、`libasound2` 等在麒麟/UOS 仓库里可装，缺的写进安装说明或内联。
3. **沙箱降级路径**：Landlock 探测失败时，`bash-sandbox` 是否能干净降级、Safe Mode 是否可用、Agent 执行命令是否仍受目录边界约束。这条必须真机跑一遍，不能只看测试。
4. **离线安装**：安装包不联网也要能起；Profile 的 pnpm 商店要能离线解析预置插件。

产出：一个 `dsh-desktop-linux-x64-*-xinchang.deb`，一份《信创环境安装与已知限制》，一张真机验收表。

## 四、B 档：arm64（鲲鹏 / 飞腾）

硬门禁不改，arm64 连构建都进不去，所以先做**能力表改造**：

- 把 `runtime-requirements.cjs` 的白名单换成能力矩阵：`linux-arm64` 允许构建，但 `office:false`、`ppt:false`、`sherpa:false`、`cua:false`。
- 让 `office-runtime`、`sherpa-linux-overlay`、`asarUnpack` 按能力表裁剪，而不是按平台硬断言。这样 arm64 是「掉能力」，不是「构建炸」。
- 补齐 arm64 原生件：Electron linux-arm64 官方有；`node-pty`、`koffi`、`landlock-run` 需 arm64 预编译；`sherpa-onnx` 有 linux-aarch64 预编译但需按现有 `rebuild-sherpa-linux.mjs` 的校验思路另做一套 arm64 覆盖层。

两种交付粒度：

| 粒度 | 内容 | 工期 |
|---|---|---|
| B1 精简版 | 无 Office / PPT / 语音，只有 Agent + 面板 + 插件 | 约 2 周 |
| B2 完整版 | 自制 arm64 Office 运行时（Python + LibreOffice + wheels 全部重出） | 4–8 周，且要长期维护两套运行时 |

建议先出 B1。信创客户里用 Office 自动化的比例远低于用 Agent 对话与文档处理的比例。

## 五、C 档：龙芯 loongarch64

Electron 无官方 loongarch 构建，社区 fork 存在但不稳定，`node-pty`/`koffi`/`sherpa` 全链路要重编。投入产出比不成立。若客户强制要求，只能走「服务端渲染 + 国产浏览器壳」的另一套架构，那是新产品，不是本仓的适配。

## 六、信创合规清单（产品侧，与 CPU 无关）

| 要求 | 现状 | 要做的事 |
|---|---|---|
| 无遥测、数据不出境 | 已满足（遥测与分析均关闭） | 交付时给出代码位置作为证据 |
| 离线安装与升级 | 部分满足（Linux 无自动更新） | 写清离线升级包与回滚步骤 |
| 代码签名 | Windows 侧正在去上游主体（另见 release-runbook） | 信创环境建议改国产 UKey（PKCS#11），与现有 Jsign 流程并存 |
| 国密（密评） | 未满足 | 优先用**前置国密网关**，不改 Chromium 的 TLS；确需端到端国密才做 BoringSSL 改造（成本极高） |
| 等保 / 审计 | 部分满足（日志已做 token 脱敏、有审计与回放面板） | 补操作审计留存策略与导出 |
| SBOM | 未提供 | 加 CycloneDX 输出，`npm sbom` 或 syft 均可 |
| 补丁可控 | 已登记（`docs/patch-inventory.md`） | 交付时作为「源码可控」证据附上 |
| 适配认证 | 未做 | 麒麟 / 统信适配认证按各自流程提交测试报告 |

## 七、建议的推进顺序

1. 先做 A 档真机验证（麒麟 V10 + UOS 各一台，x86_64），**这一步决定后面所有投入是否值得**——glibc 与沙箱两条不过，arm64 也不用谈。
2. A 档通过后改能力表（B 档前置），把 `linux-arm64` 从「拒绝」变成「允许但裁剪」。
3. B1 精简版 arm64 包立项；B2 完整版只在有明确付费客户时启动。
4. 国密一律先给网关方案，不立项改 TLS。
5. C 档不立项。

## 八、一句话

**信创不是「支不支持」的问题，是「按哪一档交付」的问题。** x86_64 兼容包几乎是免费的，arm64 需要一次构建体系改造，loongarch 不值得。
