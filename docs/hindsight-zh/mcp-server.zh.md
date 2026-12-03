> 原文：https://github.com/hindsightai/hindsight/blob/main/hindsight-docs/docs/developer/mcp-server.md ｜ 译自英文原文，仅供中文读者参考，权威版本以英文原文为准

---
sidebar_position: 5
---

# MCP 服务器

Hindsight 内置了 [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) 服务器，让 AI 助手可以直接存储和检索记忆。

## 访问方式

MCP 服务器**默认启用**，挂载在 API 服务器的 `/mcp` 路径上。每个记忆库都有自己独立的 MCP 端点：

```
http://localhost:8888/mcp/{bank_id}/
```

例如，要连接记忆库 `alice`：
```
http://localhost:8888/mcp/alice/
```

要禁用 MCP 服务器，设置环境变量：

```bash
export HINDSIGHT_API_MCP_ENABLED=false
```

## 身份认证

默认情况下，MCP 端点是**开放的**（无需认证）。

要启用认证，请配置 API key 租户扩展：

```bash
export HINDSIGHT_API_TENANT_EXTENSION=hindsight_api.extensions.builtin.tenant:ApiKeyTenantExtension
export HINDSIGHT_API_TENANT_API_KEY=your-secret-key
```

启用认证后，请在 `Authorization` 请求头中带上你的 API key：

### Claude Code

```bash
claude mcp add --transport http hindsight http://localhost:8888/mcp \
  --header "Authorization: Bearer your-secret-key" \
  --header "X-Bank-Id: my-bank"
```

### Claude Desktop

添加到 `~/.claude_desktop_config.json`：

```json
{
  "mcpServers": {
    "hindsight": {
      "url": "http://localhost:8888/mcp",
      "headers": {
        "Authorization": "Bearer your-secret-key",
        "X-Bank-Id": "my-bank"
      }
    }
  }
}
```

### 直接发起 HTTP 请求

```bash
curl -X POST http://localhost:8888/mcp \
  -H "Authorization: Bearer your-secret-key" \
  -H "X-Bank-Id: my-bank" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc": "2.0", "method": "tools/list", "id": 1}'
```

如果密钥缺失或无效，请求会收到 `401 Unauthorized` 响应。

## 记忆库选择

记忆库按以下优先级顺序解析：

1. **URL 路径**（最高优先级）：`http://localhost:8888/mcp/my-bank/`
2. **X-Bank-Id 请求头**：`--header "X-Bank-Id: my-bank"`
3. **默认值**：使用 `HINDSIGHT_MCP_BANK_ID` 环境变量（默认："default"）

## 按库划分的端点

与需要显式标识符的传统 MCP 服务器不同，Hindsight 使用**按库划分的端点**。`bank_id` 是 URL 路径的一部分，因此工具不需要指明使用哪个库，它由连接隐含决定。

这种设计：
- **简化工具调用**：每次调用都不必传 `bank_id`
- **强制隔离**：每个 MCP 连接都限定在单个库内
- **支持多租户部署**：把不同用户连接到不同端点

## 两种模式

MCP 服务器根据 URL 以两种模式运行：

| 模式 | URL | 工具 | bank_id |
|------|-----|-------|---------|
| **单库模式** | `/mcp/{bank_id}/` | 27 个工具（记忆、心智模型、指令、文档、操作、标签、库管理） | 由 URL 隐含决定 |
| **多库模式** | `/mcp/` | 全部 30 个工具，包括 `list_banks`、`create_bank`、`get_bank_stats` | 每个工具上显式的 `bank_id` 参数 |

**单库模式**（推荐）把所有操作限定在 URL 指定的库内。工具不暴露 `bank_id` 参数。

**多库模式**暴露所有工具并附带可选的 `bank_id` 参数，另外还有库管理工具（`list_banks`、`create_bank`、`get_bank_stats`）。

**知识库（knowledge bank）**有自己独立的端点 `/mcp/kb/{bank_id}/`，它只列出[知识库工具](#knowledge-bank-tools)。记忆库的 `/mcp/{bank_id}/` 永远不会列出它们。`/mcp/` 会同时列出两者，并额外包含 `list_knowledge_banks` 和 `create_knowledge_bank`。

## 工具元数据与说明

Hindsight 可以把与部署相关的指导信息追加到 `retain` 和 `recall` 的 MCP 工具描述中。当客户端应当看到本地规则时（例如该用哪些标签、哪些记忆应当被保留），在 API 服务器上设置 `HINDSIGHT_API_MCP_INSTRUCTIONS`。

```bash
export HINDSIGHT_API_MCP_INSTRUCTIONS="Use project:<name> tags for project-specific memories."
```

### 按库的服务器说明

一个库可以在自己的 `mcp_server_instructions` 配置字段中携带专属的 MCP 服务器说明。它们会随 `initialize` 响应发送给每一个连接到该库单库端点（`/mcp/{bank_id}/`）的客户端，因此新接入的代理无需手工粘贴提示词就知道如何使用这个库：先读哪个文档、新事实该用什么标签保存，等等。可通过[知识库配置 API](./configuration.mdx#mcp-server) 或控制平面的库配置来设置。

- 这段文本在客户端连接时被读取，因此改动会在下次连接时生效。
- 最多 4,000 个字符。设为 `null` 可将其移除。
- 多库端点（`/mcp/`）不会发送它：多库连接能触达每个库，因此没有哪个库的说明能描述它。
- 这段文本如何使用由客户端决定。支持 MCP 服务器说明的客户端会把它加入模型上下文；其他客户端会忽略它。
- 任何能改动库配置的人，都能改动每个接入的代理被告知的内容，包括拥有 `update_bank` 工具的代理。如果接入的代理不应编辑它，请用 [`mcp_enabled_tools`](./api/memory-banks.mdx#mcp_enabled_tools) 限制该工具。

会读取工具注解（annotations）的 MCP 客户端还会从内置工具收到安全提示：

- 只读操作（如 `recall`、`reflect`、`list_*` 和 `get_*`）被标记为 `readOnlyHint: true`。
- 删除、清空和失效操作被标记为 `destructiveHint: true`。
- 对内置工具，`openWorldHint` 为 `false`，因为 Hindsight 操作的是它自己配置的记忆存储，而不是开放互联网。
- 写操作（如 `retain`、`create_*`、`update_*`、`refresh_mental_model` 和 `cancel_operation`）不会被标记为破坏性操作。

---

## 可用工具

### retain

把信息存入长期记忆。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `content` | string | 是 | 要存储的事实或记忆 |
| `context` | string | 否 | 该记忆的分类（默认：`general`） |
| `timestamp` | string | 否 | 事件发生时的 ISO 8601 时间戳 |
| `tags` | list[string] | 否 | 用于组织和筛选该记忆的标签 |
| `metadata` | object | 否 | 要附加的键值元数据（例如 `{"source": "slack"}`） |
| `document_id` | string | 否 | 把该记忆关联到一个已有文档 |

**示例：**
```json
{
  "name": "retain",
  "arguments": {
    "content": "User prefers Python over JavaScript for backend development",
    "context": "programming_preferences",
    "tags": ["user:alice", "preferences"]
  }
}
```

**何时使用：**
- 用户分享个人事实、偏好或兴趣
- 提到重要事件或里程碑
- 陈述了决策、观点或目标
- 讨论了工作背景或项目细节

---

### sync_retain

把信息存入长期记忆并等待完成。与 [`retain`](#retain)（异步）不同，`sync_retain` 会阻塞直到记忆完全存储并可立即用于召回，这对于「写后即读」的场景很有用，即你刚存完就紧接着查询。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `content` | string | 是 | 要存储的事实或记忆 |
| `context` | string | 否 | 该记忆的分类（默认：`general`） |
| `timestamp` | string | 否 | 事件发生时的 ISO 8601 时间戳 |
| `tags` | list[string] | 否 | 用于组织和筛选该记忆的标签 |
| `metadata` | object | 否 | 要附加的键值元数据（例如 `{"source": "slack"}`） |
| `document_id` | string | 否 | 把该记忆关联到一个已有文档 |

**示例：**
```json
{
  "name": "sync_retain",
  "arguments": {
    "content": "User prefers Python over JavaScript for backend development",
    "context": "programming_preferences",
    "tags": ["user:alice", "preferences"]
  }
}
```

**何时使用：**
- 你需要记忆在存储后立刻可查询（写后即读）
- 某个工作流步骤依赖该记忆在继续之前已经可用
- 其他情况优先使用 `retain`（异步），以免在存储上阻塞

---

### recall

搜索记忆以提供个性化回复。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `query` | string | 是 | 自然语言搜索查询 |
| `max_tokens` | integer | 否 | 事实文本的 token 预算（默认：4096）。每条结果的元数据（id、标签、分数、日期）不计入，因此响应体积会大出数倍 |
| `budget` | string | 否 | 搜索彻底程度：`low`、`mid` 或 `high`（默认：`high`） |
| `types` | list[string] | 否 | 按事实类型过滤：`world`、`experience`、`observation`。默认为全部 |
| `tags` | list[string] | 否 | 按标签过滤记忆。省略表示不过滤 |
| `tags_match` | string | 否 | `any`（默认）、`all`、`any_strict`、`all_strict` 或 `exact`。使用 `exact` 时，传入 `tags: []` 以选中无标签/全局作用域 |
| `tag_groups` | list[object] | 否 | 复合布尔标签过滤器。与 `tags` 互斥；每个叶子节点都有自己的 `match` 取值 |
| `query_timestamp` | string | 否 | ISO 8601 时间戳，像在这个时间点提问那样召回；用于锚定相对时间表达并影响时效性打分 |
| `min_scores` | object | 否 | 可选的各阶段分数下限，例如 `{"reranker": 0.5}`。键名：`semantic`/`keyword`（检索层截断）、`reranker`/`final`（重排后）。全部为包含式并按逻辑与组合；省略表示不过滤。重排器分数在不同查询之间并不可比，使用前请先标定 |
| `temporal_window` | object | 否 | 一个显式的 `{"start": ISO, "end": ISO}` 时间区间，用于搜索范围，替代从查询文本中读取日期。落在该区间内的记忆排名更高；它不会丢弃区间之外的记忆，因此无法把结果限制在某个时间段内 |
| `include_chunks` | boolean | 否 | 同时返回事实所来自的源文本块。当你需要精确字符串（路径、ID、命令）而抽取过程可能改写了措辞时使用。默认：`false` |
| `max_chunk_tokens` | integer | 否 | 开启 `include_chunks` 时源文本块的 token 上限（默认：8192） |
| `include_entities` | boolean | 否 | 同时返回关于结果中实体的观察。默认：`false` |
| `max_entity_tokens` | integer | 否 | 开启 `include_entities` 时实体观察的 token 上限（默认：500） |
| `include_source_facts` | boolean | 否 | 对于观察类结果，同时返回它们所基于的事实。默认：`false` |
| `max_source_facts_tokens` | integer | 否 | 开启 `include_source_facts` 时源事实的 token 上限（默认：4096） |

**示例：**
```json
{
  "name": "recall",
  "arguments": {
    "query": "What are the user's programming language preferences?",
    "tags": ["preferences"],
    "budget": "high"
  }
}
```

**何时使用：**
- 对话开始时召回相关上下文
- 在给出建议之前
- 当用户问起他可能之前提过的事情时
- 以提供跨对话的连续性

---

### reflect

通过把已存储的记忆与该库的人格综合起来，生成有深度的分析。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `query` | string | 是 | 要反思的问题或主题 |
| `context` | string | 否 | 关于为何需要这次反思的可选上下文 |
| `budget` | string | 否 | 搜索预算：`low`、`mid` 或 `high`（默认：`low`） |
| `max_tokens` | integer | 否 | 响应中的 token 上限（默认：4096） |
| `response_schema` | object | 否 | 用于结构化输出的 JSON Schema。提供后，响应中会包含 `structured_output` 字段 |
| `tags` | list[string] | 否 | 限定记忆、观察、心智模型和带标签指令的范围。省略标签则记忆检索不受过滤，但只加载无标签的指令 |
| `tags_match` | string | 否 | `any`（默认）、`all`、`any_strict`、`all_strict` 或 `exact`。在任何模式下，无标签的指令都保持全局 |
| `include_trace` | boolean | 否 | 包含 `tool_trace` 和 `llm_trace` 调试输出。默认为 `false` 以保持响应精简 |

只有在存在 `tags` 时，MCP 工具才会转发 `tags_match`。传入
`tags: []` 配合 `tags_match: "exact"` 可为原始事实、观察和心智模型选中空/全局
作用域；指令加载同样只会选中无标签的指令。

**示例：**
```json
{
  "name": "reflect",
  "arguments": {
    "query": "Based on my past decisions, what architectural style do I prefer?",
    "budget": "mid",
    "tags": ["architecture"]
  }
}
```

**何时使用：**
- 当需要的是有推理的分析，而不只是事实检索
- 像"我该怎么办？"这类问题，而不是"我说了什么？"
- 综合多条记忆中的模式

---

### create_mental_model

创建一个心智模型，一份随你的记忆保持更新的活文档。心智模型是预先计算好的反思结果，会随着新记忆的存储自动刷新。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `name` | string | 是 | 心智模型的可读名称 |
| `source_query` | string | 是 | 用于生成和刷新该模型的查询 |
| `mental_model_id` | string | 否 | 自定义 ID（规则与库 ID 相同：最多 192 字节 UTF-8，不含 `/` 和控制字符）。未提供时自动生成 |
| `tags` | list[string] | 否 | 用于组织和筛选模型的标签 |
| `tags_match` | string | 否 | 刷新时模型的标签如何与记忆匹配：`any`、`all`、`any_strict`、`all_strict` 或 `exact`。默认值见下方说明 |
| `trigger` | object | 否 | 刷新策略，参见[触发设置](#trigger-settings) |
| `max_tokens` | integer | 否 | 模型内容的 token 上限（默认：2048） |
| `trigger_refresh_after_consolidation` | boolean | 否 | `trigger.refresh_after_consolidation` 的旧版简写 |

`trigger` 是设置刷新项的首选形式；`tags_match` 和
`trigger_refresh_after_consolidation` 保留为现有集成的简写。同一个字段用两种方式
都设置会报错，而不是其中一个静默胜出。

:::warning 带标签的模型默认使用 `all_strict`
当一个心智模型有 `tags` 但没有显式的 `tags_match` 时，它的刷新会按 **`all_strict`** 匹配记忆，一条记忆必须携带模型的**每一个**标签才会被纳入。如果你的记忆使用狭窄的单一主题标签（例如 `["project:status"]`），而模型被打上了宽泛的标签（例如 `["projects", "mental-model"]`），刷新就会把内容全部过滤掉，返回的内容为空。

传入 `tags_match: "any"`（与 `recall` 和 `reflect` 使用的默认值相同）即可匹配携带模型*任意一个*标签的记忆：

```json
{
  "name": "create_mental_model",
  "arguments": {
    "name": "Current projects",
    "source_query": "Which projects is the user currently working on?",
    "tags": ["projects", "mental-model"],
    "tags_match": "any"
  }
}
```
:::

**示例：**
```json
{
  "name": "create_mental_model",
  "arguments": {
    "name": "Team Directory",
    "source_query": "Who works here and what do they do?",
    "tags": ["team", "people"],
    "tags_match": "any"
  }
}
```

内容生成是异步运行的。响应中包含 `operation_id` 供你跟踪进度。

---

### list_mental_models

列出某个库中的全部心智模型，可按标签过滤。

只返回元数据，`id`、`name`、`tags`、`is_stale` 和时间戳。要读取某个模型的
综合内容，请用此列表中的某个 id 调用 `get_mental_model`。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `tags` | list[string] | 否 | 按标签筛选模型 |

---

### get_mental_model

按 ID 获取特定的心智模型，包含其完整内容。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `mental_model_id` | string | 是 | 要获取的心智模型的 ID |

---

### update_mental_model

更新心智模型的元数据或设置。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `mental_model_id` | string | 是 | 要更新的心智模型的 ID |
| `name` | string | 否 | 新名称 |
| `source_query` | string | 否 | 新的源查询 |
| `tags` | list[string] | 否 | 新标签 |
| `max_tokens` | integer | 否 | 新的 token 上限 |
| `trigger` | object | 否 | 要更改的刷新策略字段，参见[触发设置](#trigger-settings)。这是一个补丁：省略的字段保持当前取值 |
| `tags_match` | string | 否 | `trigger.tags_match` 的旧版简写 |
| `trigger_refresh_after_consolidation` | boolean | 否 | 固化后自动刷新。仅当你想更改此设置时才设置 |

---

### 触发设置

`trigger` 承载心智模型（或页面）的刷新策略：**何时**重建自身，以及**用什么**重建。
它接受 HTTP API 所支持的每一个字段，因此凡是你能通过 `PATCH /mental_models/{id}`
配置的，代理也能通过 MCP 配置。

| 字段 | 类型 | 说明 |
|-------|------|-------------|
| `mode` | string | `full` 每次刷新时从头重新生成内容；`delta` 则做外科手术式的编辑，逐字节保留未变的章节。当没有已有内容或源查询发生变化时，delta 会回退到 full |
| `refresh_after_consolidation` | boolean | 每次记忆固化后重建 |
| `refresh_cron` | string | UTC 五段式 cron，例如 `0 3 * * *` 表示每天 UTC 03:00。只有当模型过期时才运行，因此范围没有变化就不会产生 LLM 调用 |
| `full_refresh_cron` | string | UTC 五段式 cron，用于对 delta 模型安排一次计划性的 **full** 刷新，例如 `0 3 * * 0`。独立于上面两个触发器；自上一次完整刷新以来没有发生过刷新时会被跳过 |
| `min_refresh_interval_seconds` | integer | 两次*自动*刷新之间的最小间隔。更早到达的触发器会合并为一次排队的刷新，因此一波 retain 只花费一次重建。显式刷新不受此限制 |
| `fact_types` | list[string] | 刷新要检索 `world`、`experience`、`observation` 中的哪些。省略表示全部三类 |
| `exclude_mental_models` | boolean | 从刷新中排除**所有**心智模型，使某个模型绝不会反思它的同类 |
| `exclude_mental_model_ids` | list[string] | 按 ID 排除特定的心智模型 |
| `tags_match` | string | 模型的标签如何筛选记忆：`any`、`all`、`any_strict`、`all_strict`、`exact` |
| `tag_groups` | list[object] | 代替模型扁平标签使用的复合布尔标签表达式 |
| `include_chunks` | boolean | 刷新的内部召回是否返回原始文本块 |
| `recall_max_tokens` | integer | 刷新的内部召回中事实的 token 预算 |
| `recall_chunks_max_tokens` | integer | 刷新的内部召回中原始文本块的 token 预算 |
| `budget` | string | 一次刷新可以消耗多少代理步数，以服务端 reflect 迭代上限的倍数表示：`low` 减半，`mid` 保持，`high` 翻倍。省略则为 `mid` |
| `response_schema` | object | 结构化输出的 JSON Schema，与 markdown 一起存放在 `reflect_response.structured_output` 中 |
| `keep_trace` | boolean | 在 `reflect_response.trace` 下记录每次刷新是如何得出结果的。这是事后诊断由 cron 或固化驱动的刷新的唯一途径 |

`refresh_after_consolidation` 与 `refresh_cron` **互斥**：一个模型要么在固化后
刷新，要么按计划刷新，绝不会两者兼有。设置其中一个会清除另一个。

**在创建时**，省略的字段取引擎默认值（`mode: full`、无计划、所有事实类型）；对页面
则取页面默认值（`mode: delta`、仅观察、自动刷新、排除同类页面）。

**在更新时，`trigger` 是一个补丁**：只有你发送的字段会改变，因此把某个模型设为
cron 计划不会影响它的 `fact_types` 和 `mode`。要清除某个可空设置，请显式发送 `null`。
如果你想在更改前先查看当前策略，可以用 `get_mental_model`（读取 `content` 或 `full` 详情）读回来。

```json
{
  "name": "update_mental_model",
  "arguments": {
    "mental_model_id": "team-conventions",
    "trigger": { "refresh_cron": "0 3 * * *", "fact_types": ["observation"] }
  }
}
```

---

### delete_mental_model

永久删除一个心智模型。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `mental_model_id` | string | 是 | 要删除的心智模型的 ID |

---

### refresh_mental_model

根据最新的记忆重新生成心智模型的内容。异步运行。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `mental_model_id` | string | 是 | 要刷新的心智模型的 ID |

---

### clear_mental_model

清空心智模型的内容，但保留其定义。清空后，请调用 `refresh_mental_model` 依据最新记忆重建它。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `mental_model_id` | string | 是 | 要清空的心智模型的 ID |

---

### list_banks（仅多库模式）

列出可用的记忆库，最近写入的排在最前。响应会在返回该页的同时给出匹配的库
总数，因此大型部署可以用 `offset` 逐页遍历。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `query` | string | 否 | 与库 ID 和名称做大小写不敏感的子串匹配 |
| `limit` | integer | 否 | 返回的库数量上限（默认：100） |
| `offset` | integer | 否 | 跳过的库数量（默认：0） |

---

### create_bank（仅多库模式）

创建一个新的记忆库，或获取一个已有的记忆库。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `bank_id` | string | 是 | 新库的 ID |
| `name` | string | 否 | 该库易读的名称 |
| `mission` | string | 否 | 描述代理是谁以及它想达成什么的使命 |

---

### list_directives

列出某个库中的指令。这个管理工具不使用 reflect 的指令隔离行为：省略 `tags`
会列出全部指令，包括带标签的指令。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `tags` | list[string] | 否 | 使用 `any` 匹配进行筛选。存在时，返回无标签/全局指令加上至少共享一个标签的指令。省略或为空时，返回全部指令 |
| `active_only` | boolean | 否 | 只返回启用的指令（默认：`true`） |

---

### create_directive

在某个库中创建一条新指令。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `name` | string | 是 | 该指令易读的名称 |
| `content` | string | 是 | 指令的内容/说明 |
| `priority` | integer | 否 | 优先级级别（越高越重要） |
| `is_active` | boolean | 否 | 该指令是否启用（默认：`true`） |
| `tags` | list[string] | 否 | 该指令的执行范围。为空/省略（默认）表示全局；非空则表示 reflect 必须使用匹配的标签作用域 |

---

### delete_directive

按 ID 删除一条指令。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `directive_id` | string | 是 | 要删除的指令的 ID |

---

### list_memories

浏览已存储的记忆，支持可选的过滤和分页。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `type` | string | 否 | 按事实类型过滤：`world`、`experience` 或 `observation` |
| `q` | string | 否 | 用于过滤记忆的搜索查询 |
| `limit` | integer | 否 | 结果数量上限（默认：100） |
| `offset` | integer | 否 | 分页时跳过的结果数量（默认：0） |

---

### get_memory

按 ID 获取特定的记忆。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `memory_id` | string | 是 | 要获取的记忆的 ID |

---

### list_documents

列出已导入记忆库的文档。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `q` | string | 否 | 用于过滤文档的搜索查询 |
| `limit` | integer | 否 | 结果数量上限（默认：100） |
| `offset` | integer | 否 | 分页时跳过的结果数量（默认：0） |

---

### get_document

按 ID 获取特定的文档，包含其元数据。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `document_id` | string | 是 | 要获取的文档的 ID |

---

### delete_document

删除一个文档及其关联的所有记忆。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `document_id` | string | 是 | 要删除的文档的 ID |

---

### list_operations

列出异步操作（retain 处理、心智模型刷新等），支持按状态和类型过滤。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `status` | string | 否 | 按状态过滤：`pending`、`running`、`completed`、`failed`、`cancelled` |
| `type` | string | 否 | 按类型过滤：`retain`、`consolidation`、`refresh_mental_model`、`file_convert_retain`、`webhook_delivery` |
| `limit` | integer | 否 | 结果数量上限，1–100（默认：20） |
| `offset` | integer | 否 | 分页时跳过的结果数量（默认：0） |
| `exclude_parents` | boolean | 否 | 排除父级批处理操作（默认：false） |

---

### get_operation

获取某个异步操作的状态和详情。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `operation_id` | string | 是 | 要查询的操作的 ID |

---

### cancel_operation

取消一个处于 pending 或 running 状态的异步操作。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `operation_id` | string | 是 | 要取消的操作的 ID |

---

### list_tags

列出某个库中使用的全部唯一标签，可按模式过滤。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `q` | string | 否 | 用于过滤标签的 glob 模式（例如 `project:*`） |
| `limit` | integer | 否 | 结果数量上限（默认：100） |
| `offset` | integer | 否 | 分页时跳过的结果数量（默认：0） |

---

### get_bank

获取某个记忆库的信息，包括其名称、使命和倾向性。

---

### get_bank_stats（仅多库模式）

获取某个记忆库的统计数据（节点/链接数量）。

---

### update_bank

更新某个记忆库的配置。更新该库的名称和/或任意库级配置字段，只有提供了的字段会被更新；省略的字段保持不变。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `name` | string | 否 | 该库易读的显示名称 |
| `mission` | string | 否 | **已弃用**：`config_updates.reflect_mission` 的别名 |
| `config_updates` | object | 否 | 待更新配置字段的字典。支持所有可通过库配置的字段（见下文）。不可配置或涉及凭据的字段会被拒绝 |

`config_updates` 对象按 Python 字段名接受任何可配置字段，包括：

- `reflect_mission`：Reflect 操作的使命/上下文
- `retain_mission`：引导 `retain()` 期间抽取什么
- `retain_extraction_mode`：`concise`（默认）、`verbose`、`custom`、`verbatim` 或 `chunks`
- `retain_custom_instructions`：自定义抽取提示词（当模式为 `custom` 时生效）
- `retain_chunk_size`：每个内容块的目标最大字符数
- `retain_structured_chunk_size`：单个 JSONL 行或对话轮次完整保留的最大字符数
- `retain_chunk_batch_size`：并行处理的块数
- `enable_observations`：开关 `retain()` 之后的观察固化
- `observations_mission`：控制观察综合规则
- `disposition_skepticism`：批判性评估程度（1–5）
- `disposition_literalism`：字面解释与抽象解释的倾向（1–5）
- `disposition_empathy`：情感语境的考量程度（1–5）
- `entity_labels`：实体分类的受控词表
- `entities_allow_free_form`：允许使用 `entity_labels` 之外的标签
- `recall_include_chunks`：在召回结果中包含原始文本块
- `recall_prefer_observations`：为省略该参数的召回调用默认采用 `prefer_observations`
- `recall_max_tokens`：召回结果的 token 上限
- `mcp_enabled_tools`：该库的工具允许列表

---

### delete_bank

永久删除某个记忆库及其全部数据（记忆、文档、实体、心智模型）。

---

### clear_memories

清空某个库中的全部记忆，但不删除该库本身。可选地按事实类型过滤，只清除特定类型的记忆。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `type` | string | 否 | 要清除的事实类型：`world`、`experience` 或 `observation`。未指定时清除全部 |

---

### get_page_tree

以文件夹和页面嵌套树的形式浏览该库的页面。每个页面都会报告 `is_stale`：`false` 表示可以证明它是最新的，`true` 表示自该页面上次刷新以来该库有过写入。

---

### search_pages

按相关性查找页面（在页面名称和内容上做混合 BM25 + 向量检索）。返回排序后的页面，每个附带一段摘要。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `query` | string | 是 | 要搜索的内容 |
| `limit` | integer | 否 | 返回的页面数量上限，1–50（默认：10） |

---

### get_page

把页面作为一份 markdown 文档读取（YAML frontmatter + 综合出的正文）。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `page_id` | string | 是 | 要读取的页面的 ID（一个 `kp-...` 节点 ID） |

---

### create_page_folder

为页面创建一个文件夹。文件夹用于归组页面，本身不承载内容。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `name` | string | 是 | 文件夹名称 |
| `parent_id` | string | 否 | 父文件夹 ID（一个 `kf-...` 节点 ID）。省略则在顶层创建 |

---

### create_page

创建一个页面，一份通过运行 `source_query` 从该库记忆中综合出内容的活文档。内容是异步生成的；请用返回的 `operation_id` 跟踪完成情况。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `name` | string | 是 | 页面名称（在其文件夹内唯一） |
| `source_query` | string | 是 | 该页面所回答的问题，也是它据以重建自己的依据 |
| `parent_id` | string | 否 | 父文件夹 ID（一个 `kf-...` 节点 ID）。省略则在顶层创建 |
| `tags` | array | 否 | 用于限定该页面由哪些记忆构建的标签 |
| `max_tokens` | integer | 否 | 所生成内容的 token 上限（默认：4096） |
| `trigger` | object | 否 | 刷新策略，参见[触发设置](#trigger-settings)。省略的字段保持页面默认值：`delta`，即每次固化后基于固化的观察重建，并忽略同类页面 |
| `refresh_after_consolidation` | boolean | 否 | `trigger.refresh_after_consolidation` 的旧版简写 |

设置 `trigger.refresh_cron` 可以让页面从固化驱动的重建转为固定的 UTC 计划
，两者互斥，因此 cron 会清除自动刷新，同时不影响页面的 `mode` 和 `fact_types`。

---

### update_page_node

重命名或移动文件夹/页面，并/或更新页面的选项。只有你传入的参数会被更改。更改 `source_query` 会安排一次异步刷新，使页面依据新问题重建。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `node_id` | string | 是 | 要更新的文件夹（`kf-...`）或页面（`kp-...`） |
| `name` | string | 否 | 节点的新名称 |
| `parent_id` | string | 否 | 要把节点移入的文件夹 ID，或 `"root"` 表示移到顶层 |
| `source_query` | string | 否 | 仅页面，该页面所回答的新问题 |
| `tags` | array | 否 | 仅页面，替换用的标签列表（传 `[]` 表示清空） |
| `max_tokens` | integer | 否 | 仅页面，所生成内容的新 token 上限 |
| `trigger` | object | 否 | 仅页面，要更改的刷新策略字段；参见[触发设置](#trigger-settings)。这是一个补丁：省略的字段保持当前取值 |
| `refresh_after_consolidation` | boolean | 否 | 仅页面，`trigger.refresh_after_consolidation` 的旧版简写 |

---

### delete_page_node

删除一个文件夹或页面及其整个子树。每个被删除的页面都会带走它背后的心智模型。

| 参数 | 类型 | 必需 | 说明 |
|-----------|------|----------|-------------|
| `node_id` | string | 是 | 要删除的文件夹（`kf-...`）或页面（`kp-...`） |

:::note
导出页面刻意不作为 MCP 工具，它会把整个库作为一个 markdown 包返回。请改用
HTTP 端点 `GET /v1/default/banks/{bank_id}/pages/export`。
:::

---

## 知识库工具

这些工具作用于[知识库](./knowledge-banks)，并以与其 HTTP API 相同的 JSON 作答。
连接到 `/mcp/kb/{bank_id}/` 可使用某一个知识库，或连接到 `/mcp/`（此时每个工具都接受
可选的 `bank_id`）。身份认证和操作校验器的适用方式与 HTTP API 相同。当
`HINDSIGHT_API_ENABLE_KB` 关闭时，这些工具会被隐藏。

| 工具 | 作用 |
|------|--------------|
| `list_knowledge_banks` | 列出知识库，最新的排在最前（`query`、`limit`、`offset`）。仅多库模式 |
| `create_knowledge_bank` | 创建知识库，若已存在则返回它（`bank_id`）。仅多库模式 |
| `get_knowledge_bank` | 按状态和媒体类型统计文档数和段落数 |
| `delete_knowledge_bank` | 删除该库及其中的每一份文档 |
| `search_knowledge_bank` | 按含义查找段落（`query`、`max_tokens`、`budget`、`tags`、`tags_match`、`tag_groups`、`document_ids`、`media_types`、`enable_reranking`） |
| `ingest_knowledge_text` | 添加一份文本或 markdown 文档，待其可被检索后返回（`text`、`document_id`、`filename`、`tags`、`strategy`） |
| `list_knowledge_documents` | 列出文档（`q`、`status`、`media_type`、`tags`、`limit`、`offset`） |
| `get_knowledge_document` | 一份文档及其全部段落（`document_id`） |
| `delete_knowledge_document` | 删除一份文档、它的段落和它的文件（`document_id`） |
| `list_knowledge_tags` | 该库文档上的标签，使用最多的排在最前（`q`、`limit`、`offset`） |

:::note
上传文件、下载文档的文件或段落的媒体、按图片或视频检索、检索追踪以及按库的
摄取设置都仅限 HTTP：请使用[知识库 API](./api/knowledge-banks)。
:::

---

## 与 AI 助手的集成

MCP 服务器可以与任何兼容 MCP 的 AI 助手一起使用。Claude Code 和 Claude Desktop
的配置示例请参见上文的[身份认证](#authentication)一节。

每个用户都可以有自己的配置，指向他的个人记忆库，方式有两种：
- 使用库专属的 URL 路径，例如 `/mcp/alice/`（推荐）
- 使用 `X-Bank-Id` 请求头
