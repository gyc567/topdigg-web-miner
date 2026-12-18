# 100x 的设计

本文件是首次运行所遵循的构建规范（2026 年 11 月）。它属于历史记录，而非当前行为。技能现在做什么，见 `skills/100x/SKILL.md` 及其旁边的 `skills/100x-*` 各文件夹；属主运行什么，见 `README.md`；为何变更，见 `git log`。当本文件与它们冲突时，以它们为准。

一次新的运行如果要从构建阶段继续，会先读本文件，然后读 `git log --oneline -20`，并在「构建状态」下第一个未勾选的条目处继续。

## 目标

属主用编码智能体构建许多项目，却因为它们无法做好原型验证而放弃了其中大多数。100x 是单个技能，运行在一个线程里，把一份需求简报变成一个值得保留的原型。它把精力花在属主总是反复打磨的地方（视觉、功能、分辨率），为每个应用测试那件真正要紧的事，取得来自另一个模型的单次评审，并留下一张早晨页面，用来比较多个通宵运行的结果。

它保留了 pstack 的决策纪律（MIT，固定版本记录在 `UPSTREAM.md` 中），同时舍弃了它的子智能体机制、它的 PR 收尾方式，以及它「什么都测一遍」的习惯。

## 完成判定

当以下八条全部成立、MVP 即告完成，每一条都针对真实产物进行核对。

1. P1 安装。空临时 HOME 中的 `scripts/install.sh` 会链接所有技能、初始化 `~/.100x`、具备幂等性，且 `--uninstall` 只移除它自己创建的部分。
2. P2 结构。`100x validate` 通过。名称与文件夹一致，描述包含触发词且不超过 1024 个字符，链接可解析，没有孤立引用，技能中提到的每个 `100x <command>` 和每个标志都真实存在，正文中没有长破折号。
3. P3 脚本。`npm test` 通过，其中包括一个分辨率矩阵测试，能够发现植入的溢出、截断的文字、过小的点击目标、模糊的画布和控制台报错，并且在干净页面上保持沉默。
4. P4 流程。一个端到端测试在夹具项目上运行智能体的命令序列（init、shots、log、brief、finish、morning），并且早晨画廊被写出。
5. P5 文案。`100x validate --prose` 通过。它对每个面向智能体的文件运行 `100x text lint --profile docs`，在废词分数高于 8 时失败。
6. P6 评审。完成了一次 Muse Wonder max 评审，且每一条发现都在决策日志中都有接受或拒绝的记录行。
7. P7 上线。技能已链接到 `~/.agents/skills`，`100x doctor` 在真实机器上为绿色，且评审者确认在全新会话中能看见 `100x`。
8. P8 证据。`100x finish` 所报告的均由其计算得出。以文本文件充当主图、给出运行之前的矩阵、手工填写的不得破坏计数，或者一个既无证据也未闭合的诉求，都会被拒绝；而评审者自己的假运行会以五个错误失败。

## 形态

- 一个位于 `~/.100x/bin/100x` 的 CLI 负责机械性工作（配置、日志、截图、简报、画廊、看门狗检查）。
- 一个技能 `100x` 既是路由器也是流水线。其余每个模式都是与它并列的独立技能：`100x-mockup`、`100x-wrapup`、`100x-overnight`、`100x-report`、`100x-setup`、`100x-continue`、`100x-judge`、`100x-grind`、`100x-solo`、`100x-status`、`100x-adhd`、`100x-bakeoff`。属主通过调用来选择模式，简报中的任何词都不会选定某个模式。每次运行共用的两个辅助工具——不得破坏项和看门狗——位于 `skills/100x/references/`，可运行的测试模板位于 `skills/100x/assets/`。（最初的构建只有一个技能并读取触发词，一份提到状态页的简报可能会启动错误的模式。见 `docs/decisions.tsv`。）
- 每个技能都是一个独立成立的文件夹，遵循 Agent Skills 规范（agentskills.io）。`npx skills add --skill <name>` 可以单独安装某个技能，因此一个技能绝不引用自身文件夹之外的文件：它以名称引用另一个技能，并用 `100x ref <name>` 打印共享指南。`name`、`description`、`license`、`compatibility` 和 `metadata` 是仅有的前置元数据。许可证、兼容性和元数据来自 `package.json`，经由 `node scripts/stamp-skills.mjs` 写入，`100x validate` 会检查全部内容。
- 一个配套技能 `unslop-text` 位于它自己的仓库中。固定版本的副本随附在 `vendor/` 中（见 `companions.json`），安装时会链接它，`100x text` 负责运行它。不使用子模块。
- 状态存放在文件中。全局的在 `~/.100x`，按项目的在 `<project>/.100x`。
- 一个线程。默认没有并行辅助智能体。评审者总是在第 6 阶段运行，且是唯一的另一个智能体。

## 流水线

| 阶段 | 名称 | 结束条件 | 产物 |
|---|---|---|---|
| 0 | 开启 | 预检已写入，配置与档案已读取，若为无人值守则看门狗已武装 | `.100x/project.md`、`start` 行 |
| 1 | 核心 | 给出「可发布、尚可、或需继续打磨」的结论，并附证据 | `.100x/shots/core`、`core` 行 |
| 2 | 构建 | 首个完整版本可运行，快速测试通过，打标签 `100x/build` | 提交 |
| 3 | 深化 | 各自藏在一个接缝之后建成最有可能被提出的下一批需求 | cut-hints，标签 `100x/depth` |
| 4 | 打磨 | 完成三轮，每轮都有前后计数和已作答的循环评审 | `.100x/shots/pass-N`、`.100x/loops/pass-N`、标签 |
| 5 | 不得破坏 | 那件必须不能坏的事被充分测试 | `.100x/must-not-break/` |
| 6 | 评审 | 完成一次其他模型的评审并完成分诊 | `.100x/review/` |
| 7 | 交付 | 如有配置则部署预览，绝不部署到生产环境 | 提交、URL |
| 8 | 收尾 | 报告已写出，运行已登记 | `.100x/REPORT.html` 与 `REPORT.md`、`run.json`、登记表一行 |

消息中的数量短语（`3 versions`、`for 10 hours`、`5 rounds of judging`、`max 5 subagents`）在 `100x` 和 `100x-overnight` 中有效，因为路由器会列出它们。简报中的其他任何内容都不会改变一次运行，因此一份提到状态页的简报会被照常构建出来。

## 文件

全局，`~/.100x`。

- `config.json` 全局设置。
- `profile.md` 属主如何工作、以及他们不喜欢什么。在第 0 阶段读取。
- `runs.jsonl` 登记表，每次结束的运行一行。
- `morning/index.html` 画廊。
- `bin/100x` 指向 CLI 的符号链接。`repo` 保存仓库路径。`install.json` 列出安装器所做的链接。

项目级，`<project>/.100x`。

- `project.md`、`decisions.tsv`、`STATE.md`、`config.json`、`run.json`、`REPORT.html`、`REPORT.md`、`finished.json`
- `shots/<stage>/`、`loops/pass-N/`、`must-not-break/<kind>.txt`、`review/`

`run.json` 通过 `100x run set|push|unset` 写入，绝不手工编辑。`finished.json` 只由 `100x finish` 写入，而 `100x status` 仅在其运行 id 与该次运行匹配时才信任它。

配置优先级：默认值，然后全局，然后项目。对象合并，数组替换。

决策表列：`ts phase decision why evidence result`，以制表符分隔，仅追加，每个决策一行。

## CLI

`100x init|install|config|clock|log|status|run|shots|port|prompt|ref|verify|brief|review-call|review-run|review-verify|helper|solo|triage|eval|report|finish|registry|morning|night|watchdog|upstream|browsers|text|doctor|validate`。运行 `100x help` 查看各标志。

## 护栏

- 除非属主在简报中明说，否则绝不部署到生产环境。
- 绝不推送，绝不强制推送，绝不改写已发布的历史。在本地提交。
- 只在项目文件夹和 `~/.100x` 范围内活动。
- 除非项目已经拥有相应密钥，否则不引入新的付费外部服务。
- 最多一个第二智能体，且只能是评审者，除非项目配置另有规定。

## 构建状态

- [x] U0 骨架、许可证、声明文件、首次提交、看门狗金丝雀
- [x] U1 CLI 核心（config、log、init、doctor、validate）
- [x] U2 分辨率矩阵（`100x shots`）
- [x] U3 路由器技能、参考文档、档案
- [x] U4 setup 模式
- [x] U5 must-not-break
- [x] U6 judge 模式
- [x] U7 report 模式、finish、registry、画廊
- [x] U8 看门狗
- [x] U9 安装脚本与真实安装
- [x] U10 文案门禁、README、声明文件
- [x] U11 唯一的子智能体评审与分诊。Muse Wonder max 写出 14 条发现，接受 13 条，拒绝 1 条，对应行记录在作者的决策日志中
- [x] 自身试用运行。在 `~/.100x/dogfood/lighthouse-keeper` 的一个闲置游戏上真实跑了一遍路由器的指令，状态存于其 `.100x/STATE.md`；由于唯一的第二智能体已被占用，评审关闭。以 `wow` 结束，登记 id 为 `8511ebaff7`，在 15 个视口和 90 个状态下 0 处破损、0 处薄弱。它发现了该游戏以及套件检查器中的真实缺陷，对应行记录在作者的决策日志中
- [x] 最终验证与报告。看门狗已删除，`npm test` 189 项全部通过，`validate --prose` 通过，`doctor --deep` 通过，在空 home 中检查过安装与卸载，完成最终提交，未推送任何内容
