# 流水线

各个阶段做什么、`100x finish` 证明了什么，以及最终消息是什么。返回 [README](../README.md)。

## 最终消息

`100x finish` 打印下面这段内容，智能体把它作为最后一条消息发出。它刻意保持简短，其余内容在报告里。这里的运行过程是虚构的，代码打印出的就是这条消息。

```text
Ledgerline: ready to ship.
The numbers add up to the cent and the first screen answers the question the owner came with. The second day is thin.

The moment: Move a late invoice and the whole forecast redraws, with the low point marked
Run: npm run dev
Open: http://localhost:5173
Try first:
1) Open the sample business and read the months of runway
2) Move a late invoice back two weeks and watch the low point
3) Add a one-off expense of 12000

Must not break: numbers passed (The balance after 24 months matches a hand-worked ledger to the cent on 5000 random invoice sets, 0 failing)
Review (claude-opus-5-5): 14 flagged, 11 fixed, 2 rejected, 1 deferred
Judge rounds: 5 of 5 done, and the last word was ready to ship
Looked at: the code and how it behaves, the UI and UX and whether it is ready to ship
Screen sizes: 0 broken, 3 weak, 15 sizes and 212 elements checked
Asks: 6 of 6 closed
Work: 10 h of 10 h asked for, 14 rounds

Report: file:///Users/you/projects/ledgerline/.100x/REPORT.html
Next likely asks: Import invoices from a CSV file; Show a best case and a worst case
```

`100x finish` 打印的内容的最后一行还有一行，也就是收尾行。它说明运行了哪种模式、是谁做的以及一个许可信号，例如 `100x-solo: single agent enforced; 80% Sonnet-med, 20% Sonnet-max. green light, self-judged`。模式和许可信号是根据这次运行推算出来的：绿色只用于裁判看过并且没有拒绝的可以发布的结论，没有失败的检查，而且绝不用于原型草图。两者之间的文字是智能体自己用 `100x run set lineup` 写的，因为 100x 看不到某个对话使用的是哪个模型。如果一个字都没写，这一行就只写它记录下来的裁判模型和辅助模型。这一行少于 200 个字符，按读者的算法来数，因此像 emoji 或日文这类宽字符在终端上会更宽。上面的示例就是代码依据保存的结果构建出的消息，`100x finish` 会在其后补上收尾行。
## 流水线

<p align="center">
  <img src="img/diagrams/pipeline.svg" width="720" alt="完整运行的八个步骤，其中在打磨阶段以及出具报告之前，各有一次由第二个模型审查工作。">
</p>

| 阶段 | 名称 | 发生了什么 |
|---|---|---|
| 0 | Open | 读取你的档案与设置，以及你的全局和本地智能体规则（`CLAUDE.md`、`AGENTS.md`）。如果某条规则禁止了这次运行需要的东西，比如「绝不使用子智能体」与裁判冲突，那么你在场时它会当场问一个问题，你不在场时则按更严格的解读处理并记录下来。然后读取你的任务简报所指名的内容，写出你本来会写的那份更长的提示词：规则、最有风险的未知项、每项声明都配有证据的诉求、范围、不该做的事、那个时刻，以及唯一不能被破坏的东西。它检查提示词，发送一条简短的预检消息，然后继续工作。 |
| 1 | Core | 对最有风险的部分做一次快速的首版构建，满分六分，结论是「可以发布」「尚可」或「需要打磨」，并以截图作为证据。结论为需要打磨时，最多两次调整想法、机制或视觉风格。如果此后仍需打磨，这次运行就以低成本且诚实的方式结束。 |
| 2 | Build | 第一个完整版本。只做快速测试。 |
| 3 | Depth | 把接下来你多半会提的那些诉求，在预留的接缝之下构建出来。品味的分叉变成开关。 |
| 4 | Polish | 对外观与手感做三遍打磨。每一遍都用截图度量，并由来自不同模型的一位新裁判为每一遍打分，且必须对每一遍作出回应。 |
| 5 | Must not break | 唯一不能被破坏的东西，认真测一次。针对不同分辨率的适配（手游）、金钱计算（金融应用）、最新数据（仪表盘）、素材质量（美术包）。 |
| 6 | Review | 由另一个模型分轮评判，提问方式是「这可以发布了吗，请刻薄一点」。先看代码，然后看 UI 与 UX，最后看发布测试。每一条发现都要接受、拒绝或推迟，并给出理由；每一轮都要检查上一轮的修复。 |
| 7 | Ship | 如果项目已经配置好预览部署，就做一次预览部署。绝不部署到生产环境，除非你明确要求。 |
| 8 | Finish | `100x finish` 自己算能算的，而不是相信笔记。它拒绝以下情形：项目中不存在真实、非空白的 PNG 截图却把它当作主图；来自运行开始之前的矩阵，或未经 `100x shots` 签名的矩阵；带着未解决的发现却宣告 `ship`；背后没有任何输出的不可破坏检查（`screen-sizes` 检查需要它那次已签名的全旋转运行）；未落到磁盘上的打磨遍数；被打磨过的原型草图；未写完的提示词章节；没有证据就关闭的诉求；未分诊的发现；背后没有裁判的打磨遍数或补齐轮次；以及长到在手机上读不下去的陈述或结论理由。然后它写出报告并登记这次运行。 |

`100x finish` 证明了什么，以及它只是检查什么。这个工具度量屏幕运行并对其签名，所以手工敲进去的数字通不过。Finish 还会检查他们看的是这个原型，而不是另一个页面。

干活的智能体会写下裁判的发现、不可破坏检查的输出以及已关闭的诉求。对这些内容，finish 检查它们确实存在，并且每一项都指向某个 commit、某个文件、某条命令或某个数字。它检查各项计数是否一致。它检查这次运行自身的事实是否彼此吻合：磁盘上的打磨遍数、文件夹里的运行命令、地址。

一个被设定成要伪造这些内容的智能体仍然能做到，因为智能体和工具共用同一台机器。所以报告和报告页面会把屏幕、检查结果和裁判的最后裁决摆在你面前。你的审视就是最后一道检查。
