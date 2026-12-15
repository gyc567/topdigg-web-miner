---
title: "2,810 Stars in One Night: The True Dividing Line for an Open-Source Skydive Alternative"
date: "2026-12-15"
description: "Hours after OpenAI locked a screen-reading, mouse-clicking computer agent into the ChatGPT Pro subscription, an MIT-licensed alternative named Freefall appeared on GitHub. This piece breaks down its safety-gate design, its four operating modes, its model-agnostic architecture and MCP integration, verifies its four real gaps (built in a day, ad-hoc signing silently invalidates permissions, the Windows/Linux clients are unusable, and the marketing claims need discounting), and gives you a reproducible 8-step hands-on tutorial."
author: "瑞哥观势"
tags:
  - Open Source
  - Computer Agents
  - AI Safety
  - Agents
  - MCP
  - Cost Efficiency
categories:
  - In-Depth AI Tool Analysis
keywords:
  - "Freefall"
  - "OpenAI Skydive"
  - "Computer Agent"
  - "Safety Gate"
  - "MCP"
  - "Background Mode"
  - "Local Models"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

**Conclusion first:**

On December 14, 2026, OpenAI launched Skydive in the ChatGPT desktop app, a computer agent that can see the screen and click the mouse. It is available only to ChatGPT Pro (from 100 USD per month) and Business Premium, and in the European Economic Area, the UK and Switzerland it is Business Premium only.

On December 15 — a dozen or so hours after Skydive went live — an open-source project called Freefall appeared on GitHub. By the evening of the day I finished writing this piece, it had already collected 2810 stars and 505 forks, more than doubling in a single day.

But what I actually want to talk to you about is not the star count. It is the layer of stuff in the Freefall repository that you are likely to overlook: **260 lines of safety-gate code.**

Because the computer-agent track will split into two kinds of company: one that treats "can it click" as the moat, and one that treats "what must not be clicked" as the moat. The judgment you need to make as a boss today is which one to bet on.

**A counterintuitive fact**: Skydive sells a subscription; Freefall sells an MIT license. In other words, **teams that can use OpenAI models but do not want to pay a 100 USD monthly fee — or that are not allowed to let screen content leave the country — now have a free alternative.** This is the real business meaning of the project.

**A second counterintuitive fact**: the Freefall author wrote in the repository that it was built in roughly 30 minutes on the night Skydive launched, and that it was built using Skydive itself. I cannot verify that claim independently, but it points to a very practical conclusion: **once the price of the underlying model (the one that can read screens and understand screenshots) falls low enough, the engineering barrier for "connecting a model to the operating system" collapses to a few evenings.** The moat is not in how fast you can build it.

## I. What Freefall Actually Is: A macOS Agent That Listens to You, Watches the Screen, and Acts on Your Behalf

Architecture in one sentence: it splits "see the screen" and "act" into two roles, with a safety gate in between.

- **Planner model**: receives screen frames and your voice, and outputs one command per line (click, type, press, scroll, drag). It executes each line as soon as it is written, without waiting for the whole reply to finish.
- **Decider model**: answers only bounded boolean-or-choice questions, such as "is this sentence addressed to me", "is this step done", "is this action risky", "is this plan still fresh". These questions go to a backend optimized for multiple choice, instead of asking a large language model.
- **Safety Gate**: every single command must pass through it before execution. It returns allow, confirm, or deny.
- **Executor**: translates commands into macOS events and injects them into the real mouse and keyboard.

Why split out the decider model? If a large model can already see the screen and act, why keep another model around? The repository README offers the author's own measurement: on the same screenshot, making five typed judgments took 736 milliseconds with the OpenAI Decisions API, versus 2619 milliseconds waiting for the first text segment with the Responses API. **The author himself labels it "a single run, not a benchmark"**, and I have to say that for him — but from an engineering standpoint the direction of this split is right: routing "fast judgments" and "slow planning" separately saves both latency and money compared with letting one large model do everything.

I counted the code size myself:

- Python brain (planning + deciding + safety gate + execution + protocol): 79 files, 14670 lines
- Native macOS Swift client (menu bar app + headless client + FixtureApp for tests): 14720 lines
- Rust clients (Windows / Linux): `clients/core` plus one platform crate each
- Protocol: `protocol/freefall-protocol.v1.json`, defined with JSON Schema; one protocol, three implementations sharing it, with Python, Swift and Rust each having tests that validate against the schema

Test density is not low either: 47 test files and 412 test functions on the Python side, plus two more suites for Swift and Rust.

What is interesting is how the author explains the choices: **the brain is written in Python because it has to be packed into every install; the Windows and Linux clients are written in Rust because "a program that injects input into your computer deserves a memory-safe language."** That reason is far more pragmatic than "Rust performs better."

## II. Where It Is Actually Stronger Than Skydive: Four Differences a Boss Can Feel Directly

### 1. No model lock-in: whatever model you use, it becomes that model's transport layer

The providers Freefall supports are a list of `vendor:model` strings:

- `openai:` / `anthropic:` / `gemini:` / `openrouter:` / `gemini-live:` / `gemini-computer-use:` / `openai-realtime:`
- Local or self-hosted: `ollama:` / `lmstudio:` / `vllm:` / `openai-compatible:`
- `chatgpt:` — no API key needed, it goes through the Codex CLI you are already logged into, with permissions locked to read-only, temporary, and returning a single command-line tool call

**What this means for a boss**: you can switch between "sensitive data never leaves" and "use the strongest model" instead of being locked into one subscription. Run a local model with Ollama and neither your screen nor your voice leaves your machine.

### 2. Background mode: it works while your mouse stays still

This is the design I find most commercially valuable. Four modes:

| Mode | What it does | Your mouse | When you touch keyboard or mouse |
|---|---|---|---|
| Dry-run | Only plans and displays, never clicks | Does not move | The current command stops |
| Background (app default) | Operates inside the target app via accessibility, another app can stay in the foreground | **Completely still** | No effect on you, you can keep doing other work |
| Drive | Uses the real mouse and keyboard, operating like a human | Moves | You take over, commands stop and any held keys are released |
| Guide | Only explains, only points, only draws circles, **refuses to execute any operational command** | Does not move | No effect |

**Why this one is valuable**: Skydive is a feature of the ChatGPT desktop app, and what it wants is "you watch the screen while it operates." Freefall's Background mode means **you can keep working while it runs a batch job.** For a boss who has to switch between a dozen windows a day, this is not a UX upgrade, it is the difference between usable and not usable.

### 3. Safety Is Not "Asking the Model" — It Is Hard-Coded in the Code

This section is the core of the article, the place where Freefall pulls away from its competitors.

There is a self-labeled passage in the repository, quoted from a comparison page: another open-source alternative, Opensky, states in its security notes that confirmation for sensitive operations is "requested from the model, not enforced by the operating system." That difference is not a wording issue, it is an architectural one.

The execution order of Freefall's safety gate is hard-coded:

**Step one, hard deny rules.** Regex matching of dangerous shell text: `rm -rf`, `sudo`, `mkfs`, `dd if=`, `:(){`, curl piping into `sh`, `diskutil erase`, `csrutil disable`. On the Windows side there is another set: `del`, `erase`, `rmdir`, `diskpart`, `bcdedit`, `cipher /w`, `format`, `reg delete`, `vssadmin delete`, `powershell -enc`. And it is not simple substring matching: it matches on **command position** (accounting for separators such as `;` `|` `&` `(` and shell wrappers), so an innocent sentence like "please format this report for me" will not be caught by accident.

There is another detail worth mentioning: the deny check de-obfuscates the shell text before judging it, expanding `${IFS}` into spaces and undoing backslash escaping (`s\udo` equals `sudo`). **Attackers hide commands, so a safety gate cannot only check the literal text.**

**Step two, mandatory confirmation rules.** File-deletion key combos (`cmd+delete`, `cmd+shift+delete`, `cmd+option+delete`, and Windows' `shift+forwarddelete`), plus **input text containing newlines**, because typing a newline equals pressing Enter midway, which can send a message out. Reverse deletion and deletion that bypasses the trash require confirmation; locking, running, and quitting an app do not.

**Step three, the decider model scores risk.** Only "irreversible high-risk actions" are put to the decider model: sending messages, sending email, deleting, purchasing and paying, entering credentials. Holding a key, dragging, pasting, quitting an app, ordinary clicks and typing are not asked about.

Here is a detail that is done with restraint: **a low risk score cannot override the first two steps.** In other words, even if the model says "this deletion is very safe," the hard deny rules still stop it. That is the correct place to put the model in a power structure: the model can only add, never subtract.

**Step four, a physical emergency stop.** Pressing Esc twice in a row (within 1 second) stops everything and releases all held keys and mouse buttons. In `--live` mode, if the tap that listens for input cannot be installed, it refuses to start outright.

### 4. Privacy: Everything Is Uploaded by Default, but the Project Says So Up Front

This point has to be reported honestly. **Freefall by default pushes your entire screen to the model**, and the repository states this plainly:

- Screen frames: by default the whole display; in Private mode only the window of the app you specify is sent, with everything else blacked out
- Voice: while you hold `Control+Space`; continuous in Live mode
- Accessibility text: the text of the app being operated on — **the values of passwords and secure input fields are never read and never sent**

Its approach: on the first connection it shows a page explaining that "while Freefall is running, your screen, your voice and the text of the app you are using will be sent to <provider>", you accept once; and during the run the menu bar always shows the flow, something like "Screen → OpenAI".

I think this design deserves a sentence of its own: **most tools bury the data flow in a settings page; Freefall turns it into a permanent runtime status display.** This is not a technical choice, it is trust design. Put differently: on what basis would you trust a project that has been open source for one day not to quietly upload one extra window?

And its privacy protection is **enforced by code**, not by prompt. There is a component called `FrameGuard` that checks on every frame whether any pixels outside the target app's window rectangle have lit up, and if the figure exceeds 0.5% it aborts the entire run. **When there is no known rectangle, it never lets the frame through** (fail closed). That is hard evidence that "privacy mode really only recorded that one app," rather than a slogan.

There is one easily overlooked engineering detail as well: error-message redaction. The repository has a dedicated `redact.py` that, when a provider gateway echoes the request back verbatim (`?key=xxx`, `Authorization: Bearer xxx`), replaces keys, tokens, JWTs, strings starting with `sk-`, and Google keys starting with `AIza` with `[redacted]`, and it **replaces longest-to-shortest by length**, so that a short prefix is not substituted first and leaves a long tail exposed.

## III. The Traps You Must Know: Four Reasons I Would Not Put This Into Production Yet

Let me pour some cold water. The project is good, but a good project is not the same as a production-ready one.

### Trap one: from zero to 2810 stars in one day — code maturity cannot possibly keep up

The repository was created at 00:03 (UTC) on December 15, 2026, and by that same evening it already had 28 commits, 94 open issues, and 505 forks. The contributors API shows at least 9 people involved, with 12 commits from the main author.

**What this means**: the project has not been through even one complete "someone else uses it and I do not care" cycle. The first item on the README Roadmap still says "signed and notarized app downloads, so that you do not have to build it yourself." **In other words, to run it today you have to clone it yourself, build it yourself, and handle the macOS permissions yourself.**

### Trap two: ad-hoc signing makes your system permissions silently expire

This is the nastiest category of trap on macOS, and Freefall hit it too and shipped a fix.

Every ad-hoc build has a new signature, and macOS binds the four permissions of "Screen Recording", "Accessibility", "Input Monitoring" and "Microphone" to that signature. **Every time you rebuild, those permissions quietly stop working** — System Settings still shows them as enabled, but that is for the old build.

Freefall's fix is `make app-stable`: on first run it creates a self-signed identity in its own keychain and signs every later build with it, so the permissions survive. That identity stays on your machine only and is not a Developer ID. Switching from ad-hoc to stable requires you to authorize once more.

**From a boss's perspective**: if you plan to let a team use this, the first thing to teach them is not how to install Python, it is how to use `make app-stable`; otherwise someone will report every week that "it worked yesterday and does not work today".

### Trap three: the documentation contradicts itself about Windows and Linux

This is a real contradiction I found while cross-checking, worth pulling out on its own, because **contradictions like this are the most direct indicator of project maturity.**

- The repository's `docs/llms.txt` says: Windows and Linux are planned, help wanted, **not available at the moment**
- In the same repository, the `clients/` directory does contain two Rust crates, `clients/windows` and `clients/linux`, with `atspi.rs` and `display.rs` on the Linux side
- But the README says: Windows has **an experimental, untested CLI**, for contributors only, tracked as issue #63

The conclusion is clear: **the Windows and Linux client code exists, but it has not been tested and is unusable.** If you want to use it on those two platforms, the realistic option is to look at the other open-source project Opensky (I checked its repository data: created December 14, 2026 at 22:23, MIT, JavaScript/Electron, 460 stars and 64 forks, and its own description also says experimental).

**Verdict**: if your team is on Windows, this road does not work today. Do not get carried away by the "cross-platform" narrative.

### Trap four: discount the author's own marketing claims

The repository writes "built in about 30 minutes on the night OpenAI Skydive launched, using Skydive itself", and also "launch post on X passed 330,000 views" and "1,200+ GitHub stars and 190+ forks in its first day". All of these numbers come from the project's own documentation and I cannot verify them independently.

And note the shifting baselines: `llms.txt` says "1,200 stars on day one", while the actual figure by that evening was 2810. **The numbers in the same document are themselves growing.**

That does not mean the project is fake — the code is real and the tests are real. But **"built a Skydive replacement in 30 minutes using Skydive itself" is marketing, not a technical argument.** My reading is: the author almost certainly has a large body of prior groundwork (being able to use Skydive as a tool means he knows this area very well), and the 30 minutes refers to the night he assembled it, not to the night he came to understand the field from scratch.

## IV. Detailed Tutorial: Running in 60 Seconds, Then Evaluating in the Boss's Order of Priority

The commands and paths below are taken verbatim from the repository README, Makefile and `scripts/install.sh`.

### Environment requirements

- macOS 14 or later (check with `sw_vers -productVersion`; below 14 the install is refused outright)
- Command Line Tools (`xcode-select --install`); **a full Xcode is not needed**
- Python 3.11 or later, or install [uv](https://docs.astral.sh/uv/)
- On the Windows side there is only an experimental CLI, and production use is not recommended

### Step one: install it with one command

```bash
git clone https://github.com/walidboulanouar/freefall && cd freefall
make app                      # installs the Python brain into .venv + builds Freefall.app
open app/build/Freefall.app
```

`make app` does three things: it creates a `.venv` (installing only dependencies with exactly pinned versions), it compiles the Swift app, and it writes a small file to `~/Library/Application Support/Freefall/brain.json` telling the app where the brain is. **It installs nothing system-wide, and it does not ask you for a key at this step.**

If you rebuild often, use this:

```bash
make app-stable               # self-signed identity, so permissions survive rebuilds
```

### Step two: do not want the app, run it purely in the terminal

```bash
make demo                     # scripted fake model, dry run, no keys and no network
make doctor                   # what's missing and how to fix it, in plain language
```

### Step three: dry-run first, and see clearly what it intends to do

Do not skip this step. **Dry-run plans the steps and shows you where it would act, but clicks nothing.**

```bash
export OPENROUTER_API_KEY=...
export OPENAI_API_KEY=...     # for the decider model

freefall run --dry-run --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

It prints the commands and the system events those commands would produce, and **injects nothing at all**. Read through those commands first and check they are what you want.

### Step four: switch to live once you are satisfied

```bash
freefall run --live --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

It asks for your confirmation before starting. While it runs: **pressing Esc twice in a row (within 1 second) stops everything**, and real mouse or keyboard activity pauses the agent and hands control back to you.

### Step five: use your voice

```bash
freefall run --voice --provider gemini:gemini-3.1-flash-lite              # microphone
freefall run --voice-file hello.wav --provider gemini:gemini-3.1-flash-lite  # file
```

The microphone needs an extra dependency: `pip install -e ".[dev,voice]"`. In the app, hold `Control+Space` to talk and release to execute.

### Step six: for troubleshooting, use doctor

```bash
freefall doctor
```

It tells you: which permissions are missing (and which system settings page to open), the **names** of the API keys it can see (never the values), the currently selected model and whether its key works, and which models can answer. **"Which keys can be seen" only looks at variable names, not values** — that detail shows the author's attention to key handling runs through the whole project.

### Step seven: turn it into the hands and feet of your other AI tools (MCP)

This is the most valuable part for anyone doing automation. `freefall mcp` serves MCP over stdio:

```bash
claude mcp add freefall -- freefall mcp
```

Codex (`~/.codex/config.toml`):

```toml
[mcp_servers.freefall]
command = "freefall"
args = ["mcp"]
```

Cursor (`.cursor/mcp.json`):

```json
{ "mcpServers": { "freefall": { "command": "freefall", "args": ["mcp"] } } }
```

Exposed tools: observe the screen, start a task, query task status, send a command, ask the decider model, point at a mouse action, stop, switch modes.

If you want to go over HTTP, you have to generate a random key yourself:

```bash
export FREEFALL_MCP_TOKEN=$(openssl rand -hex 32)
freefall mcp --http 127.0.0.1:8766
# every request carries Authorization: Bearer <token>
```

**Note**: HTTP binds only to `127.0.0.1`, but **anyone holding the token can see your screen**. Give it only to clients you trust.

### Step eight: look at its own performance records

```bash
freefall replay runs/       # the timing table of the last run
freefall bench              # capture latency and provider latency
```

Every action records six timestamps — observation, transmission, inference, dispatch, application response and feedback — written to a local JSONL file. **I like this "six clocks" design a lot**: most agent tools only tell you that it is "slow"; this one tells you which segment is slow.

## V. Design Philosophy: What the Author Gave Up in the Trade-offs

This section is what I most wanted to tell a boss after reading the code.

### Sacrifice one: no vendor SDKs at all

CONTRIBUTING hard-codes the rule: **provider adapters use httpx directly, following the conventions of `providers/base.py` (`create(model, config)`, setting `self.timing`, and never putting keys in errors).**

The cost is maintaining each provider's streaming protocol adaptation yourself; the benefit is that **the dependency tree is small enough to pin version by version**, and switching model vendors requires no code change. For a tool that has to be packed into every install, that is the correct trade-off.

### Sacrifice two: dependencies are pinned exactly, and each one explains why

In `pyproject.toml` it is not `>=`, it is all `==`:

```toml
"mcp==1.30.0",
"httpx==0.29.0",
"pillow==13.0.0",
"pyobjc-framework-ScreenCaptureKit==13.1; sys_platform == 'darwin'",
```

And the comments explain the reason: the MCP SDK was bumped from 1.26.0 to 1.30.0 to fix several security advisories (GHSA-jpw9-pfvf-9f58 and others).

**"This tool injects input into your computer, so the dependency set is fixed and reviewed, and upgrading must be a deliberate act"** — that is one sentence written in a comment. I believe it is the most valuable comment in the entire repository, worth more than any paragraph of architecture documentation.

### Sacrifice three: Live mode is explicitly labeled preview

The README characterizes Live mode (a real-time multimodal model that keeps listening to you, watching the screen, and operating tools) as a preview, and states plainly that "the OpenAI Realtime backend has not been run against the live API yet". Qwen's realtime provider is marked as "experimental and untested: works in the CLI, not offered in the app".

**The willingness to write "we have not tested this part" in your own README is the best indicator of a project's honesty.**

### Sacrifice four: "who is speaking" goes to the decider model; "can it be done" goes to hard rules

The model decides efficiency, the rules decide safety, and the two are not mixed. That is the skeleton of the whole design.

### Sacrifice five: the mode itself is a safety mechanism

In Guide mode, the app **refuses to execute every operational command**. This is not enforced through prompt wording; it is a refusal at the code layer. Dry-run is the default too: without `--live` on the command line, nothing is injected.

## VI. My Judgment: The Scenarios to Use It In, and the Ones to Stay Away From

So which scenarios deserve it? Only if all three of the following hold:

- You are on macOS, and your team is willing to build it and manage the permissions themselves
- There are clear, repetitive, cross-app operations you could codify (for example, exporting data from some back office into a spreadsheet every day, or repeatedly shuttling information between a few tools)
- You can accept that "the screen goes out over the network", or you can use a local model (Ollama / LM Studio) to push it back inside your premises

**Scenarios to stay away from**:

- Anything involving moving money, bulk deletion, or sending things outward — even with confirmation, do not hand the decision to the risk scoring of a project that was built in 30 minutes
- If you run a password manager on your machine, remember to use `--exclude-app <bundle id>` to keep the password manager out of the capture scope
- Windows and Linux users: the clients are unusable, do not get carried away by the cross-platform narrative
- Production chains that need an SLA and long-term maintenance: it is still at 0.1.0 today, and there is still no signed and notarized install package

**So what should a boss do right now? Three actions**:

- If someone on your team is already using ChatGPT Pro for desktop automation, have them try Freefall's Background mode once, and compare the experience of "the model watches the screen and operates" against "a background app operates while you keep working". This directly decides whether the tool can enter your workflow.

- The one thing you should do now is **set a house rule for screen agents for your own team**: which apps must be excluded from capture, which actions must be confirmed by a human, and keys must travel through environment variables rather than being pasted into a chat box. Freefall has already built these three things into the code; what you have to do is turn them into company operating discipline, instead of expecting the tool to police them for you.

- Do not treat 2810 stars as a signal; treat those 260 lines of safety-gate code and the "dependencies pinned exactly" choice as the signals. **Stars are attention; pinned versions and hard deny rules are engineering judgment.**

## VII. Closing

OpenAI turned the computer agent into a 100 USD monthly subscription; Freefall took it apart into parts under an MIT license. What this shows is not that "open source has won", it is that: **the barrier to entry for computer agents is collapsing, and safety engineering is the scarce layer.**

For your company, the real opportunity may not be "having an agent", but "stuffing an agent into your three existing tools (Claude Code, Codex, Cursor) so that they can see your screen and act". The MCP route can be taken today.

The real risk is not technical either, it is permissions. **For an agent that can see your screen and also obey your voice, the boundary of authority has to be company policy, not the tool's default settings.** That is the one sentence you should take away from this piece.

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
