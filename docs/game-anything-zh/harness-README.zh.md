# Game-Anything Harness

Game-Anything 把任何知识体系变成原创的浏览器游戏：人们愿意玩，agent 也能在无头环境中训练。
两者共享同一套规则、随机种子和奖励。裁决规则来自该领域本身或项目自己的规范。
安装包内包含可玩的 `room-management` 模板，便于首次运行。

从[入口 skill](skills/game-anything/SKILL.md)开始。选择一个模板，以及一个兼容的风格包或项目美术方向。
预览包可用于指导风格评审、灰盒和临时切片。记录包状态以及负责人对风格的决定。
应用发布合同时要检查包的批准情况。类型模板是一个可选的、经过验证的捷径：当它契合该活动时
从它起步，否则从类型卡和引擎模板开始构建。每个游戏都遵循[产品规则](skills/game-anything/references/product-rules.md)；
每个 agent 都遵循[工作规则](skills/game-anything/references/working-rules.md)。

## 在 Windows 上安装

使用 WSL，并在其中安装 `Node.js` 和 `Chromium`。在 WSL 的 Linux 文件系统中运行 Bash
安装脚本和 harness。工作区安装脚本和宿主会话脚本使用 Unix shell 命令与符号链接。
原生 Windows 安装尚未经验证。

## 做出第一个可玩的构建

1. **澄清。** 用负责人的语言做一轮简短提问。选定一个活动、一个原创设定、
   一个契合该活动的模板，以及一个负责人可以查看的风格包。展示适配该游戏的团队
   以及本宿主上可用的工具。确定玩家人数、范围、设备
   和语言默认值。把他们的原话提示与回复保存在
   `requirements.json.userWords`，并把他们的决定映射到稳定的需求 ID。把
   授权的默认值标记为 `assumed`。对影响提案的规则或安全敏感目标，打开
   权威来源，并记录其 ID、范围与限制。
   合同冻结后运行 `ga spec-check <dir> --lint`。
2. **在支持的平台和语言环境上批准风格。** 在每个平台的评审尺寸、每种发布语言下
   展示标题、镜头、物件和界面。将这些静帧列在
   `production/evidence/target-set.json` 中，并运行 `ga checkpoint <dir> style`。
   把负责人的确切结论记录到 `production/checkpoints.json`。在灰盒和切片阶段构建
   扩展后的美术包。[检查点命令](#checkpoint-commands)
3. **从模板起步。** 使用[活动优先](skills/ga-game-design/references/activity-first.md)。
   负责人批准风格后，用 `ga init <dir> --adopt --id <id> --title "<title>"` 搭配
   所选模板或引擎与风格，在已有工作的同时加入模板。
   保留有用的操作方式、输入反馈和重置。替换示例的设定、规则和
   结局。选定那些会改变玩家决策的规则，记录它们的来源与
   准确度边界，并在 `design/knowledge.json` 中为每个规则分配稳定 ID。
4. **让负责人试玩前两分钟。** 运行 `ga checkpoint <dir> greybox`。教会
   玩家如何操作。展示目标，在物件处提示第一个动作，展示发生了什么变化
   并给出下一步的提示。简短的说明应放在它能帮上忙的那个决策处。完整
   走一遍流程并重试。记录首分钟观察和负责人的结论。
   [先玩后验收](skills/game-anything/references/acceptance.md)
5. **完成一个完整、清晰、可重玩的切片。** 把已批准的美术和输入带入
   开局、中段和结尾。给玩家一个值得尝试另一条路线或
   再来一局的理由。观察新手如何使用正常的开局流程。
6. **与负责人一起试玩并修改。** 分享切片，规划两到三轮他们可以试玩的修改。
   记录确切反馈、需求 ID、构建、修复和复测。
   基于负责人实际试玩的构建接受发布。把更大的发布作为可玩的数据增量添加。
   明确授权的无人值守工作可以是临时性的，结论待定。

## 检查点命令

```sh
ga checkpoint <dir> style
ga checkpoint <dir> style --revision <revision> --verdict approve --note "<owner's exact words>"
ga init <dir> --adopt --id <id> --title "<title>" --template <family> --style <pack>
ga checkpoint <dir> greybox
ga checkpoint <dir> greybox --revision <revision> --verdict approve --note "<owner's exact words>"
```

进行风格评审时，先在 `ga.json` 中设定 `id`、`title` 和 `version`。把
`production/evidence/target-set.json` 保存为四条相对于包的路径，指向 PNG、JPEG 或
WebP 图像，像素尺寸按所列。

```json
[
  {"width":1280,"height":800,"locale":"zh-CN","path":"production/evidence/target-desktop-zh-CN.png"},
  {"width":1280,"height":800,"locale":"en","path":"production/evidence/target-desktop-en.png"},
  {"width":390,"height":844,"locale":"zh-CN","path":"production/evidence/target-phone-zh-CN.png"},
  {"width":390,"height":844,"locale":"en","path":"production/evidence/target-phone-en.png"}
]
```

打开打印出的回环 URL，并在评审期间保持进程运行。四张图像
共用同一个 revision。记录负责人的实际回复时复制该 revision。
第一个结论会创建 `production/checkpoints.json`，之后的结论会追加到其中。
当负责人要求修改时，开启一次新的评审。用 `--target-set <package-relative JSON>`
指定自定义集合路径，重复该标志可多次指定。
单张静帧评审使用 `production/evidence/target.png` 或 `--still <package-relative image>`。

批准后，用匹配的 `id` 和 `title` 执行 `ga init --adopt`。它会保留
`design/` 和 `production/` 中的需求、简报和既有文件，并补全可玩清单。
重试前先解决报告中的任何文件冲突。灰盒需要一个 HTML 入口，并在发布语言下提供服务快照。

### 风格评审脚手架

在安装了 Game-Anything 的工作区中，选定一个 ID、标题、声明的能力、
平台和语言环境。这个示例为一个抽象解谜游戏使用一张英文桌面稿。
在请求结论之前，用已批准的简报和请求方的原话替换设置与示例合同。

```sh
GAME=turning-tiles
mkdir "$GAME"
mkdir -p "$GAME/production/evidence"
cat > "$GAME/ga.json" <<'JSON'
{
  "id": "turning-tiles",
  "title": "Turning Tiles",
  "version": "0.1.0",
  "claims": { "knowledge": false, "agents": false },
  "platforms": ["desktop"],
  "i18n": { "locales": ["en"], "default": "en" }
}
JSON
cat > "$GAME/requirements.json" <<'JSON'
{
  "version": 1,
  "frozen": false,
  "userWords": "",
  "requirements": [
    {
      "id": "R1",
      "source": "user",
      "quote": "",
      "check": { "kind": "visual" }
    }
  ]
}
JSON
cat > "$GAME/production/evidence/target-set.json" <<'JSON'
[
  { "width": 1280, "height": 800, "locale": "en", "path": "production/evidence/style-en.png" }
]
JSON
```

把游戏画面的稿子放到所列路径。为每个声明的平台和语言环境提供不同的图像与条目。
补上简报中的需求和原话，填写
`userWords`，达成一致后把 `frozen` 设为 `true`。此后 CLI 应当接受以下命令序列。

```sh
npx ga spec-check "$GAME" --lint
npx ga checkpoint "$GAME" style
```

用 `--revision <revision> --verdict approve|revise --note "<verbatim response>"`
针对打印出的 revision 记录真实决定。
批准后，运行：

```sh
npx ga init "$GAME" --adopt --id turning-tiles --title "Turning Tiles" --style none
npx ga spec-check "$GAME" --lint
npx ga serve "$GAME"
```

用已批准的设计替换模板的示例机制、文案和游戏美术。证据与需求
和已批准的风格稿放在一起保存。adopt 命令会保留它们。

## 默认验证

对单个游戏运行 `ga verify <dir>`。它的六项结果覆盖可玩性、新手
理解度、视觉质量、公平性、规则忠实度和可复现训练。
合同检查 `spec` 还会验证负责人的需求。用 `--details` 查看每个
检查套件在各自的标题下，或用 `--only <suite>` 跑单个诊断。

| 玩家检查 | 各套件所测量的证据 |
| --- | --- |
| 能打开并游玩 | `launch`、`render`、`input`、`restart`、`coreLoop`、`i18n` 和 `feel`。走到一个结果并重试。检查实时输入反馈和本地化布局。 |
| 新手知道该做什么 | `onboarding`、`readability`、`copy`、`firstlook`、`blind`、`ux` 和 `notext`。在有常规引导的情况下观察一次首次运行。检查触摸目标、后果提示和非语言线索。 |
| 在所选风格下好看 | `art`、`assets`、`anim`、`world` 和 `life`。把实际游玩与批准的视觉效果对比。检查美术走查、动效、减弱动效和素材来源。 |
| 有趣且公平 | `outcome`、`difficulty`、`blind`、`dominance` 和 `coverage`。对比知情游玩与随机游玩，测试动作族捷径，并在留出任务上检验所声明的规则和内容。 |
| 真实规则决定结果 | `groundTruth` 检查所引用的规则及其边界。学习能力声明还需要实测游玩、消融和迁移。 |
| 可靠重玩且 agent 可训练 | `determinism`、`env` 和 `mastery`。从种子和动作复现构建，并在相同留出任务上比较冻结的策略。 |

规则检查和 agent 检查默认启用。`claims.knowledge: false` 使 `groundTruth`
和规则覆盖不适用。`claims.agents: false` 使 `determinism`、`env`、
`mastery` 和无头的 `coverage` 不适用。
清单可以描述文本驱动的玩法、非空间玩法、脚本化选择、场景或角色动作，
以及适用于其机制的用户体验信号。声明的豁免会报告 `NOT_APPLICABLE`
并给出原因。适用检查缺少证据时保持 pending 或失败。
[Game API 与套件声明](kits/schemas/game-api.md#default-suite-declarations)

浏览器验证仍使用轻量的 Game API 来检查游玩并重置游戏。
完整运行会写出 `qa/verification.json`。诊断性的 `--only` 运行会在
`qa/subsets/` 下写报告。用 `--evidence-dir <dir>` 把验证及其证据保留在可分发包之外。
用 `--json` 打印完整报告。

实时美术检查仍然具有门禁作用。如果你在 `design/refs` 中提供了截图参考板，
相对色彩丰富度检查会使用新的游玩帧。

### 评审本地 agent 策略

运行 `ga trust <dir> --list` 查看声明的策略和需要评审的文件。在运行 `ga trust <dir>` 之前先评审
代码及其依赖。用 `--policy <name>` 批准一项声明，用 `--revoke` 撤销批准。存储位置是
`$GA_TRUST_STORE` 或 `~/.config/game-anything/trusted-policies.json`，在包之外。批准归属于
该包目录，且要求记录的 SHA-256 哈希一致。移动或复制一个包后，要在其新位置重新评审。

批准后在本地运行 `ga verify <dir>`。套件详情会记录哪些策略执行过
及其哈希。策略子进程拥有你的本地权限。对于相对 ESM 导入，
评审范围包括传递性导入。对于 CommonJS、Python 或其他无法枚举依赖的加载器，
`--list` 会包含整个包目录树，排除生成的验证输出和解释器缓存。策略依赖请使用
相对于包的路径。`--trusted-package` 标志仍然只授予一次运行的批准。社区 CI 不使用本地批准。

## 目录档案

对于内部目录（house catalogue），除非简报另有指定，否则从熟悉的内陆地点起步。
为视觉评审采集英文和
简体中文下的桌面 1280×800 与手机 390×844 开局画面，以及游玩中和结果画面。


为目录整理游戏时运行 `ga verify <dir> --profile portfolio`。这还要求两个能力声明以及 `en` 和 `zh-CN` 两种语言。
当包声明了工作流或提供了其生产里程碑表时，它会检查 `production`。它还会检查工作美术记录，
其中包括至少十张参考图、五轮润色以及
一个独立结论。它会把游戏与工作区的 Hub 上线条目以及
`registry.json` 中列出的条目进行比较。在五个目录 ID 和标题词中出现三处匹配即失败。
共享一个 `look.style` 键或三个共享的描述性外观轴同样失败。
`ga.json.catalogue` 字段为 `setting`、`era`、`coreVerb`、`layout` 和
`paletteFamily`。使用以连字符分隔的 ASCII 字母和数字，例如 `print-shop`。
ID 在 NFKC 规范化、去除首尾空格并转为小写后比较。
[清单 schema](kits/schemas/ga.schema.json)

## 风格与第一眼

当游戏锁定内置的 `style.pack` 时，STYLE003/004 会强制使用该包的 token 和
套件。手工构建的外观可以使用 `style.source: "project"`。STYLE003/004 对项目风格报告
NOT_APPLICABLE。当游戏使用不同的 `look.style` 时，包的风格标签仅作参考。设置顶层清单字段
`"stylePackFidelity": true` 以要求标签一致匹配。包的维度与锁定完整性仍然具有门禁作用。

为 `ga.json.firstlook.<locale>` 下的五个字段各写一句意图说明。
它们是 `about`、`goal`、`firstAction`、`confirmed` 和 `nextAction`。例如，`"goal": "Get every
cargo boat through the lock before dusk."`。已有的短语数组依然有效。
确定性匹配会直接通过。使用 `--firstlook-provider <host>` 时，
未匹配的回答会交给所选的 `codex`、`claude` 或 `command:<argv>` 宿主，以获得
带理由的结构化语义结论。该宿主必须先拒绝一个植入的错误
答案，其结论才会计入。

## 本地第一眼评审

运行 `ga verify <dir> --only firstlook --json` 以在发布语言下采集开局画面和首个动作的回应。
报告会给出当前构建、开局合同和图像哈希。
把每张图像展示给一位独立的新手，不给预期答案。在每个开局画面上，
询问这是什么、他的目标是什么以及他第一步会做什么。在每次回应后，
询问发生了什么变化以及他接下来会做什么。使用新手的原话作答。

写出 `qa/firstlook.json`，包含 `version: 1`、报告的 `buildDigest` 和
`contractSha256`、一个 `reviewer` 名称，以及 `screens[locale][phase]` 条目。每个条目
保留报告行中的 `screenshot` 和 `sha256`。把 `answers` 设为
`opening` 的 `{about, goal, firstAction}` 和 `after` 的 `{confirmed, nextAction}`。
重新运行同一条命令或完整验证。把 PNG 与被评审的构建保存在本地。
操作者可以用 `--firstlook-provider <host>` 把截图发送给一个
独立模型，用于同样的提问与评分。[评审宿主](../integrations/HOSTS.md#model-hosts) · [视觉对比](skills/ga-art-review/references/visual-judge.md)

## 学习与 agent 证据

1. 为每一个决定结果的规则打开来源。在 `design/knowledge.json` 中记录
   真实数值或行为、出处、准确度边界和验证案例。让一位领域评审者
   在构建上检查常规情形、边界情形和一个容易误判的情形。
   [领域溯源](skills/ga-domain/SKILL.md)
2. 对于学习能力声明，让同一个人试玩五局可比的运行。选择一个会逐步提升的分数，
   并在第一次运行前定义领域错误。记录条件、轨迹和分数。
   在一份测试副本中随机化决策规则。在同一组种子上运行知情策略和对照策略，
   用真实规则和随机化规则分别测量两者的分数差距。真实规则
   应当给知情游玩带来优势，而在随机化测试中该优势消失。游玩之后，
   负责人是第一个在游戏之外参加简短迁移测验的人。用同一个底层规则
   询问一个全新案例。保留负责人的回答以及评估方式。
3. 对于 agent 能力声明，遵循下面的环境证据合同，并保留
   一张[运行卡](agent-api/docs/RUN_CARD.md)。agent 改进运行是可选的。

把 ground-truth 摘要保存在 `qa/ground-truth.json`。把 `version` 设为 1，使用
`ga build-id <dir>` 得到的 `buildDigest`。包含 `domainReviewer` 和规则案例。
对于学习能力声明，还要包含 `player` 和下面的证据。分别记录 `run1`
和 `run5`，各带 `score`、`mistakes` 以及相对于包的 `evidence` 路径。包含
带 `normalGap`、`randomizedGap` 及其可复现 `evidence` 的 `ablation`。
记录 `transfer`，带 `owner`、`first: true` 以及实际尝试的 `evidence`。
机器会检查记录和测得的方向。领域评审者会检查所引用的规则
及其底层证据。将获得同意的证据保存在本地。

## 合同与发布检查

- 浏览器游玩暴露[Game API](kits/schemas/game-api.md)。模板提供
  无头接口。两者使用同一套确定性规则。把能力卡、
  任务、难度、训练与留出划分、观察和终局结果检查调整到该领域。
  把隐藏状态和解答排除在策略输入之外。在 `env-card.md` 中记录合法
  动作、奖励、随机与知情基线，以及确切的命令和种子。在可复现性和任务质量上接受沙盒。
- 在 `ga.json.i18n` 中声明一个或多个 BCP-47 语言环境以及一个默认值。省略时，
  条目的 HTML `lang` 或 `game/i18n` 中唯一的文件给出唯一必需的语言环境。
  声明的语言环境表格必须随 DOM 游戏一起发布。用每种发布语言测试开局、决策、结果和重试。
  `?lang=` 用于选择语言。
- 把 `platforms` 设为 `["desktop"]`、`["phone"]` 或两者都设。省略则两者都测试。
  `orientation` 可以是 `portrait`、`landscape` 或 `any`。标准评审尺寸为桌面
  1280×800 和手机 390×844。输入后走查会为受支持的手机追加一次 320px 窄屏检查。
- 仅 canvas 的 web 导出声明 `"presentation": "canvas"` 并提供一个实时输入
  见证者。DOM 文案、可读性以及语言环境和引导检查中的文本部分
  报告 `NOT_APPLICABLE`。像往常一样游玩和评审渲染后的游戏。
  [Web 导出合同](kits/engine-templates/README.md)
- 构建变更会使旧的评审结果失效。把负责人的验收
  与实际检查结果放在一起保存。
- 对照决策规则和案例检查实现忠实度。对外部或虚构的规则包，使用作者的
  规范。为「玩家能从游玩中学习」这类声明收集重复游玩、消融和
  游戏外迁移证据。
  [Ground-truth 证据](#learning-and-agent-evidence)
- `ga verify <dir> --profile portfolio` 运行目录要求。
  仅在被要求且具备相关发布证据时发布。给负责人一个上线 URL、
  各语言链接、无头命令和能力卡，以及该构建的证据。

关于当前构建的评审和注册步骤，见[提交流程](../CONTRIBUTING.md#submission-steps)。

## 宿主适配器

运行 `bash scripts/install.sh <workspace>`。一次安装即可服务所有受支持的宿主：它会写出
`AGENTS.md`、导入它的文件，以及[宿主指南](../integrations/HOSTS.md)中所示位置上的
skill 副本。

运行 `ga session <review|art-review|blind> <game> --host <host> --run --trusted-package` 开启一个全新的
CLI 会话。需求和美术评审使用构建者身份，用 `--builder <id>` 指定。
`--model <name>` 是可选的。用 `--host manual` 可在同一宿主中准备提示和工单，
  然后用 `ga session <kind> <game> --finish <session.json>` 导入。
[宿主指南](../integrations/HOSTS.md)

## 面向具体工作的 skill

- [游戏设计](skills/ga-game-design/SKILL.md)决定活动与原创循环。
- [领域溯源](skills/ga-domain/SKILL.md)把规则及其局限与它们改变的决策绑定起来。
- [构建](skills/ga-build/SKILL.md)和[环境](skills/ga-environment/SKILL.md)定义浏览器与无头接口。
- [生产](skills/ga-production/SKILL.md)让可玩里程碑易于恢复。
- [Mod](skills/ga-mod/SKILL.md)为玩家自己的存档或世界构建常驻增强，带有针对具体模板的游戏内检查和确定性 ZIP。
- 当构建需要相应的手艺时，使用[美术方向](skills/ga-art-direction/SKILL.md)、[引导](skills/ga-ux-flow/SKILL.md)、[叙事](skills/ga-narrative/SKILL.md)、[音频](skills/ga-audio/SKILL.md)和[关卡设计](skills/ga-level-design/SKILL.md)。
- [美术润色](skills/ga-art-polish/SKILL.md)、[美术评审](skills/ga-art-review/SKILL.md)、
  [需求评审](skills/ga-review/SKILL.md)和[首次试玩](skills/ga-blind-playtest/SKILL.md)都有证据评分标准。
