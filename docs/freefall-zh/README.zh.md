<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/freefall-logo-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="assets/freefall-logo-light.png">
    <img src="assets/freefall-logo-light.png" alt="Freefall" width="320">
  </picture>
</h1>

<p align="center">
  <a href="https://github.com/walidboulanouar/freefall/actions/workflows/ci.yml"><img src="https://github.com/walidboulanouar/freefall/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/macOS-14%2B-black?logo=apple" alt="macOS 14 or later">
</p>

<p align="center"><b>OpenAI Skydive 的头号开源替代品。用嘴说，它就点。</b></p>

<p align="center">
  <img src="assets/freefall-hook-talk-small.gif" alt="Freefall in motion: you say what you want, and the Freefall companion flies to the right spot on screen and does it." width="420">
</p>

Freefall 是一款面向 macOS 的语音与屏幕智能体，可搭配任意模型使用：OpenAI、Anthropic、Google Gemini、OpenRouter，或运行在你本机上的模型。它会流式传输你的屏幕和语音，在你还没说完时就开始行动，并把需要快速判断的事情交给一个快速决策模型，这样大模型只负责规划。

## 60 秒上手

你需要 macOS 14 或更高版本、命令行工具（`xcode-select --install`，无需 Xcode），以及 Python 3.11+ 或 [uv](https://docs.astral.sh/uv/)。

```bash
git clone https://github.com/walidboulanouar/freefall && cd freefall
make app                      # Python brain in .venv + Freefall.app, one command
open app/build/Freefall.app
```

应用会自行启动它的大脑。引导流程会索取三项权限，让你选择模型并粘贴密钥（保存在你的登录钥匙串中），直白地告诉你它会发送什么、发给谁（见 [哪些内容会离开你的电脑](#哪些内容会离开你的电脑)），然后执行一次**演练（dry run）**：Freefall 在你的真实屏幕上规划步骤并显示它将会如何操作，但不会点击任何东西。还没有密钥？选择 **Demo**，这是一个无需密钥也无需网络的脚本化模型。

只想用命令行，不要应用：

```bash
make demo                     # scripted dry run, no key needed
make doctor                   # what is missing, and how to fix it, in plain words
```

## 工作原理

<p align="center">
  <img src="assets/freefall-feature-how-it-works.png" alt="How Freefall works: the screen stream and voice feed a planner model that writes one command per line, a fast decision model answers quick questions, each line passes a safety gate and goes to the executor on your Mac, and fresh frames flow back. Esc twice stops everything; touching the mouse or keyboard pauses it.">
</p>

```mermaid
flowchart LR
    S[Screen stream<br/>change-gated, timestamped] --> P
    V[Voice<br/>partial transcripts] --> D
    D{Decision model<br/>for me? done? risky?} --> P
    P[Planner model<br/>one command per line] -->|each line as it is written| G
    D --> G
    G[Safety gate<br/>rules, risk, confirmation] --> E[Executor<br/>mouse and keyboard]
    E --> M[Your Mac]
    M -->|fresh frames| S
    U[You: Esc twice,<br/>mouse or keyboard] -.->|stop or pause| E
```

## 功能特性

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/freefall-readme-hero-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="assets/freefall-readme-hero-light.png">
    <img src="assets/freefall-readme-hero-light.png" alt="Talk, it clicks. A spoken request, &quot;Find Jev in Directory&quot;, and the Freefall cursor moving to the search field of a contacts app on a Mac.">
  </picture>
</p>

- **原生 macOS 应用。** 一个菜单栏应用，支持按住说话（按住 ⌃Space）、屏幕上的伴生光标（会显示它即将操作的位置），以及四种输入模式：演练（Dry-run）、后台（Background）（在你指针不动的情况下于其他应用内工作）、代驾（Drive）和引导（Guide）（只讲解、只指示、只绘制，绝不实际执行）。见 [macOS 应用](#macos-应用)。
- **语音回复。** 每条回复到达时都会在你的 Mac 上直接朗读，无需密钥、无需网络。也可以选用 OpenAI 的语音。按 ⌃Space 或 Esc 可立即停止。
- **任意模型。** 一串 `vendor:model` 即可选定规划模型：OpenAI、Anthropic、Gemini、OpenRouter、Ollama、LM Studio、vLLM，或任何兼容 OpenAI 的服务器。你也可以通过已经登录的 Codex CLI 使用你的 ChatGPT 订阅，无需 API 密钥。不依赖任何厂商 SDK；每个适配器都只是一个轻量的 HTTP 客户端。
- **持续屏幕。** 基于 ScreenCaptureKit 采集，只发送发生变化的帧，并做降采样与时间戳处理。支持 Retina 与多显示器。可用 `--exclude-app <bundle id>` 将任意应用排除在采集之外。
- **语音输入。** 实时麦克风或 WAV 文件。你说话时会持续检查部分转写结果，一旦请求完整，智能体立刻开始工作。
- **即时命令，无需模型。** 「向下滚动」「下一个标签页」「放大」「按 cmd+t」「点击」「输入 hello」「打开 Safari」，以及滚动之后的「再来一次」或「再多一点」，都能在不调用模型、不需要密钥的情况下约在一毫秒内完成，并且和其他一切一样经过同样的安全门与模式控制。其他内容才会交给模型。见 [命令语法](#命令语法)。
- **命令边流式边执行。** 规划模型每行写出一条命令（`click`、`type`、`press`、`drag`、`scroll`……），每一行在写完的瞬间就会执行。
- **快速决策模型。** 范围明确的判断（这段话是对我说的吗、这一步做完了吗、这个动作有风险吗、这份计划还新鲜吗）会交给一个有明确类型的后端：OpenAI Decisions、任意厂商的结构化输出、TypeSafe，或离线启发式判断。
- **实时与计算机操作模型。** 支持 OpenAI Realtime、Gemini Live 和 Gemini Computer Use 作为提供方。
- **实时模式（预览）。** 一个始终在线的语音与屏幕会话：一个实时模型听你说话、观察屏幕，并在你讲话时通过工具执行操作。见 [实时模式](#实时模式预览)。
- **六个时钟。** 每个动作都会把观测、传输、推理、派发、应用响应和反馈时间记录到本地 JSONL。`freefall replay` 打印这张表；`freefall bench` 测量采集与服务方延迟。
- **MCP 服务器。** `freefall mcp` 让其他智能体（Claude Code、Codex、Cursor）观察屏幕、启动任务，并通过同一道安全门发送命令。见 [从其他智能体使用](#从其他智能体使用mcp)。
- **大脑服务器。** `freefall serve` 在本地 WebSocket 之后运行规划模型、决策模型、安全门和任务列表。macOS 应用会把画面帧和音频推送给它。
- **不打扰你。** 应用默认在后台模式下操作，只有在发送、删除、支付或输入密码之前才会询问。按两次 Esc 可停止一切。命令行默认保持演练模式，除非你传入 `--live`。见 [安全](#安全)。

## 命令行

`make app`（或 `make brain-only` 以跳过应用）会把 `freefall` 命令装到 `.venv` 中。若想手动安装：

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"            # add ,voice for the microphone: ".[dev,voice]"
```

先为运行它的终端授予屏幕录制、辅助功能和输入监控权限，然后检查你的配置。`doctor` 会显示权限、它能看到哪些 API 密钥（只显示名称，绝不显示值）、所选模型及其密钥是否可用（此处以及应用中）、哪些模型能够应答，然后用直白的话语列出需要修复的地方，并给出应打开的确切系统设置页面：

```bash
freefall doctor
```

在真实屏幕上执行演练。它会打印命令以及这些命令会引发的系统事件，不会注入任何输入：

```bash
export OPENROUTER_API_KEY=...       # and OPENAI_API_KEY for the decision model
freefall run --dry-run --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

当演练结果看起来没问题，就切到实况。Freefall 会先请你确认。在一秒内连按两次 **Esc** 可停止一切；触碰鼠标或键盘会暂停智能体。

```bash
freefall run --live --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

用嘴说而不是打字：

```bash
freefall run --voice --provider gemini:gemini-3.1-flash-lite           # microphone
freefall run --voice-file hello.wav --provider gemini:gemini-3.1-flash-lite
freefall replay runs/                                                  # timing table of the last run
```

## 实时模式（预览）

实时模式保持一个实时多模态模型持续连接：它持续听你说话，在屏幕变化时看到画面（说话时大约每秒一帧，空闲时更少），并在你还在说话时就通过工具调用执行操作。它与 `--live` 标志无关，后者只是关闭演练模式。

- **工具。** `act` 执行命令行，`find` 先从目标应用的无障碍树中解析出被描述的目标，找不到时回退到定位（grounding）模型，`check` 询问决策模型某件事是否已完成，`say` 在语音气泡中显示文本，`task` 把较长的多步骤工作交给常规规划器。
- **同样的安全机制。** 每个动作都经过与 Freefall 其余部分相同的安全门：发送、删除、支付与凭据需要确认，演练、后台与代驾模式同样适用，按两次 Esc 也同样有效。只有靠近 `find` 返回结果时才接受原始坐标。
- **隐私。** 实时模式开启期间，会把你的语音和整个屏幕推送给实时模型。在私密模式（Private mode）下只采集并读取你选定的那个应用：无障碍查询只读取该应用，其窗口之外的内容在画面中被遮蔽。两种模式都不会读取密码字段的值。
- **提供方。** `freefall.toml` 中的 `live_provider`：`gemini-live:<model>`（默认）或 `openai-realtime:<model>`。`qwen:<model>`（Qwen Omni 实时）是实验性的、未经测试：命令行可以使用，应用从不提供它。`fake:fixture` 用于离线测试。

在应用的弹出面板中点击 **Live** 即可开启，或以无界面方式运行：`app/build/freefall-client connect --target-app FixtureApp --mode background --live`。`freefall bench live` 会在 `FixtureApp` 上对比实时模式与规划器循环。

实时模式仍是预览版。使用真实模型的结果仍在测量中，OpenAI Realtime 后端也还没有针对实时 API 跑通过。

## macOS 应用

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/freefall-app-popover-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="assets/freefall-app-popover-light.png">
    <img src="assets/freefall-app-popover-light.png" alt="The Freefall menu-bar popover: a field to ask Freefall to do something with a Control-Space hint, the Dry-run, Background and Drive mode switch, and a running task, Search for Jev, with its finished steps, a Press Search step waiting 3 seconds, and a Stop button." width="360">
  </picture>
  <img src="assets/freefall-app-onboarding-light.png" alt="Freefall onboarding, step 4 of 6: Pick a model, with a provider menu, the model name, a field to paste the key into the Keychain, and a link to use the Demo model instead." width="440">
</p>

面向 Mac 的 Freefall 是位于 `app/` 目录下的菜单栏应用（Swift，macOS 14 或更高版本）。它采集屏幕，把画面连同你的语音推送给 Freefall 大脑，并执行大脑给出的命令。使用命令行工具即可构建，无需 Xcode。

```bash
make app                             # .venv brain + app/build/Freefall.app, ad-hoc signed
make app-debug                       # same with a faster debug build
```

每一次临时（ad-hoc）构建都会产生新的签名，而 macOS 会把屏幕录制、辅助功能、输入监控和麦克风权限绑定到该签名，因此重新构建后这些权限会悄然失效（系统设置里仍显示为开启，但那是旧构建的权限）。如果你经常重新构建，请使用 `make app-stable`：它会在首次运行时在自己的钥匙串中创建一个自签名身份（`app/scripts/local-identity.sh`），并用该身份签署之后的每一次构建，这样你只需授予一次权限就能一直保留。该身份只存在于你的 Mac 上，不是开发者 ID（Developer ID）。把已有安装从临时签名切换到 `make app-stable`，需要最后再走一轮授权流程。

当大脑地址（默认 `ws://127.0.0.1:8765/v1/session`）没有响应时，应用会从本目录的 `.venv`（或用 `uv run`）以你选择的模型启动大脑，并在你退出时把它关停。你在引导流程或设置中粘贴的密钥保存在你的登录钥匙串中，只以环境变量的形式交给那一个大脑进程：绝不经过网络，也绝不写入文件或日志。保存密钥或更换模型会重启该大脑，因此粘贴的密钥立即生效。如果有缺失项，弹出面板会告诉你该运行什么。大脑的日志位于 `~/Library/Logs/Freefall/brain.log`。

若你想自己运行大脑（换个端口、放在远程机器上，或使用环境中的自有密钥），先启动它，应用会直接使用它；也可以在设置中关闭「Start the brain automatically」。保存在应用中的密钥不会发送给你自己启动的大脑，请在 `freefall serve` 之前导出：

```bash
freefall serve --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

**说话：按住 ⌃Space**（Control 和 Space），在任意应用中都可以，说完松开即可。也可以在弹出面板中输入。快捷键会显示在引导流程的最后一屏、弹出面板的提问框下方，以及 设置 > 快捷方式 中。在你还没有模型密钥之前，可以先在引导流程的演练里试试「向下滚动」这类即时命令。

**权限。** 引导流程会带你逐项完成，并打开对应的系统设置页面。

| 权限 | 用途 |
|---|---|
| 屏幕录制 | 为模型提供画面帧 |
| 辅助功能 | 按下按钮、聚焦输入框、插入文本；投递输入事件；感知你何时触碰鼠标或键盘 |
| 麦克风 | 按住说话，仅在按住 ⌃Space 时开启 |
| 输入监控 | 仅当 macOS 在没有它的情况下拒绝只读输入监听时需要 |

**四种模式。** 在弹出面板中选择其一。

<p align="center">
  <img src="assets/freefall-feature-modes.png" alt="Three modes. Dry-run shows what it would do and clicks nothing. Background works inside the target app and your pointer never moves. Drive uses your real mouse and keyboard, and you move to take over. Esc twice stops everything.">
</p>

| 模式 | 它会做什么 | 你的指针 | 当你触碰鼠标或键盘时 |
|---|---|---|---|
| 演练（Dry-run） | 规划输入，并把伴生光标显示在目标处。不会投递任何内容。 | 不动 | 当前命令停止 |
| 后台（Background，应用默认） | 通过辅助功能在正在操作的应用中执行动作（按键、聚焦、插入文本），否则只向该应用发送输入。其他应用可以保持在最前面。 | 从不移动 | 无事发生：你可以继续在其他应用中工作 |
| 代驾（Drive） | 像人一样使用真实的鼠标和键盘。需要在 设置 中开启「Allow Drive mode」。 | 会移动 | 你接管：命令停止，按住的按键和鼠标按钮会被释放 |
| 引导（Guide） | 口头回答「我该怎么……？」，然后把伴生光标飞到正确的位置并加上标签，还可以画圈、高亮或画箭头。绝不点击或输入：在此模式下应用会拒绝一切执行类命令。 | 从不移动 | 无事发生：你本来就该跟着做 |

在每种模式下，一秒内连按两次 **Esc** 都能停止一切。需要你确认的动作会显示一个带倒计时的胶囊提示，内含「取消」和「立即执行」：

<p align="center">
  <img src="assets/freefall-app-confirm-light.png" alt="A confirmation pill over a Directory window: Press Search in 30 seconds, with Cancel and Now buttons, while the paused Freefall companion waits on the Search button." width="600">
</p>

伴生光标让你一眼看清 Freefall 正在做什么：

<p align="center">
  <img src="assets/freefall-app-states-dark.png" alt="The Freefall companion in seven states: Idle follows your cursor, Listening shows rings that follow your voice, Thinking shimmers, Working flies and leaves a trail, Paused is amber and still, Error shakes once with a plain message, Done has landed and verified.">
</p>

后台模式已针对包内的测试应用 `FixtureApp` 做过端到端测试：Freefall 在其搜索框中输入并按下搜索，结果标签通过辅助功能读回「Results for Jev」，且最前方的应用始终没有改变。

对于脚本和 CI，仓库提供了一个技术栈相同但没有界面的客户端：

```bash
app/build/freefall-client doctor           # permissions, displays, keyboard layout
app/build/freefall-client connect --brain ws://127.0.0.1:8765 --mode background --target-app FixtureApp
```

Swift 测试离线运行（不采集、不使用麦克风、不投递输入；其中一个测试会在 `.venv` 存在时从一个空闲本地端口启动大脑）：

```bash
cd app && ./scripts/test.sh                # use this rather than plain `swift test` with only the Command Line Tools
```

## 从其他智能体使用（MCP）

`freefall mcp` 通过 stdio 提供 MCP 服务。若要使用 HTTP，请用 `openssl rand -hex 32` 生成一个随机密钥并设为 `FREEFALL_MCP_TOKEN`，然后启动 `freefall mcp --http 127.0.0.1:8766`，并在每个请求中带上 `Authorization: Bearer <token>` 访问 `http://127.0.0.1:8766/mcp`。把你的提供方密钥放进服务启动时的环境变量中。如果客户端找不到 `freefall`，请使用 `command -v freefall` 输出的完整路径。

Claude Code：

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

工具：

| 工具 | 作用 |
|---|---|
| `freefall_observe` | 最新画面帧，以及标签、模式和任务 |
| `freefall_run_task` | 启动一个任务（`text`、`mode`，可选 `provider` 和 `decider`）；返回任务 id |
| `freefall_task_status`、`freefall_tasks` | 跟踪单个任务或列出全部任务 |
| `freefall_act` | 发送命令行，经校验后通过安全门 |
| `freefall_decide` | 就当前画面向决策模型提出有明确类型的问题 |
| `freefall_point` | 把一步鼠标操作（`Click the "Apply" button`）交给可选的指针通道 |
| `freefall_stop` | 停止规划器并取消待执行命令 |
| `freefall_set_mode` | 在空闲时于 `dry-run`、`background`、`drive` 和 `guide` 之间切换 |

在应用已连接的情况下运行 `freefall serve`，MCP 服务器就会通过同一个大脑驱动应用。如果没有连接应用，它会自行采集屏幕，并且只以演练模式运行。

## 使用任意模型

| 提供方字符串 | 用途 |
|---|---|
| `openai:<model>` | OpenAI Responses API，流式 |
| `openai-realtime:<model>` | 通过 WebSocket 使用 OpenAI Realtime |
| `anthropic:<model>` | Anthropic Messages API，流式 |
| `gemini:<model>` | Google Gemini，流式 |
| `gemini-live:<model>` | Gemini Live API（输入音频和画面帧） |
| `gemini-computer-use:<model>` | Gemini Computer Use，动作转换为命令 |
| `openrouter:<model id>` | OpenRouter 上的任意模型，例如 `openrouter:anthropic/claude-haiku-5.5` |
| `ollama:<model>`、`lmstudio:<model>`、`vllm:<model>`、`openai-compatible:<model>` | 本地或自托管服务器 |
| `chatgpt:` 或 `chatgpt:<model>` | 你的 ChatGPT 订阅，无需 API 密钥：运行你已安装并登录的 Codex CLI（`codex login`），并被严格限制（无 shell、无应用、无网页搜索、无 MCP 服务器、只读、临时）在一个只返回命令行的工具上。在应用中：设置 > 模型 > Use my ChatGPT plan |

决策模型（`--decider`）：`openai:gpt-6-luna`（OpenAI Decisions API）、`structured:<提供方字符串>`（来自上述任意提供方的 JSON 答案）、`jev`（TypeSafe）、`jev:openrouter:typesafe/jev-1.14`（通过 OpenRouter 的 Decisions API 调用 Jev，使用与规划器相同的 OpenRouter 密钥）、`local`（离线启发式判断，未设置密钥时使用）。

密钥在调用时从环境变量（`OPENAI_API_KEY`、`ANTHROPIC_API_KEY`、`GEMINI_API_KEY`、`OPENROUTER_API_KEY`……）中读取，绝不写入磁盘。如需使用其他变量名，用 `--key-env anthropic=MY_CLAUDE_KEY`。参见 `.env.example`。

指针通道（可选）：设置 `FREEFALL_POINTER=dexter` 和 `FREEFALL_DEXTER_URL=ws://host:port/ws` 指向一个运行中的 Dexter-1 服务器后，规划器可以写出 `point "Click the \"Apply\" button"`，由一个小型指针模型找到目标。它返回的点击、滚动和拖拽都会经过同样的安全门与模式控制。它只能看到客户端所指定的那一个应用的画面帧。在 M1 Pro（MLX）上一步约需 0.95 秒；4090 级 GPU 约为 0.13 秒。`freefall doctor` 会检查连接。指令文本和该应用的画面帧会发送到那台服务器：若为远程服务器，请使用 `wss://` 或 SSH 隧道，并设置 `DEXTER_SERVER_KEY`（服务端）和 `FREEFALL_DEXTER_KEY`（Freefall）；除非设置 `FREEFALL_DEXTER_ALLOW_CLEARTEXT=1`，否则指向其他主机的 `ws://` 会被拒绝。

## 为什么它感觉很快

- **持续屏幕，而不是轮流截图。** 画面随屏幕变化不断流入，因此规划器始终能看到最新的画面，无需等待采集步骤。
- **命令逐行派发。** 在模型还在写第二行时，第一个点击就已经执行了。
- **快速判断交给决策模型。** 是/否和选一这类问题交给专为它们打造的模型，而不是规划器。在同一张截图上，五次类型明确的判断在 OpenAI Decisions API 上耗时 736 毫秒，而 Responses API 上首次出字耗时 2,619 毫秒（单次运行，非基准测试）。
- **风险检查与流式并行。** 每条命令在对应行到达时立即被评估，因此安全性不必等待整段回复。

## Freefall 对比

<p align="center">
  <img src="assets/freefall-feature-compare.png" alt="Freefall compared with the two products in the table below on open source, models, platforms and price. Freefall: MIT, any model, macOS, free apart from your model usage.">
</p>

| | Freefall | OpenAI Skydive | HeyClicky |
|---|---|---|---|
| 开源 | 是，MIT | 否 | 否（存在一个旧的 MIT 快照） |
| 模型 | 任意：OpenAI、Anthropic、Gemini、OpenRouter、本地 | 仅限 OpenAI | 由厂商决定 |
| 平台 | macOS | macOS | macOS 和 Windows |
| 价格 | 免费，你只需支付模型用量 | ChatGPT Pro，每月 100 美元起 | 有免费版，以及 20 美元和 100 美元套餐 |

其他产品的详细信息截至 2026 年 12 月。

## 命令语法

```
move X Y            click X Y [left|right|middle] [xN]     double X Y
drag X1 Y1 X2 Y2    scroll X Y DX DY                        type "text"
press KEY[+KEY]     hold KEY | release KEY                  wait MS
hold mouse [left|right|middle] | release mouse
inspect X Y W H     say "short spoken reply"                done "summary"
task add "..." | task activate ID | task done ID | note "..."
point "Click the \"Apply\" button"   (pointer lane, when configured)
press #N            type #N "text"      focus #N             (accessibility element N)
open "Safari"       open "Downloads"                        (open an app or a folder)
point X Y ["label"] | point #N ["label"]                     (Guide mode: show, never act)
circle X Y R        arrow X1 Y1 X2 Y2   highlight X Y W H    clear   (ink on the overlay)
```

**即时命令。** 这类请求会跳过模型：大脑会优先匹配它们，并把上述命令行通过同样的安全门与模式发送出去。

| 说或输入 | 执行 |
|---|---|
| scroll up / down [N]、scroll down a bit | 在指针处（按住说话时）或屏幕中心执行 `scroll` |
| next tab、previous tab | `press control+tab`、`press control+shift+tab` |
| zoom in、zoom out | `press cmd+=`、`press cmd+-` |
| press cmd+t、press return | `press ...` |
| click、double click、right click | 在你松开 ⌃Space 时的指针位置执行 |
| type hello、type "see you at 5, ok" | `type "..."`（像任务一样的文字请加引号） |
| open Safari、open the Downloads folder | `open "..."`：后台模式打开时不抢焦点，代驾模式会把它切到前台，演练模式只检查名称 |
| again、a little more | 在 15 秒内重复上一次滚动（或它的一半） |

坐标是截图像素；执行器会将其映射到屏幕点。当应用限制为单个目标应用时，每一轮还会把该应用的无障碍元素列为 `#N`，模型可以按编号对元素执行操作，而不必猜测像素。应用会在动作发生前再次检查该元素，若已改变则拒绝执行。

## 哪些内容会离开你的电脑

Freefall 运行期间，会把你的屏幕推送给所选模型，就像其他屏幕智能体一样。首次运行时，在任何画面帧发出之前会有一块屏幕告知你：「Freefall sends your screen, your voice and the text of the app you are using to <provider>, while it is running.」你接受一次即可。在连接期间，菜单栏会显示内容的去向：为你工作时显示「Screen → OpenAI」，空闲时显示「Shared with OpenAI when you ask」，路由转发你的请求时显示「OpenRouter (Google model)」。

| 内容 | 整个屏幕（默认） | 私密模式（单个应用） |
|---|---|---|
| 画面帧 | 你所用显示器上的所有窗口 | 仅该应用的窗口，其余为黑色 |
| 语音 | 你按住 ⌃Space 期间，或实时模式开启期间始终采集 | 相同 |
| 辅助功能文本 | 正在被操作的应用；绝不含密码字段 | 仅该应用；绝不含密码字段 |

| 谁会收到 | 内容 | 频率 |
|---|---|---|
| 你的模型（OpenRouter、OpenAI、Anthropic、Google） | 最新画面帧、任务、辅助功能文本 | 每个规划轮次一次 |
| 实时模型（默认 Google，或 OpenAI） | 语音与屏幕 | 实时模式开启期间：说话时约每秒 1 帧 |
| OpenAI（若已保存其密钥） | 按住说话的音频；用于安全检查的动作与画面帧 | 每次按住说话；每次点击或输入文字 |

使用本地模型则一切都不离开你的 Mac。设置 > 隐私 可在整屏与私密模式之间切换。

## 安全

Freefall 为你行动，同时尽量不打扰你，而且你随时可以让它停下：

- **应用中默认后台运行。** 它在你的应用中操作，而你的指针保持不动。演练（只规划、不投递任何内容）和代驾（使用真实鼠标和键盘，需在设置中主动开启）都触手可及。命令行默认保持演练模式，除非你传入 `--live` 并确认。
- **只在你无法撤销的事情前询问。** 发送消息或邮件、删除、购买与支付，以及输入凭据都会先询问。其他操作直接执行，不作提示。设置 > 安全 可以彻底关闭确认。
- **按两次 Esc 停止一切。** 在一秒内按两下即可；按住的按键会被释放。若无法监听此操作，`--live` 会拒绝启动。
- **你的输入优先。** 在命令行以及应用的代驾和演练模式下，移动鼠标或输入文字都会让智能体停下。在后台模式下，它操作时你仍可在其他应用中工作，而按两次 Esc 依然能让它停下。如果使用游戏手柄、头部指针或其他辅助指针，请将 设置 > 安全 > 指针容差 设为「辅助」：指针漂移不再算作接管，而刻意的移动、点击或按键仍然算。
- **密码不外泄。** 密码和安全输入框的值绝不会被读取或发送。
- **没有遥测。** 计时日志只保存在你这台机器的 `runs/` 下。画面帧只会发往你选择的模型提供方；若不能接受，请使用本地模型。
- **MCP 保持本地。** HTTP 绑定到 `127.0.0.1` 并要求 bearer 令牌。任何持有该令牌的人都能使用同一个大脑并看到屏幕图像。只与可信客户端共享。

请私下报告漏洞；参见 [SECURITY.md](SECURITY.md)。

## 常见问题

**我需要 API 密钥吗？** 试用不需要：Demo 模型是脚本化的、可离线运行，通过 Ollama 使用本地模型也不需要密钥。要做真正的工作，一个 OpenRouter 密钥就能覆盖大部分模型；OpenAI、Anthropic 和 Gemini 的密钥也可直接使用。

**我的密钥放到哪里？** 应用把它们保存在你的登录钥匙串中，并把大脑需要的那些（你的模型密钥、实时模型密钥，以及用于语音的 OpenAI 密钥）以那个进程的环境变量形式交给它启动的大脑。你自己启动的大脑和命令行则直接读取你的环境。密钥绝不会被写入文件或日志，会回显密钥的服务方错误在显示或记录前也会被清洗。

**什么会离开我的 Mac？** Freefall 运行期间的整个屏幕（或私密模式下某个应用的窗口）、你按住 ⌃Space 期间或实时模式开启期间的语音，以及你正在使用的应用的文本，都会发送给你选择的提供方。见 [哪些内容会离开你的电脑](#哪些内容会离开你的电脑)。没有任何遥测。若不希望有任何内容离开本机，请选择本地模型。

**它会接管我的鼠标吗？** 只有在代驾模式下，而该模式必须在设置中开启。演练不投递任何内容，后台在你指针不动时于你的应用中操作。每种模式下按两次 Esc 都能停止一切。

**我需要 Xcode 吗？** 不需要。命令行工具足以完成全部构建和测试。

**应用说找不到它的大脑。** 在 Freefall 目录中运行 `make app`（它会记录大脑所在位置），然后点击重试。其他任何缺失项，`make doctor` 都会解释清楚。

**支持 Windows 或 Linux 吗？** 暂不支持。Freefall 需要 macOS 14 或更高版本。Windows 正在推进中：仓库里有一个供贡献者使用的实验性、未测试的 Windows 命令行版本，参见 [issue #63](https://github.com/walidboulanouar/freefall/issues/63)。

## 路线图

- 提供已签名并公证的应用下载，让你不必自己构建应用。
- MCP 服务器：更多工具和远程大脑。
- 更多提供方和决策后端。
- 发布跨模型的延迟基准测试。

## 参与贡献

欢迎提交 Pull Request。测试离线运行，不使用网络，也不进行真实输入。环境搭建与保证在他人机器上安全运行的规则，请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。

```bash
make test                     # Python tests, then Swift tests (CI runs the same on macOS)
```

## 许可证

MIT。参见 [LICENSE](LICENSE)。

可选的指针通道会与 Steelman Labs 的 [Dexter-1 0.8B](https://huggingface.co/SteelmanLabs/Dexter-1-0.8B) 通信，该模型及其[服务端代码](https://github.com/Steelman-Labs/dexter)采用 Apache 2.0 许可。两者都未随包分发；服务端需由你自行运行。
