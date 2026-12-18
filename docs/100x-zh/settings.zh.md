# 设置

分层、键与默认值。返回 [README](../README.md)。

## 设置

分层，由低到高：内置默认值、`~/.100x/config.json`、`<project>/.100x/config.json`。用 `100x config set <path> <value> --global` 或 `--local` 修改它们，或者调用 `100x-setup` 并回答一个问题。模型及其选项可用 `100x config role builder|review|fallback|quick|overnight --model <id> --option effort=max` 一并写入，这也会关闭新模型不接受的选项键。

| 键 | 默认值 | 含义 |
|---|---|---|
| `review.enabled` | `true` | 运行第二模型评审。 |
| `review.provider`、`review.model` | 无、无 | 谁来做评审。100x 不硬编码任何厂商。`100x-setup` 会从你自己的应用模型列表中提出一个。模型会变，所以这属于配置，绝不在技能中硬编码。 |
| `review.options` | 无 | 原样传给评审模型。模型接受的任何键都可以。 |
| `review.command` | 无 | 以 shell 命令形式指定评审，适用于任何有命令行的应用。仅限全局配置。Claude Code、Cursor CLI、Codex、Gemini CLI 和 opencode 的命令模板在 `skills/100x/references/apps.md` 中。在 Cursor 上请使用那里的 SDK 那一条，而不是 Cursor CLI 那条。Antigravity 那一条在 [agy 页面](judge-agy.md)中，它没有放进技能里是因为它所需的写入规则会授权所有文件。 |
| `review.fallbackModel`、`review.fallbackOptions` | 无、无 | 当第一个评审无法启动时尝试，使用它自己的选项。 |
| `review.rounds` | `5` | 评审轮数。视角先跑代码，再跑 UI 与 UX，最后一轮始终是出货测试。一轮若干净通过，就跳过该视角的其余部分。只要还有计划中的轮次缺失，`100x finish` 就会拒绝，除非时间上已经没有余地。 |
| `review.grind` | `false` | 为 `true` 时，在常规轮次之后，只要还没有评审表示可以出货且没有阻碍项和重大发现，就再计划一次出货测试。`100x-grind` 技能会为某个项目设置它。当连续三次出货测试都没有带来比目前最好结果更好的东西时停止，并在 15 轮时停止。只要还有另一轮被计划，`100x finish` 就会拒绝，除非时间上已经没有余地。 |
| `review.timeoutMinutes` | `90` | 代理等待评审模型多久后取消它。有倒计时运行时，临近截止时间等待会缩短，剩余不足 15 分钟时则不做评审。 |
| `builder.provider`、`builder.model`、`builder.options` | 无 | 你希望这个线程用什么模型和什么思考强度运行。100x 无法切换线程的模型，所以阶段 0 只做比较，并在两者不同时用一行说明。 |
| `variants.parallel` | `false` | 为 `true` 时让 `variants` 作为并行子任务运行。它不影响评审，评审总是会运行。这是每个项目各自的本地选择。 |
| `quick` | 跟随线程 | `100x-mockup` 和 `100x-wrapup` 使用的模型。它们在线程中运行，只用这个模型与线程做比较。 |
| `overnight` | 跟随线程 | `100x-overnight` 的子任务以及并行变体的子任务所用的厂商、模型和选项。为空表示子任务使用线程自身的模型，但设置了 `helper.only` 的情况除外——那时子任务就是被锁定的那个选择。 |
| `core.enabled` | `true` | 阶段 1。 |
| `polish.passes`、`polish.dudPasses` | `3`、`1` | 正常运行的打磨轮数，以及两次转向之后仍需要打磨的运行所用的打磨轮数。 |
| `depth.predictedFollowups`、`depth.max` | `true`、`5` | 构建出可能的下一步需求，最多这个数量。 |
| `variants.count` | `1` | 变体的默认数量。 |
| `subagents.atOnce` | `1` | 同时最多运行这么多个子任务，适用于隔夜运行、并行版本和路由运行器。由 `max N subagents` 这个说法设定。评审每次只跑一个，所以这永远不会卡住评审，而且这个上限不计入评审和线程本身。 |
| `helper.only` | 无 | 仅限全局配置。格式为 `"<model id> <parameter>=<value> ..."`，例如 `claude-opus-5-5 reasoning_effort=max context=300k`。把本机上的每个 helper 都锁定到那一个选择：`100x helper run` 拒绝任何其他选择，`review-call`、`review-run` 和 `night next` 也会拒绝不是它的 Cursor 目标。项目文件无法设置它。 |
| `helper.ceiling` | 无 | 仅限全局配置。无论项目或简报要求多少，都把 `subagents.atOnce`、`night --parallel` 和路由运行器限制在这个数字以内。它限制的是要求的数量，而不是活跃会话的数量。 |
| `test.budget` | `after-polish` | 或 `quick-only`，或 `full`。 |
| `deploy.preview`、`deploy.prod` | `auto`、`on-say-so` | 预览遵循项目自身的设置。生产环境需要你在简报中给出明确指示。 |
| `watchdog.mode`、`watchdog.intervalMinutes` | `schedule`、`20` | 或 `off`。 |
| `morning.windowHours` | `18` | 画廊回看多远。 |
| `budget.tokens` | 无 | 一次运行中各 helper 可使用 Token 的上限。`100x helper run` 把每个 helper 的 Token 写入 `.100x/helpers.jsonl`，`100x status` 把它们累加，总量一旦达到上限就不再启动任何 helper。 |

`~/.100x/profile.md` 存放你的工作方式和你拒绝的做法。阶段 0 每次运行都会读取它。可以随意编辑。安装程序绝不会覆盖它。
