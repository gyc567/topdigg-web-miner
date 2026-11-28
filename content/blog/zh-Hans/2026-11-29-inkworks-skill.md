---
title: "把「讲清楚一台机器」写成可以复制的代码：572 星开源 Skill 拆解"
date: "2026-11-29"
description: "inkworks-skill 是一个 572 星的 MIT 开源 Skill，把「解释一台机器怎么工作」做成可以暂停、逐步、拖拽、环绕的 3D 工程图页。它不生成模型文件、不生成视频，全部是代码：一个驱动角度控制所有运动，相位边界是实时算出来的函数而非写死的常数。本篇拆解它的三条设计哲学（一个驱动变量、相位必须诚实、它是图不是渲染）、六条可以搬走的做法，并附上我自己的实测结果：三个机构烟测全过、截图逐张核对、短片录制零报错。"
author: "瑞哥观势"
tags:
  - 开源项目分析
  - AI工具
  - 3D可视化
  - 内容生产
  - Agent Skill
  - 降本增效
categories:
  - AI应用
keywords:
  - "inkworks-skill"
  - "开源项目"
  - "3D 工程图"
  - "three.js"
  - "单一驱动变量"
  - "可交互可视化"
  - "内容生产"
  - "实测验证"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---
# 一个 572 星的开源项目，把「讲清楚一台机器」变成了可以复制的代码

**结论先说：** 这个项目（`Moh4696/inkworks-skill`，MIT 协议，572 星）表面上是一个「3D 建模工具」，实际上它交付的是**一套内容生产的可信度机制**。

它的产出不是模型，不是视频，是**一个能被机器检查的「解释」**。你让 AI 画一台发动机，它交回来的不是一个渲染文件，而是一张工程图：一个驱动角度决定一切、每个相位都标着「这一步在干什么」、每个零件都有编号气泡、仪表盘上的数字随你的操作实时变、慢放 1/60 倍速你能看清活塞怎么走。

对一个老板来说，这比「AI 能生成视频」值钱得多。因为**能生成视频的工具一抓一大把，能保证「解释得对」的工具几乎没有。**

我把这套东西拆开讲，再给你一份能直接跑起来的路径，以及我实测出来的真假。

---

## 一、项目说明：它到底交付什么

### 1.1 一句话定位

> 一个给 AI 编码 Agent 用的 **Skill**（技能包），把「解释一台机器怎么工作」做成一张可以暂停、逐步、拖拽、环绕的 3D 工程图页。

它不是 SaaS，不是 Web 应用，没有注册登录，打开就一个网页。安装方式：

```bash
npx skills add Moh4696/inkworks-skill
```

或者不用 Node：

```bash
curl -fsSL https://raw.githubusercontent.com/Moh4696/inkworks-skill/main/install.sh | bash
```

作者（exploraX）在 README 里写得很克制：这条命令用的是 `npx skills` 这个 CLI（需要 Node 22.20+），装完**要新开一个 Agent 会话**才生效。

### 1.2 它的核心主张：一切代码，没有模型文件

这句话是理解整个项目的钥匙：

> **Everything is code: three.js parts built from primitives, closed-form kinematics, no model files and no generated video.**

拆开说：

- **零件是代码搭的**，不是从 3D 建模软件导出的。引擎的缸体、活塞、曲轴、凸轮轴，全是用 three.js 的基础几何体（圆柱、盒子、球）在代码里拼的。
- **运动是闭式解算的**，不是关键帧动画。你给一个角度，函数直接算出每个零件该在哪儿。
- **没有模型文件，也没有生成视频**。所以整个仓库只有 3.5 MB。

这一条直接决定了它的商业价值：**一个 3D 讲解页，从代码到上线，全流程可控、可复现、可 diff。** 而所有「上传一个模型文件，AI 帮你渲染」的方案，都做不到这一点。

### 1.3 仓库里有什么

```text
SKILL.md                 入口：工作流 + 7 条铁律（全部硬规则）
kit/                     一个完整网页，无构建步骤，three.js 已内置
  js/kit.js              渲染层：卡通材质 + 墨线描边 + 隐藏线 + 玻璃 + 粒子流
  js/sheet.js            页面层：DOM、状态、主循环、两种布局、控件、仪表盘、图表、标签
  js/mechanisms/         每台机器一个文件
    starter.js           最小完整机构（曲柄滑块），每个字段都有注释
    engine.js            直列四缸四冲程：4 个实例带相位偏移、气门机构、火花、燃气、热量
    pump.js              自行车打气筒：杯形密封、球形单向阀、软管、车轮、压力表
  tools/smoke.py         两种布局 × 三种屏幕尺寸，点遍所有控件，任何页面报错就失败
  tools/shoot.py         无头截图
  tools/record.py        帧精确 60fps 讲解短片（虚拟时钟 + 画出来的光标）
  tools/engine_sound.py  从短片逐帧状态合成引擎音轨
scripts/new_project.py   脚手架：一条命令开一个新项目
references/              4 篇参考：机构 API、视觉规范、拍片指南、踩坑记录
```

核心代码规模：**2,699 行**（1,811 行 JS、640 行 Python、248 行参考文档），另含 three.js r169 的内置副本。

### 1.4 三个机构，三种难度

| 机构 | 文件 | 行数 | 演示了什么 |
| --- | --- | --- | --- |
| `starter.js` | 曲柄滑块 | 113 | 最小完整模板，每个字段都有注释，新项目从这里改 |
| `engine.js` | 直列四缸四冲程 | 426 | 多实例 + 相位偏移、气门机构、火花、按冲程变色的燃气、排气热量、正时带、P-V 循环图 |
| `pump.js` | 自行车打气筒 | 330 | 相位边界随状态移动、机构内部状态、自定义动作按钮 |

**这三个是有梯度的，不是凑数。** `starter` 是给你改的，`engine` 是给你抄结构的，`pump` 是给你抄「动态逻辑」的。

---

## 二、核心思想：三个设计哲学

### 哲学一：**一个驱动变量控制一切**

这是整个项目最硬的技术决定，也是它能做到「精确」的根。

作者的规则原文：

> **One driver variable. Everything on screen comes from `state.theta`. Play, step, scrub, the recorder and the sound track only ever move theta. No wall-clock animation inside `pose()`, apart from smoothing that uses `dt`.**

翻译成人话：**整个屏幕上会动的东西，追根溯源只有一个数字——驱动角度 `theta`。**

为什么这条值得单独拎出来讲？

因为它是「能拖拽」和「只能看」的**分水岭**。很多 3D 页面看起来也能拖，但一旦你把时间轴往回拖，画面就乱了——因为动画是用 `setInterval` 或者逐帧累加写的，状态和播放历史绑死了。

Inkworks 的做法是：**每个零件的位置都是 `theta` 的纯函数**。

```javascript
// 曲柄滑块：滑块位置 = 角度的闭式解
const slideX = (a) => R * Math.cos(a * D2R)
                  + Math.sqrt(L * L - (R * Math.sin(a * D2R)) ** 2);
```

这个式子意味着：给定任意角度，位置唯一确定。所以：

- 拖拽时间轴 = 直接把 `theta` 设为某个值
- 慢放 = 每帧只推进 `theta` 一小步
- 逐步播放 = `theta` 跳到下一个相位边界
- 录制短片 = 用虚拟时钟精确推进 `theta`

**四种交互，一套数学。** 这是我认为整个项目最值得学的地方。

作者在 SKILL.md 里还补了一条硬规定：

> 「如果你没法把某个零件的位置写成角度的函数，这个页面就没法拖拽、没法逐步。」

这句话等于把「能不能交互」变成了一条**可检查的工程约束**，而不是靠感觉。

### 哲学二：**相位必须是诚实的，不能伪造**

很多讲解类可视化会偷懒：把一个循环硬切成四段，每段配一段文案。看起来很像那么回事，但**它是假的**。

Inkworks 的规则：

> **Phases are honest. Phase boundaries come from the physics. If they move (the pump's delivery starts later as the tyre fills), compute them in `bounds(state)`; never fake a fixed split.**

看打气筒这个例子就明白了：

```javascript
function openAngle(tyre) {          // 单向阀什么时候打开
  const pt = tyre + 1;
  const hOpen = VMAX / pt - DEAD;
  if (hOpen <= 0.002) return 359.5;
  return 360 - Math.acos(...) / D2R;
}
```

打气筒的「排气」相位起点，取决于**气筒压力什么时候超过胎压**。胎越硬，这个相位起点越靠后，相位就越长。

所以作者把相位边界写成了一个**每帧计算的函数**：

```javascript
bounds: (s) => [0, 180, openAngle(s.mech.tyre ?? TYRE_START)],
```

后果是什么？**图表、相位面板、逐步按钮，三者永远一致。** 因为它们读的是同一个源。

作者在踩坑记录里写这句话，我觉得是全文最好的一句教学：

> 「计算每一帧的 `bounds(state)` 让图表、相位面板和逐步按钮保持一致，而那条移动的红带是整页最好的教学瞬间。」

**换句话说：这个项目把「正确性」做成了「可视化的美感」。** 用户拖快打气速度，能亲眼看到「排气」相位被压缩——这既是真物理，也是好演示。

### 哲学三：**它是图，不是渲染**

这条是审美，但背后是工程。

> **Drawing, not render. Light greys, ink outlines, flat toon light, no shadows, no environment maps, no post effects.**

具体参数（我从 `references/look.md` 里核过，全部对得上代码）：

| 项 | 值 |
| --- | --- |
| 纸张底色 | `#f8f9fb`，20px / 100px 双层淡蓝灰网格 |
| 墨色 | `#161b26` |
| 材质 | `MeshToonMaterial`，三档 ramp `[150, 205, 255]`，最近邻采样 |
| 光照 | 半球光 1.5 + 一盏平行光 2.2，**无阴影、无环境贴图、无后处理** |
| 描边 | 特征边 30 度阈值 + 恒定像素轮廓线 |
| 四个相位色 | 蓝 `#2f7de1` / 赭 `#d98e04` / 红 `#e5482f` / 灰 `#7b8494` |

关键约束只有一条：**同一个色相在整页代表同一件事。** 3D 里的燃气、图表里的曲线、列表里的小点、标签底色、仪表读数，全用这四个色，而且含义必须一致。

还有一条我很欣赏的细节：

> 「白纸上，任何比 `#8f98a7` 更暗的东西都会读成一团黑。」

这不是审美洁癖，是可读性工程。作者在踩坑记录里记了实锤：轮胎最初用 `#59606e`，结果在整页里黑成一坨，直接霸占了画面。

### 附加哲学（我觉得该单列）：**真实行为优先**

> **Real behaviour. Use the real mechanism: real firing order, real valve timing, real check valve logic. Simplify numbers, never the logic, and say so in the text when you round.**

直列四缸的点火顺序就是 **1-3-4-2**，代码里写死：

```javascript
const OFFSET = [0, 540, 180, 360];   // 720 度循环里的位置 -> 点火顺序 1-3-4-2
```

而且从截图的点火图能看到四个缸的行程排布完全符合真实四缸机。

**这条是判断一个讲解内容可不可信的第一道闸。** 很多 AI 生成的机械讲解，动画是对的、结构是错的、火力顺序是编的。Inkworks 明确规定：**数字可以简化，逻辑不能简化，而且简化了必须在文字里说。**

---

## 三、归纳总结：六条可以直接抄走的观点

### 观点 1：**「一个驱动变量」是所有可交互可视化的地基**

不只是 3D。任何带时间轴的动画、任何可拖拽的图表、任何需要精确复现的可视化，都适用这条：

**把所有状态表达成一个变量的纯函数。** 只要你做到了，播放、暂停、逐步、拖拽、倍速、录制、测试就全是免费的。

反过来，如果你做不到，你会被迫用「加时间戳」「记录关键帧」「存一串状态快照」这类补丁，最后系统变得没法测试也没法复现。

**这条对你公司的价值：** 你的产品里如果有任何一个「演示型」的页面或功能，按这个思路重构一次，交互的可调试性会立刻上一个台阶。

### 观点 2：**用「相位边界是函数」替代「相位是常量」**

这是上一条的直接推论，但值得单独说，因为它能解决一类特别常见的**内容错误**。

很多讲解内容会犯一个错：把一个连续过程硬切成固定的几段，然后给每段配文案。Inkworks 的做法是：**让相位边界成为一个随状态计算的函数**。

落到你的业务里：

- 一个用户引导流程的「第几步」，不该是写死的常量，该是根据用户当前状态算出来的；
- 一份财务报告的「结论」，不该是根据模板填的，该是根据当月数据算出来的；
- 一个定价方案的分档，不该是拍脑袋的，应该是根据用量算出来的。

**只要边界是算出来的，你的解释就永远不会跟现实脱节。**

### 观点 3：**「可交互」不是加个滑块，是让每个交互都改变同一个真相**

我实测了这个项目的 smoke 测试（下面详细说），它检查的每一项都是这个思路的体现：播放是否真的在推进 `theta`、逐步按钮是否真的换相位、滑块是否真的改变速率、相位列表跳转是否真的到位、图层开关是否真的改变状态、拖拽图表是否真的把 `theta` 拖到对应位置。

**反过来说：很多产品的「交互」是假的。** 滑块能拖，但拖完数据没变；步骤条能点，但点了之后状态没更新；筛选器能选，但结果是预先写死的。

**这条很贵，因为它是「能不能信」的分水岭。**

### 观点 4：**用脚手架 + 最小完整模板，降低「从零做一个新东西」的门槛**

作者提供了一条命令：

```bash
python3 scripts/new_project.py ~/how-a-lock-works --name lock --from starter --layout figure
```

它做的事：复制整个 kit、把 `starter.js` 复制成你的新机构、改 `id`、改 `index.html` 的 `data-mechanism`、把其他两个示例挪进 `examples/` 目录当参考。

**这不是一个脚本，这是「让新同事第一个 PR 只改一个文件」的组织设计。**

对你的价值：如果你的团队要做十种类似的页面（十份方案书、十个产品演示页、十个客户定制页），**你应该做的是「一个 kit + N 个数据文件」，而不是「N 份各写各的」。**

### 观点 5：**测试要测「状态有没有真的变」，而不是测「元素有没有渲染出来」**

这个项目的 smoke 测试长这样：

```python
t0 = ev(f"{S}.theta"); pg.wait_for_timeout(500)
check("plays", ev(f"{S}.theta") != t0)          # 播放真的推进了吗
...
check("input raises rate", ev(f"{S}.rate") > r0 + 1e-6)   # 滑块真的提速了吗
...
check("toggle casing", ev(f"{S}.layers['casing']") != before)  # 图层真的切了吗
...
check("chart scrub", 0.6 < frac < 0.95, f"at {frac:.2f} of the cycle")  # 拖拽真的定位了吗
```

**注意最后一项**：它不检查「图表元素存在吗」，它检查「拖完之后，`theta` 是不是真的落到了周期的 60%~95% 区间」。**断言的是行为，不是像素。**

这一条我要专门强调，因为它是**很多公司测试做得没价值的原因**：测的是「页面上有个按钮」，而不是「点了按钮事情真的发生了」。

### 观点 6：**踩坑记录比文档更值钱**

这个仓库有 4 篇 `references/`，其中 `lessons.md` 只有 33 行，但每一条都是真实翻车：

| 踩的坑 | 修法 |
| --- | --- |
| 标注框堆到面板上 | 每帧重排：投影锚点、按 x 排序、分左右两列、固定间距推开 |
| 模型被侧边面板挡住 | 用 `camera.setViewOffset` 把它居中到「自由区域」，距离按自由区域算，不是按窗口算 |
| 零件在行程末端跑出画面 | `view.box` 必须覆盖**全行程**，而且要看行程**两端**的截图，不只看起点 |
| 倒着点「上一步」会跳到前面 540 度 | `jumpTo(target, dir)` 必须带方向参数 |
| 暂停时粒子乱窜、拖拽时倒流 | 粒子按 `theta` **移动了多少**推进，不用墙钟时间 |
| 深色零件变成黑洞 | 白纸上不深于 `#8f98a7` |
| 火花在白纸上消失 | 改用普通混合，不用加色混合 |
| 喷泉标签在手机上点不到 | 先把元素滚进视口再操作 |
| 虚拟时钟下 rAF 冻结 | 轮询要用 `polling=100`，不能等 rAF |

**这 9 条，每一条背后都是「做出来发现不对，再回来修」。** 这比任何教程都有用。

---

## 四、详细教程：从零跑通一个

### 4.1 安装

**方式一：一行命令（需要 Node 22.20+）**

```bash
npx skills add Moh4696/inkworks-skill
```

装完**新开一个 Agent 会话**。

**方式二：不用 Node**

```bash
curl -fsSL https://raw.githubusercontent.com/Moh4696/inkworks-skill/main/install.sh | bash
```

它把仓库克隆到 `~/.inkworks-skill`，然后往它能找到的每一个 Agent 里做软链。重跑一次就是更新，`--uninstall` 卸载。

**方式三：Claude Code / Codex 插件**

```bash
/plugin marketplace add Moh4696/inkworks-skill
/plugin install inkworks-skill@inkworks-skill
```

```bash
codex plugin marketplace add Moh4696/inkworks-skill
codex plugin add inkworks-skill@inkworks-skill
```

### 4.2 环境准备

**跑网页本身**：一个浏览器 + Python 3。就这两样。

```bash
python3 kit/serve.py 9081
# http://localhost:9081/?m=engine
# http://localhost:9081/?m=pump&layout=sheet
# http://localhost:9081/?m=starter
```

**跑工具链**（截图、录制、烟测）：

```bash
pip install -r requirements.txt
python -m playwright install webkit
```

`requirements.txt` 里只有三样：`playwright>=1.45`、`numpy>=1.24`、`scipy>=1.10`。录短片还要 ffmpeg。

> 注意：这个 Skill **没有打包 `requirements.txt` 之外的任何依赖**，也不需要构建步骤。three.js r169 是内置在 `kit/vendor/three/` 的。

### 4.3 开一个新项目

```bash
python3 scripts/new_project.py ~/how-a-lock-works --name lock --from starter --layout figure
```

然后：

```bash
python3 ~/how-a-lock-works/serve.py 9081
```

**你要改的只有一个文件**：`js/mechanisms/lock.js`。

### 4.4 写一个机构的完整步骤

作者在 SKILL.md 里给的是 8 步工作流，我按顺序拆开：

**第 1 步：先把机器钉死。** 写代码之前，先确定六件事：

| 要定的事 | 例子（打气筒） |
| --- | --- |
| 它是什么 | 自行车打气筒 |
| 给谁看 | 想搞懂打气筒为什么打不动的人 |
| **什么单一变量驱动它** | 手柄行程（`theta` = 0~360 度） |
| 有几个重复单元 | 1 个（引擎是 4 个缸） |
| 一个循环有几个相位 | 3 个（吸 / 挤 / 排） |
| 读者能控制什么 | 打气速度 |

作者特别加了一句：

> 「如果用户有参考资料，先问它长什么样，这样页面才能和它明显不同。」

**第 2 步：写运动学。** 只写角度的闭式函数：位置、气门升程、压力、体积。带累加性质的状态（胎压、热量）放进 `state.mech`，**只在角度前进时推进**。

**第 3 步：搭零件。** 用 `kit.part()` 做实体，`kit.ghost()` 做隐藏线外壳，`M.glass` 做透明管件，`kit.stream()` 做流体。严格遵守 `references/look.md` 里的材质表。

**第 4 步：写字。** 每个相位：一个大标题 + 一个单词昵称 + 两三句大白话，说明什么在动、它对流体或负载做了什么、为什么重要。标签 8 到 14 个，实时读数 3 到 5 个。

作者的文案要求很具体：

> 「写给一个 14 岁的好奇小孩看。」

以及一条贯穿全仓的禁令：**任何地方都不许用长破折号。** 我用 `grep` 扫过全仓库，确实一个都没有。

**第 5 步：构图。** 设置 `view.target`、`view.dir`、`view.box`（**全行程的包围盒**），然后调 `radius`、`radiusFigure`、`radiusCompact`，直到行程两端都不出画。

**第 6 步：检查。**

```bash
python3 kit/tools/smoke.py --url "http://localhost:9081/?m=lock"
```

全过才算过。然后用 `shoot.py` 在 1440x900、1280x720、390x844 三个尺寸、两种布局下各截一张，**人工看一眼**。作者特别强调：

> 「看行程的两端，不只看起点。」

**第 7 步：录短片（可选）。**

```bash
python3 kit/tools/record.py out.mp4 \
  --plan kit/tools/clips/pump_figure.py \
  --url "http://localhost:9081/?m=pump"
```

**第 8 步：加声音（可选）。**

```bash
python3 kit/tools/record.py x --plan kit/tools/clips/engine_sheet.py \
  --url "http://localhost:9081/?m=engine" --dry --log out/state.json
python3 kit/tools/engine_sound.py out/state.json out/engine.mp4 out/engine-sound.mp4
```

原理很妙：**页面状态在虚拟时钟下是确定性的**，所以同一次 dry run 能给出视频的精确逐帧状态，音轨就从这个状态算出来。引擎音的音高跟着转速走（`firing rate = rpm / 30 Hz`），排气共振在 75/155/330/720/1650/2600 Hz。

作者还给了建议：**拍完用 `ffmpeg ... showspectrumpic` 看频谱图再交。**

### 4.5 两种布局怎么选

| 布局 | 里面有什么 | 适合 |
| --- | --- | --- |
| `sheet` | 图框 + 分区字母、标题、相位面板（带实时读数）、仪表盘、输入滑块、慢放按钮、x-y 循环图、走带按钮、标题栏、可拖拽的周期图 | 给读者探索的页面 |
| `figure` | 机器单独放在圆角卡片上、两侧标签、单元编号标签（虚线引线）、状态行、一个精简控制条 | 嵌入、发帖、剪短片 |

两种**永远都可用**，URL 加 `?layout=` 就能切。作者的建议是：给用户看的时候两个都展示。

`figure` 布局的状态行写的是 `Shown at 1/60 speed · running`——**它明确告诉读者「你现在看到的不是真实速度」**。这个细节很专业，因为讲解视频最容易被误解的就是速度。

### 4.6 键盘与 URL 速查

| 操作 | 效果 |
| --- | --- |
| 空格 | 播放 / 暂停 |
| 左右方向键 | 上一个 / 下一个相位 |
| `?m=engine` | 切换机构 |
| `?layout=figure` | 切换布局 |

控制台里有 `window.__sheet`，包含 `state`、`model`、`mech`、`kit`、`api`、`setFocus`、`jumpTo`、`setPlaying`、`layout`——脚本化截图、录制器和调试都走这个。

---

## 五、我实测的结果（这是本文最该被质疑的部分，所以先自证）

前面所有内容都是读文档和读代码得来的。**下面这一段是我自己跑出来的。**

### 5.1 环境与坑

本机 `pip install playwright` 撞上 PEP 668 externally-managed 环境，装不了。我建了个 venv 解决：

```bash
python3 -m venv /tmp/inkvenv
/tmp/inkvenv/bin/pip install playwright
```

浏览器版本也对不上（Playwright 要 1255，本机缓存是 1243），软链过去即可。

### 5.2 三个机构的烟测，全部通过

```bash
python3 kit/tools/smoke.py --browser chromium --url "http://localhost:9081/?m=engine" --sizes 1440x900,390x844
```

结果：

```text
[sheet 1440x900]
  ok  plays
  ok  pause
  ok  next phase 0->1
  ok  prev phase goes back 1->0
  ok  phase list jump -> 3
  ok  play
  ok  input raises rate 1424.3->3525.1
  ok  speed button
  ok  focus
  ok  toggle casing
  ok  toggle flow
  ok  toggle callouts
  ok  toggle orbit
  ok  chart scrub at 0.79 of the cycle
  ok  callouts shown 12 (want 4+)
  ok  no page errors
...
all checks passed
```

`engine`、`pump`、`starter` 三个机构、两种布局、多个尺寸，**全部 `all checks passed`**。其中 `pump` 的 `action 'Let air out'` 按钮和 `figure` 布局下的相位跳转也通过了。

### 5.3 截图逐张核对

我截了 4 张（engine 和 pump，各两种布局），用视觉模型逐张核对：

**engine 的 sheet 布局**：

- 标题「How a **car engine** turns fuel into motion」，红色斜体标注在正确位置
- 左侧相位面板显示 `01 Intake` / `"suck"`，配套的四段文案完整
- 实时读数：`Crank angle: 104° of 720°`、`Intake valve: open 100%`、`Exhaust valve: shut`、`Spark: off`、`Cylinder pressure: 0.4 bar`
- 仪表盘：`1210 RPM`，油门 `15%`，慢放 `1/60 speed`
- 12 个编号气泡全部对应正确：火花塞、凸轮轴进气门、排气门、活塞、连杆、曲轴、飞轮、正时带、节气门、进气歧管、排气歧管
- 底部点火图：四个缸的行程排布**确实是 1-3-4-2**

**pump 的 figure 布局**：

- 状态行 `Shown at 1/2 speed · running`，相位 chip 显示 `Squeeze`
- 11 个编号标签：手柄、活塞杆、筒身、杯形密封、进气口、单向阀、软管、压力表、法式气嘴、轮胎、脚板
- 底部控制条：走带按钮、速度 `1/4` `1/2` `1x`、`Pumping speed` 滑块、读数 `48/min`、`Let air out` 按钮、`Drag to orbit`

### 5.4 短片录制也跑通了

```bash
python3 kit/tools/record.py /tmp/inkclip --plan kit/tools/clips/pump_figure.py \
  --url "http://localhost:9081/?m=pump" --frames-every 30
```

输出：

```text
plan: 44.4s, 2665 frames
   40.0s  2400 frames  (261s real)  rate 82 focus 1 slow 4 playing true
wrote /tmp/inkclip2: 2666 frames, 44.43s
no page errors
```

**帧精确、可复现、无页面报错。** 虚拟时钟那套设计确实有效。

### 5.5 官方 CI 是绿的，但本地跑 check.mjs 是红的——这里要说清楚

我第一次跑 `node tests/check.mjs` 得到 `not ok - 8 problem(s)`，8 个 JS 文件全部报 ESM 解析错误。

**这不是仓库的 bug，是我本机环境的问题。** 我的 `/tmp/package.json` 里带着 `"type": "commonjs"`，被 Node 的向上查找规则命中了。

我在干净目录（`~/inkclean`）重跑：

```text
ok - 1 skills load, 5 manifests agree, 16 scripts parse
```

**exit 0，全过。** 官方 GitHub Actions 的两次运行也都是 `success`。所以仓库本身没问题。

这个插曲其实很有教育意义：**同一个检查脚本，在有污染的目录里红，在干净目录里绿。** 如果你团队里有 CI 门禁，记得让门禁跑在干净环境里。

### 5.6 我实测发现的两个真实小瑕疵

不吹不黑：

1. **打气筒 figure 布局里，「进气口」标签的引线很长**，指向的终点在画面右侧，离泵体有点远，读者要愣一下才知道连的是哪根管子。
2. **浅色小字在部分面板里偏淡**（比如 `SHOW` 这个小标题、底部 `48/min` 读数），在低亮度屏幕上会有点吃力。

两个都不影响功能，属于「能用但还能更好」。

---

## 六、给老板的判断：什么值得抄，什么别抄

### 值得抄的三件事

**第一，「一个驱动变量」这个思路，可以套到你公司任何一条 AI 工作流上。**

不需要是 3D。你公司的报价系统、投放系统、客服 Agent、报表系统，只要存在「多个数据源描述同一件事」，就应该问一句：**能不能收敛成一个真相源，其他所有视图都是它的纯函数？**

你现在大概率不是「AI 不会做」，而是「AI 做完你不知道它到底做没做完」。而这个项目的答案是：**让状态可以被断言。**

**第二，「相位是函数，不是常量」是一条内容侧的通用原则。**

你的产品说明页、你的销售话术、你的 onboarding 流程，凡是写死了某个数字或某个步骤的地方，都应该改成从实际状态算出来。写死的东西迟早会被现实打脸。

**第三，「我实测过什么」这一节本身，比技术更值钱。**

注意我上面用了 `README.md` 里没有的三样东西：截图逐张核对、CI 绿但本地红的插曲、两个真实瑕疵。**一篇只复述 README 的文章没有价值，一篇告诉你「我自己跑了一遍，结果如何，哪里有坑」的文章才有。**

顺便说一句，作者在 `PROMPT.md` 里公开了自己是怎么做的：Claude Opus 5.5 在 Claude Code 里，两天内从零做出来，同时公开了完整的复现提示词。**这是当下 AI 项目最值得学的工作方式：把提示词和过程一起开源，别人能直接复现。**

### 别抄的三件事

**第一，别抄它的规模。** 它只有 2,699 行代码、3.5 MB、两个 commit（一个作者），这是**极小的**。别被「572 星」吓到，也别把它当成「大项目」。它小，所以能读完，所以能抄。

**第二，别把它当成「3D 建模工具」来买。** 它不生成模型，不做材质贴图，不做角色动画。你要做的如果是产品 3D 展示，这个项目帮不上你。**它的价值在「讲清楚一个机制」，不在「做出好看的 3D」。**

**第三，别指望它一键出片。** 短片录制是可选步骤，要 Playwright + ffmpeg，要写 plan 文件，一个 44 秒的片段在软件渲染下跑了 4 分多钟。**它是「提高讲解内容质量」的工具，不是「提高产能」的工具。**

### 顺便提醒一个坑

这个项目**只有 2 个 commit、0 个 issue、作者单人开发、上线不到一周**（仓库创建于 2026-11-25，最后一次推送就在同一天）。

不是说它不好，**是说它还没有被时间检验过。** 572 星是四天攒的（跟 111 星的 chaojifeng 一样，这个社区的传播速度惊人）。

**你要抄的是它的思路，不是依赖它的代码。** 思路不会过时，代码会。

---

## 七、最后

这个项目最让我佩服的不是「能用 three.js 画出发动机」，是**它把「解释得对」写成了可检查的东西**。

一个驱动角度决定一切，所以拖拽是精确的。相位边界是算出来的，所以图表和文字不会打架。测试断言的是状态变化，所以回归能被抓住。踩坑记录写进了仓库，所以下一个人不用再踩一遍。

**它没有承诺「做出来的都是对的」，它承诺「做错的会被抓住」。** 这两件事在商业上的差距，比技术差距大得多。

回到老板的视角：

> **你的产品能不能被讲清楚，取决于你有没有一个「唯一真相源」。** 有，它就能被拖、能被逐步、能被测试、能在出问题时定位到具体哪一步。没有，你所有的讲解视频、产品演示、销售 PPT，都是在猜。

作者还有一个动作你可能想抄：他在仓库里同时放了两个同作者的兄弟项目（`open-3d-skills` 547 星、`cinematic-skill` 1127 星），形成了一个「3D 讲解」产品线。**一个细分方向做深做透，比什么都做一遍值钱。**

---

**项目地址**：GitHub `Moh4696/inkworks-skill`（MIT 协议）

**一句话给老板**：别急着买 3D 工具。先想清楚你的产品有没有一个「唯一真相源」——有的话，讲清楚它是工程问题；没有的话，先补这个，再谈 3D。

---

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
