# 安装实录：五个面板在一台 Linux 机器上真的跑起来了

这份文档记录的不是「应该能装」，而是一次完整的实装、实测、实拍。

- 宿主：DeepSeek Harness `0.2.3-alpha.3`（`@deepseek-ai/dsh`，Linux x86_64，Node 22）
- Profile：`web`
- 插件：`@lingda-ai/dsh-plugin-skyport-kit@0.1.1` → 账本 0.1.37 / 航油 0.1.17 / 黑匣子 0.1.16 / 空港 0.1.10 / 机库 0.1.13
- 模型：`deepseek-official/deepseek-flash`（DeepSeek-V4.1-Flash）
- 时间：2026-12-08

> DSH Desktop 是这套宿主的外壳：桌面端与 web profile 加载的是同一套 `@deepseek-ai/dsh-*` 与同一份插件。下面所有面板、数字、命令都来自真实会话，不是示意图。

## 一、装

```bash
npm i @deepseek-ai/dsh@0.2.3-alpha.3
dsh plugin --profile web add @lingda-ai/dsh-plugin-skyport-kit
```

结果（真实输出）：

```
dependencies:
+ @lingda-ai/dsh-plugin-skyport-kit ^0.1.1
Packages: +6
Done in 3.3s using pnpm v11.7.0
```

六个包 = 元包本身 + 五个面板包。`~/.dsh/profiles/web/package.json` 里 `dsh.profile.bundles` 自动追加元包，不需要手改 `cordis.patch.yml`：

```json
{ "dsh": { "profile": { "bundles": [
  "@deepseek-ai/dsh-base",
  "@deepseek-ai/dsh-web-app",
  "@lingda-ai/dsh-plugin-skyport-kit"
] } } }
```

## 二、起

```bash
dsh web --no-open --host 127.0.0.1 --port 17321
# dsh web: http://127.0.0.1:17321/?token=…
```

右栏展开后，面板入口是这样的（五个都在）：

![右栏里的五个面板入口](assets/panel-rail.png)

## 三、跑一次真会话

发一条会真的走工具链的指令（`运行 echo lingda-verified，把输出原样贴给我`），得到：

```
Completed in 4s
Code block: lingda-verified
Usage 23.8K tok · 1 turns 2 steps · 202 tok/s · Cache hit 50%
```

顶栏同时出现 `本会话 ¥0.012`——那是账本在会话头部注册的入口。

## 四、五个面板的实拍

### 账本 · 本次会话成本

![账本](assets/panel-ledger.png)

读到的真实数字：2 次调用、¥0.0124；未缓存输入 11,965 tok、缓存命中 11,776 tok（占输入 50%）、输出 101 tok；`缓存已省 ¥0.0115 · 如未命中需 ¥0.0239（少花 48.2%）`。最贵一步 `T1·S1 ¥0.0119`，占 96.3%。

### 空港 · 今日总览

![空港](assets/panel-skyport.png)

`5 session(s) today, ¥0.0124 spent, budget used 0.2% this period (¥19.95 left), 1 snapshot(s) in Hangar.` 三个站点（Recorder / Fuel / Hangar）都显示 online。

### 航油 · 周期预算与熔断

![航油](assets/panel-fuel.png)

`Used ¥0.0488 / ¥20.00`、9 次调用、缓存已省 ¥0.0519、阈值处配置为 `Downgrade → deepseek-v4-flash`，按当前速度本周期预计 ¥0.2036 收尾。

### 黑匣子 · 时间轴

![黑匣子](assets/panel-blackbox.png)

Cost ¥0.0124 / Steps 2 / Saved ¥0.0115，逐步列出 `T1·S1 in 11.8k out 59`、`T1·S2 in 141 cache 11.8k out 42`，并明确标注「只记结构，不记内容」。

### 机库 · 快照与回滚

![机库](assets/panel-hangar.png)

1 份备份、54 文件 / 71.1KB、`intact`；差异对比显示 `changed none / missing none`，并给出可直接复制的回滚命令：

```
npx @lingda-ai/dsh-plugin-vault restore 20261129-230801
```

## 五、命令与工具也验了

机库 CLI（真实输出）：

```
$ npx @lingda-ai/dsh-plugin-vault list
1 份备份 · /home/user/.dsh/ops/vault
  20261129-230801  2026-11-29 23:08  54 文件  71.1KB  · 启用空港三件套前
```

账本的 `ledger_query` 工具被模型成功调用，返回：

```
成本：0.004270 CNY
Token：input 2715 / output 322 / cacheRead 45568 / cacheWrite 0
```

## 六、实装踩到的四个坑（都已复现、都有结论）

### 1. 凭据文件里的 `refs` 存的是密钥本身，不是指针

`~/.dsh/.credentials.yaml` 里原本是：

```yaml
refs:
  DEEPSEEK_API_KEY: sk-deepseek
```

`sk-deepseek` 是一个占位串，会被原样当作 Bearer token 发出去，于是每次请求都是 `HTTP 401`，界面显示 `This turn failed · API key is invalid`。而 `curl https://api.deepseek.com/models` 用同一把真 key 是 200 —— 差别就在这里。

正确写法是把真 key 直接写进 `refs` 的值：

```yaml
refs:
  DEEPSEEK_API_KEY: sk-…
```

排查顺序建议：先 `curl` 验 key，再看 `~/.dsh/.credentials.yaml` 的 `refs`，最后才怀疑模型名或 baseURL。

### 2. 账号侧鉴权会掩盖问题，但它不是根因

`web` profile 同时挂着 `llm-deepseek-api-key` 与 `llm-deepseek-account`。排障时一度把账号侧整条禁用（`disabled: true`），401 依旧 —— 这说明问题不在账号，而在 key 本身。

修好 `refs` 之后把账号侧原样恢复，会话照常完成（实测 `Completed in 3s`）。**两套鉴权可以共存，不需要为了用 API key 去关掉账号。**

教训：看到 `API key is invalid` 先验 key 本身，不要先去关组件；关掉一个组件只会让你少一条线索。

### 3. 面板入口在右栏，不是主区域的 tab

`+` 号在右栏 tab 条上；点开会列出 `Skyport / 账本 / Black Box / Fuel / Hangar`。面板一旦打开就是右栏的一个 tab，可以并存多个。右侧 `Collapse sidebar` 收起后只是隐藏，不影响采集。

### 4. 价格表不认识新模型时会「有花费、无金额」

空港面板上真实出现过这一条：

```
4 session(s) today have unknown cost (model not in the price table)
```

含义：这些会话的 token 记到了，但价格表里没有该模型条目，所以金额算不出来。本套件的价格快照日期在面板底部有标注（本次为 `2026-11-19`），新模型上线后需要更新价格表，否则总览会偏低。这一条对做预算的人来说比数字本身更重要：**没有价格表，就没有预算**。

## 七、可复现的最小步骤

```bash
npm i @deepseek-ai/dsh@0.2.3-alpha.3
export DEEPSEEK_API_KEY=sk-…          # 或写进 ~/.dsh/.credentials.yaml 的 refs
dsh plugin --profile web add @lingda-ai/dsh-plugin-skyport-kit
dsh web --no-open --port 17321
# 浏览器打开打印出的 URL，发一条会调用工具的指令，展开右栏看五个面板
```

装之前先拍一张机库快照，改坏了能一条命令退回：

```bash
npx @lingda-ai/dsh-plugin-vault snapshot -m "装空港套件前"
```
