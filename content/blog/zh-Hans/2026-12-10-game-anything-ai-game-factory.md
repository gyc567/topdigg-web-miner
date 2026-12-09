---
title: "AI 造游戏的门槛不在生成，在能不能证明它按规则在跑"
date: "2026-12-10"
description: "HKUDS 开源的 Game-Anything 四天涨到 4594 星、451 fork，MIT 协议，56 个 commit，9 个贡献者。它最值钱的是给 AI 生成的游戏装了一道验收闸门：六项自动检查，一条决定结果的规则拿掉后结果必须变，同一款游戏人类能玩、Agent 也能训练。本文核出全部实测数据：16 款示例游戏、13 套风格包、31 个类型模板、6 个引擎模板、35 个工作室技能、10 个已发布 Mod，以及环境验收常量 MIN_DIFFICULTIES 3、WINDOW_BAND [0.2,0.8]、WINDOW_SEEDS 16、TRAIN_SEEDS 12。训练侧结论更硬：贪心即时奖励在 64 个留出回合里 0 胜率，表格 Q-learning 41/64（64.1%，Wilson 95% 区间 51.8 到 74.7%），随机 2/64。六个必须提前知道的坑：环境质量靠人写 knowledge.json、Mod 覆盖六个商业游戏需按不可信代码评估、项目只有四天历史接口还会动、npm 与 PyPI 尚无该包（registry 404）、8 个 issue 里已有中文提问、AGX 平台代码不在仓库内，且 arXiv 2611.29238 是同组关联工作而非本文项目。"
author: "瑞哥观势"
tags:
  - AI原生工具
  - 开源项目
  - 游戏开发
  - 智能体环境
  - 降本增效
categories:
  - 技术趋势
keywords:
  - "Game-Anything"
  - "HKUDS Game-Anything"
  - "AI 生成游戏"
  - "game harness"
  - "groundTruth 检查"
  - "Agent 训练环境"
  - "Q-learning 基线"
  - "AGX"
  - "ga CLI"
source:
  original:
    name: "瑞哥观势"
---

**结论先行：这是一个 4 天涨到 4594 星的开源项目，MIT 协议，56 个 commit，9 个贡献者，其中作者一人提交 40 次。它最值钱的不是「AI 能做游戏」，而是给 AI 生成的游戏装了一道验收闸门：六项自动检查，一条规则改了就必须让结果发生变化，同一个游戏人类能玩、Agent 也能训练。对老板来说，这套「先立规则，再让 AI 干活，最后机器验收」的做法，比 16 款示例游戏本身更值得抄。**

**我把它 clone 下来，把 README、harness、gamehub、eval、integrations 全部读了一遍，还在本机真跑通了安装、建游戏、开预览三步。核出来的结论和宣传语不完全一样，下面逐条给你。**

## 一、它到底是什么：一个给 AI 造游戏用的工厂

项目地址：https://github.com/HKUDS/Game-Anything ｜ 官网大厅：https://agx.cool/

HKUDS（港大数据科学实验室）开源的 Game-Anything，定位是一套给 AI 编程助手用的游戏生产 harness。仓库描述一句话说清：

> Turn any knowledge into a game. Players and AI agents share the same rules, seeds and rewards.

翻译成大白话：把任何你想学的东西变成一款能玩的游戏，人和 AI 在同一套规则、同一个随机种子、同一套奖励函数下玩同一款游戏。

先看几个硬数字，都是我今天实测的，不是抄 README：

| 项目 | 实测值 | 怎么来的 |
|---|---|---|
| 星标 / Fork | 4594 / 451 | GitHub API 实时查询 |
| 创建时间 | 2026-12-06 | 仓库 created_at |
| 最近推送 | 2026-12-09 | 仓库 pushed_at |
| Commit 数 | 56 | `git rev-list --count HEAD` |
| 贡献者 | 9 人 | contributors API |
| 主要作者提交 | 40 / 56 | `git log` 作者统计 |
| 许可 | MIT | LICENSE 文件 |
| 示例游戏 | 16 款 | `games/` 目录实测 |
| 风格包 | 13 套 | 排除 `_gallery` `_pinned` `_shared` |
| 类型模板 | 31 个 | 排除 `_shared` 与构建脚本 |
| 引擎模板 | 6 个 | 3d / browser / realtime / scene / godot / unity |
| 工作室技能 | 35 个 | 36 个目录，`ga-roles` 只有 README 无 SKILL.md |
| 已发布 Mod | 10 个 | `mod-releases/index.json` |

四个发布节点，全在 12 月 6 日到 9 日之间：12 月 6 日首版（harness + agent API + 16 款游戏），12 月 7 日第一次社区贡献加 `ga mod`，12 月 8 日所有游戏加了开始 / 暂停 / 重玩，12 月 9 日 GameHub 支持 Mod 下载和「最近五次成绩」。

**一个刚开源四天的项目，能拿到 4594 星，本身就是一条数据：现在最稀缺的不是游戏创意，是能让 AI 稳定产出可用产品的流程。**

## 二、核心思想：一条规则，两个消费者

这个项目真正的设计核心，写在 `harness/skills/game-anything/references/product-rules.md` 第一条：

> A real game, never a learning game.

不是教学小游戏，是真的游戏。规则里明确禁止课程页、术语弹窗、问答测验、教育 App 界面。教学只能通过玩法、教练提示和裁决发生。

这一条决定了整个项目的形态。第二个核心是**同一个模拟同时服务两类消费者**：

- 人：在浏览器里点鼠标、键盘、触屏，玩。
- Agent：通过 API 在同样的规则、同样的 seed、同样的奖励下训练。

代码层面这件事很硬。16 款游戏全部用同一套协议，游戏在 `ga.json` 里声明观测空间、动作空间、难度和 seed 划分，然后 `reset` 开一个带种子的任务，`step` 施加一个合法动作并返回观测、奖励和回合是否结束。

同一套模拟意味着奖励函数不能为了「好玩」而糊弄，也不能为了「好训」而退化。

## 三、设计哲学：三条让 AI 不许糊弄你的规矩

我读完整个 harness 之后，提炼出三条最有老板价值的规矩。

### 规矩一：决定结果的规则，必须留下出处和边界

每一款游戏目录下都有 `design/knowledge.json`。我读了 `games/glider` 的那份，每条规则都长这样：

- `id`、`statement`：规则说了什么
- `boundary` + `boundaryNote`：这条规则在什么条件下成立，哪些是简化
- `misconception` + `misconceptionSource`：玩家最容易搞错的地方，以及这个误解是实测来的还是假设的
- `source`：出处，带链接和章节，例如滑翔机规则引用 FAA-H-8083-13B 第 3 章
- `mechanic`：这条规则在游戏里对应哪个机制
- `verification`：**验证方式写在文件里**，例如 `rules.js stallSpeed(bank) = 65·√(1/cos bank)`

最后这条是精髓。规则不是写在文档里就算数，是**必须能用代码指认它在哪个函数里落地、怎么算的**。

### 规矩二：改一条规则，结果必须变

`ga verify` 的六项检查里，最狠的一项叫 `groundTruth`，中文就是「真相」。它做的事是：**移除一条决定结果的规则，看结果是否改变**。如果拿掉之后游戏输赢不变，说明这条规则根本没被实现。

| 六项检查 | 它在看什么 |
|---|---|
| Opens and plays | 能否启动、渲染、输入、重开，主循环、语言、输入反馈 |
| A newcomer knows what to do | 新手引导、可读文案、首屏答案、盲玩、界面布局 |
| Looks good in the chosen style | 素材、动画、美术、场地利用、动效与角色响应 |
| Fun and fair | 胜负分布、难度、盲玩、是否存在统治性捷径、是否覆盖声明的规则 |
| The domain's rules decide outcomes | 规则出处，移除决定性规则后结果是否改变 |
| Replays reliably and agents can train | 带 seed 的重复回合、环境 API、在留出任务上相对冻结基线的提升 |

前五项管「是不是好游戏」，第六项管「是不是能训 Agent」。**这两件事能用同一套自动化检查同时覆盖，才是这个项目最狠的地方。**

规矩三是验收环境的参数，我直接从 `harness/cli/lib/envgate.mjs` 里读出来：

| 常量 | 值 | 含义 |
|---|---|---|
| `MIN_DIFFICULTIES` | 3 | 至少 3 档难度 |
| `WINDOW_BAND` | [0.2, 0.8] | 训练窗口内基线胜率区间 |
| `WINDOW_SEEDS` | 16 | 每个策略每个难度 16 个留出回合 |
| `TRAIN_SEEDS` | 12 | 训练回合数 |
| `WINDOW_POLICIES` | random / greedy / informed | 三条基线策略 |

意思是：随机策略不能太弱，贪心策略不能太强，介于两者之间才说明这个游戏**既有学习空间又不是纯运气**。

## 四、老板视角：三个判断

**判断一：这个项目最该抄的是「规则先行」，不是「16 款游戏」。**

游戏会过时，模板会过时，但「决定结果的规则要留出处、要能被代码指认、拿掉它结果必须变」这套东西，可以直接搬到你的数字员工系统、你的业务流程、你的风控规则上。

你要做企业 AI 落地，最难的不是让模型生成一份看起来对的方案，是**证明这份方案真的在起作用**。这就是 `groundTruth` 的商业价值。

**判断二：训练数据这条线，作者已经替你走通了最难的一段。**

仓库 `harness/agent-api/baselines/` 里有现成的四条基线：合法随机、贪心即时奖励、表格 Q-learning、LLM 适配器，还有两个 PPO 实现。在 `market` 这个训练示例游戏上，768 个训练任务、20473 次决策之后，同一组 64 个留出 seed 的结果是这样的：

| 冻结策略 | 胜场 | 成功率 | 95% 区间（Wilson） |
|---|---:|---:|---|
| 合法随机 | 2/64 | 3.1% | 0.9 到 10.7% |
| 贪心即时奖励 | 0/64 | 0.0% | 0.0 到 5.7% |
| 表格 Q-learning | 41/64 | 64.1% | 51.8 到 74.7% |

注意第二行。**贪心即时奖励 0 胜率**，这不是 bug，是设计。说明在这个环境里「只挑眼前收益最大」会输，必须考虑跨回合的折现回报。这条结论可以直接搬到你的业务自动化上：只优化当前这一步的系统，长期一定打不过会做短视取舍的系统。

README 里那条学习曲线更能说明问题：Q-learning 在 3 次练习后赢下 0% 的未见关卡，练到 1536 次之后赢 89%，随机策略一直卡在 3%。**从 0% 到 89%，中间只差一个「会延迟满足」的策略。**

**判断三：它的双消费者模型，暴露了一个大多数团队没意识到的机会。**

同一套规则既让人玩，又让 Agent 训。这意味着任何领域，只要规则是确定的、结果是可判定的，就能同时拥有「给人练手的沙盘」和「给 Agent 训的环境」。

你自己的业务里有没有这种东西？信贷审批、客服工单、供应链调度、运维值班。这些都是规则明确的场景。**如果你把规则写成 `knowledge.json` 那种结构，你顺手就得到了一个能训 Agent 的仿真器，而不是只能靠线上真实流量试错。**

## 五、上手教程：真跑一遍

我今天在本机实测过，下面每条命令都是真跑出来的。

### 环境要求

- Node.js 20.10 以上（我这边实测 24.19.0，PASS）
- Python 3.10 以上（跑训练和基线才需要，纯玩不用）
- 一个 AI 编程助手：Codex、Claude Code、WorkBuddy、Gemini CLI、Cursor、OpenCode、GitHub Copilot、nanobot 共 8 种

### 第一步：装进你的工作区

从源码目录跑安装脚本，脚本会同时给 8 个工具各装一份技能和说明文件：

```sh
git clone https://github.com/HKUDS/Game-Anything.git game-anything
cd game-anything
npm install

workspace=$(mktemp -d)
bash scripts/install.sh "$workspace"
cd "$workspace"
```

安装器默认会下载 Chromium，让 Agent 能给自己的作品截图并检查。下载失败或者你不想等，用环境变量跳过：

```sh
GA_SKIP_BROWSER=1 bash scripts/install.sh "$workspace"
```

跳过之后 Agent 就没法截图自查。想补回来：

```sh
npx --no-install playwright install chromium
```

### 第二步：确认装好了

```sh
npx --no-install ga doctor
```

我这边实测输出（节选）：

```
Node.js: 24.19.0
Headless runtime: PASS
Playwright Chromium: 153.0.8010.12
Repository skills: 35 (/tmp/ga-install-test/node_modules/game-anything/harness/skills)
Installed skills: 35/35 (/tmp/ga-install-test/.agents/skills)
```

数字对得上：仓库里 36 个技能目录，`ga-roles` 只有 README 没有 SKILL.md，所以有效技能 35 个。**`ga doctor` 报 35 就说明装全了，少一个目录它会报 35/34 这类分母不等的情况。**

### 第三步：建一个自己的游戏

```sh
npx --no-install ga init first-game \
  --id first-game --title "First Game" \
  --template room-management
```

`--template room-management` 是那个双语烘焙店模板，源码在 `harness/kits/genre-templates/room-management`。

### 第四步：开预览

```sh
npx --no-install ga serve first-game
```

我这边实际打印的地址是 `http://127.0.0.1:22708/game/index.html`，HTTP 状态 200，页面 2461 字节，head 里能看到 `data-pack="template-default"`。

浏览器打开后可以加 `?lang=en` 或 `?lang=zh-CN` 切语言。

### 第五步：验收

```sh
npx --no-install ga verify first-game
```

报告会写到 `qa/verification.json`，六项检查逐项给结果。想看单项细节加 `--details`。想连生产记录和美术证据一起看用 `--profile portfolio`。

仓库里 `ga verify` 的选项还有：`--only controls` 只查控制流程，`--only` 可以按项挑。

### 常见报错

| 现象 | 原因 | 处理 |
|---|---|---|
| `Saved preview port 22708 is in use` | 端口被占 | 换个端口，或者先停掉旧进程 |
| `No supported provider credentials configured` | 美术生成没配 provider | 不影响纯代码美术，正常出图走代码绘制路线 |
| `codex: not installed; login unknown` | 对应 CLI 没装或没登录 | 装 CLI 或换别的 host，`ga doctor` 会给每个 host 的修复提示 |
| 技能装成 34/35 | 目录被手动删过 | 重跑 `install.sh` |
| Windows 上 `ga init` 报 `EPERM` | 上游已修，需要拉到最新 | 仓库 12 月 8 日的更新里专门修了这条 |

### 训练部分（可选）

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

浏览器回放还需要 `python3 -m playwright install chromium`。

## 六、必须知道的坑

**坑一：不是所有游戏都能训 Agent，环境质量差距很大。**

`groundTruth` 和 `mastery` 两项检查就是用来筛这个的。规则实现不到位，或者难度曲线是乱的，`ga verify` 会直接不通过。**别以为装好工具就能自动产出可训练的环境，那一步要人写 `knowledge.json`。**

**坑二：Mod 这块要特别小心。**

`ga mod` 做的「持续生效增强」覆盖了 Minecraft Java、Civilization VI、Cities: Skylines、GTA V on FiveM、Stardew Valley、Terraria 六个游戏。仓库的 `SECURITY.md` 写得很清楚：**社区提交的游戏是不可信代码**，所以 CI 用 `gitleaks` 扫密钥、在断网的 docker 容器里跑（只读根文件系统、只读挂载、丢弃 Linux capability、非 root 用户）。

你自己给现有游戏加 Mod，等于往一个已经装在你自己电脑上的程序里塞代码。这条要评估，不要顺手就装。

**坑三：项目只有四天历史，接口还在动。**

56 个 commit 里 40 个是作者本人，9 个贡献者里排第二的只提交了 4 次。package 版本还停在 0.1.1。开源四天没有破坏性变更的承诺，也没有 API 稳定期。**现在接进生产，早晚要改。**

**坑四：npm 和 PyPI 上还没有这个包。**

我查了 npm registry 的 `game-anything` 和 PyPI 的 `ga-env`，都返回 404。仓库 `site.json` 里 `npm` 和 `pypi` 两个字段是空的，注释里写着等发布后再填。所以现在只能从源码装，或者等发布。

**坑五：8 个 open issue 里有两个暴露了成熟度。**

- `#21`：[Replay] Bridge seed 42 成功提示里的金币数字和顶栏金币看起来像同一个余额
- `#11`：希望加 Gemini / agy 作为 review 和 model host（当前 host 表里 Gemini CLI 是三个杠）
- `#10`：土耳其语翻译，以及第三个游戏语言支持路径
- `#4`：一个中文提问

第 4 条是中文提问，我点进去看了，这说明**国内已经有开发者在用，并且遇到了具体的坑**。

**坑六：那个 AGX 平台是产品的另一半，但它在仓库之外。**

`https://agx.cool/` 是 GameHub 大厅和 Agent 对战竞技场，站点配置里每个游戏的线上地址是 `https://{id}.gameanything.cc/game/index.html`。README 花了很多篇幅讲 AGX，但**这部分代码不在这个仓库里**，你 clone 下来得不到它。

论文要分开说。arXiv 2611.29238《GameAnything: From Any Inspirations to Playable Game Worlds》（Wenyi Wu 等，2026 年 11 月 22 日提交）讲的是多模态灵感驱动的游戏开发和 GameAnything-Bench 基准。**它和这个仓库是同一课题组的关联工作，但仓库里没有任何 arXiv 引用，README 也没提这篇论文。**不要把两者当成同一个东西，引用时分开说。

## 七、总结：你该怎么做

这个项目的价值不在 16 款游戏，在于它把「AI 产出能不能用」这件事从人眼看变成了机器判。

给你三个动作：

**动作一，今天就能抄。** 把你现在最重要的那条业务规则，写成 `knowledge.json` 那种结构：规则说了什么、成立边界是什么、玩家（也就是 Agent）最容易错在哪、出处在哪、代码里哪个函数实现了它。**这一步不用装任何东西，收益立刻就有。**

**动作二，给你的 AI 产出加一条 `groundTruth`。** 挑一条你系统里「最关键」的业务规则，规定：移除它，输出必须变。这条自检写进你的验收脚本，比让人工抽查便宜一百倍。

**动作三，有场景再上工具。** 如果你的领域规则确定、结果可判定、需要人和 Agent 共用一套环境，那就去 clone 下来跑一遍 `ga doctor` 和 `ga init`。**如果你的领域规则本身说不清，做成游戏也没用，先把规则写清楚。**

回到标题：AI 造游戏的门槛不在能不能生成，在**能不能证明它真的按你写的规则在跑**。

**你手上哪个业务最需要一道这样的闸门？规则和结果的关系，现在有人能证明吗？**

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
