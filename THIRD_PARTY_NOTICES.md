# Third-party notices

本产品是 DeepSeek Harness 的桌面宿主。运行时与桌面壳来自上游，宿主治理、插件、工作台与面板为本产品自研。移植代码不在每个文件头重复许可声明，版权与许可集中保留在本文件；上游许可全文随安装包分发时以本文件为准。

## 上游来源与版本

| 项 | 值 |
|---|---|
| 运行时依赖 | `@deepseek-ai/dsh` `0.2.3-alpha.3`（`package.json` 锁定） |
| 桌面壳与 Host 入口移植基线 | 仓库 `deepseek-ai/deepseek-harness`，tag `dsh-v0.2.2-rc.5`，提交 `9c2670d3bce5275e0d1610272958121af87787bb` |
| 选择性接入的 P1 模块 | tag `dsh-v0.2.3-alpha.3`，提交 `841f76d3c51966375ebed9b25512ebce4ac02079`（私有认证、退出确认、有界诊断） |
| 逐模块对应关系与有意差异 | 仓库根 `upstream-baseline.json`（`modules` 40 项、`skipped` 35 项） |
| 桌面壳上游 | 仓库 `dataelement/dsh-desktop`（MIT），版权行保留在仓库根 `LICENSE` |

## 随包分发的第三方组件

| 组件 | 版本 | 许可 | 分发方式 | 我们的义务 |
|---|---|---|---|---|
| DeepSeek Harness 运行时与移植壳 | `0.2.3-alpha.3` / 基线 `0.2.2-rc.5` | MIT | 打进安装包 | 保留版权与许可全文（见下节） |
| 上游桌面壳（DataElement） | 基线同上 | MIT | 打进安装包 | 保留 `LICENSE` 中的原始版权行 |
| `@deepseek-ai/libreoffice-kit`（Office 引擎绑定） | 上游 `0.2.3` 系列 | **MPL-2.0** | 打进安装包（`dsoffice` / wasm 资产） | 修改过的 MPL 文件需公开源码；本仓库 `patches/@deepseek-ai+libreoffice-kit+0.2.3.patch` 即该修改的公开来源 |
| LibreOffice 组件（Office 运行时主运行时） | 由 `office-runtime/lock.json` 锁定 | MPL-2.0 / LGPLv3 | 打进安装包 | 保留许可与源码获取方式；LGPL 部分需保持可替换（动态链接） |
| `sherpa-onnx-node`（本地语音识别） | `1.13.8` 系（已打补丁） | Apache-2.0 | 打进安装包 | 保留许可与 NOTICE |
| Electron | 由 `package.json` 锁定 | MIT + Chromium BSD 系 | 打进安装包 | 保留 Electron 自带许可文件 |
| `node-pty` | `1.2.0-beta.15`（已打补丁） | MIT | 打进安装包 | 保留版权与许可 |
| pnpm | `10.34.5`（已打补丁） | MIT | 打进安装包 | 保留版权与许可 |
| `@vscode/ripgrep` | 随运行时 | MIT | 打进安装包 | 保留版权与许可 |
| `undici` | `8.12.4`（已打补丁） | MIT | 打进安装包 | 保留版权与许可 |
| `@earendil-works/pi-ai` | `1.3.0`（已打补丁） | MIT | 打进安装包 | 保留版权与许可 |
| `@deepseek-ai/cordis` | `4.2.0-alpha.2` | MIT | 打进安装包 | 保留版权与许可 |
| cloudflared（手机桥接隧道） | 按需下载，校验 SHA-256 | Apache-2.0 | **不随安装包分发** | 不适用；下载前已做完整性校验 |

## 许可全文

### DeepSeek Harness

Copyright (c) 2026 DeepSeek

MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

### MPL-2.0 组件的源码获取

`@deepseek-ai/libreoffice-kit` 及其 `-wasm` 资产按 MPL-2.0 分发。我们对该包的修改以补丁形式公开在本仓库 `patches/` 目录，任何人可据此重建同一版本；未修改的 MPL 文件源码取自其上游仓库。LibreOffice 组件的源码获取方式随发行渠道说明提供。

## 商标与品牌

「DeepSeek」「DeepSeek Harness」及其标识归其权利人所有，本产品只在描述兼容对象时使用，不代表上游对本产品的授权、背书或支持。「灵搭」「Lingda」「Lingda DSH Desktop」为本产品品牌。上述许可只授权代码，不授权商标。

## 自研部分

宿主治理（进程编排、Profile、插件安装与回滚、更新、手机桥接、修复代理）、桌面面板与工作台、本仓库新增文档与脚本，版权归本产品所有，不在上述任何开源许可范围内。
