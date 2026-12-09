# Game-Anything RL 标准

一个游戏有一份供人和 agent 共用的规则构建。一个任务固定构建、种子、
场景和难度。相同的动作在相同的决策点上，必须在浏览器游玩和
无头运行器中产生相同的结果。把奖励计算
和终局验证器放在共享的规则中。验证器记录该
回合是否成功、其结果以及一个分数。回报是规则在通往该结论的
过程中发出的奖励之和。[Game API](../../kits/schemas/game-api.md#headless-environment-for-agent-support-version-1)

## 运行一个游戏

在检出目录中用 Python 3.12 和 Node.js 20.10 或更高版本运行示例。
表格型基线和 SFT 导出器支持 Python 3.10 或更高版本。

```sh
uv venv --python 3.12 .ga-tmp/rl1/venv
uv pip install --python .ga-tmp/rl1/venv/bin/python -e 'harness/agent-api/python[multiagent,verifiers,train]'
```

环境客户端是 `ga-env`。以可编辑方式安装时，它使用检出目录中的规则运行器。
以 wheel 方式安装时，它使用 PATH 上的 `ga` 可执行文件，或由 `GA_REPO_ROOT` 指定的
受信任检出目录。专用的 JSON Lines 命令或回环 HTTP
会话也可以使用。若需传输层访问，请使用 `ga_env.Env` 或 `VecEnv`。

```python
import gymnasium as gym
from gymnasium.utils.env_checker import check_env
from ga_env import GymEnv, register_game

package = "harness/agent-api/examples/market"
game_id = register_game(package)
with gym.make(game_id, package=package, render_mode="ansi") as env:
    check_env(env.unwrapped)
    obs, info = env.reset(seed=100001, options={"split": "train", "difficulty": 3})
    move = env.action_space.sample(mask=info["action_mask"])
    obs, reward, terminated, truncated, info = env.step(move)
    text = env.unwrapped.observe(view="text")

vector = gym.vector.SyncVectorEnv([lambda: GymEnv(package), lambda: GymEnv(package)])
try:
    obs, info = vector.reset(seed=[100001, 100002], options={"split": "train", "difficulty": 3})
finally:
    vector.close()
```

每个客户端进程注册一次本地清单。适配器会在把 `package=` 转发给
构造函数之前解析已注册的 ID。
在子进程向量 worker 中，请在工厂函数里构造 `GymEnv(package)`。
对于变长观察，请使用同步向量 worker，或向 `AsyncVectorEnv` 传入 `shared_memory=False`。
适配器会把显式种子原样发送给游戏。没有种子时，它从所选划分中环境的带种子 RNG 抽取。
请把任务默认值放在构造函数的 `defaults` 中以支持 autoreset。

| Game API 值 | 客户端空间与表示 |
|---|---|
| Object | `Dict`。可选属性使用 `(present, value)`，缺失时填入中性占位值。 |
| 枚举、布尔值或有界小整数 | `Discrete`。枚举按声明顺序索引。有界整数保留其声明的最小值为起点。 |
| 其他整数或数值 | 标量 `Box`，在有声明时使用声明的边界。 |
| 分类值的有界数组 | `MultiDiscrete`。零用于填充。条目索引被平移，使真实值从一开始。 |
| 其他数组 | `Sequence`。保留实际的条目数量。 |
| 字符串 | 带有限采样预算的 `Text`。观察保留完整字符串。 |
| 动作 ID | 按排序后的 ID 顺序使用 `Discrete`。带参数时，使用 `Dict(id, params)`，每个参数化动作一个静态参数槽。被选中的槽会发送给规则。 |

`info["action_mask"]` 是一个 `int8` 向量，每个合法 ID 为 1。`info["legal"]` 保留
线上描述符，`info["outcome"]` 在终止时保存验证器结果。
不同 ID 在多次重置、不同场景和变化中的掩码之间保持相同的索引。
把掩码传给采样函数，以便从当前合法 ID 中均匀采样。单席位无掩码
采样会优先选择重置时可用的当前合法 ID。所有提交的动作
仍要通过规则运行器的合法性检查。
对于带连续或结构化参数的动作，请选择能建模
参数槽的学习器。下面的 PPO 配方训练的是离散 ID。在模型处理文本或
变长值之前，请选择具有固定批形状的编码方式。

用 `ga_env.aec_env(package)` 处理回合顺序，包括为同时进行的游戏提供转换。
用 `ga_env.parallel_env(package)` 一次性提供所有同时动作。参与的
席位在重置时选定，并在该回合内保持固定。从各自的 info 读取每个席位的掩码。
AEC 会累积该 agent 回合之间产生的所有规则奖励。Parallel 会把整轮的奖励和观察一起返回。
随包的 market 示例在以 `options={"split": "train", "difficulty": 3, "scenario": "rival"}`
重置且种子处于其训练范围内时有一个两席位场景。


### 回合上限与固定时钟

原始客户端、单席位和多席位适配器使用运行器的每席位
`terminated` 和 `truncated` 标志。两者的最终观察和奖励
都要保留。规则结果会带着验证器结果结束一个席位。外部步数
或 tick 上限会截断一个席位，其结果保持为 null。在学习指标中
单独跟踪截断情况，并在再次行动前重置任何已结束的 worker。
在多席位游戏中，一个席位可以结束而其他席位继续进行。多席位适配器
按其 AEC 或 Parallel 协议移除已结束的席位。

v2 时钟使用清单中的 `tickHz` 和整数模拟 tick。原始客户端可以在回合步和联合步上
提供 `tick` 和 `advanceTicks`。单席位和多席位适配器
为每个决策使用下一个 tick。快照保留时钟位置以便
继续。分享回放时请包含重置描述符和完整的 step 信封。[Game API](../../kits/schemas/game-api.md#browser-replay-and-environment-v2)

## 比较策略

以 [Python 随机策略](../baselines/random-policy.py) 作为起点。
它从 stdin 读取 JSON Lines，在重置时写出 `null`，在行动时写出一个合法动作。
[训练与竞技场示例](../baselines/README.md#train-and-evaluate)

在收集最终结果之前，先冻结游戏、任务范围、策略、决策预算和比较方式。
给所有策略相同的种子顺序、场景、难度、观察
和合法动作。使用合法随机策略，以及一个知道游戏规则并基于公开信息行事的策略。

| 划分 | 其中应包含什么 |
|---|---|
| `train` | 学习、示范 rollout 和课程实验。 |
| `validation` 或与 train 不相交的折叠 | 选择特征、提示、超参数和检查点。为 `ga evolve` 使用全新的选择折叠。 |
| `heldout` | 在来自同一任务分布的新种子上进行冻结评测。比较参赛者时封存最终种子。 |
| `unseen` | 策略在训练或选择期间从未见过的不同案例、地图家族或规则组合。同时保留一个不相交的种子范围。仅仅重新打乱一个熟悉案例，检验的是留出种子条件。如果游戏缺少其他任务家族，就把未见任务评测记录为未测量。 |
| `showcase` | 公开示例和浏览器阶梯回放。 |

在 train 或选择折叠上用 `ga window` 测量某个指定策略在各层级的难度。
某层级在成功率 20–80%（含）之间时，落在学习窗口内。
窗口选择最接近 40% 的层级，并从中提供全新案例。请报告该策略
高于 80% 的较易层级和低于 20% 的较难层级。结果与其场景相关，在
两席位游戏中还与其对手相关。当没有任何层级符合时，记录为空窗口。难度区间
是一种运行条件，会随着策略变强而移动。

请报告以下测量结果。

- **已验证的成功率与回报。** 报告成功次数 / 回合数、成功率、未经缩放的规则奖励
  之和的均值，以及独立采样的单人回合的 95% Wilson 区间。
  在匹配种子上比较策略。对抗性对局中，每个种子交换席位，胜记 1 分，平记 ½ 分，负记 0 分，
  并以种子为单位报告成对区间。
  在更大的联赛中，轮换位置并保留种子级区间。原始的多席位
  成功率仍可作为描述性结果报告。
- **知识消融差距。** 在匹配任务上记录知情减随机的差距，
  分别在正常规则下和在预先声明的、被测领域规则的消融下进行。
  两个分支使用相同的指标。报告两个差距、它们的差值，以及
  恰好改变了什么的证据。把消融结果与主要
  规则构建的分数分开保存。
- **人类阶梯。** 在相同的游戏构建、任务、难度和计分下比较已验证的人类与 agent 结果。
  说明人们是在与 agent 回放、活的对手还是单人游玩。记录参与者人数、尝试次数，
  并分别汇总首次尝试和练习阶段的情况。Bot 评分锚点以及来自 `ga window --rating` 的
  预测对局概率有助于选择对手。

用[运行卡](RUN_CARD.md) 记录可复现性和指标。对于学习得到的
策略，还要记录模型、权重和数据集摘要、宿主版本、检查点步数和策略种子。
把留出或未见的原始结果和种子与评估器放在一起保存。

```sh
market=harness/agent-api/examples/market
node harness/cli/ga.mjs window "$market" --split train --policy informed --scenario solo --n 64
node harness/cli/lib/runcard.mjs "$market" --private --split heldout --scenario solo \
  --difficulty 3 --n 128 --window-policy informed --window-n 64 \
  --out .ga-tmp/rl1/market-benchmark
```

要附加外部测量，请向私有卡传入 `--evidence <json>`。
把 `gameDigest`、`baseline`、`candidate` 和 `tasks` 设为该卡的构建、策略 ID
和有序的竞技场任务描述符。可选的 `knowledgeAblation` 字段为 `metric`、
`normalGap`、`randomizedGap` 和 `evidence`。可选的 `humanLadder` 字段为 `metric`、
`participants`、`humanScore`、`agentScore` 和 `evidence`。把 `evidence` 指向
底层测量。所提供的证据会被标识为如此。没有匹配的测量时，卡记录 `not-measured`。

## 在结构化视图上训练 PPO

在带离散动作 ID 的单人游戏上使用[单文件 PPO 训练器](../baselines/ppo.py)。
它训练一个带掩码的分类 actor 和一个价值头，使用广义优势估计、
裁剪 PPO 更新和一个独立的评估 worker。输入使用公开的
结构化观察。文本字段使用确定性哈希特征，变长列表使用池化的条目特征。
固定的评估种子和检查点调度是诊断性的，且预先声明。
为发布声明保留一份全新的封存样本。

```sh
market=harness/agent-api/examples/market
seeds=$(node --input-type=module - <<'JS'
import { loadEnv } from './harness/cli/lib/env.mjs';
import { sampleTasks } from './harness/cli/lib/arena.mjs';
const env = await loadEnv('harness/agent-api/examples/market');
try {
  console.log(sampleTasks(env, { split: 'heldout', n: 128, difficulty: 3, scenario: 'solo' })
    .map(({ seed }) => seed).join(','));
} finally { env.close(); }
JS
)
node harness/cli/lib/runcard.mjs "$market" --private --split heldout --difficulty 3 \
  --scenario solo --seeds "$seeds" --out .ga-tmp/rl1/replay-baselines
.ga-tmp/rl1/venv/bin/python -B harness/agent-api/baselines/ppo.py "$market" --scenario solo \
  --difficulty 3 --steps 65536 --checkpoints 4096,16384,32768 --reward-scale 0.05 \
  --heldout-seeds "$seeds" --out .ga-tmp/rl1/replay-ppo
```

训练器会写出一份运行描述、检查点权重以及包含每个种子结果的 `curve.jsonl`。
奖励缩放会影响优化。评估报告原始奖励。
从游戏清单中记录决策预算，并把超预算的回合视为不完整。
ga-env 包为其他学习器同样实现了模拟器 API。

### Objection!

用一个新的输出目录复现两个针对具体案例的 PPO 运行和评测。

```sh
python3 -B harness/agent-api/baselines/objection_ppo.py --out .ga-tmp/objection-ppo
```

每次运行从难度 0（练习）下的 4,608 个采样裁决开始，在回合重置时把
练习和难度 1（标准）按 50/50 混合直到第
18,432 个裁决，然后在标准难度上训练到第 147,456 个裁决。每次更新从 24 条逻辑泳道中各收集
32 个裁决，使用 Python 环境客户端
恢复每条泳道。所有阶段共享相同的参数，并从声明的 train 划分中
采样试验顺序。

actor 和 critic 对每个公开案例 ID、每一幕（act）以及完全
揭示的英文问题使用一行参数。在决策阶段之前，一个固定控制器使用合法的 idle 动作，
随后把采样限制为 pass 和可用的异议理由。每个裁决给出的即时目标为原始奖励
除以五。每个批次做四轮梯度更新，用裁剪 PPO
目标函数（ratio 0.8–1.2）针对一个持续更新的价值基线来优化。留出回放
使用得分最高的合法裁决，并记录原始环境回报。
高级回放使用定时等待来听完问题，然后立即
裁决。

输出包含冻结的策略、showcase 种子
700001–700032 上的学习曲线，以及留出种子 400001–400128 上的逐回合测量。
对比包括合法随机、带 PPO 计时控制器的随机策略，
以及随包提供的规则感知策略。评估器回放同样的这些策略，
按种子在每一幕内打乱裁决标签，同时保持教程
和固定的 Museum 展品结尾不变。两个种子划分取自同一份
撰写的证词。学习到的映射衡量在新案件顺序下的召回率。
向新证词迁移以及学会异议时机需要单独的评测。

[回放冻结的 PPO 检查点](../baselines/README.md#objection-ppo)

## 浏览器支撑的环境

使用[浏览器任务重置](RL_LAUNCH_CARDS.md) 回放与无头运行器相同的任务。
对于已有的独立 HTML5 导出，请见 [ga wrap](WRAP.md)。

## 训练文本与工具策略

1. 使用仅基于公开视图的冻结规则感知策略生成成功的示范。导出
   `messages` 和 `tools`，其中包含人类可读的观察、合法动作
   和真实的工具结果。导出器使用 train 任务，并从模型数据中省略任务种子、快照和
   答案键。请保留一个不相交的验证样本。对于监督
   微调，把损失施加在助手的工具选择上，并把工具结果作为上下文。
   设置上下文长度限制时请保留完整的工具调用/结果对。
2. 为策略评估器导出一个训练任务集，并另外导出一个封存的评估任务集。
   每个任务在评估器上开启一个全新的单人会话。`ga_observe` 读取公开
   视图，`ga_act` 带着显示的回合 token 提交一个合法动作。它返回
   下一个视图和规则奖励。任务奖励在验证器成功时为 1，否则为 0。
   规则得分和回合回报是两个独立的指标。
3. 从 SFT 检查点热启动并运行多轮 GRPO。在同一个描述符上分组 8 条候选 rollout，
   独立采样但使用相同的游戏种子。在每组内归一化
   优势。把工具 token 和用户 token 排除在策略损失之外。
   混合那些成功率有差异的 train 难度区间。记录全通过和全失败的分组、
   无效调用和超时。在评估留出种子、未见任务和消融之前，先在验证集上冻结候选。

```sh
market=harness/agent-api/examples/market
mkdir -p .ga-tmp/rl1/sft-data
python3 -B harness/agent-api/baselines/sft-rollouts.py "$market" --scenario solo --difficulty 3 --n 32 \
  --out .ga-tmp/rl1/sft-data/train.jsonl
.ga-tmp/rl1/venv/bin/python -B -m ga_verifiers "$market" --split train --scenario solo \
  --difficulty 3 --n 64 --out .ga-tmp/rl1/grpo-train.json
.ga-tmp/rl1/venv/bin/python -B -m ga_verifiers "$market" --split heldout --scenario solo \
  --difficulty 3 --n 32 --out .ga-tmp/rl1/grpo-heldout.json
```

在训练器上安装任务集适配器包。给 SFT 一个独立的本地
数据集目录，其中包含 `train.jsonl` 并通过 `[[data.source]]` 指定。把 GRPO 的数据源指向
导出的数据集和该评估器上匹配的包。各阶段的起始配置如下。
为所选检查点设置部署、采样和上下文预算。这两个实时训练器阶段需要相应的 GPU 环境。

```toml
mode = "sft"
max_steps = 100

[model]
name = "Qwen/Qwen3-0.6B"

[renderer]
name = "qwen3"
enable_thinking = false

[data]
seq_len = 16384
batch_size = 8

[[data.source]]
name = "ga-market-demonstrations"
dataset = "/absolute/path/to/sft-data"

[ckpt]
```

```toml
mode = "rl"
max_steps = 100
seq_len = 16384

[orchestrator]
batch_size = 32

[orchestrator.train]
group_size = 8

[orchestrator.train.algo]
type = "grpo"

[[orchestrator.train.source]]
name = "ga-market"
env.taskset.id = "ga-verifiers"
env.taskset.dataset = "/absolute/path/to/grpo-train.json"
env.taskset.package = "/absolute/path/to/harness/agent-api/examples/market"
env.agent.harness.id = "null"
env.agent.runtime.type = "subprocess"
env.agent.max_turns = 80

[orchestrator.renderer]
name = "qwen3"
enable_thinking = false

[ckpt]
```

在 Prime RL 主机上，运行 `uv run sft @ ga-sft.toml`，然后
运行 `uv run rl @ ga-grpo.toml --model.name /absolute/path/to/sft/checkpoints/step_N`。
请使用支持工具调用的模型渲染器。若要通过现有的竞技场宿主在一个留出的 market 任务上
运行一次本地提供方评测，请执行以下命令。
它在每个游戏决策时调用所选宿主一次。请把 `codex` 换成 `claude` 来使用该宿主。

```sh
node harness/cli/ga.mjs arena harness/agent-api/examples/market --split heldout --scenario solo \
  --difficulty 3 --seeds 400001 --policies codex --model-timeout 30000
```
