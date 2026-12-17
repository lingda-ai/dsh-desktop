# 鸿蒙 HAP 构建实录（macOS + DevEco）

本文件不是官方文档的复述，而是在这台 Mac 上真机跑通一次 `assembleHap` 后，把踩到的坑按顺序记下来。
照此执行，从零到 `BUILD SUCCESSFUL` 约 5 分钟。

## 0. 环境事实（本机实测）

| 项 | 值 |
|---|---|
| DevEco Studio | `/Applications/DevEco-Studio.app`（内置 SDK 6.1.1 / API 24） |
| SDK 根 | `/Applications/DevEco-Studio.app/Contents/sdk` |
| hvigor | `Contents/tools/hvigor`，版本 6.24.4（随 IDE 分发，公共 npm 没有） |
| node | `Contents/tools/node/bin/node` |
| 实测产物 | `entry-default-unsigned.hap`，1.3 MB，构建 23.6 s |

## 1. 四个必踩的坑

### 坑 1：`ERR_PNPM_FETCH_404 @ohos/hvigor-ohos-plugin`

hvigor 启动时会按 `hvigor-config.json5` 的 `dependencies` 去 npm 装插件，而 `@ohos/*` 不在公共源。

修法：直接指向 IDE 内置包，离线可用。

```json5
{
  "modelVersion": "6.1.1",
  "dependencies": {
    "@ohos/hvigor-ohos-plugin": "file:/Applications/DevEco-Studio.app/Contents/tools/hvigor/hvigor-ohos-plugin"
  }
}
```

### 坑 2：`00303024 项目结构需要升级`

hvigor 6 要求 `modelVersion`，且 **`hvigor/hvigor-config.json5` 与根 `oh-package.json5` 两处必须写成同一个值**，否则报 `INCONSISTENT_MODEL_VERSION`。取值范围是 `[5.0.0, 当前 SDK 平台版本]`，本机为 `6.1.1`。

### 坑 3：`propertyName: hvigorVersion must be valid`

旧写法 `hvigorVersion` 已从 schema 移除，保留会直接 schema 校验失败。

### 坑 4：`00303218 user_grant 权限缺 reason`

`ohos.permission.READ_PASTEBOARD` 属用户授权权限，`module.json5` 里必须带 `reason` 与 `usedScene`，且 `reason` 用字符串资源：

```json5
{
  "name": "ohos.permission.READ_PASTEBOARD",
  "reason": "$string:pasteboard_reason",
  "usedScene": { "abilities": ["EntryAbility"], "when": "inuse" }
}
```

## 2. 版本策略（重要）

本机只装了 API 24 的 SDK，但工程可以声明更低的最低版本，实测 **`compatibleSdkVersion` 与 `targetSdkVersion` 都设 `5.0.0(12)` 仍能编译通过**，编译用的是 24 的 SDK，产出的 `module.json` 里 `minAPIVersion` / `targetAPIVersion` 都是 12。这意味着：

- 开发机只需装最新 SDK；
- 产物能在 HarmonyOS 5.0 起的设备（含 PC）上安装；
- 不要在 `build-profile.json5` 里漏写 `targetSdkVersion`，否则 hvigor 每次告警。

## 3. 一条命令构建

```bash
export DEVECO_SDK_HOME=/Applications/DevEco-Studio.app/Contents/sdk
export PATH=/Applications/DevEco-Studio.app/Contents/tools/node/bin:$PATH
/Applications/DevEco-Studio.app/Contents/tools/hvigor/bin/hvigorw \
  --mode module -p product=default -p module=entry@default assembleHap --no-daemon
```

产物：`entry/build/default/outputs/default/entry-default-unsigned.hap`。

仓库内封装了 `apps/ohos/scripts/build-hap.sh`，做同样的事并打印产物大小与 sha256。

## 4. 签名：唯一的硬缺口

未签名 HAP 不能安装。签名需要 AGC 颁发的证书 + profile，而 profile 里写死了 bundleName。

本机 `~/.ohos/config/` 下已有两套调试证书，但分别绑定 `com.atomicservice.6917609956590868170` 与 `com.wisdom.lumen`，**不能用于 `ai.lingda.lingwu`**（签名能过，安装必被拒：profile 与 bundle 不匹配）。

正确做法：DevEco → File → Project Structure → Signing Configs → 勾选 `Automatically generate signature`，登录华为账号，IDE 会自动为新 bundleName 申请调试证书并写回 `build-profile.json5` 的 `signingConfigs`。这一步必须在 IDE 里做，命令行无法代劳（需要账号授权）。

拿到 `signingConfigs` 后，把 `build-profile.json5` 里的 `"signingConfig": "default"` 指过去即可，之后构建直接产出可安装的 `entry-default-signed.hap`。

## 5. 关闭的告警不算修好

构建成功时仍有 9 条 ArkTS 告警：

- `NodeHost.ets:1:21` `libnode.so` 模块未验证 —— 真实 so 未落位，属预期；
- `Bridge.ets` 7 处 `Function may throw exceptions` —— picker / window 调用建议显式 try-catch；
- 其余为弃用提示，已把 `getContext` 换成 `getUIContext().getHostContext()`。

告警不是错误，但上架前建议清零，尤其是"可能抛异常"这类，真机上一次权限拒绝就会变成崩溃。
