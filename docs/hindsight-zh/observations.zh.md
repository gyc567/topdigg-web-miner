> 原文：https://github.com/hindsightai/hindsight/blob/main/hindsight-docs/docs/developer/observations.mdx ｜ 译自英文原文，仅供中文读者参考，权威版本以英文原文为准

---
sidebar_position: 5
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import CodeSnippet from '@site/src/components/CodeSnippet';
import treePy from '!!raw-loader!@site/examples/api/observation-tree.py';
import treeMjs from '!!raw-loader!@site/examples/api/observation-tree.mjs';
import treeSh from '!!raw-loader!@site/examples/api/observation-tree.sh';
import treeGo from '!!raw-loader!@site/examples/api/observation-tree.go';
import recallPy from '!!raw-loader!@site/examples/api/recall.py';
import memoryBanksPy from '!!raw-loader!@site/examples/api/memory-banks.py';
import observationsPy from '!!raw-loader!@site/examples/api/observations.py';
import Figure from '@site/src/components/Figure';
import observationsFigure from '@site/figures/observations.json';

# 观察（Observations）：知识固化

记忆被保留（retain）之后，Hindsight 会自动把相关事实固化为**观察（observations）**：即知识库从多条记忆中累积形成的、经过去重且有证据支撑的信念。每条观察都会记录其支撑证据（附精确引文）和一个证明计数；当新证据到来时，观察会被精修而不是被覆盖。

<Figure doc={observationsFigure} />

---

## 什么是观察？

观察是由多条事实构建出的**固化知识**。与原始事实（各自独立的信息片段）不同，观察代表的是去重后的信念、偏好和经验总结，它们以累积的证据为基础。它们不是大模型临时编造的摘要：每条观察都由具体的源记忆支撑，带有证明计数，并会随着新证据的支持、反驳或延伸而演化。

| 原始事实 | 观察 |
|-----------|--------------|
| "Alice prefers Python" | "Alice 是一位以 Python 为重心的开发者，重视可读性与简洁性" |
| "Alice dislikes verbose code" | |
| "Alice recommends type hints" | |

观察带来：
- **去重**：一个持久的信念，而不是众多重叠的事实
- **有据可依**：每条观察都引用支撑它的具体记忆（并附引文）
- **演化**：随着证据增强、减弱或反驳而被精修，历史被保留下来
- **新鲜度感知**：当较新的记忆尚未被固化时，`reflect` 会把受影响的观察视为过期，并对照原始事实进行核验
- **高效**：知识被浓缩，检索更快

---

## 固化是如何工作的

### 自动后台处理

在 `retain()` 完成后，固化引擎会自动运行：

1. **分析新事实**：每条新事实都会与已有观察进行比较
2. **模式检测**：相关事实被归组并综合
3. **创建/更新观察**：创建新观察或精修已有观察
4. **证据追踪**：每条观察都维护指向支撑事实的引用

### 决策模型分流 {#decision-model-triage}

当为固化设置了[决策模型](./decision-models)时，它会在固化用大模型看到这些事实之前先处理掉简单的部分。对每条新事实，它会询问该事实与召回为它找到的观察之间的关系：

- **它在复述某条观察**：该事实作为证据挂到那条观察上。
- **它是闲聊**：被跳过。
- **它改变了某条观察的说法，或补充了新内容**：像以前一样交给大模型处理。决策模型本身绝不会书写观察的文本。

回答存在分歧的事实，或者请求失败的事实，也会交给大模型，因此决策模型宕机只会损失那部分节省。在固化评测中，这把大模型调用量在通过率不变的前提下削减了约 40%。

在知识库自己的[观察使命](#observations-mission)之下，闲聊会交给大模型，由大模型应用该使命。

可以针对单个知识库用 [`consolidation_use_decision_model: false`](/developer/configuration#observations) 关闭它，或针对所有知识库用 `HINDSIGHT_API_CONSOLIDATION_DECISION_MODEL_PROVIDER=none` 关闭。

### 近重复项调和

固化仍可能产生两条措辞略有差异、实则表达同一件事的观察，例如较弱的模型没有精修已有观察，而是写了一条几乎相同的观察；或者在精修某条观察时改动其措辞，使其与另一条观察重叠。若放任不管，这些近重复项会用冗余的信念把召回搅乱。

启用后，Hindsight 会自动调和它们。每当一条观察被创建**或**更新时，它都会与最相似的已有观察进行比较。如果其中一条高度相似，一次有针对性的检查会决定是把它们**合并**为一个信念（把两套支撑证据合在一起），还是**保持**分开。因为该检查会读取双方的完整文本，所以在某个有意义的细节上存在差异的观察，一个数字、一个否定、一个具名实体或某种语言，会被正确地分开保留，而不会被折叠。

这由 [`HINDSIGHT_API_CONSOLIDATION_DEDUP_THRESHOLD`](/developer/configuration#observations) 设置控制：两条观察达到或超过该余弦相似度时会被调和。它**默认启用**（`0.97`）；数值越低调和越激进，`1.0` 表示禁用。调和仅在 PostgreSQL 部署上运行，无论阈值如何，在 Oracle 上都会被跳过。

调和只在**同一标签作用域内**比较观察。如果你用每次调用唯一的值（例如 `session-id`）给保留内容打标签，每个会话就会落入各自的作用域，永远不会与其他会话去重，于是每个会话都产生一条几乎相同的观察。要跨这些易变的标签进行固化，请用 [`observation_scopes: "shared"`](/developer/api/retain#shared) 保留，这会把观察限定到一个全局的、无标签的信念上，同时在源事实上保留会话标签以便召回过滤。

### 禁用自动固化

设置 `HINDSIGHT_API_ENABLE_AUTO_CONSOLIDATION=false`（或通过[知识库配置 API](/developer/api/memory-banks#observations-configuration) 按库配置），可阻止保留、删除和更新操作之后自动运行固化。禁用后，只有你显式调用[固化端点](#trigger-consolidation)时才会执行固化。

当你想完全控制固化时机时，这很有用，例如先把大量保留操作批处理掉再统一固化，或者只为特定作用域运行固化。

### 定向固化

默认情况下，固化会处理知识库中**所有**尚未固化的记忆。你可以用固化端点上的 `observation_scopes` 参数把它限定到特定的标签集合：

<CodeSnippet code={observationsPy} section="targeted-consolidation" language="python" />

每个作用域是一个标签列表。如果某条记忆的标签**包含**该作用域中的**全部**标签，则它匹配该作用域。例如，作用域 `["user:alice"]` 匹配标签为 `["user:alice", "team:eng"]` 的记忆。

省略 `observation_scopes` 时，所有未固化的记忆都会被处理（向后兼容）。

### 基于证据的演化

观察会随着新证据的到来而演化：

| 事件 | 知识库学到了什么 | 观察状态 |
|-------|---------------------|----------------|
| **第 1 天** | "Redis 是 BSD 许可证下的开源软件" | "Redis 非常适合做缓存，快、可靠、对开源友好"（2 条支撑事实） |
| **第 2 天** | "Redis 拥有出色的社区支持" | 观察被强化（3 条支撑事实） |
| **第 30 天** | "Redis 改用了 SSPL 许可证" | 观察被精修："Redis 技术上很强，但在云上有许可证方面的顾虑" |
| **第 45 天** | "Valkey 在 BSD 许可证下从 Redis 分叉出来" | 新观察："对于真正需要开源的新项目，可以考虑 Valkey" |

### 处理矛盾证据

当一条新事实与已有观察矛盾时会发生什么？

固化引擎不会盲目覆盖，它通过记录演化来**调和**这一矛盾：

**示例：用户偏好发生变化**

| 时间 | 事实 | 观察 |
|------|------|--------------|
| 第 1 周 | "用户表示他们喜欢 React" | "用户偏好用 React 做前端开发" |
| 第 2 周 | "用户称赞 React 的组件模型" | "用户对 React 充满热情，尤其是它的组件模型" |
| 第 3 周 | "用户表示他们已切换到 Vue，不再使用 React" | "用户此前是 React 的拥趸，欣赏其组件模型，但现在已切换到 Vue，不再使用 React" |

注意最后那条观察捕捉到了**完整的历程**：不只是"用户偏好 Vue"，而是其偏好的完整演化。这种细致的理解意味着：

- 你的助手不会给一个明确远离 React 的人推荐 React 教程
- 你的助手理解这**为什么**重要（他们此前很热衷，所以这是一个深思熟虑的选择）
- 你的助手可以在相关时提及这段历史（"我知道你以前用 React……"）

该系统：
1. **检测冲突**：新事实与已有观察矛盾
2. **保留历史**：把先前的理解并入新观察
3. **生成细致的观察**：综合出更丰富的理解，捕捉变化本身
4. **更新新鲜度**：把观察标记为最近更新过

**示例：纠正错误信息**

| 时间 | 事实 | 观察 |
|------|------|--------------|
| 第 1 天 | "Alice 在 Google 工作" | "Alice 是 Google 的员工" |
| 第 10 天 | "Alice 其实在 Meta 工作，不是 Google" | "Alice 在 Meta 工作（此前被认为在 Google 工作）" |

当一条事实明确纠正了先前信息时，观察会被更新以反映这一纠正，同时记录下之前的理解。原始事实始终被保留，因此你可以追溯查看最初的说法以及它是在何时被纠正的。

---

## 检索中的观察

观察会自动同时出现在 `recall()` 和 `reflect()` 操作中：

### 在 Recall 中

观察会与原始事实一起返回，并由 `types` 参数过滤：

<CodeSnippet code={recallPy} section="recall-with-observations" language="python" />

### 在 Reflect 中

反思代理使用**分层检索**：

1. **[心智模型](/developer/api/mental-models)**：用户自行整理的摘要（优先级最高）
2. **观察**：带新鲜度感知的固化知识
3. **原始事实**：用于核验的基准真相

代理会自动查询观察，并据此来支撑自己的推理。

---

## 新鲜度感知

观察会记录自身最后更新的时间。在 reflect 过程中，代理会考虑新鲜度：

- **新鲜观察**：直接用于推理
- **过期观察**：代理在依赖它们之前，先对照当前事实进行核验

这确保了即使底层数据发生变化，回复依然准确。

---

## 观察作用域

默认情况下，观察的作用域由一条记忆的所有标签组合而成。你可以用保留参数 `observation_scopes` 控制这一点，为每个标签、每种标签组合，或用一个自定义的作用域列表来分别构建观察。当一条记忆带有多个标签，而你希望每个标签各自独立累积观察时，这一点尤为关键。

完整说明和可选项参见[保留 API 中的 `observation_scopes`](./api/retain#observation_scopes)。

要查看某个知识库中已存在的作用域，调用 `GET /v1/default/banks/{bank_id}/observations/scopes`。响应会列出每个确切的标签集合及其观察数量；空标签列表即全局作用域。该列表是分页的（`limit` 默认 100，另有 `offset`），`total` 报告该知识库共有多少个不同的作用域。当你需要精确过滤到某个特定观察作用域、又不想匹配到带有额外标签的观察时，把返回的作用域作为 `tags` 配合 `tags_match: "exact"` 使用。若要只召回**全局**作用域，即由 `observation_scopes: "shared"` 写入的无标签观察，传入空列表并精确匹配：`tags: []`、`tags_match: "exact"`。

### 修改已有文档的作用域 {#changing-scopes}

作用域是在记忆被保留时存储的。要把已经在库里的文档迁移过来，例如一个默认用 `combined` 作用域按会话打标签保留的知识库，现在需要跨会话固化，就在该文档上发送新的取值：

<CodeSnippet code={observationsPy} section="change-document-scopes" language="python" />

它接受的取值与保留时相同（`"combined"` 表示回到默认值）。任何内容都不会被重新提取，记忆也会保留自己的标签。只有当变更改变了一条记忆所解析到的作用域时，它才会被再次固化。在这种情况下，它的观察会被删除，并由下一次固化在新作用域中重建，其他文档的记忆与它共享的观察也会一并被删除。若变更解析到的作用域与原来相同，则既不删除也不排队任何任务。例如：对单个标签使用 `combined`，等同于 `[["that-tag"]]`；或者重新发送当前值。新值也会保存到文档上，因此后续的重新处理仍会保留它。

要迁移整个知识库，先列出它的文档（必要时按标签过滤），然后每个文档发送一次 PATCH。有两件事需要先了解：

- **先更新客户端。** 一次追加到文档的保留请求会发送自己的 `observation_scopes`。如果你的客户端仍在不带新值的情况下保留内容，那么下一次追加会把该文档移回去。
- **预期会有一次重建。** 每条被迁移的记忆在固化再次运行之前都会失去其观察。在大型知识库上，这相当于对大部分事实做一次大模型遍历，期间召回返回的观察会更少。引用了被删除观察的心智模型会照常刷新。分批迁移文档可以把成本摊开。

---

## 观察使命

你可以通过设置**观察使命**（`observations_mission`）来精确定义这个知识库应当综合出什么。它会用你自己的指令取代内置的持久知识规则，从而让你控制观察的形态。

例如，下面的值表示：观察是关于人和项目的稳定事实，始终包含偏好、技能和反复出现的模式，忽略一次性事件和短暂状态。

```
e.g. Observations are stable facts about people and projects.
     Always include preferences, skills, and recurring patterns.
     Ignore one-off events and ephemeral state.
```

留空则使用服务端默认值，持久、具体、随时间保持为真的事实（偏好、技能、关系、反复出现的模式），并过滤掉短暂状态。

**示例：**

| `observations_mission` | 综合出什么 |
|------------------------|----------------------|
| *(未设置，默认)* | 持久事实：偏好、技能、关系、反复出现的模式 |
| *"观察是冲刺成果与阻塞项的每周总结"* | 按时间段归组的事件概览 |
| *"观察只是关于具名个人的稳定事实"* | 以人为中心的知识，绑定到具体的人 |
| *"观察是客户支持交互中反复出现的模式"* | 失败模式、常见请求、痛点 |

通过[知识库配置 API](/developer/api/memory-banks#observations-configuration) 或 [`HINDSIGHT_API_OBSERVATIONS_MISSION`](/developer/configuration#observations) 环境变量设置 `observations_mission`。

---

## 固化策略

使命、观察数量上限和源事实 token 限制适用于知识库中的每一个作用域。**固化策略**（`consolidation_strategies`）允许特定作用域改用自己的设置。

这正是让一个知识库服务于多类受众的机制。假设每条记忆都打了作者、其团队和公司的标签，并以 `observation_scopes: [["user:dana"], ["team:exec"], ["company:acme"]]` 保留。每个作用域会各自构建观察。但若只有一个统一的使命，公司范围的作用域就会得到与 Dana 个人作用域相同的细节，姓名、交易金额、任何机密谈论的内容，只不过更多人看得到。策略可以解决这个问题：

```json
[
  {
    "scopes": [{"tags": ["company:*"]}],
    "observations_mission": "This scope is shared with the whole company. Record only general, industry-level trends. Never name a specific company, person, deal size or funding stage.",
    "max_observations_per_scope": 20
  },
  {
    "scopes": [{"tags": ["team:*"]}],
    "observations_mission": "Record decisions the team must act on."
  }
]
```

这样一来，Dana 的作用域保留了"Acme Robotics 签下了一个 4,000 GPU 集群的 3 年租约"，而公司作用域只得到"企业正在租用 GPU 集群来运行开放权重模型"。

策略是如何匹配的：

- **`scopes`** 是一个候选列表。每一项都是 `{"tags": [...], "tags_match": "all" | "exact"}`，其中 `tags` 是 [fnmatch](https://docs.python.org/3/library/fnmatch.html) 模式（`*` 匹配任意文本）。当策略的**任意一个**候选项匹配某个固化作用域时，该策略就生效（逻辑或）；而同一个候选项内部的标签必须全部存在（逻辑与）。
- **`tags_match`** 按候选项设置，决定是否允许存在其他标签：

  | `tags_match` | `{"tags": ["company:*", "team:*"]}` 匹配… | …但不匹配 |
  |---|---|---|
  | `"all"` *(默认)* | `{company:acme, team:exec}`、`{user:dana, team:exec, company:acme}` | `{company:acme}`（没有 team） |
  | `"exact"` | 仅 `{company:acme, team:exec}` | `{user:dana, team:exec, company:acme}`（多出 `user:` 标签） |

  因为该模式是按候选项设置的，一个策略可以混用两者，`[{"tags": ["company:*"], "tags_match": "exact"}, {"tags": ["team:*"]}]` 会认领那些*只有*公司标签的作用域，或者在多个标签中带有团队标签的作用域。若要匹配*若干个标签中的任意一个*，给每个标签各自一个候选项：`[{"tags": ["company:*"]}, {"tags": ["team:*"]}]`。排除某个标签（"有公司但没有 user"）是无法表达的。

  :::caution 无标签作用域永远无法被认领
  没有任何模式能匹配一个不带标签的作用域，包括裸的 `["*"]`。这意味着使用
  [`observation_scopes: "shared"`](./api/retain#observation_scopes) 的知识库，它在单一的无标签
  作用域上固化，有一个任何策略都无法触及的作用域：它始终使用全库级的取值。如果你需要一个
  另有简报要求的兜底作用域，请给它一个真实的标签并改为针对它，而不是依赖 `shared`。
  :::

  请记住，策略匹配的是**观察作用域**：即固化在保留时由 [`observation_scopes`](./api/retain#observation_scopes) 设定的、观察被归入其下的标签集合，而不是单条记忆的标签。一条同时打了用户、团队和公司标签、但以 `observation_scopes: [["user:dana"], ["team:exec"], ["company:acme"]]` 保留的记忆，会产生三个单标签作用域，其中没有任何一个同时拥有公司和团队标签。
- **策略可以设置的内容：** `observations_mission`、`max_observations_per_scope`、`consolidation_source_facts_max_tokens` 和 `consolidation_source_facts_max_tokens_per_observation`。每一项都是可选的。
- **策略未设置的任何内容，以及没有策略匹配的每个作用域**，都使用全库级的取值。控制平面会把这些全库级取值显示为 **Default**（默认）策略。

### 当两个策略匹配同一个作用域时

**列表中靠前的那个整体胜出。** 一个作用域只会应用恰好一个策略。列表顺序即优先级顺序，在控制平面的标签页中从左到右。

策略之间绝不混合。如果胜出的策略留下了某项设置为空，该设置来自 **Default**，而不是来自另一个也匹配的靠后策略。例如：

```json
[
  {"scopes": [{"tags": ["company:acme"]}], "max_observations_per_scope": 5},
  {"scopes": [{"tags": ["company:*"]}], "observations_mission": "Record only general trends."}
]
```

作用域 `company:acme` 得到的上限是 5，以及**全库级的使命**，而不是 "Record only general trends"。第二个策略仍然适用于其他每一个 `company:*` 作用域。若要让 `company:acme` 同时拥有两者，把两个设置都写在第一个策略上。

要查看某个作用域使用的是哪个策略，在控制平面中打开该策略：每条规则都会显示它匹配了多少个已有作用域，以及其中有多少个被更靠前的策略认领，并附有示例。同样的答案也可以通过 `POST /v1/default/banks/{bank_id}/consolidation-strategies/preview` 获得，它接收一份草稿 `strategies` 列表（不会保存任何内容），并逐策略逐规则地报告匹配到的作用域，以及实际处理每个作用域的是哪个策略，这些计算使用的正是固化自身的匹配逻辑。它最多扫描 10,000 个不同作用域；超出之后 `complete` 为 `false`，所报计数是下界。只有已经拥有观察的作用域才会存在并可供预览。

什么都没设置的策略会被忽略：它不匹配任何作用域，也不会阻挡后面的策略。

当通过控制平面或知识库配置 API 保存时，格式错误的策略会被拒绝，未知的键
（把 `"scopes"` 写成 `"scope"`）、不是字符串列表的标签列表、未知的 `tags_match`：并返回
400，指明有问题的那一项。但 `HINDSIGHT_API_CONSOLIDATION_STRATEGIES` 环境变量**不**以此方式校验：
格式错误的条目会被静默丢弃，无法识别的 `tags_match` 会回退为 `"all"` 而不是报错。如果你
通过环境变量配置策略，请在之后检查预览，确认每条策略都认领了你预期的作用域。*不完整*的策略
会被接受，因为控制平面是边输入边保存策略的：还没有标签的规则，或还没有任何设置的策略，会被存下来
并在你补全之前被忽略。策略在[知识库模板](/developer/api/memory-banks)导出和导入时保持不变。

每个作用域都在自己的一次大模型调用中固化，因此某个作用域的使命绝不会进入另一个作用域的调用。

在控制平面（知识库 **Configuration → Observations**）中设置 `consolidation_strategies`，
或通过[知识库配置 API](/developer/api/memory-banks#observations-configuration)，或用
[`HINDSIGHT_API_CONSOLIDATION_STRATEGIES`](/developer/configuration#observations) 环境变量。
它取代了较早的 `observation_scope_limits`，后者仍然可用，但只在策略之后才被检查，而且
从来只承载观察数量上限。

:::note 从 `observation_scope_limits` 迁移规则
这两个字段的匹配方式不同。`observation_scope_limits` 只支持精确覆盖：它的模式必须考虑到作用域中
的每一个标签。而策略默认使用 `tags_match: "all"`，允许额外的标签。因此原样复制一个模式
会扩大它的匹配范围。加上 `"tags_match": "exact"` 可以保持旧行为。

另外，一个认领了作用域却没有设置 `max_observations_per_scope` 的策略，会把上限留给
`observation_scope_limits`，从而越过本来会设置上限的靠后策略。
:::

---

## 观察生命周期与失效

### 当记忆被删除时

观察是从源记忆派生出来的。当源记忆被移除时，Hindsight 会自动保持观察的一致性：

| 操作 | 对观察的影响 |
|--------|----------------------|
| 删除一个文档 | 由该文档记忆派生出的所有观察都会被删除 |
| 删除单条记忆（按类型） | 以这些记忆为来源的观察会被删除 |
| 删除整个知识库 | 所有观察连同其他一切一起被删除 |

删除之后，**剩余的源记忆**（即曾为受影响观察提供支撑的那些记忆）的固化状态会被重置，因此它们会在下一次固化运行时被重新固化，并产生新的观察。

### 清除某条特定记忆的观察

你可以清除由某一条记忆派生出的所有观察，而不必删除该记忆本身。当你想强制重新综合某条记忆对固化知识的贡献时，这很有用。

使用 `DELETE /v1/default/banks/{bank_id}/memories/{memory_id}/observations` 端点。它将：
1. 删除所有把该记忆列为来源的观察
2. 重置该记忆本身以及其他为这些观察提供贡献的源记忆上的 `consolidated_at`
3. 触发一次固化任务，从而自动产生新的观察

### 重置所有观察

要清空所有固化知识并从头开始：

<CodeSnippet code={observationsPy} section="clear-observations" language="python" />

这会重置知识库中所有源记忆的固化状态，因此下一次固化运行会从头重新推导所有观察。

---

## 触发固化 {#trigger-consolidation}

使用固化端点手动触发固化：

```http
POST /v1/default/banks/{bank_id}/consolidate
Content-Type: application/json

{
  "observation_scopes": [["user:alice"], ["team:engineering"]]
}
```

请求体是可选的。省略时（或发送空请求体），知识库中所有未固化的记忆都会被处理。

| 参数 | 类型 | 说明 |
|-----------|------|-------------|
| `observation_scopes` | `list[list[str]]` \| `null` | 可选的标签作用域列表。只有标签至少在某一个作用域中包含全部标签的记忆才会被处理。省略则对全库扫描。 |

## 观察树 {#observation-tree}

观察树把知识库中的每一条观察显示为一个 markdown 文件夹树：每个主题一个文件，每个文件夹里有一个 `index.md` 说明里面有什么。代理可以 `ls` 和 `grep` 它，从而在还没有问题之前就知道知识库里有什么。人则可以浏览它来查看学到了什么。

主题按观察提到的实体分组，全程不调用大模型。树在每次请求时重建，同一个知识库总是给出相同的路径。它遵循 [Open Knowledge Format](https://okf.md/spec/)，因此读取 OKF 的工具可以直接读取它。

:::note 实验性
该端点和文件布局可能仍会变化。
:::

在控制平面中，打开一个知识库并进入 **Pages → Observations** 即可浏览、搜索，或将其下载为 `.zip`。通过 API，`GET /v1/default/banks/{bank_id}/observations/tree` 返回文件夹和文件，每个都在 `content` 中携带其 markdown。传入 `tags`、`tags_match` 或 `tag_groups`（与召回中相同）可仅用匹配的观察来构建它。

<Tabs>
<TabItem value="python" label="Python">
<CodeSnippet code={treePy} section="get-tree" language="python" />
</TabItem>
<TabItem value="node" label="Node.js">
<CodeSnippet code={treeMjs} section="get-tree" language="javascript" />
</TabItem>
<TabItem value="cli" label="CLI">
<CodeSnippet code={treeSh} section="get-tree" language="bash" />
</TabItem>
<TabItem value="go" label="Go">
<CodeSnippet code={treeGo} section="get-tree" language="go" />
</TabItem>
</Tabs>

---

## 配置

观察固化默认自动运行。你可以用 [`HINDSIGHT_API_ENABLE_AUTO_CONSOLIDATION`](/developer/configuration#observations) 禁用自动固化，并通过[固化端点](#trigger-consolidation)按需触发。通过[运维 API](./api/operations) 监控固化进度。

---

## 下一步

- [**保留（Retain）**](./retain)，事实如何被存储并触发固化
- [**召回（Recall）**](./retrieval)，观察如何被检索
- [**反思（Reflect）**](./reflect)，代理式循环如何使用观察
- [**心智模型**](./api/mental-models)，用于常见查询的用户自整理摘要
