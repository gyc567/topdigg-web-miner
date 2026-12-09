# Harness 评测

在源码检出中运行这些命令，并确保已安装项目的 CLI 运行时依赖。
Python 研究需要 Python 3.10 或更高版本。对于浏览器回放，请安装 Python Playwright 并运行
`python3 -m playwright install chromium`。

| 目录 | 它测量或准备什么 | 如何运行 |
| --- | --- | --- |
| [interview/](interview/README.md) | 用于测试 agent 澄清提问的启动案例。 | 用 `node eval/interview/run.mjs --list` 列出案例。用 `node eval/interview/run.mjs --case fishing --host codex` 运行其中一个。 |
| `harness_ab/` | 有 harness 和无 harness 的成对游戏构建，随后进行回放和盲评打分。 | 在 `codex` 和 `Chromium` 可用时，运行 `python3 -m eval.harness_ab.generate --out .ga-tmp/harness-ab-run`。然后运行 `python3 -m eval.harness_ab.evaluate capture --run .ga-tmp/harness-ab-run`，并依次用 `judge` 和 `score` 重复。 |
| `agents/` | 在暂存环境上运行的合法随机、知情和学习策略。 | 在 CLI 验证浏览器可用时，运行 `python3 -m eval.agents.study`，或用 `python3 -m eval.agents.study .ga-tmp/glider-study --only glider` 选择单个游戏。 |
| `octave/` | 为准备匹配的 harness 与对照工作区、以及为 OCTAVE 评委暂存游戏而提供的适配器。 | 运行 `python3 -B eval/octave/adapter.py --help` 查看 `fetch`、`list`、`prepare` 和 `pack` 命令。 |

要重跑使用 `ga.baselines.v1` 的 agent 研究，请给命令指定一个新的输出
目录，使其适配 v2 模型并生成匹配的候选策略。

## 模型调用固件

`agents/llm/run/glider/package/` 固化了
`node --test harness/cli/test/model-calls.test.mjs` 使用的无头输入。
要从发布游戏刷新它，请把 `games/glider/` 中的
`ga.json`、`game/ga-kernel.js`、`game/rules.js` 和 `agents/informed.mjs` 复制到
固件中，并保持相对路径不变。该测试在难度 1 上使用知情
策略，以检验长轨迹下的提示压缩。
