# 适配器

100x 由一组技能文件夹加一个命令行工具组成，因此它可以在任何能加载 `SKILL.md` 文件夹、并且能运行 shell 命令的应用中运行。
本页列出本仓库可安装到的 73 个应用。本页内容由 `lib/apps.mjs` 生成，因此一行文字与表格之间不可能各说各话。

它们全部通过 `100x install` 接入：其中 23 个读取 `~/.agents/skills`（每次安装都会写入该目录），另外 50 个则通过 `--also <id>` 或 `--also all` 在各自自己的文件夹中建立链接。

## 这里的「兼容」意味着什么

- **文件夹。** 一个技能就是一个包含 `SKILL.md` 的文件夹。该应用要么读取共享的 `~/.agents/skills` 文件夹，要么读取它自己的文件夹，下面的表格会写明是哪种。
- **调用形式。** 技能以下斜杠（`/100x`）、美元符号（`$100x`）、at 符号（`@100x`）开头，或者使用 Pi 所用的 `/skill:` 前缀。「调用形式」一列链接到说明该形式的页面：应用自己有说明的页面就用它自己的页面，没有的则链接到已发布的指南；如果没有任何来源说明，该行会直接写明，而不是靠猜。
- **格式。** 这里的每个技能都是纯粹的 `SKILL.md`：front matter 中有 `name` 和 `description`，正文不超过 500 行，description 的前 200 个字符承载让它触发的关键词。没有任何特定于某个适配器的键，也没有 `allowed-tools`——工具名在各应用之间并不一致，且有些应用根本不读取它。
- **工具。** 这些技能会调用 `100x`，它需要 Node 22 或更新版本以及 git，不需要任何由应用注入的东西。裁判或辅助程序是独立进程，因此不能运行命令的应用也无法运行 100x。

### 无法通用迁移的 front matter

一个技能文件夹可能带有只有部分应用才读取的键。这里的技能都不带这类键，因为某个应用忽略掉的键，意味着这个技能在无声中违背承诺：

| 键 | 谁会读取 | 这里为何不使用 |
|---|---|---|
| `allowed-tools` | 除 Kiro CLI 和 Zencoder 之外的所有应用 | 工具名因应用而异（Bash、run_shell_command、terminal），为某个应用写的列表换到另一个应用就是错的。 |
| `model` | Claude Code（仅限本地技能，不适用于 MCP 服务器提供的技能）；开放标准未定义它 | 模型名是一家厂商的标识符，为某个应用写的值在另一个应用中什么也指不到。100x 通过 100x-setup 技能选择模型，而不是在 front matter 里。 |
| `context: fork` | 仅 Claude Code | 需要自己独立上下文窗口的技能，就是只能在某一个应用中运行的技能。 |
| `hooks` | 仅 Claude Code、Cline 和 Kiro CLI | hook 是技能所依赖的一种行为，而忽略它的应用照样会运行这个技能，只是没有 hook。 |

这些技能实际携带的 front matter 是 `name`、`description`、`license`、`compatibility`、`metadata`，表格中每个应用都会读取它们。

## 安装如何触达各个应用

| 路径 | 作用 | 适用场景 |
|---|---|---|
| `100x install` | 把每个技能链接到 `~/.agents/skills` | 读取共享文件夹的应用 |
| `100x install --also <id>` | 同时把它们链接到该应用自己的文件夹 | 读取自己文件夹的应用 |
| `100x install --also all` | 本机上文件夹存在的每个应用 | 装了好几个应用的机器 |
| `100x install --also-dir <folder>` | 按路径链接到应用读取的任意文件夹 | 本表未列出的应用 |
| `100x install --project [<dir>]` | 把它们复制到 `<dir>/.agents/skills` | 读取仓库的云端或沙箱代理 |
| `100x install --project --project-apps <id,...>` | 把它们复制到仓库内该应用读取的文件夹，例如 `.claude/skills` | 在检出目录上打开、且其仓库文件夹不是共享文件夹的应用 |

这些 id 就是下面表格中的那些。`100x install --dry-run` 会打印它将要链接到哪些位置；一台有三十个应用文件夹的机器，会得到一行收尾说明，点名其中三个，其余的给出计数。

## 拥有自己技能文件夹的应用

| 应用 | 调用形式 | 技能文件夹 | 来源 |
|---|---|---|---|
| Adal (`adal`) | 来源未说明 | `~/.adal/skills` | 共享表格 |
| AiderDesk (`aider`) | 来源未说明 | `~/.aider-desk/skills` | 共享表格 |
| Amp、Replit 与 Universal (`amp`) | 来源未说明 | `~/.config/agents/skills` | 共享表格 |
| Antigravity (`antigravity`) | 来源未说明 | `~/.gemini/config/skills` | 共享表格 |
| AstrBot (`astrbot`) | 来源未说明 | `~/.astrbot/data/skills` | 共享表格 |
| Autohand Code (`autohand`) | 来源未说明 | `~/.autohand/skills` | 共享表格 |
| Bob (`bob`) | 来源未说明 | `~/.bob/skills` | 共享表格 |
| Claude Code (`claude`) | [`/100x`](https://code.claude.com/docs/en/skills) | `~/.claude/skills` | 其自身文档 |
| Code Studio (`codestudio`) | 来源未说明 | `~/.codestudio/skills` | 共享表格 |
| CodeArts Agent (`codearts`) | 来源未说明 | `~/.codeartsdoer/skills` | 共享表格 |
| CodeBuddy (`codebuddy`) | 来源未说明 | `~/.codebuddy/skills` | 共享表格 |
| Codemaker (`codemaker`) | 来源未说明 | `~/.codemaker/skills` | 共享表格 |
| Command Code (`commandcode`) | 来源未说明 | `~/.commandcode/skills` | 共享表格 |
| Continue (`continue`) | 来源未说明 | `~/.continue/skills` | 共享表格 |
| Cortex (`cortex`) | 来源未说明 | `~/.snowflake/cortex/skills` | 共享表格 |
| Crush (`crush`) | 来源未说明 | `~/.config/crush/skills` | 共享表格 |
| Deep Agents (`deepagents`) | 来源未说明 | `~/.deepagents/agent/skills` | 共享表格 |
| Devin for Terminal (`devin`) | 来源未说明 | `~/.config/devin/skills` | 共享表格 |
| Firebender (`firebender`) | 来源未说明 | `~/.firebender/skills` | 共享表格 |
| ForgeCode (`forge`) | 来源未说明 | `~/.forge/skills` | 共享表格 |
| Hermes Agent (`hermes`) | 来源未说明 | `~/.hermes/skills` | 共享表格 |
| iFlow CLI (`iflow`) | 来源未说明 | `~/.iflow/skills` | 共享表格 |
| inference.sh (`inferencesh`) | 来源未说明 | `~/.inferencesh/skills` | 共享表格 |
| Jazz (`jazz`) | 来源未说明 | `~/.jazz/skills` | 共享表格 |
| Junie (`junie`) | 来源未说明 | `~/.junie/skills` | 共享表格 |
| Kimchi (`kimchi`) | 来源未说明 | `~/.config/kimchi/harness/skills` | 共享表格 |
| Kode (`kode`) | 来源未说明 | `~/.kode/skills` | 共享表格 |
| Lingma (`lingma`) | 来源未说明 | `~/.lingma/skills` | 共享表格 |
| MCPJam (`mcpjam`) | 来源未说明 | `~/.mcpjam/skills` | 共享表格 |
| MiniMax Code (`minimax`) | 来源未说明 | `~/.minimax/skills` | 共享表格 |
| Mistral Vibe (`vibe`) | 来源未说明 | `~/.vibe/skills` | 共享表格 |
| Moxby (`moxby`) | 来源未说明 | `~/.moxby/skills` | 共享表格 |
| Mux (`mux`) | 来源未说明 | `~/.mux/skills` | 共享表格 |
| Neovate (`neovate`) | 来源未说明 | `~/.neovate/skills` | 共享表格 |
| Ona (`ona`) | 来源未说明 | `~/.ona/skills` | 共享表格 |
| OpenClaw (`openclaw`) | 来源未说明 | `~/.openclaw/skills` | 共享表格 |
| OpenHands (`openhands`) | 来源未说明 | `~/.openhands/skills` | 共享表格 |
| Pochi (`pochi`) | 来源未说明 | `~/.pochi/skills` | 共享表格 |
| Posit Assistant (`posit`) | 来源未说明 | `~/.posit/assistant/skills` | 共享表格 |
| Qoder (`qoder`) | 来源未说明 | `~/.qoder/skills` | 共享表格 |
| Qoder CN (`qodercn`) | 来源未说明 | `~/.qoder-cn/skills` | 共享表格 |
| Reasonix (`reasonix`) | 来源未说明 | `~/.reasonix/skills` | 共享表格 |
| Roo Code (`roo`) | 来源未说明 | `~/.roo/skills` | 共享表格 |
| Rovo Dev (`rovodev`) | 来源未说明 | `~/.rovodev/skills` | 共享表格 |
| Tabnine CLI (`tabnine`) | 来源未说明 | `~/.tabnine/agent/skills` | 共享表格 |
| Terramind (`terramind`) | 来源未说明 | `~/.terramind/skills` | 共享表格 |
| Tinycloud (`tinycloud`) | 来源未说明 | `~/.tinycloud/skills` | 共享表格 |
| Trae (`trae`) | 来源未说明 | `~/.trae/skills` | 共享表格 |
| Trae CN (`traecn`) | 来源未说明 | `~/.trae-cn/skills` | 共享表格 |
| ZCode (`zcode`) | 来源未说明 | `~/.zcode/skills` | 共享表格 |

## 读取 `~/.agents/skills` 的应用

这些不需要任何标志：每次安装都会写入该文件夹，工具也会在结束时说明它已经触达了这些应用。

| 应用 | 调用形式 | 技能文件夹 | 来源 |
|---|---|---|---|
| Augment (`augment`) | [`/skill:100x`](https://docs.augmentcode.com/cli/skills) | `~/.agents/skills` | 其自身文档 |
| Cline (`cline`) | [`/100x`](https://docs.cline.bot/customization/skills) | `~/.agents/skills` | 共享表格 |
| Codex (`codex`) | [`$100x`](https://learn.chatgpt.com/docs/build-skills) | `~/.agents/skills` | 其自身文档 |
| Cursor (`cursor`) | [`/100x`](https://cubic.dev/blog/cursor-skills) | `~/.agents/skills` | 其自身文档 |
| Dexto (`dexto`) | 来源未说明 | `~/.agents/skills` | 共享表格 |
| Droid (`droid`) | 来源未说明 | `~/.agents/skills` | 共享表格 |
| fx (`fx`) | 来源未说明 | `~/.agents/skills` | 共享表格 |
| Gemini CLI (`gemini`) | [`/100x`](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/skills.md) | `~/.agents/skills` | 其自身文档 |
| GitHub Copilot (`copilot`) | [`/100x`](https://github.com/github/awesome-copilot/blob/main/website/src/content/docs/learning-hub/creating-effective-skills.md) | `~/.agents/skills` | 其自身文档 |
| Goose (`goose`) | [`100x`](https://github.com/block/goose/blob/main/documentation/docs/guides/context-engineering/using-skills.md) | `~/.agents/skills` | 共享表格 |
| Grok (`grok`) | [`/100x`](https://docs.grok.com/build/features/skills-plugins-marketplaces) | `~/.agents/skills` | 共享表格 |
| Kilo Code (`kilo`) | 来源未说明 | `~/.agents/skills` | 共享表格 |
| Kimi Code CLI (`kimi`) | 来源未说明 | `~/.agents/skills` | 共享表格 |
| Kiro CLI (`kiro`) | [`/100x`](https://kiro.dev/docs/skills/) | `~/.agents/skills` | 共享表格 |
| Loaf (`loaf`) | 来源未说明 | `~/.agents/skills` | 共享表格 |
| OpenCode (`opencode`) | [`@100x`](https://opencode.ai/docs/skills/) | `~/.agents/skills` | 其自身文档 |
| Pi (`pi`) | [`/skill:100x`](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/skills.md) | `~/.agents/skills` | 共享表格 |
| Qwen Code (`qwen`) | [`/100x`](https://github.com/QwenLM/qwen-code/blob/main/docs/users/features/skills.md) | `~/.agents/skills` | 共享表格 |
| Sarvam Code (`sarvam`) | 来源未说明 | `~/.agents/skills` | 共享表格 |
| Warp (`warp`) | 来源未说明 | `~/.agents/skills` | 共享表格 |
| Windsurf (`windsurf`) | [`@100x`](https://docs.windsurf.com/de/windsurf/cascade/skills) | `~/.agents/skills` | 共享表格 |
| Zed (`zed`) | [`/100x`](https://github.com/zed-industries/zed/blob/main/docs/src/ai/skills.md) | `~/.agents/skills` | 共享表格 |
| Zencoder 与 Zenflow (`zencoder`) | 来源未说明 | `~/.agents/skills` | 共享表格 |

## 项目代理与云端代理

云端代理、CI 任务或容器通常读取的是仓库，而不是家目录。`100x install --project [<dir>]` 把每个技能复制到 `<dir>/.agents/skills`（共享代理标准所指定的文件夹），并记录它做下的每一次复制。`100x install --uninstall` 会移除整个安装，包括这些复制，但会保留你编辑过的副本，以及它自己并未创建的文件夹。用复制而不是链接，是因为仓库会在其他机器上被打开。

Eve 和 PromptScript 只能用于项目。共享表格中它们的那一行根本没有全局文件夹，因此项目复制是唯一的进入方式：PromptScript 读取 `.agents/skills`（`--project` 会写入），Eve 读取 `agent/skills`（`--project --project-apps eve` 会写入）。

技能 CLI 对其中一些应用的叫法与本表不同。`--also` 接受两种写法，因此 `--also claude-code` 和 `--also claude` 链接的是同一个文件夹。当你找到的某个页面用技能 CLI 的 id 指称一个应用时，对应关系是：`claude-code` 对应 Claude Code，`gemini-cli` 对应 Gemini CLI，`github-copilot` 对应 GitHub Copilot，`qwen-code` 对应 Qwen Code，`kiro-cli` 对应 Kiro CLI，`mistral-vibe` 对应 Mistral Vibe，`aider-desk` 对应 AiderDesk，`tabnine-cli` 对应 Tabnine CLI，`minimax-code` 对应 MiniMax Code，`posit-assistant` 对应 Posit Assistant，其余见 `lib/apps.mjs`。

对其中 13 个应用而言，仓库文件夹就是共享的那个。另外 54 个在检出目录内读取自己的文件夹，还有 8 个根本没有指定仓库文件夹。`--project` 写入共享文件夹；`--project --project-apps <id,...>` 同时写入该应用读取的文件夹；`--project-apps all` 写入除共享文件夹之外的每一个文件夹。

## 不作主张的部分

- **在此运行过。** Cursor 和 Claude Code 已由作者完成过完整的 100x 运行。这台机器上存在某个文件夹只能证明安装器写入了正确路径，并不能证明 100x 曾在该应用内部被使用。当文件夹信息来自某份文档时，最后一列会写明是哪份文档。
- **每个应用的版本。** 文件夹位置可能随版本发布而变动。本页已对照下方来源核对于 2026 年 12 月 9 日。当某一行看起来不对时，应以该应用自己的页面为准。
- **Windows 与 Linux。** 这里所有路径都相对于家目录，因此在各系统上路径相同。链接本身是唯一与应用相关的部分，而它在 Windows 上也已经是 junction。

## 来源

标记为「其自身文档」的 7 行是从对应应用自己的页面读取的。其余来自共享表格，并在兼容性矩阵中有对应行的地方做了核对。它们都读取于 2026 年 12 月 9 日：

- https://raw.githubusercontent.com/vercel-labs/skills/main/docs/agents.md，逐应用的文件夹表格：所有未标记为「其自身文档」的行
- https://agentskills.io/specification，每一行都依赖的 `SKILL.md` 契约
- https://codylindley.github.io/ai-harness-engineering-compatibility-matrix/，所列产品中哪些读取 `.agents/skills`、`.claude/skills`、`.cursor/skills` 和 `.codex/skills`
- https://raw.githubusercontent.com/google-gemini/gemini-cli/main/docs/cli/creating-skills.md，Gemini CLI 及其 `.agents/skills` 别名
- https://opencode.ai/docs/skills/，OpenCode 及其兼容文件夹
