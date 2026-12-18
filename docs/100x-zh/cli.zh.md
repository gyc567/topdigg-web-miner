# 命令行与文件位置

返回 [README](../README.md)。

## 命令行

`100x help <command>` 会列出各个标志。

| 命令 | 作用 |
|---|---|
| `init` | 在项目中搭好 `.100x/` 的脚手架，将其排除在 git 之外，并检测技术栈。 |
| `prompt` | 检查 `project.md` 中的提示词，或把它作为一段文本打印出来，方便粘贴到另一个聊天窗口。 |
| `verify` | 把代码中已验证的属性保存在项目里的一个账本中（`verify/ledger.tsv`，由 git 跟踪），运行对应的检查，并说明某段代码受哪条规则覆盖。 |
| `ref` | 按名称打印套件中的某个共享引用，例如 `100x ref apps`。单独安装的技能就是这样读取它们的。 |
| `install` | 链接各技能并初始化 `~/.100x`，或撤销这一操作。`--also <id>` 用于某个应用自己的目录，`--also all` 用于这里的所有应用，`--project` 用于检出（checkout）目录。 |
| `config` | 显示或修改设置。`config preset lite` 或 `medium` 会调整三项设置以缩小计划规模，`config preset standard` 则把它们改回去。 |
| `log` | 追加一行决策记录，或显示最近的几条。 |
| `status` | 当前运行处于什么状态，以及是否已经结束。只有 `100x finish` 才会标记一次运行结束。 |
| `run` | 在 `run.json` 中设置并写入本次运行的事实信息，无需手动编辑 JSON。 |
| `shots` | 在不同分辨率和不同状态下对页面截图并检查。 |
| `port` | 打印一个空闲的本地端口，供开发服务器使用。 |
| `brief` | 开启下一轮评审，并依据项目自己的文件和此前的各轮撰写该轮任务说明。 |
| `clock` | 记录一个截止时间并说明还剩多少时间。`--fill` 会用满全部时间，`finish` 在工作时间结束之前会拒绝执行。 |
| `night` | 规划、投喂并阅读包含多个任务说明的一夜工作。 |
| `review-call` | 说明评审者如何启动：作为一条命令、通过应用的子代理工具，或者尚未选定。 |
| `review-run` | 以后台方式将评审者作为 shell 命令启动、检查或停止。 |
| `review-verify` | 根据应用自身的日志说明某个助手实际使用的模型，当它不是你要求的模型时以退出码 1 退出。 |
| `helper` | 通过 Cursor SDK 在 Cursor 的模型上启动一个助手（评审者、bake-off 分支或子任务），这是在 Cursor 中启动助手的唯一方式。`helper models` 列出该账号的模型及其参数，`helper login` 为这台机器登录，`helper run` 打印所请求的模型和 SDK 报告的模型，两者不一致时以退出码 3 退出。 |
| `eval` | 基于普通文件的两种评测。`eval triggers` 编排并评分一项路由测试：一个只读取技能名称和描述的模型能否选对技能。`eval bakeoff` 运行「关技能 vs 开技能」的盲测对比，只有当精确符号检验和对照检验都允许时才判定为 "ahead"。`eval bakeoff score` 和 `gallery` 在扣留结论时以退出码 2 退出，以便 shell 链中止。 |
| `solo` | 用于一次 `100x-solo` 运行：依据模板写出某一阶段的挑战文件，并检查该运行所欠下的每项挑战是否都通过。不会启动任何模型。 |
| `triage` | 检查每条发现是否都有决定和理由。triage 通过即关闭该评审轮次。 |
| `report` | 依据运行事实重新生成报告。 |
| `finish` | 校验并关闭一次运行，写出报告并登记。 |
| `registry` | 列出或清理已结束的运行。 |
| `morning` | 写出画廊页面（卡片复制运行命令），或对其提供服务，以便 Run 和 Stop 启动原型。 |
| `watchdog` | 定时消息的文本，以及发布它的任务记录。 |
| `upstream` | 列出比 100x 构建时所用的提交更新的 pstack 提交。 |
| `browsers` | 在缺失时安装 Playwright 和 Chromium。 |
| `text` | 用 `unslop-text`（`vendor/` 中固定版本的文案工具）检查并校验文案。 |
| `doctor` | 检查安装情况。 |
| `validate` | 检查技能文件。`--prose` 还会运行 `unslop-text` lint。 |

## 文件位置

```text
~/.100x/                 global: bin/100x, repo, config.json, profile.md, runs.jsonl, morning/, install.json
  pkg/                   a copy of the package, made by `100x install --copy`, or by an install that runs from npm's npx cache; the links point here
<project>/.100x/         per project, kept out of git
  project.md             brief, Asks ledger, moment, must not break, stack
  decisions.tsv          one row per decision
  STATE.md               stage and next step, the resume anchor
  shots/<stage>/         screenshots, matrix.json, contact-sheet.png and .html
  must-not-break/ review/ loops/   must-not-break checks, brief, findings, triage, loop judges
  run.json REPORT.html   the facts and the report of a run, as a page and as REPORT.md
  finished.json          written by 100x finish and nothing else
```
