# 宿主条目与独立评审

## 安装到工作区

使用 Node.js 20.10 或更高版本。若要安装已打包的版本，请获取发布归档并运行：

```sh
mkdir -p "$HOME/my-games"
cd "$HOME/my-games"
npm i --prefix . --ignore-scripts /path/to/game-anything.tgz
bash node_modules/game-anything/scripts/install.sh .
npx ga where
npx ga doctor
```

若从源码检出，请改为运行 `bash scripts/install.sh "$HOME/my-games"`，以替代前面四行。
在 Windows 上，请从 Git Bash 或 WSL 运行安装脚本。

一次安装在每个受支持的工具中都能工作。安装脚本会写出 `AGENTS.md`、一行导入它的
`CLAUDE.md` 和 `GEMINI.md`，以及 `.agents/skills`、`.claude/skills` 和
`.codebuddy/skills` 中的 skill 副本。它会保留工作区已有的文件和文件夹，
并在升级后再次运行时刷新它自己的副本。你的 agent 也可以直接打开
`node_modules/game-anything/harness/skills/ga-start/SKILL.md`。

在你的工具中打开该文件夹，用一句话描述你的游戏。如果你设置了
`PLAYWRIGHT_BROWSERS_PATH`，安装和检查时请使用同一设置。

每个工具都能构建游戏。**自动评审**指 `ga session --run` 在该工具中启动独立
评审者；其他工具使用下面的人工评审。**模型宿主**指第一眼、视觉评委、
竞技场和演化可以调用该工具作为模型。

<!-- hosts:support -->
| 工具 | 从何处读取 skill | 从何处读取说明 | 自动评审 | 模型宿主 |
| --- | --- | --- | --- | --- |
| Codex | `.agents/skills` | `AGENTS.md` | ✓ | ✓ |
| Claude Code | `.claude/skills` | `CLAUDE.md` | ✓ | ✓ |
| WorkBuddy | `.codebuddy/skills` | `AGENTS.md` | ✓ | — |
| Gemini CLI | `.agents/skills` | `GEMINI.md` | — | — |
| Cursor | `.agents/skills` | `AGENTS.md` | — | — |
| OpenCode | `.agents/skills` | `AGENTS.md` | — | — |
| GitHub Copilot | `.agents/skills` | `AGENTS.md` | — | — |
| nanobot | `.agents/skills` | `AGENTS.md` | — | — |
<!-- /hosts:support -->

`ga doctor` 会列出每个工具及其 skill、说明文件、CLI 和登录状态。代码绘制的美术可以在
本地完成。开放素材需要可用的许可证。生成的媒体是可选的，取决于你的 agent
可用的工具。

自动化的 `workbuddy` 会话使用随包提供的 WorkBuddy CLI。独立的 CodeBuddy 读取
相同的 `.codebuddy/skills` 和 `AGENTS.md`，可以使用人工评审流程。

## 添加或修改宿主

每个宿主都是 [hosts.json](../harness/cli/lib/hosts.json) 中的一个条目：它读取的
工作区 skill 文件夹、它的说明文件、它的 CLI 命令，以及是否支持自动评审和模型
调用。每个说明文件都导入共享的
[instructions.md](instructions.md)，安装脚本将其写为 `AGENTS.md`。`hosts.json` 中新增的
skill 文件夹会被自动安装。新增的评审或模型宿主还需要在
`harness/cli/lib/session.mjs` 或 `harness/cli/lib/review-host.mjs` 中有对应适配器。

编辑之后，运行 `node scripts/sync-hosts.mjs`。它会重新生成本页面和两个
README 中的宿主表格。`node scripts/sync-hosts.mjs --check` 会报告漂移，并在测试中运行。

## 展示并评审 Game-Anything 构建

在每个宿主上都使用同一个[起始 skill](../harness/skills/ga-start/SKILL.md)。在一个
长时间运行的终端中打开 `ga checkpoint`。分享它的评审 URL 和 revision。
进行风格评审时，如果客户端支持，请在聊天中展示实际的
稿子并附上它的路径。进行两分钟轮次时，分享评审页面及其提供的两个语言链接。
负责人在游玩期间保持服务器运行。回环 URL 在运行服务器的机器上有效。
如果负责人在另一台机器上，请使用一个他们能访问的现有工作区预览，
或者给他们一个本地启动命令和静帧。本地证据留在工作区中。

| 工具 | 如何启动 | 如何展示给负责人 | 规划前要检查的能力 | 全新会话 |
| --- | --- | --- | --- | --- |
| Codex | 在应用中打开该文件夹，或在其中运行 `codex`。 | 如果已连接，在浏览器中打开评审页面。在支持的客户端中于聊天里展示静帧。在 CLI 中，给出 URL 和 PNG 的绝对路径。 | 检查是否有启用的图像工具、已连接的浏览器或本地 Chromium，以及能否在本会话中派生 agent。 | 使用 `--host codex --run --trusted-package` 运行。 |
| Claude Code | 在该文件夹中运行 `claude`。 | 在终端中分享评审 URL 和图像路径。在本地浏览器中打开页面，如果客户端能渲染就展示静帧。 | 使用本地 Chromium 或已配置的浏览器工具。分派任务前检查是否配置了图像提供方和 Agent 工具。 | 使用 `--host claude --run --trusted-package` 运行。 |
| WorkBuddy | 在 WorkBuddy 桌面应用中打开本地文件夹。在那里检查登录状态。 | 如果桌面预览能访问该 URL，就在其中展示页面。如果可用则使用聊天图片预览，然后给出 URL 和路径。 | 检查该会话暴露了哪些桌面工具。试用构建会使用的图像、浏览器和委派路径。随包提供的 CLI 可能暴露不同的工具。 | 如果随包 CLI 可用，使用 `--host workbuddy --run --trusted-package` 运行。否则打开新的桌面聊天并使用人工评审。 |
| Gemini CLI | 运行 `gemini` 并信任该工作区。 | 打印 URL、revision 和图像的绝对路径。请负责人在其浏览器中打开页面。 | 使用本地 Chromium 或已配置的浏览器扩展。分派任务前检查是否有图像提供方和启用的子 agent。 | 在打印出的文件夹中启动新的 `gemini` 进程并使用人工评审。 |
| Cursor | 打开该文件夹并开始一个 Agent 会话。 | 如果可用，在 Agent 的浏览器中打开评审 URL。分享链接，并在编辑器中展示或打开静帧。 | 检查当前 Cursor 客户端中的浏览器、图像生成和子 agent。harness 需要时使用本地 Chromium。 | 在打印出的文件夹中打开新的 Agent 聊天并使用人工评审。 |
| OpenCode | 运行 `opencode` 并在聊天中描述这个游戏。 | 在终端中给出 URL 和图像路径。在本地浏览器中打开页面。 | 尝试本地 Chromium 或已配置的浏览器工具。检查是否有可用的图像提供方以及任务工具能否启动子 agent。 | 在打印出的文件夹中启动新的 `opencode` 会话并使用人工评审。 |
| GitHub Copilot | 在能读取项目 skill 的 Copilot 客户端中，把工作区作为 Git 仓库打开。 | 给出评审 URL 和 PNG 路径。在可用时于编辑器或浏览器中打开页面和静帧。 | 尝试本地 Chromium 或已连接的浏览器。图像和委派工具取决于 Copilot 客户端和工作区。 | 在打印出的文件夹中打开新的 Copilot 聊天或 CLI 会话并使用人工评审。 |
| nanobot | 把该文件夹作为 nanobot 项目打开。 | 给出评审 URL 和图像的绝对路径。在本地浏览器中打开页面。 | 使用本地 Chromium 或已配置的浏览器工具。分派任务前检查 nanobot 会话暴露了哪些图像和子 agent 工具。 | 以打印出的文件夹为项目启动新的 nanobot 话题并使用人工评审。 |

向工作室规划者提供本工作区中实际测得的能力。只有在工作提供方确认可用之后，
才能声称具备图像、视频或网格生成能力。在选择该路径前先确认负责人
想要生成素材。代码绘制和有授权的包素材为团队提供本地选项。
如果宿主缺少子 agent，一位构建者可以承担多个生产角色。在全新会话中启动评审，
并把构建者的聊天排除在它们的上下文之外。

## 同宿主独立评审

在已安装的工作区中，为每次评审提供各自的上下文，并使用真实的构建者 ID。
人工命令适用于这些宿主。评审者也可以是遵循生成提示的其他人。
如果你的宿主支持评审执行，把上表中的 `--host manual` 替换为对应的标志。

对于人工评审，为每次评审准备一张工单：

```sh
npx ga session review <game> --builder <builder-id> --host manual
npx ga session art-review <game> --builder <builder-id> --host manual
npx ga session blind <game> --host manual
```

在命令打印出的工作文件夹中打开一个全新会话。把打印出的提示交给它，
并让它保存所请求的报告。盲审评审者使用隔离的游戏副本。用
`npx ga session <review|art-review|blind> <game> --finish <session.json>` 导入每个已完成的报告。
当某次评审无法打开或游玩当前构建时，保持结果为 pending 并指明
阻塞原因。

### 任何其他 agent CLI

把 `GA_AGENT_COMMAND` 设为 agent CLI 命令。提示会作为最后一个
参数附加。该命令在 `GA_REVIEW_CWD` 中运行，并可以把它的最终消息写入
`GA_REVIEW_OUT`。提供时，适配器会通过 `GA_AGENT_MODEL` 传入 `--model`。
[会话适配器环境](../harness/cli/lib/session.mjs)

```sh
export GA_AGENT_COMMAND='my-agent run --yes'
npx ga session blind my-game --host command --run --trusted-package
```

## 模型宿主

第一眼（`--firstlook-provider`）、视觉评委（`--judge-host`）、独立
评审会话（`--host`）、竞技场策略（`--policies`）和演化
（`--reviser`）接受上表中的模型宿主以及 `command:<argv>`。例如：

```sh
npx ga verify my-game --only firstlook --firstlook-provider 'command:["node","/absolute/path/judge.mjs"]'
npx ga evolve my-game --reviser 'command:node /absolute/path/reviser.mjs'
```

该命令是一个可执行文件和参数向量，不做 shell 展开。
当某个参数包含逗号时，竞技场接受一个 JSON 字符串列表。
宿主从 stdin 读取提示，并在超时前向 stdout 输出一个 JSON 值。
含空格或标点的参数请使用 JSON 数组。截图
评审会提供 `GA_REVIEW_DIR`，其中含 `prompt.md`、`schema.json` 和 `images/`。
返回一个匹配 schema 的对象。第一眼会把无效响应以及接受了植入错误答案的
评委视为 pending。独立会话仍然需要链接的浏览器预检和真实证据。该命令由
操作者选择，且只接收标准环境值和操作元数据。

`ga doctor` 会列出已安装的模型宿主和已配置的 `GA_HOST_ADAPTER`
快捷方式。把该变量设为一个由操作者拥有的 JSON 文件，形如
`{"version":1,"command":["node","./judge.mjs"]}`，即可为第一眼和竞技场策略等模型调用启用
裸 `command` 宿主。用 `inherit` 命名适配器需要的任何额外环境变量。
已有的截图集成也可以使用 `GA_REVIEW_COMMAND` 和
`GA_REVIEW_OUT`。
