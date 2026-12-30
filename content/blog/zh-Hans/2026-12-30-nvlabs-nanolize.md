---
title: "代码越写越胖，Agent 越读越贵：NVIDIA 开源 nanolize，要把仓库重新写小"
date: "2026-12-30"
description: "NVIDIA 实验室开源 nanolize，口号是 Start nano. Stay nano.。本文从 AI Builder 视角拆解它如何把重写和验收分开、nano-coding 如何从第一遍就写精简代码、Nano Code2Video 如何把文字 brief 变成影片，并核对论文与 README 中的精简比例、冻结检查和成片成本口径。"
author: "瑞哥观势"
tags:
  - nanolize
  - NVIDIA
  - coding agent
  - token efficiency
  - Code2Video
  - 代码精简
  - harness engineering
categories:
  - 开源项目
keywords:
  - "nanolize"
  - "NVlabs nanolize"
  - "Start nano Stay nano"
  - "nano-coding"
  - "Nano Code2Video"
  - "代码精简 token"
  - "行为保持重写"
source:
  original:
    name: "NVlabs/nanolize（GitHub）"
    url: "https://github.com/NVlabs/nanolize"
---

AI 写代码越来越快，副作用也越来越明显：仓库越来越胖。

可选功能、兼容层、为了“以后可能用到”而提前搭好的抽象，一层层叠上去。人读起来累，Agent 读起来更贵。它每理解一次、修改一次、跑一次，都要把这些结构噪音重新吞进上下文。

NVIDIA 实验室开源的 [NVlabs/nanolize](https://github.com/NVlabs/nanolize)，口号只有六个字：**Start nano. Stay nano.** 从第一行就写小，写完之后也保持小。

截至 2026-12-30 23:20（北京时间），这个仓库约 4,602 星、375 个 fork，许可证是 Apache-2.0。GitHub 记录的创建时间是 2026-12-05 00:03（北京时间），最新提交在 2026-12-30 12:00（北京时间）。它不是又一个“帮你压缩行数”的工具，而是一套给 coding agent 用的、带证据的代码精简流程。

## 一、文章背景与项目简介

仓库描述写的是：Start nano. Stay nano. Nano code2video. 项目页在 [nanolize 项目页](https://nvlabs.github.io/nanolize/)，技术报告是 arXiv 上的 [Nanolize Code with Agents](https://arxiv.org/abs/2612.10354)，发布于 2026-12-07。论文作者包括 Yukang Chen、Song Han 等。

README 把仓库拆成四块：

| 位置 | 作用 |
| --- | --- |
| `nano-skill/SKILL.md` | 通用编码规则，让 Agent 从第一遍就写精简代码 |
| `nanolize/` | Python 核心引擎、CLI、MCP 服务和插件工作流，用来精简已有仓库 |
| `nano-code2video/skill/` | 渲染指南和采集工具，帮助单个 Agent 写代码搭 3D 场景、运镜并同步声音 |
| `nano-code2video/harness/` | 协调多个 Agent，在 GPU 集群上构建 Blender 场景并检查成片 |

一句话抓住这个项目：**代码的下一任读者，越来越多是 Agent；仓库的结构性肥胖，会变成后续每一次理解、修改和运行的 token 成本。**

## 二、双重验证说明

本文的关键数字和机制，对照了三类一手材料：

- 本地克隆的 [NVlabs/nanolize](https://github.com/NVlabs/nanolize) 主分支，提交 `8e7d3a8`（2026-12-30 12:00，北京时间），包括 README、`nano-skill/SKILL.md`、中文手册 `docs/manual.zh-CN.md`、产物模式文档和 harness 限制说明。
- GitHub API 返回的仓库元数据：星标、fork、许可证、创建时间和最近推送时间。
- arXiv 摘要 [Nanolize Code with Agents](https://arxiv.org/abs/2612.10354)。

论文摘要与 README 的总账可以互相核对：9 个仓库的 715 项检查，加上 14 个仓库的 603 项检查，等于 README 写的 1,318/1,318。下文引用的比例、金额和口径，都以这些材料为准，不把估算成本写成实际账单。

## 三、胖的不是行数，是结构

技术报告把问题说得很直接：现代开源库会积累多年的可选功能、兼容层和散落的抽象，而 Agent 写出来的代码会加速这种增长。

这种膨胀会抬高认知负担，直接变成 coding agent 理解、修改和运行代码时更高的 token 成本。**只压缩行数，去不掉这些结构性的杂物。**

所以 nanolize 量的不是物理行数。中文手册写明，代码量用同一个固定分词器统计源码加配置的总 token 数，物理行数只作参考。这里的 token 是仓库静态体积，不是某次模型调用的输入输出消耗。固定词表随仓库分发，使用前按 SHA-256 校验；词表缺失或被改动时明确报错，不切换计数规则。

对 AI Builder 来说，这个区分很重要。你让 Agent 少写几行，不等于下一个接手这个仓库的 Agent 会少花 token。真正贵的，是散落的抽象、单调用方的包装层，以及没人敢删的兼容代码。

## 四、一个仓库，三件事

仓库自己把路径分成三条。

- **nano-skill**：通用的 nano-coding 技能，让 Agent 从第一遍就写精简代码。复制进技能目录即可，不需要常驻进程。
- **nanolize**：改写已经存在的仓库，并验证你选择保留的行为。
- **Nano Code2Video**：把一份文字 brief 变成影片。单 Agent 用 nano-code2video 技能写 3D 场景、运镜和声音；多 Agent 的 harness 在 Slurm 集群上协调构建、比较镜头，并用 Blender 渲染。

前两条对应口号的两半。Start nano，是新代码一开始就别长胖。Stay nano，是旧仓库可以被重写回精简形态，而且要证明行为还在。第三条是这套方法的展示场：用代码生成视频。README 的说法是，从 `apollo_11.md` 到 `apollo_11.mp4`。

## 五、Start nano：第一遍就别写胖

nano-coding 的定位是常开的精简工程模式，覆盖日常编码、从零开始的仓库、功能修改和重构。它要求在写下第一行之前就决定代码的大小和清晰度：用最小的完整设计、扁平的模块结构和最少的数据结构解题，验证通过就停。

几条具体规则值得直接拿走：

- 先标出影响范围，不要把无关目录逛一遍。改现有仓库时，保留它的层次、接口和约定。
- 只做被要求的范围。含糊的需求，只交付最小可工作的核心。
- 复用顺序是：省略未要求的范围，复用仓库已有代码，再用标准库或平台内置能力，再用环境里已安装的包，最后才写最少的直接代码。
- 在出现第二个调用方之前，不要为单个调用方引入类、包装器、工厂、字符串注册表或 DTO 适配层。
- 新项目保持扁平，深度不超过 1。新项目从 1 到 3 个内聚文件起步，只在真实的状态、存储或硬件、可选的 CLI/UI 边界处拆分。
- 一次修改、一次检查，然后停止。只有新的非平凡逻辑才补一个小测试或断言。

nano-code2video 技能把同一原则用到程序化视频上：追求能渲染出声明视频的最小 `cl100k_base` 代码 token 数，并且用尽量少的 Agent 回合到达，同时不降低画面和声音质量，不删 brief 里的规格，也不做那种反而膨胀 token 的假压缩。

它还有一句对成本结构的判断：**在多轮轨迹里，95% 以上的总 token 来自回合数乘以上下文大小，而不是代码输出本身。** 少写一点代码有用，少绕几圈更有用。

## 六、Stay nano：重写和验收必须分开

nanolize 最值得学的设计，是把“重写”和“验证”拆开。

统一流程是：先选择功能范围，再根据功能契约独立重写。保留全部功能和删掉一部分功能，走的是同一套流程。

实现用的 Agent 从新的上下文和空的实现工作区开始。它拿到所选功能的契约和私有知识包，不拿原版测试，也不拿 Git 历史。但它可以从第一次调用起，只读地查阅自己负责的功能、这些功能的依赖以及上级功能的生产源码。手册写得很清楚：检查通过，说明的是行为保住了，不是“没看过原版也做对了”。交付报告还会写明每次调用借了多少文件、打开了多少，以及交付代码与原版逐行重合多少。

验收在另一边。原仓库上的测试和基线输出，会在测试任何新代码之前被加强并冻结，成为行为检查。独立验证方保留这些原始检查。

还有一条硬规则：**功能优先于代码量。** 初始软目标是原版源码与配置总 token 的 50%，但修复已确认的回归时允许局部增码。全部行为验收通过后，不会只为了重新压回 50% 再削功能。提交之后，所有选定功能都是必须满足的要求，不能因为代码量没达标就继续删功能。

默认流程选择核心及必要依赖。“核心功能 / 全部功能”只是快捷选择，用户仍可逐项增选或取消非基础功能。代码写在隔离的 worktree 里，你原来的 checkout 和分支保持不变。默认情况下，运行状态放在 checkout 旁边的 `nanolize-runs/`。

手册还划了一条边界：有限测试通过，不等于已经证明全部功能等价。

## 七、数字要看分母

README 给出的总账是：nanolize 重写了 23 个仓库，覆盖 Python、C++、C、Rust、Go、JavaScript 和 TypeScript。

| 范围 | 结果 |
| --- | --- |
| 9 个完整仓库的 Python 基准 | 平均少 45.3% token |
| 14 个多语言仓库 | 平均少 58.8% 源码 token |
| 冻结行为检查 | 1,318/1,318 通过 |

论文摘要把这两组拆开了：9 个开源仓库（包括 Detectron2）平均减少 45.3%，715 项冻结行为检查全部通过；另外 14 个仓库、覆盖 7 种语言（包括 C、C++、Rust 和 Go），平均减少 58.8%，603 项检查全部通过。

更贴近日常使用的是下游数字：在单独的 Detectron2 理解任务上，Agent 使用重写后的代码，比使用原版少消耗 **36.5%** token。

Code2Video 这边，23 组并排的程序化视频对比（不用与使用 nano-code2video）平均结果是：代码小 **51.4%**，会话 token 少 **68.7%**，成本低 **53.2%**。

这些数字说明精简可以和冻结检查同时成立，不说明任何仓库都能无风险地砍一半。最终报告会把完整原版、所选范围的原版估算量、重构后实测量分开列出。删减范围与重构精简分开报告，两种百分比不能相加。

## 八、用代码拍电影，账单并不 nano

Nano Code2Video 的成片表很适合拿来降温。数字按 README 原表摘录。

| 影片 | 时长 | Agents | Tokens (M) | 模型成本 (API) | GPU 小时 |
| --- | --- | --- | --- | --- | --- |
| Apollo 11 Extended | 422s | 14,458 | 25,501 | $15,585.39 | 715.43 |
| Apollo 11 | 232s | 14,271 | 23,381 | $14,660.39 | 500.43 |
| Concorde Chases the Sun | 199s | 9,799 | 18,566 | $12,890.68 | 494.32 |
| The Rooftop Pear Tree | 30s | 4,681 | 13,913 | $8,534.10 | 590.60 |
| Robot Badminton | 30s | 3,261 | 8,176 | $5,169.18 | 588.38 |
| Rally in the Rain | 40s | 515 | 6,281 | $4,518.60 | 731.30 |
| Flight over the Pyramids | 29s | 821 | 3,214 | $2,013.30 | 379.53 |
| Space Elevator | 28s | 1,103 | 1,833 | $1,211.43 | 39.44 |
| Nano Interstellar | 30s | 761 | 1,039 | $703.72 | 25.40 |
| The Last Bowl | 30s | 364 | 1,088 | $691.30 | 41.18 |
| Relay Station | 15s | 172 | 598 | $376.60 | 22.81 |
| The Watchmaker | 15s | 181 | 548 | $358.44 | 25.08 |

README 对口径有说明：数字覆盖整次制作，包括支持性会话；一次制作可能跨多次运行和人工修改。Agents 统计的是有用量记录的会话。模型成本是按历史费率估算的，不含 GPU 费用。GPU 小时统计的是分配到的容量，包括渲染之间的空闲时间。公开成片还可能需要单次运行之外的外部素材和人工输入。

所以不要把这张表读成“生成一条视频的标价”。它说明的是另一件事：多 Agent 做长片，成本和协调成本会迅速放大。精简代码、减少回合，才有意义。

harness 的流程是：brief 变成镜头要求，再变成可编辑的 Python 代码、Blender 场景文件和渲染帧。调度器记录每个镜头哪一版被审过、哪一版进入渲染农场。新的审阅者比较候选画面时，看不到作者，也看不到代码。

它目前是 v0.1.0 research preview。完整示例需要一台带 4 张 CUDA GPU 的节点，以及付费模型会话。可以先在 CPU 上测流水线，不花模型额度，但 CPU 冒烟测试仍然需要 Slurm 分配。限制文档写明，相同设置下结果可能不同，也不保证照片级真实感；针对这份公开预览的真实会话端到端验证仍待完成。

## 九、详细教程：怎么开始用

**路径 1：只装技能，从第一遍写小。** 在仓库根目录，把需要的技能复制到 Agent 的技能目录。两者都不需要常驻进程。

```bash
mkdir -p ~/.claude/skills/nano-coding
cp nano-skill/SKILL.md ~/.claude/skills/nano-coding/

mkdir -p ~/.claude/skills/nano-code2video
cp -R nano-code2video/skill/. ~/.claude/skills/nano-code2video/
```

Codex 用 `~/.codex/skills/`，Gemini / Antigravity 用 `~/.gemini/antigravity/skills/` 或 `~/.gemini/skills/`，Cursor 用 `~/.cursor/skills/`。

**路径 2：用 nanolize 精简已有仓库。** 需要 Python 3.11+ 和 Git。Linux 上，Claude Code 和 Antigravity 运行器默认使用 bubblewrap。

```bash
uv tool install --python 3.12 git+https://github.com/NVlabs/nanolize.git
claude plugin marketplace add https://github.com/NVlabs/nanolize.git && claude plugin install nanolize@nanolize
nanolize doctor path/to/repo
```

然后让 Agent 指向一个干净的 Git checkout：

```text
/nanolize:nanolize path/to/repo
/nanolize:nanolize path/to/repo scope=all unattended=on
/nanolize:nanolize path/to/repo product=video
```

第一条打开交互式功能选择。第二条做全仓库无人值守重写。第三条用于 Code2Video 仓库，以渲染出的视频和音频为准。

**路径 3：视频产物模式。** 默认 `accept=visual`，要求画面对比不超过固定上限，并且声音、流结构和时间逐位相同；默认 `sizes=one`，只验证一个交付尺寸。`accept=exact` 要求成片逐帧相同。`sizes=all` 会声明文档写明的每个尺寸。产物模式不选择功能范围，也没有提交确认步骤。范围就是渲染读到的文件。成片之外的帮助信息、参数写错时的报错、没有声明的尺寸、别的平台，不在保证范围内。

**路径 4：集群制片。** harness 需要 Linux、Slurm、共享存储和 Blender。先做 CPU 冒烟测试，等到日志出现 `SMOKE PASS`。最小示例 The Marble 是一颗玻璃弹珠滚过桌面、停在一本书前的四秒镜头，输出 960 × 540。运行打印出的 `supply` 命令会申请四卡节点，并启动付费模型会话。

Codex 插件、Antigravity CLI 和任意 MCP 客户端（`nanolize serve`）也有入口。没有 uv 时，可以用 pipx 或 venv 安装。

## 十、设计哲学

我从这套设计里抽出四条，给正在用 Agent 写代码的人。

1. **小，是下游成本，不是审美。** 代码短但难改，没有意义。值得追的是下一个 Agent 读懂、改对、跑通要少花多少 token。
2. **生成和验收不要交给同一个角色。** 重写 Agent 可以看生产源码，但测试和基线由独立验证方冻结。通过，证明的是行为还在。
3. **功能优先于比例。** 50% 只是软目标。行为没保住，省下的 token 没有意义。
4. **回合比输出更贵。** 多轮轨迹里，大部分 token 花在反复带着上下文来回，而不是花在最终写下的那几行。

## 十一、我的几个独立观点

1. **Agent 写代码的默认倾向是加层，不是减层。** 它很擅长补一个适配器、一个配置项、一段兼容分支。没有“写完就停”和“不要为单个调用方搭架子”的约束，仓库会在看起来很勤快的过程中变胖。
2. **精简工具如果不能证明行为，就只是压缩。** nanolize 把冻结检查放在新代码之前，这个顺序比“重写后再补测试”更可信。
3. **Code2Video 的价值，不只是成片好看。** 它把“代码是否完成了任务”变成可以渲染、可以逐帧比较的产物。对 Builder 来说，这是一种比口头验收更硬的完成定义。
4. **不要把研究预览当成生产流水线。** harness 自己列出了画面、评判和调度上的已知问题，并说明相同设置下结果可能变化。可以学习它的分工和证据链，但不要按成片表去承诺交付成本和画质。

## 十二、综合评价与适用人群

价值在于，它把“让代码变小”从风格偏好，改成了可选择范围、可冻结验收、可报告口径的工程流程。局限也清楚：冻结检查不是全部功能等价的证明；产物模式不保证成片之外的行为；harness 依赖集群、付费模型和 GPU，而且仍是研究预览。

更适合这些人：

- 已经在用 Claude Code、Codex、Cursor 或 Antigravity，并且仓库开始被 Agent 反复修改的开发者。
- 想从第一遍就约束 Agent 不要过度设计的 AI Builder。
- 用代码生成程序化视频，并且关心代码体积、会话 token 和渲染验收的人。
- 需要在保留指定行为的前提下，评估旧仓库能不能被重写得更小的团队。

不适合把“平均减少 45.3%”直接当成自己仓库的预期，也不适合在没有 Slurm 和 GPU 的环境里，把完整制片流程当成开箱即用的视频生成器。

## 结语：小，是为了让下一个 Agent 走得动

nanolize 没有承诺“代码越短越好”。它承诺的是另一件事：在你选定要保住的行为之内，把结构性的肥胖拿掉，并且用冻结的检查证明行为还在。

Agent 时代，代码的读者越来越多是下一个 Agent。仓库每胖一分，后续每一次理解、修改和运行都要付费。Start nano，是别从第一天就埋下这笔账。Stay nano，是已经埋下的账，还可以在证据约束下重写掉。

你现在的仓库里，有多少代码是功能本身，又有多少只是为了让 Agent 多绕几圈？欢迎说说你最想先精简的是哪一类。

参考资源：[NVlabs/nanolize](https://github.com/NVlabs/nanolize)；技术报告 [Nanolize Code with Agents](https://arxiv.org/abs/2612.10354)；[nanolize 项目页](https://nvlabs.github.io/nanolize/)；[文档](https://nvlabs.github.io/nanolize/doc)。

---

我把企业 AI 的落地做成了自己的产品：**KumoAI 企业级 AI 办公中台**。

企业的知识、业务数据、客户数据，留在自己本地，私有化部署，数据不出门。它不是又一个聊天工具，而是一套随业务规模不停进化和优化的数字员工系统：文档放进去就能被检索、被调用；员工用得越多，AI 越懂这家公司的口径和打法；经验从「躺在某个人的脑子里」变成「长在系统里」。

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
