# 鸿蒙 PC 编译前预检清单

面向对象：第一次在 DevEco 里打开 `apps/ohos` 的开发者。
用途：把可以提前一次性改完的错误先改完，减少"编译—报错—再编译"的来回。

本机（Linux 云主机）已经用 OpenHarmony SDK 自带的 ohos-typescript 做过非 UI 层类型检查，当前只剩一条预期内告警：

```
NodeHost.ets(1,21): warning TS28014: module for 'libnode.so' is not verified
```

这是 d.ts 声明存在、但真实 `.so` 尚未放入时的正常提示，打包前把 `liblingwu_node.so` 放进 `entry/libs/arm64-v8a/` 即可消失。

## 一、环境类

| 症状 | 原因 | 处理 |
|---|---|---|
| `hvigor not found` | hvigor 不在公共 npm 源 | 用 DevEco 自带 `hvigorw`，不要 `npm i -g` |
| `SDK component missing: native` | 只装了 ets | SDK Manager 勾选 Native、Previewer、Toolchains |
| 签名失败 `no signingConfig` | 未登录 AGC | DevEco → File → Project Structure → Signing Configs → 自动生成 |
| `compatibleSdkVersion` 报错 | 设备低于 API 12 | 本工程定在 5.0.0(12)，鸿蒙 PC 需 5.0 及以上 |

## 二、ArkTS 严格模式常见拦路项

ArkTS 不是 TypeScript，以下写法会直接编译失败，`tsc` 检查不出来：

1. **禁止 `any` / `unknown` 兜底**：所有数据必须有显式类型。本工程统一用 `interface` 声明（`HostEndpoint` / `ProbeCheck` / `ProbeReport`）。
2. **禁止对象字面量赋给非 class 类型**：给系统 API 传参必须 `new` 一个类实例。典型如 `notificationManager.publish`，要 `new notificationManager.NotificationRequest()` 再逐字段赋值，不能用 `{ id: 1, ... }`。
3. **禁止结构化类型**：形状相同不算同一类型，跨模块传递必须 import 同一个 interface。
4. **禁止 `function` 表达式与 `arguments`**：统一用箭头函数。
5. **`JSON.parse` 结果需显式断言**：`JSON.parse(raw) as ProbeReport`，不要链式取值后隐式推断。
6. **`@Builder` 内不能写业务逻辑**：计算放到私有方法里（本工程用 `errorLines()`）。
7. **`ForEach` 必须给 key 生成函数**：缺第三个参数会编译告警并导致刷新异常。
8. **`AppStorage` 泛型必须写全**：`AppStorage.setOrCreate<boolean>('k', false)`，省略泛型会推断成 any 而报错。

## 三、NAPI 与 so 相关

- `libnode.so` 是声明占位，真实模块由 `apps/node-host/native/` 交叉编译产出，导出符号需与 `native/libnode.d.ts` 一一对应（`startHost` / `stopHost` / `runProbe` / `nodeVersion`）。
- so 放入 `entry/libs/arm64-v8a/`，并在 `build-profile.json5` 确认 `abiFilters` 只有 `arm64-v8a`（鸿蒙 PC 无 32 位）。
- 若运行时报 `module not found`：检查 `module.json5` 是否声明了 `"requestPermissions"` 之外的 `nativeLibrary` 路径，以及 so 文件名是否与 import 名完全一致。
- 自研 SQLite 的 `liblingwu_sqlite.so` 依赖 `libace_napi.z.so`，两个 so 必须同目录。

## 四、权限与窗口

- `ohos.permission.INTERNET` 与 `GET_NETWORK_INFO` 已在 `module.json5` 声明；ArkWeb 加载 `127.0.0.1` 属本地回环，仍需 INTERNET。
- 2in1 设备需在 `module.json5` 的 `deviceTypes` 含 `2in1`，否则平板能装、PC 装不上。
- 窗口最小尺寸在 `Index.ets` 的 `onWindowStageCreate` 里设，PC 端建议不小于 1024×700，否则 ArkWeb 内 Harness 布局会挤。

## 五、首启必看

编译通过后第一次安装，先跑自检而不是直接看界面：

```bash
hdc install entry-default-signed.hap
hdc shell "aa start -a EntryAbility -b ai.lingwu.lingwu"
hdc shell "cat /data/app/el2/100/base/ai.lingwu.lingwu/haps/entry/files/lingwu-home/probe.log"
```

`probe` 报告中 `native-sqlite` 为 false 时，说明 so 没打进包或 ABI 不匹配——此时应用会停在恢复页并列出该项，不会显示"启动失败"四个字。
