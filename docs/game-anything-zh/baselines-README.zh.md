# 竞技场基线

[RL 标准](../docs/RL_STANDARD.md)包含单席位和多席位适配器、
带掩码的 PPO、规则感知的工具示范，以及用于外部策略评测的任务集导出器。

在[环境卡](../../skills/ga-environment/templates/env-card.md)中记录冻结的策略版本和结果。

| 策略 | 入口 | 决策 |
| --- | --- | --- |
| 合法随机 | `random-policy.py` | 从合法掩码中均匀采样一个动作 ID，然后采样其声明的参数。 |
| 贪心即时奖励 | `greedy.py` | 选取在训练转移上测得的平均即时奖励最高的合法候选。 |
| 表格型 Q-learning | `q-learning.py` | 选取折扣回报的冻结估计值最高的合法候选。 |
| LLM 适配器 | `llm.mjs` | 读取已录制的会话记录，或显式选择接入某个提供方并配合提示与冻结记忆。 |

## 训练与评估

在仓库根目录，使用 Python 3.10 或更高版本以及 Node.js 20.10 或更高版本：

```sh
market=harness/agent-api/examples/market
mkdir -p .ga-tmp
out=$(mktemp -d .ga-tmp/baseline-market.XXXXXX)
model="$out/model.json"
python3 -B harness/agent-api/baselines/train.py "$market" --out "$model" --n 768 \
  --features forecast:2,aged:2,fresh:3,price:3,day:7

GA_BASELINE_MODEL="$model" node harness/cli/ga.mjs arena "$market" --split heldout --n 64 \
  --policies harness/agent-api/baselines/random-policy.py,harness/agent-api/baselines/greedy.py,harness/agent-api/baselines/q-learning.py
```

训练器使用来自 `train` 的不同任务，并写出新的模型文件。用
`--scenario rival` 训练 market 自我对弈，用 `--difficulty` 选择任务区间，
用 `--offset` 选择训练样本的另一部分。每个席位都有一个带种子的策略。
贪心策略估计即时奖励。Q-learning 对中间回合的奖励做折扣，
并在席位的下一个决策处进行自举。训练阶段进行探索，评估阶段随机打破平局。
学习到的策略需要 `ga.baselines.v2` 检查点。请用 `train.py` 和新的输出路径
重新拟合较旧的 `ga.baselines.v1` 检查点，因为它们的动作槽是有歧义的。

用 `--features` 指定一级数值观察字段和分桶宽度。
不使用特征时，该表会适配一个状态，并在
训练分布上估计动作值。未见过的状态或动作会回退到该动作在全部训练上的
估计值，如果该动作从未出现则为零。对于结构化动作，学习到的
策略会考虑由 schema 推导出的低、中、高三个原型。它们使用必填
对象字段、简短的白名单数组和最短长度的自由文本字符串。针对具体游戏的策略
可以搜索更大或表达能力更强的动作空间。

在难度 3 的一次 market 运行中，训练器在 768 个训练
任务上看到了 20,473 次决策。相同的 64 个留出种子给出了下列单人验证器成功率和
Wilson 95% 区间。这个示例测量的是该固件在该难度下的资源分配。

| 冻结策略 | 胜场 | 成功率 | 95% 区间 |
| --- | ---: | ---: | ---: |
| 合法随机 | 2/64 | 3.1% | 0.9–10.7% |
| 贪心即时奖励 | 0/64 | 0.0% | 0.0–5.7% |
| 表格型 Q-learning | 41/64 | 64.1% | 51.8–74.7% |

## Objection PPO

在仓库根目录，把两个案例都训练到一个新目录中。

```sh
python3 -B harness/agent-api/baselines/objection_ppo.py --out .ga-tmp/objection-ppo
```

该命令为每个案例写出一份策略、一条学习曲线和一份留出报告。
报告包含原始和
打乱后的裁决、未经缩放的回报，以及 95% Wilson 胜率区间。
用匹配的案例通过常规竞技场回放冻结的检查点。

```sh
GA_OBJECTION_PPO_MODEL=.ga-tmp/objection-ppo/convenience-receipt-policy.json \
  node harness/cli/ga.mjs arena games/objection --split heldout --difficulty 1 \
  --scenario convenience-receipt --seeds 400001,400002 \
  --policies harness/agent-api/baselines/objection_ppo.py
```

[算法、课程与种子协议](../docs/RL_STANDARD.md#objection)

## 联赛与检查点

```sh
GA_BASELINE_MODEL="$model" node harness/cli/ga.mjs arena "$market" --split heldout --scenario rival --n 32 \
  --policies harness/agent-api/baselines/q-learning.py --checkpoints informed,harness/agent-api/baselines/greedy.py
```

单人报告给出带 Wilson 区间的验证器成功率。两个席位使用已有的
交换席位的成对对局。从三个席位起，一个阵容中每一对参赛者
至少有一场对阵。竞技场按联赛顺序填充剩余席位，
如果参赛人数少于名册则重复参赛者。唯一的参赛者会与自己的独立副本对局。
每个阵容对每个种子做一次完整的循环轮换，因此
每个副本都会访问每个席位。每个席位获胜得 1 分，平局得 0.5 分，失败得 0 分。
一个策略在所有副本和轮换中的得分按种子取平均。
报告给出种子级平均分和逐点 95% Hoeffding 区间。
合作类游戏可以把胜利授予多个席位。混合的席位数量会在
各自的表格条目中单独报告，并附上各自的种子数。

要让一个训练好的策略的两个版本互相联赛，请保存两个独立的模型文件，并为每个使用
不同的入口点。例如，把这个 `checkpoint.py` 放在
较旧的 `model.json` 旁边，并把它的路径传给 `--checkpoints`。

```python
import os
import sys
from pathlib import Path

sys.path.insert(0, "/path/to/game-anything/harness/agent-api/baselines")
from policy import run

os.environ["GA_BASELINE_MODEL"] = str(Path(__file__).with_name("model.json"))
run("qLearning")
```

请在受信任的包和策略下使用本地联赛。`informed` 条目可以选择
来自游戏清单的代码，策略子进程会继承评估器的本地文件系统权限。
请在隔离的 worker 中运行社区提交。

## LLM 策略

对于离线回放，使用 `--policies llm:path/to/config.json`，其中包含：

```json
{ "recordingFile": "recording.json" }
```

响应文件包含一个 `{"input":{"observation":{},"legal":[]},"move":"action-id"}`
条目的 JSON 数组。录制必须按顺序匹配真实的输入。
每个回合从其第一个条目开始回放。请保持录制是席位本地的。
原始宿主追踪可能包含私有快照和其他席位的决策。

要运行一个已安装的提供方，选择 `--policies llm+provider:path/to/config.json`，其中包含：

```json
{ "host": "codex", "promptFile": "prompt.txt", "memoryFile": "memory.txt" }
```

路径相对于配置文件。该选择器显式选择每个决策一次 `codex exec` 调用，
或者当宿主为 `claude` 时使用 `claude -p`。提示会发送
冻结的提示和记忆，加上当前观察和合法掩码。游戏规则会校验
返回的动作。请使用受信任的本地策略文件、提示和记忆。对于封存评测，
请在评估器运行，且提供方和策略进程与私有文件隔离。

运行离线集成测试：`python3 -m pytest harness/agent-api/python/test_baselines.py -q`。
