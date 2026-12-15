# 鸿蒙能力矩阵（Step 12 定稿）

| 依赖 / 能力 | 用途 | 鸿蒙可行性 | 结论 | 依据 / 备注 |
|---|---|---|---|---|
| SQLite（自研 NAPI） | 会话存储、查询 | 可 | **采纳** | `liblingwu_sqlite.so` 已交叉编译成功（SQLite 3.49.2，aarch64） |
| better-sqlite3 | 会话存储 | 不可 | 废弃 | 绑定源码 216 处 `v8::`，锁 V8 私有 ABI |
| `@vscode/ripgrep` | 代码 / 文件搜索 | 需交叉编译 | **改内置搜索** | 无 Rust OHOS 目标；`lib/search.mjs` 提供纯 JS 递归搜索兜底 |
| `koffi` | FFI 调用 | 不可 | 禁用 | 鸿蒙应用沙箱限制 dlopen 任意库；`lib/ffi.mjs` 显式抛能力缺失 |
| `landlock-run` | Linux 沙箱 | 不可 | 删除 | 鸿蒙内核无 landlock |
| `libreoffice-kit` | Office 转换 | 不可 | 删除 | 需完整 LibreOffice 二进制 |
| `ppt-runtime`（Python） | PPT 生成 | 不可 | 删除 | 沙箱内无法运行解释器与脚本 |
| `dsh-cua-*` | Computer Use | 不可 | 删除 | 普通应用无权控制其他窗口 |
| 本地终端（bash/pwsh） | 命令执行 | 不可 | 禁用 | 设备侧无 POSIX shell |
| libnode（进程内） | JS 运行时 | 待验证 | 关键路径 | G1 尚未在真机验证 JIT 权限 |
| ArkWeb | 渲染层 | 可 | 采纳 | 加载 `http://127.0.0.1:<port>` |

## 降级约定

1. 能力缺失必须抛 `PlatformCapabilityError`，不允许静默返回空值。
2. UI 侧统一读 `CAPABILITY_SUMMARY`（`lib/onboarding.mjs`）决定入口显隐。
3. 系统提示词中声明能力边界，避免模型调用不存在的工具。
