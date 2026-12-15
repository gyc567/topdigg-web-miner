---
title: "一个晚上2810星：Skydive开源替代的真分水岭"
date: "2026-12-15"
description: "OpenAI 把能看屏幕、能点鼠标的电脑代理锁进 ChatGPT Pro 订阅后十几个小时，GitHub 上出现了一个 MIT 协议的替代品 Freefall。本文拆解它的安全闸门设计、四种操作模式、模型无关架构与 MCP 集成，核验了它的四个真实缺口（一天速成、ad-hoc 签名让权限静默失效、Windows/Linux 客户端不可用、营销话术要打折），并给出可直接复现的 8 步上手教程。"
author: "瑞哥观势"
tags:
  - 开源项目
  - 电脑代理
  - AI安全
  - 智能体
  - MCP
  - 降本增效
categories:
  - AI 工具深度解析
keywords:
  - "Freefall"
  - "OpenAI Skydive"
  - "电脑代理"
  - "安全闸门"
  - "MCP"
  - "Background 模式"
  - "本地模型"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

**结论先行：**

2026 年 12 月 14 日，OpenAI 在 ChatGPT 桌面端推出 Skydive，一个能看屏幕、能点鼠标的电脑代理，只对 ChatGPT Pro（月费 100 美元起）和 Business Premium 开放，欧洲经济区、英国和瑞士还只给 Business Premium。

12 月 15 日，也就是 Skydive 上线十几个小时后，GitHub 上出现了一个叫 Freefall 的开源项目。到我写这篇稿子的当天晚上，它已经拿到 2810 个 star、505 个 fork，一天之内涨了两倍多。

但我更想跟你聊的不是 star 数，而是 Freefall 仓库里那一层**被你忽略的东西：260 行的安全闸门代码**。

因为电脑代理这个赛道，未来会分成两种公司：一种把「能不能点」当护城河，另一种把「哪些不能点」当护城河。老板你现在要做的判断，是押哪一种。

**一个反直觉的事实**：Skydive 卖的是订阅，Freefall 卖的是 MIT 协议。也就是说，**能用 OpenAI 模型、但不想付 100 美元月费、或者不允许屏幕出海的团队，现在有免费替代品**。这是这个项目真正值得关注的商业含义。

**第二个反直觉的事实**：Freefall 的作者在仓库里写下，它是在 Skydive 上线当晚用大约 30 分钟做出来的，而且用的就是 Skydive 本身。这句话我没法独立核实，但它指向一个很实在的结论：**一旦底层模型（能看屏幕、能理解截图）的价格降到足够低，「把模型接到操作系统」这件事的工程门槛会塌到几个晚上。** 护城河不在搭建速度上。

## 一、Freefall 到底是什么：一个能听你说话、看着屏幕、替你动手的 macOS 代理

用一句话说清架构：它把「看屏幕」和「动手」拆成两个角色，中间加一道安全闸。

• **规划模型（Planner）**：接收屏幕帧和你的语音，输出一行一个的命令（click、type、press、scroll、drag），写完一行立刻执行一行，不用等整段回复结束。

• **决策模型（Decider）**：只回答有界的布尔或选一问题，比如「这句话是对我说的吗」「这步做完了吗」「这个动作有风险吗」「这个计划还新鲜吗」。这类问题走专门为选择题优化的后端，而不是让大模型回答。

• **安全闸（Safety Gate）**：每一条命令执行前都必须过它。允许、确认、拒绝三选一。

• **执行器（Executor）**：把命令翻译成 macOS 事件，注入真实鼠标键盘。

为什么要拆出决策模型？既然大模型已经能看屏幕能动手，为什么还要多养一个模型？仓库 README 给了自己的实测：在同一张截图上做五个类型化判断，用 OpenAI Decisions API 是 736 毫秒，用 Responses API 等首段文字要 2619 毫秒。**作者自己标注了「单次运行，不是基准测试」**，这点我得替他说实话，但从工程角度看这个拆分方向是对的：把「快判断」和「慢规划」分流，比让一个大模型包办所有事更省延迟也更省钱。

代码规模我数过了：

• Python 大脑（规划 + 决策 + 安全闸 + 执行 + 协议）：79 个文件，14670 行
• Swift 原生 macOS 客户端（菜单栏 App + 无头客户端 + 测试用 FixtureApp）：14720 行
• Rust 客户端（Windows / Linux）：`clients/core` 加两个平台 crate
• 协议：`protocol/freefall-protocol.v1.json`，JSON Schema 定义，一份协议三套实现共用，Python、Swift、Rust 各自有测试对着 schema 校验

测试密度也不低：Python 侧 47 个测试文件、412 个测试函数，加上 Swift 和 Rust 两套。

有意思的是作者怎么解释选型：**大脑用 Python，因为它要打进每个安装包里；Windows 和 Linux 客户端用 Rust，因为「一个要往你电脑里注入输入的程序，值得用内存安全的语言」**。这个理由比「Rust 性能好」务实得多。

## 二、它到底比 Skydive 强在哪：四个老板能直接感知的差别

### 1. 模型不绑定：你用哪个模型，它就当哪个模型的-transport 层

Freefall 支持的 provider 是一串 `vendor:model` 字符串：

• `openai:` / `anthropic:` / `gemini:` / `openrouter:` / `gemini-live:` / `gemini-computer-use:` / `openai-realtime:`
• 本地或自托管：`ollama:` / `lmstudio:` / `vllm:` / `openai-compatible:`
• `chatgpt:`：不用 API key，走你已经登录的 Codex CLI，权限被锁死为只读、临时、只能返回一个命令行的工具

**对老板的含义**：你可以在「敏感数据不出门」和「用最强模型」之间做切换，而不是被绑死在一个订阅里。用 Ollama 跑本地模型，屏幕和语音都不出你的机器。

### 2. Background 模式：它干活，你的鼠标不动

这是我觉得最有商业价值的一个设计。四个模式：

| 模式 | 做什么 | 你的鼠标 | 你碰键鼠时 |
|---|---|---|---|
| Dry-run | 只规划、只显示，绝不点击 | 不动 | 当前命令停止 |
| Background（App 默认） | 在目标 App 内部用辅助功能操作，另一个 App 可以留在前台 | **完全不动** | 不影响你，你可以继续干别的 |
| Drive | 用真实鼠标键盘，像人一样操作 | 会动 | 你接管，命令停止并释放按住的键 |
| Guide | 只讲解、只指、只画圈，**拒绝执行任何操作类命令** | 不动 | 不影响 |

**为什么这一条值钱**：Skydive 是 ChatGPT 桌面端的一个功能，它要的是「你看着屏幕操作」。而 Freefall 的 Background 模式意味着**你可以在它跑批处理的同时继续干自己的活**。对一个每天要在十几个窗口之间切换的老板，这不是体验升级，这是能不能用的问题。

### 3. 安全不是「问模型」，是写死在代码里

这一节是本文的核心，Freefall 和竞品拉开距离的地方。

仓库里有这么一段自我标注，来自对比页面：另一个开源替代品 Opensky 的安全说明写着，敏感操作确认是「向模型请求的，不是操作系统强制执行的」。这个差别不是措辞问题，是架构问题。

Freefall 的安全闸执行顺序是写死的：

**第一步，硬拒绝规则。** 正则匹配危险 shell 文本：`rm -rf`、`sudo`、`mkfs`、`dd if=`、`:(){`、管道给 `sh` 的 curl、`diskutil erase`、`csrutil disable`。Windows 侧另有一套：`del`、`erase`、`rmdir`、`diskpart`、`bcdedit`、`cipher /w`、`format`、`reg delete`、`vssadmin delete`、`powershell -enc`。而且它不是简单 substring 匹配，匹配的是**命令位置**（考虑 `;` `|` `&` `(` 等分隔符和 shell 包装），所以「请帮我格式化这个报告」这种正常句子不会误伤。

还有一层细节值得说：拒绝检查会先把 shell 混淆还原再判断，`${IFS}` 展开成空格，反斜杠转义还原（`s\udo` 等于 `sudo`）。**攻击者会藏命令，安全闸不能只查字面。**

**第二步，必确认规则。** 删文件类组合键（`cmd+delete`、`cmd+shift+delete`、`cmd+option+delete`，Windows 的 `shift+forwarddelete`），以及**带换行的输入文本**，因为打换行等于中途按下回车，可能直接把消息发出去。逆向删除、绕过回收站的删除，确认；锁定、运行、关掉 App，不确认。

**第三步，决策模型打风险分。** 只有「不可逆的高风险动作」才去问决策模型：发消息、发邮件、删除、购买付款、输入凭据。持键、拖拽、粘贴、退出 App、普通点击和打字，不问。

这里有个细节做得很克制：**风险分低也不能覆盖前两步规则**。也就是说，就算模型说「这个删除很安全」，硬拒绝规则依然拦得住。这是把模型放在权力结构的正确位置，模型只能加码，不能减码。

**第四步，物理急停。** Esc 连按两次（1 秒内）停止一切，释放所有按住的键和鼠标按钮。`--live` 模式下如果监听输入的 tap 装不上，直接拒绝启动。

### 4. 隐私：默认全部上传，但它把这件事说在前面

这点必须讲得诚实。**Freefall 默认把你整个屏幕推给模型**，仓库自己写得很清楚：

• 屏幕帧：默认整个显示器；Private 模式只传你指定的那个 App 的窗口，其余部分涂黑
• 语音：按住 `Control+Space` 期间；Live 模式下持续
• 辅助功能文本：被操作的 App 的文本，**密码和安全输入框的值永不读取、永不发送**

它的做法是：第一次连的时候弹一页说明「Freefall 运行时会把你的屏幕、你的语音和你正在用的 App 的文本发给 <provider>」，你接受一次；运行期间菜单栏一直显示「Screen → OpenAI」这样的流向。

我觉得这个设计值得单独说一句：**大多数工具把数据流向藏进设置页，Freefall 把它做成运行时常驻的状态显示。** 它不是技术选择，这是信任设计。换句话说，你凭什么相信一个刚开源一天的项目不会偷偷多传一个窗口？

而且它的隐私保护是**代码强制**的，不是靠提示词。有个叫 `FrameGuard` 的组件，每一帧都检查「目标 App 窗口矩形之外有没有亮起来的像素」，超过 0.5% 就熔断整轮运行。**没有已知矩形时一律不放行**（fail closed）。这是「隐私模式真的只录了那一个 App」的硬证据，而不是一句宣传。

还有一个容易被忽略的工程细节：错误信息脱敏。仓库里有专门的 `redact.py`，在 provider 网关把请求原样回显（`?key=xxx`、`Authorization: Bearer xxx`）时，把密钥、token、JWT、`sk-` 开头的串、`AIza` 开头的 Google key 全部换成 `[redacted]`，并且**按长度从长到短替换**，防止短前缀先被替换掉、长的尾巴露出来。

## 三、必须知道的坑：四个我不建议你现在就上生产的理由

我得泼点冷水。这项目好，但好项目不等于能进生产。

### 坑一：一天之内从零到 2810 star，代码成熟度不可能跟上

仓库创建于 2026 年 12 月 15 日 00:03（UTC），到当天晚上已经有 28 个提交、94 个 open issue、505 个 fork。贡献者 API 显示至少 9 个人参与，主作者提交占 12 个。

**这意味着什么**：这个项目还没有经过哪怕一次完整的「别人用、我不管」周期。README 里的 Roadmap 第一条还写着「签名并公证的 app 下载，这样你不用自己构建」。**也就是说现在要跑起来，你得自己 clone、自己 build、自己处理 macOS 权限。**

### 坑二：ad-hoc 签名会让你的系统权限静默失效

这是 macOS 上最恶心的一类坑，Freefall 自己也踩了并给了解法。

每个 ad-hoc 构建的签名都是新的，而 macOS 把「屏幕录制」「辅助功能」「输入监控」「麦克风」这四项权限绑定到签名上。**你重新 build 一次，这些权限就悄悄失效了**，系统设置里还显示「已开启」，但那是给旧构建的。

Freefall 的解法是 `make app-stable`：首次运行时在自己的 keychain 里创建一个自签名身份，以后每次构建都用它签名，权限就保住了。这个身份只留在你的机器上，不是 Developer ID。从 ad-hoc 切到 stable 需要你再授权一轮。

**老板视角**：如果你打算让团队用，第一件事不是教他们装 Python，而是教他们用 `make app-stable`，否则每周都会有人来报「昨天还能用今天不行了」。

### 坑三：Windows 和 Linux 的状态，文档自己前后不一致

这是我在核对时发现的真实矛盾，值得单独拎出来说，因为**这类矛盾是判断项目成熟度最直接的指标**。

• 仓库的 `docs/llms.txt` 写：Windows 和 Linux 是 planned，help wanted，**目前还不可用**
• 同一份仓库的 `clients/` 目录里，`clients/windows` 和 `clients/linux` 两个 Rust crate 确实存在，Linux 侧有 `atspi.rs`、`display.rs`
• 但 README 写：Windows **有一个实验性的、未测试的 CLI**，只给贡献者用，对应 issue #63

结论很清楚：**Windows 和 Linux 客户端代码存在，但没有经过测试，不可用。** 想在这两个平台上用，现实的选项是看另一个开源项目 Opensky（我查了它的仓库数据：2026 年 12 月 14 日 22:23 创建，MIT，JavaScript/Electron，460 star、64 fork，它自己在描述里也写着 experimental）。

**判断**：如果你团队在 Windows 上，这条路今天走不通。别被「跨三平台」的叙事带走。

### 坑四：作者自己的营销话术要打折看

仓库里写「built in about 30 minutes on the night OpenAI Skydive launched, using Skydive itself」，还写「launch post on X passed 330,000 views」「1,200+ GitHub stars and 190+ forks in its first day」。这些数字全部出自项目自己的文档，我无法独立核实。

而且注意口径变化：`llms.txt` 写「第一天 1200 star」，实际到当天晚上是 2810。**同一份文档里的数字自己都在涨**。

这不代表项目是假的，代码是实的、测试是真的。但**「用 Skydive 自己 30 分钟做出替代品」这个叙事是营销，不是技术论证**。我的读法是：作者大概率有大量前置积累（能被 Skydive 当成工具用，说明他对这块很熟），30 分钟指的是「把它拼出来」的那一晚，不是从零理解这个领域的那一晚。

## 四、详细教程：60 秒跑起来，然后按老板的顺序评估

以下命令和路径逐字来自仓库 README、Makefile 和 `scripts/install.sh`。

### 环境要求

• macOS 14 或更高（`sw_vers -productVersion` 检查，低于 14 直接拒绝安装）
• Command Line Tools（`xcode-select --install`），**不需要完整 Xcode**
• Python 3.11 或更高，或者装 [uv](https://docs.astral.sh/uv/)
• Windows 侧目前只有实验性 CLI，不建议生产使用

### 第一步：一条命令装好

```bash
git clone https://github.com/walidboulanouar/freefall && cd freefall
make app                      # Python 大脑装进 .venv + 生成 Freefall.app
open app/build/Freefall.app
```

`make app` 会做三件事：创建 `.venv`（只装精确锁版本的依赖）、编译 Swift App、往 `~/Library/Application Support/Freefall/brain.json` 写一个小文件告诉 App 大脑在哪。**不装系统级任何东西，也不在这一步问你要密钥。**

如果你经常重建，用这个：

```bash
make app-stable               # 自签名身份，权限不会因重建而失效
```

### 第二步：不想装 App，纯终端跑

```bash
make demo                     # 脚本化的假模型，dry run，不需要密钥和网络
make doctor                   # 缺什么、怎么修，用人话讲
```

### 第三步：先 dry-run，看清楚它要干什么

这一步别跳过。**dry-run 会规划步骤并显示它会在哪里动手，但不点任何东西。**

```bash
export OPENROUTER_API_KEY=...
export OPENAI_API_KEY=...     # 决策模型用

freefall run --dry-run --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

它会打印命令和这些命令会产生的系统事件，**一个都不注入**。先读一遍这些命令是不是你想要的。

### 第四步：确认无误再开 live

```bash
freefall run --live --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

开之前它会要你确认。运行中：**Esc 连按两次（1 秒内）停一切**，真鼠标或键盘动作会暂停代理并把控制权交回你。

### 第五步：用语音

```bash
freefall run --voice --provider gemini:gemini-3.1-flash-lite              # 麦克风
freefall run --voice-file hello.wav --provider gemini:gemini-3.1-flash-lite  # 文件
```

麦克风要装额外依赖：`pip install -e ".[dev,voice]"`。App 里按住 `Control+Space` 说话，松开即执行。

### 第六步：排错，就用 doctor

```bash
freefall doctor
```

它会告诉你：当前缺哪些权限（并给出该打开哪个系统设置页面）、能看到哪些 API key 的**名字**（永远不显示值）、当前选中的模型和它的 key 是否可用、哪些模型能答上来。**「能看到哪些 key」只看变量名，不看值**，这个细节说明作者对密钥处理的重视是贯穿的。

### 第七步：让它变成你其他 AI 工具的手脚（MCP）

这条对做自动化的人价值最大。`freefall mcp` 通过 stdio 提供 MCP 服务：

```bash
claude mcp add freefall -- freefall mcp
```

Codex（`~/.codex/config.toml`）：

```toml
[mcp_servers.freefall]
command = "freefall"
args = ["mcp"]
```

Cursor（`.cursor/mcp.json`）：

```json
{ "mcpServers": { "freefall": { "command": "freefall", "args": ["mcp"] } } }
```

暴露的工具：观察屏幕、启动任务、查询任务状态、发命令、问决策模型、指一个鼠标动作、停止、切模式。

如果要走 HTTP，必须自己生成随机密钥：

```bash
export FREEFALL_MCP_TOKEN=$(openssl rand -hex 32)
freefall mcp --http 127.0.0.1:8766
# 每个请求带 Authorization: Bearer <token>
```

**注意**：HTTP 只绑 `127.0.0.1`，但**拿到 token 的人可以看你的屏幕画面**。只给你信任的客户端。

### 第八步：看它自己的性能记录

```bash
freefall replay runs/       # 上一次运行的时序表
freefall bench              # 采集延迟和 provider 延迟
```

每次动作都会记录观测、传输、推理、派发、应用响应、反馈六个时间点，写成本地 JSONL。**这个「六个时钟」的设计我很喜欢**：大部分 agent 工具只告诉你「慢」，它告诉你慢在哪一段。

## 五、设计哲学：作者在权衡里放弃了什么

这一节是我读完代码后最想跟老板说的部分。

### 放弃一：不用任何厂商 SDK

CONTRIBUTING 里写死了规则：**Provider 适配器直接用 httpx，遵循 `providers/base.py` 的约定（`create(model, config)`、设置 `self.timing`、错误里绝不放密钥）。**

代价是自己维护每个 provider 的流式协议适配；收益是**依赖树小到可以逐个锁版本**，而且换模型厂商不用改代码。这对一个「要打进每个安装包」的工具是正确取舍。

### 放弃二：依赖精确锁版本，而且每个都要解释为什么

`pyproject.toml` 里不是 `>=`，全是 `==`：

```toml
"mcp==1.30.0",
"httpx==0.29.0",
"pillow==13.0.0",
"pyobjc-framework-ScreenCaptureKit==13.1; sys_platform == 'darwin'",
```

而且注释解释了原因：MCP SDK 从 1.26.0 升到 1.30.0，是为了修掉几个安全通告（GHSA-jpw9-pfvf-9f58 等）。

**「这个工具要往你的电脑里注入输入，所以依赖集是固定的、被审过的，要升级必须刻意为之」**，这是写在注释里的一句话。我认为这是整个仓库最值钱的一句注释，比任何一段架构说明都值钱。

### 放弃三：Live 模式明说是 preview

README 对 Live 模式（一个实时多模态模型持续听你说话、看屏幕、用工具操作）的定性是 preview，并且写明「the OpenAI Realtime backend has not been run against the live API yet」。Qwen 的 realtime provider 标注为「experimental and untested：CLI 能用，App 不提供」。

**愿意在自己 README 里写「这块没测过」，是判断项目诚实度的最好指标。**

### 放弃四：把「谁在说话」的判断交给决策模型，把「能不能做」的判断交给硬规则

模型决定效率，规则决定安全，两者不混。这是整个设计的骨架。

### 放弃五：模式本身就是安全机制

Guide 模式下，应用会**拒绝执行每一条操作类命令**。这不是靠提示词约束，是代码层的拒绝。Dry-run 也是默认，命令行不加 `--live` 就不注入任何东西。

## 六、我的判断：什么场景该用，什么场景别碰

那么什么场景该用？下面这三条都满足，才值得动：

• 你在 macOS 上，团队愿意自己 build、自己管权限
• 有明确的、重复的、跨 App 的操作可以固化（比如每天从某个后台导数据到表格、反复在几个工具之间搬运信息）
• 你能接受「屏幕会出网」这件事，或者你能用本地模型（Ollama / LM Studio）把它压回本地

**别碰的场景**：

• 涉及资金操作、批量删除、对外发送，就算有确认，也别把决策权交给一个 30 分钟做出来的项目的风险评分
• 你的机器上开着密码管理器，记得用 `--exclude-app <bundle id>` 把密码管理器排除出采集范围
• Windows 和 Linux 用户，客户端不可用，别被跨平台叙事带走
• 需要 SLA 和长期维护的生产链路，它今天还是 0.1.0，还没有签名公证的安装包

**那么老板现在该做什么？三个动作**：

• 如果你团队里有人已经在用 ChatGPT Pro 做桌面自动化，让他试一次 Freefall 的 Background 模式，对比一下「模型自己看屏幕操作」和「后台 App 操作 + 你继续干活」这两个体验的差别，这直接决定这个工具能不能进你的工作流。

• 现在就该做的一件事是**给自己团队定一条屏幕代理的规矩**：哪些 App 必须排除采集、哪些动作必须人工确认、密钥只走环境变量不要贴进对话框。Freefall 已经把这三件事做进了代码，你要做的是把它变成公司的操作纪律，而不是指望工具替你把关。

• 别把 2810 star 当信号，把那 260 行安全闸门和「依赖精确锁版本」这两件事当信号。**star 是注意力，锁版本和硬拒绝规则才是工程判断。**

## 七、写在最后

OpenAI 把电脑代理做成了 100 美元月费的订阅，Freefall 用 MIT 协议把它拆成了零件。这件事说明的不是「开源赢麻了」，而是：**电脑代理的门槛正在塌陷，而安全工程才是稀缺的那一层。**

对你的公司来说，真正的机会可能不在「拥有一个代理」，而在于「把代理塞进你现有的三个工具（Claude Code、Codex、Cursor）里，让它们能看你的屏幕、能动手」。MCP 那条路今天就能走。

真正的风险也不在技术，在权限。**一个能看见你屏幕、还能按你说话的智能体，权限边界必须是公司制度，而不是工具默认值。** 这是你读完这篇稿子最该带走的一句。

---

Eric|瑞哥
广东 深圳

✅前IBM架构师｜区块链书《区块链核心技术与应用》合著作者
技术代码仓库:https://github.com/gyc567
个人网站:www.topdigg.com
💼新加坡资管公司前CTO
👉公众号「瑞哥观势」主理人
💎聚焦在:创富和守富
🎯专注老板群体：用AI 降本增效
微信:360369487

---

**🏢 企业 AI 落地：KumoAI 企业知识库定制化开发**

我把企业 AI 的落地做成了自己的产品：**KumoAI 企业级 AI 办公中台**。

企业的知识、业务数据、客户数据，留在自己本地，私有化部署，数据不出门。它不是一个聊天工具，而是一套随业务规模不停进化和优化的数字员工系统：文档放进去就能被检索、被调用；用得越多，AI 越懂这家公司的口径和打法；经验从「躺在某个人的脑子里」变成「长在系统里」。

官网：kumolabsai.com

---

在这个快节奏的时代，我依然相信面对面、小范围、高浓度的链接力量。

我致力于搭建一个"去泡沫化"的老板圈子，重点关注：

🔹 电商全域：国内直播、跨境电商与出海项目孵化

🔹 创投与产投：金融银行资源对接、企业融资与并购

🔹 内容生态：MCN机构、达人矩阵与品牌整合

🔹 组织建设：企业核心团队搭建、高管寻访

**【我的线下局】**

不办大会，只办"小会"。

✅ 创业私董会：深度剖析商业难题

✅ 老板闭门饭：链接同频灵魂，甚至解决人生大事（高质量单身圈层）

✅ 行业沙龙：聚焦具体赛道，促成实质合作

**筛选标准：**

只欢迎有结果、有边界感、有长期主义心态的创始人/合伙人。

时间宝贵，只留给有价值的人。
