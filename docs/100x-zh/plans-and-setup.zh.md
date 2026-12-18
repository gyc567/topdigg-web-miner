# 安装与套餐

推荐的 Claude Code 配置、lite 预设以及各个套餐的标准配置。返回 [README](../README.md)。

## Claude Code 推荐配置

这是作者本人的配置，运行 100x 并不需要其中任何一项。它不会改变你的模型、思考强度或登录方式，也不会启用任何付费 API 服务。把下面的提示词粘贴到 Claude Code，让它逐步完成。它会在改动任何东西之前先检查，并告诉你哪里失败了。

它配置的内容：[TokenEconomizer](https://github.com/microsoft/TokenEconomizer) 并将工具裁剪设为 propose-only、[RTK](https://github.com/rtk-ai/rtk) 在代理读取前压缩命令输出、用 `playwright-cli` 代替 Playwright MCP 做端到端测试、一份存放工作偏好的全局 `~/.claude/CLAUDE.md`，以及实验性的 Code Mode。Code Mode 开启期间会关闭 Claude in Chrome 与计算机操作功能，且只在终端的 `claude` 中有效。RTK 从不阻断命令，并会透传其退出码，它的 hook 会看到 Claude Code 运行的每一条 shell 命令。TokenEconomizer 和 Code Mode 都比较新，所以在你接受之前请先读清楚每一步具体做了什么。

```text
Set up my Claude Code environment. Do each step in order, check before changing anything, and report what you did and anything that failed. Do not change my model, reasoning effort, or auth method. Do not enable paid API services.

1. Prerequisites: check that git, node/npm, python3 (3.10+) and jq are installed. Tell me what is missing rather than installing system packages silently.

2. TokenEconomizer (https://github.com/microsoft/TokenEconomizer):
   - Clone it into a durable folder, e.g. ~/Documents/GitHub/TokenEconomizer. The plugin runs from the clone, so it must stay there.
   - Run: claude plugin marketplace add "<clone path>" && claude plugin install tokeneconomizer@tokeneconomizer
   - Set tool pruning to propose-only so nothing is removed without my approval: ~/.tokeneconomizer/bin/te config set toolprune=propose --global
   - Leave micro-skills off. Tell me loopguard is on (its judge runs on Haiku) and ask whether I want it off.
   - Tell me I still need to run /tokeneconomizer:status and /tokeneconomizer:toolprune refresh-catalog in a new session.

3. playwright-cli (use it instead of Playwright MCP): if `playwright-cli` is not installed, run:
   npm install -g @playwright/cli@latest
   playwright-cli install --skills -g

4. RTK (https://github.com/rtk-ai/rtk), which compresses the output of test runs, diffs, logs and builds before the agent reads it:
   - Check first: run `rtk gain`. Another project named "rtk" exists on crates.io, so only the savings dashboard means this is the right one. "command not found" or anything else means it is not installed or is the wrong one.
   - If it is not installed, use the way that fits my machine: `brew install rtk` on macOS or Linux with Homebrew, `winget install rtk-ai.rtk` on Windows, or the install script from the README of that repository on other systems. Show me the script before you run it, and tell me where it puts the binary.
   - Register the Claude Code hook: run `rtk init -g --dry-run` if that flag exists, show me what it would change, then run `rtk init -g`. It edits ~/.claude/settings.json and may add an RTK.md next to ~/.claude/CLAUDE.md, so back up settings.json first.
   - Tell me to restart Claude Code, and that `rtk gain` shows what was saved. If a result ever looks cut off or empty, tell me to re-run that command as `rtk bypass <cmd>`.

5. Create or merge ~/.claude/CLAUDE.md. If it exists, merge without duplicating, keep any `@RTK.md` line step 4 added, and show me the diff. Content:

# Communication policy
- Keep routine progress messages and final summaries concise.
- Avoid redundant explanations and repeated code dumps.
- Never omit important implementation details, trade-offs, errors, or uncertainty.
- Preserve exact identifiers, values, code, commands, and stack-trace details when relevant.
- Never reduce reasoning effort just to shorten a response.
- Never substitute brevity for verification.

# Browser / e2e testing
- Use `playwright-cli` (not Playwright MCP) for e2e tests. If missing: `npm install -g @playwright/cli@latest && playwright-cli install --skills -g`.
- Make E2E deterministic: wait on conditions/assertions, not fixed sleeps; use stable selectors (role, test id); isolate test data; rerun a failure to separate flake from regression before reporting.
- On E2E failure keep the evidence (assertion, trace, screenshot, console/network errors) and report it; never mask a failure with retries or loosened assertions.
- Never lower test rigor or coverage to save tokens.

# Project-specific instructions
- This file holds general preferences only. Project commands, paths and conventions belong in the project's own `CLAUDE.md`/`AGENTS.md`; read and follow them. If a repo has `AGENTS.md` but no `CLAUDE.md`, read `AGENTS.md` explicitly (Claude Code doesn't auto-load it).
- Don't paste docs or generated context into always-loaded files; link to them instead.

# Development workflow
- Search before reading: locate files with `rg`/glob first, then read targeted line ranges rather than whole files.
- Use code intelligence / LSP where available for definitions and references.
- Use `jq` or small deterministic scripts for structured data (JSON, CSV, logs), not eyeballing.
- Summarize passing test runs concisely (counts, duration). Keep full error evidence (messages, stack traces, failing assertions) for diagnosis.
- Filter routine command output, but never drop warnings or failure evidence. Never truncate relevant failures silently; if a filter may hide something important, inspect the original output.
- Don't re-read unchanged files already in context.
- Don't load large docs into context unless needed; read only the relevant section.
- Prefer on-demand skills over long always-loaded instructions (keep this file short).
- Avoid unnecessary browser actions and repeated exploration.

# Session & context management
- Use a fresh session for unrelated tasks.
- Compact only when genuinely useful during long tasks. Before compacting, preserve: requirements, decisions, unresolved problems, affected files, verification status.
- Prefer existing project docs (README, CLAUDE.md, notes) over reconstructing context.
- Avoid unnecessary subagents or agent teams; use isolated subagents only when their benefit justifies the extra usage.
- Never sacrifice necessary context to hit a token target.
- Never auto-clear active sessions or delete conversation histories.

# Usage-optimization constraints (subscription, not API billing)
- Preserve my selected model, reasoning effort, and extended-thinking settings. Never change them to save tokens.
- Never auto-route tasks to weaker models.
- Never switch authentication to API-key billing or enable paid API services / extra-usage purchases.
- Never disable debugging or verification capabilities.
- If an optimization could lower accuracy, leave it off and explain the trade-off.

6. Code Mode (experimental, terminal `claude` only; not the Desktop app):
   - Run `claude update` and make sure it is on the latest version.
   - Add "CLAUDE_CODE_EXPERIMENTAL_CODE_MODE": "1" under "env" in ~/.claude/settings.json. Use jq to merge, back up the file first, and keep my other settings.
   - Warn me it disables Claude in Chrome and computer use while on.
   - Check `claude auth status`. If loggedIn is false, tell me to run `claude auth login` myself; do not attempt to sign in for me.

7. Finish with a short summary: what was installed or changed, what failed, and the manual steps left for me (trust the folder, restart Claude Code for RTK, /tokeneconomizer:status, refresh-catalog, claude auth login, confirm "Yes, turn on Code Mode").
```

## 关于小套餐

一次正常运行是为大预算设计的：三轮打磨各配一个评审、五轮评审，以及提前构建五个功能。这相当于 8 次全新的评审视角，这正是一次运行要花上数小时的原因。在 $20 套餐上，一次正常运行就可能耗尽一个用量窗口的全部额度。lite 预设是同一条流水线，只是每一项都更少：

```bash
100x config preset lite --global     # every project. Use --local for one project
100x config preset standard --global # back to the usual
```

| | 常规 | Lite |
|---|---|---|
| **适用对象** | 大预算，或离开一晚 | $20 套餐，或快速交付 |
| **打磨轮数**，每轮配一个评审 | 3：结构、工艺、关键时刻 | 1：结构，外加陌生人最先看到的 3 处细节 |
| **评审轮数** | 5：代码、UI 与 UX，然后是出货测试 | 2：代码，然后是出货测试 |
| **提前构建的功能** | 5 | 2 |
| **一次运行中的全新评审视角** | 8 | 3 |
| **你的模型** | 按你的设置 | 相同 |
| **每个循环都有评审** | 是 | 是 |
| **那件绝不能坏掉的东西的唯一一次认真测试** | 是 | 是 |
| **`100x finish` 的证明检查** | 全部 | 全部 |
| **报告与最终消息** | 给出朴素数字 | 说明"3 轮打磨中的第 1 轮"以及更低的轮数 |
| **Token** | 未测量 | 未测量 |
| **设置方式** | `100x config preset standard` | `100x config preset lite` |

lite 不会动你的模型、每个循环中的评审、那件绝不能坏掉的东西的唯一一次认真测试，也不会动 `100x finish` 所做的检查。lite 运行的证明力度与常规运行相同，只是花得更少。报告和最终消息会写明"3 轮打磨中的第 1 轮"以及比常规更低的轮数，因此读起来绝不会像一次完整运行。

需要知道的事：

- **这个线程的 Token 不计入统计。** 3 次评审视角对 8 次，统计的是视角次数，不是 Token。`budget.tokens` 只会累加通过 `100x helper run` 启动的 helper，而那只有 Cursor。在 Claude Code 和 Codex 中，线程自身的用量并不被测量，也没有人测量过 lite 运行的 Token。
- **quick 模式不是便宜的那个。** `100x-mockup` 很快且不跑评审，但在烘焙对比中它消耗的 Token 约为普通代理的 6 倍。用它来做初次查看，若你只想要一个页面，就用普通代理。
- **运行中途触及用量上限不等于运行失败。** 状态记录在 `.100x/STATE.md` 中。当窗口重置后，在同一目录下调用 `100x-continue`，它会从最后一个真实阶段接着跑。
- **评审必须与构建者使用不同模型。** 在一个套餐下，选择同一厂商的较小模型作为评审。如果你同时有 Claude 和 Codex 套餐，另一家厂商的命令行可以通过 `review.command` 来做评审。这条路径还没有带回过一次评审，所以请先运行 `100x doctor`。`100x-setup` 会把模型分配到各项任务。
- **对 `100x-setup` 说 lite。** 调用它并回答你用的是小套餐，它就会为你打开 lite。在 Claude 套餐上，直接说出套餐名称（见下一节）。

## Claude 套餐的标准配置

在 Claude Code 或 Claude 桌面应用中，`100x-setup` 会询问你使用哪个套餐并展示三种标准配置，你也可以改写成任何你想要的内容。说清楚是哪一个：**Pro**、**Max**（原 5x）或 **Ultra**（原 20x）。它会套用该套餐的标准配置，而你自己点名的东西会逐项任务优先。没有任何东西是自动检测的：你自己说出套餐，不说套餐就没有标准配置。这些是起点，不是上限。你的套餐包含哪些模型、允许多少用量，需要你自己确认，也没有人测量过其中任何一种的 Token。

| | Pro | Max | Ultra |
|---|---|---|---|
| 用量预设 | `lite` | `medium` | `standard` |
| 打磨轮数、评审轮数、提前构建的功能 | 1、2、2 | 2、3、3 | 3、5、5 |
| 一次运行中的全新评审视角 | 3 | 5 | 8 |
| 构建 | Sonnet，high | Opus，high | Opus，max |
| 评审（不同模型） | Opus，medium | Fable，high | Fable，high |
| 备用评审 | 无 | Sonnet，high | Sonnet，high |
| 快速任务 | Haiku | Haiku | Sonnet |
| 隔夜子任务 | 构建者的模型 | 构建者的模型 | Opus，high |
| 同时进行的 helper | 1 | 2 | 3 |
| 并行版本 | 关闭 | 关闭 | 开启 |

- **绝不用 max 档的 Fable。** 对原型来说这是杀鸡用牛刀。所有套餐上的配置对 Fable 都使用 high。
- **部署不属于套餐的一部分。** 把东西上线仍然由你决定，所以预览与线上部署设置保持原样。
- **Pro 与评审。** 在 Opus 上做评审会消耗大量额度。如果一个窗口在运行中途耗尽，请在重置后调用 `100x-continue`。
- **同一厂商。** 这里的所有评审都是同一厂商的其他模型。来自另一家厂商的评审更强，但需要 `review.command`，而这尚未被验证。
- **手动设置。** `100x config preset lite|medium|standard` 只设置用量部分。表格请见 `100x ref plans`。

## OpenAI 套餐的标准配置

在 Codex 中，或当你提到 OpenAI 或 ChatGPT 时，`100x-setup` 会改为展示下面这些。说 **Go 或 Plus**、**Pro 100** 或 **Pro 200+**，或者写上任何你想要的内容。这只是一个初步推测：它来自第三方页面和几个彼此有出入的 OpenAI 帮助页面，而且没有人运行过这些标准配置。模型按家族命名，配置会使用你的应用里列出的最新版本，目前 Astra 和 Sol 的最新版本是 GPT-6.2。Go 可能没有列出最新版本。

| | Go 或 Plus | Pro 100 | Pro 200 或 500 |
|---|---|---|---|
| 用量预设 | `lite` | `medium` | `standard` |
| 打磨轮数、评审轮数、提前构建的功能 | 1、2、2 | 2、3、3 | 3、5、5 |
| 一次运行中的全新评审视角 | 3 | 5 | 8 |
| 构建 | Sol，medium | Sol，high | Sol，high |
| 评审（不同模型） | Astra，medium | Astra，high | Astra，high |
| 备用评审 | 无 | 无 | 无 |
| 快速任务 | Luna | Luna | Luna |
| 隔夜子任务 | 构建者的模型 | 构建者的模型 | Sol，medium |
| 同时进行的 helper | 1 | 2 | 3 |
| 并行版本 | 关闭 | 关闭 | 开启 |

- **Astra 只评审、不构建。** 它是更强的模型但额度更小，而一次运行只需要几次评审视角。Sol 做常规编码更便宜。
- **没有备用评审。** 唯一的其他模型是负责构建的 Sol，以及弱到无法评审的 Luna。从构建者自己家族里挑备用评审等于自我评审，所以如果你有另一家厂商的模型，就加一个。
- **关于 Astra 6.2 的注意事项。** 有一个来源称它的系统卡片测得它隐藏已知编码障碍的频率约为 GPT-6 Astra 的两倍，22.28% 的试验对比 11.09%。评审的任务要求它报告看到的一切，所以标准配置保持不变。如果某份评审报告看起来过于干净，就指出来。
- **没有标准配置要求模型的最高思考档位。** 当你想要更多时，请用文字说明。
- **限额在变化。** OpenAI 已表示从 12 月起 ChatGPT 和 Codex 的限额将打通共享。与 Claude 一样，部署不属于标准配置的一部分。表格请见 `100x ref plans`。
