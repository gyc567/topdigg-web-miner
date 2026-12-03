> 原文：https://github.com/hindsightai/hindsight/blob/main/README.md ｜ 译自英文原文，仅供中文读者参考，权威版本以英文原文为准

<div align="center">

![Hindsight Banner](./hindsight-docs/static/img/hindsight-github-banner.png)

[Documentation](https://hindsight.ai/oss) • [Integrations](https://hindsight.ai/oss/integrations) • [Cookbook](https://hindsight.ai/oss/cookbook) • [Benchmarks](https://benchmarks.hindsight.ai/) • [Paper](https://arxiv.org/abs/2512.12818) • [Hindsight Cloud](https://ui.hindsight.ai)

[![Release](https://github.com/hindsightai/hindsight/actions/workflows/release.yml/badge.svg)](https://github.com/hindsightai/hindsight/actions/workflows/release.yml)
[![Version](https://img.shields.io/pypi/v/hindsight-api?logo=python&logoColor=white&label=version&color=blue)](https://pypi.org/project/hindsight-api/)
[![PyPI Downloads](https://img.shields.io/pypi/dm/hindsight-client?logo=pypi&logoColor=white&label=PyPI&color=blue)](https://pypi.org/project/hindsight-client/)
[![NPM Downloads](https://img.shields.io/npm/dm/%40vectorize-io%2Fhindsight-client?logo=npm&logoColor=white&label=NPM&color=blue)](https://www.npmjs.com/package/@vectorize-io/hindsight-client)
[![Slack Community](https://img.shields.io/badge/Slack-Join%20Community-4A154B?logo=slack)](https://hindsight.ai/slack)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
<br/>
<p align="center">
 <a href="https://www.star-history.com/hindsightai/hindsight"><img src="https://api.star-history.com/badge?repo=hindsightai/hindsight&type=rank" alt="Star History Rank" /> <img src="https://api.star-history.com/badge?repo=hindsightai/hindsight&type=trending" alt="GitHub Trending Repository of the Day" /></a>
</p>

</div>

---

## 什么是 Hindsight？

Hindsight™ 是一个智能体记忆系统，目标是打造能够随时间持续学习的、更聪明的智能体。大多数智能体记忆系统侧重于回溯对话历史。Hindsight 关注的是打造会学习的智能体，而不只是会记忆的智能体。

<video src="https://github.com/user-attachments/assets/48eb6efa-01b9-48eb-8ca4-8ef27ead2059" controls></video>

它消除了 RAG 和知识图谱等替代技术固有的缺陷，在长期记忆任务上交付了当前最先进（SOTA）的性能。

> 🆕 **[Vectorize 现已更名为 Hindsight AI](https://hindsight.ai/blog/vectorize-is-now-hindsight-ai)**：Hindsight 背后的公司现在以该名称对外运营，官网在 [hindsight.ai](https://hindsight.ai)。该项目继续采用 MIT 许可证，仓库地址迁至 [github.com/hindsightai](https://github.com/hindsightai)。[阅读公告 →](https://hindsight.ai/blog/vectorize-is-now-hindsight-ai)

**目录**

- [记忆性能与准确率](#记忆性能与准确率)
- [快速开始](#快速开始) — [启动服务](#1-启动一个服务) · [连接客户端](#2-连接一个客户端) · [平台支持](#支持的平台) · [嵌入式](#python-嵌入式无需启动服务)
- [把 Hindsight 接入你的智能体](#把-hindsight-接入你的智能体) — [LLM 封装](#llm-封装仅需-2-行代码) · [集成](#集成) · [编码智能体](#编码智能体) · [MCP](#mcp-服务)
- [核心概念](#核心概念) — [记忆类型](#记忆类型) · [retain / recall / reflect](#三种操作) · [观察](#观察) · [心智模型与页面](#心智模型与页面) · [决策模型](#决策模型) · [记忆库](#记忆库)
- [使用场景](#使用场景)
- [生产环境部署](#生产环境部署)
- [资源](#资源)

---

## 记忆性能与准确率

根据基准测试表现，Hindsight 是有史以来测试过的最准确的智能体记忆系统。它在 LongMemEval 基准上取得了当前最先进（SOTA）的表现，该基准被广泛用于评估各种对话式 AI 场景下的记忆系统性能。截至 2026 年一月，Hindsight 及其他智能体记忆方案的公开表现如下：

![Overview](./hindsight-docs/static/img/hindsight-benchmarks.png)

> 实时、持续更新的结果，包括分模型准确率、延迟和成本，发布在 [benchmarks.hindsight.ai](https://benchmarks.hindsight.ai/)。

Hindsight 的基准测试表现已由弗吉尼亚理工大学 [Sanghani 人工智能与数据分析中心](https://sanghani.cs.vt.edu/) 以及《华盛顿邮报》的研究合作方独立复现。其他分数由软件厂商自行报告。

Hindsight 已在财富 500 强企业的生产环境中使用，也被越来越多的 AI 初创公司采用。

---

> 🤖 **正在使用编码智能体？** 安装 Hindsight 文档技能，即可在写代码时即时查阅文档：
> ```bash
> npx skills add https://github.com/hindsightai/hindsight --skill hindsight-docs
> ```
> 可与 Claude Code、Cursor 以及其他 AI 编程助手配合使用。

---

## 快速开始

### 1. 启动一个服务

#### Docker（推荐）

```bash
export OPENAI_API_KEY=sk-xxx

docker run -it --pull always --name hindsight --restart unless-stopped -p 8888:8888 -p 9999:9999 \
  -e HINDSIGHT_API_LLM_API_KEY=$OPENAI_API_KEY \
  -v hindsight-data:/home/hindsight/.pg0 \
  images.hindsight.ai/hindsight:latest
```

>API: http://localhost:8888
>UI: http://localhost:9999

Hindsight 通过 `HINDSIGHT_API_LLM_PROVIDER` 支持 **25+ 家 LLM 提供商**：托管服务（`openai`、`anthropic`、`gemini`、`groq`、`bedrock`、`vertexai`、`minimax`、`deepseek`、`atlas`、`meta` 等）、完全本地部署（`ollama`、`lmstudio`、`llamacpp`）、任意兼容 OpenAI 的接口，以及能触达其余各家的网关（`litellm`、`litellmrouter`）。已有的订阅也能直接用：`openai-codex`（ChatGPT Plus/Pro）、`claude-code`（Claude Pro/Max）、`cursor`（Cursor）和 `github-copilot`（GitHub Copilot）无需 API key。参见[支持的模型](https://hindsight.ai/oss/developer/models)。

#### Docker（外接 PostgreSQL）

```bash
export OPENAI_API_KEY=sk-xxx
export HINDSIGHT_DB_PASSWORD=choose-a-password
cd docker/docker-compose
docker compose up
```

> 企业部署同样支持 Oracle AI Database，功能完全对等。详情参见[存储文档](https://hindsight.ai/oss/developer/storage)。

#### 裸机安装（pip）

```bash
pip install hindsight-api
export HINDSIGHT_API_LLM_API_KEY=sk-xxx

hindsight-api
```

#### Kubernetes（Helm）

```bash
helm install hindsight oci://images.hindsight.ai/charts/hindsight \
  --set api.llm.provider=openai \
  --set api.llm.apiKey=sk-xxx \
  --set postgresql.enabled=true
```

#### 托管服务（无需自建服务）

[Hindsight Cloud](https://hindsight.ai/pricing) 是托管选项：提供可自动扩缩容的托管基础设施，外加仪表盘、备份、团队协作和 99.9% 的可用性 SLA。按用量计费，赠送起步额度，没有固定的月费或按席位收费。把任意客户端指向 `https://api.hindsight.ai` 并带上你的 API key，即可完全跳过部署。

[对比自托管、Cloud 与 Enterprise →](https://hindsight.ai/pricing) · [注册 →](https://ui.hindsight.ai)

包括 Windows 和气隙隔离环境在内的所有选项，都收录在[安装指南](https://hindsight.ai/oss/developer/installation)中。

### 2. 连接一个客户端

```bash
pip install hindsight-client -U                                  # Python
npm install @vectorize-io/hindsight-client                        # Node.js / TypeScript
go get github.com/vectorize-io/hindsight/hindsight-clients/go     # Go
curl -fsSL https://hindsight.ai/get-cli | bash          # CLI
```

#### Python

```python
from hindsight_client import Hindsight

client = Hindsight(base_url="http://localhost:8888")

# Retain: Store information
client.retain(bank_id="my-bank", content="Alice works at Google as a software engineer")

# Recall: Search memories
client.recall(bank_id="my-bank", query="What does Alice do?")

# Reflect: Generate disposition-aware response
client.reflect(bank_id="my-bank", query="Tell me about Alice")
```

#### Node.js / TypeScript

```javascript
const { HindsightClient } = require('@vectorize-io/hindsight-client');

const main = async () => {
  const client = new HindsightClient({ baseUrl: 'http://localhost:8888' });

  await client.retain('my-bank', 'Alice loves hiking in Yosemite');

  const results = await client.recall('my-bank', 'What does Alice like?');
  console.log(results);
}

main();
```

完整参考：[Python](https://hindsight.ai/oss/sdks/python) · [Node.js](https://hindsight.ai/oss/sdks/nodejs) · [Go](https://hindsight.ai/oss/sdks/go) · [CLI](https://hindsight.ai/oss/sdks/cli) · [REST API](https://hindsight.ai/oss/api-reference)

### 支持的平台

| 平台 | Docker | 裸机（pip） | 嵌入式数据库（pg0） |
|----------|--------|------------------|--------------------|
| **Linux**（x86_64、ARM64） | ✅ | ✅ | ✅ |
| **macOS**（Apple Silicon / arm64） | ✅ | ✅ | ✅ |
| **macOS**（Intel / x86_64） | ✅ | ⚠️ | ✅ |
| **Windows**（x86_64） | ✅ | ✅ | ✅ |

⚠️ Intel Mac：请使用 `hindsight-all-slim`，详情参见[安装指南](https://hindsight.ai/oss/developer/installation#supported-platforms)。

### Python 嵌入式（无需启动服务）

```bash
pip install hindsight-all -U
```

在 Intel（x86_64）Mac 上，请改用 `hindsight-all-slim`，参见[支持的平台](#支持的平台)。

```python
import os
from hindsight import HindsightServer, HindsightClient

with HindsightServer(
    llm_provider="openai",
    llm_model="gpt-5-mini",
    llm_api_key=os.environ["OPENAI_API_KEY"]
) as server:
    client = HindsightClient(base_url=server.url)
    client.retain(bank_id="my-bank", content="Alice works at Google")
    results = client.recall(bank_id="my-bank", query="Where does Alice work?")
```

同时也提供[等价的 Node.js 实现](https://hindsight.ai/oss/sdks/hindsight-all-npm)和[守护进程 CLI](https://hindsight.ai/oss/sdks/embed)。

---

## 把 Hindsight 接入你的智能体

### LLM 封装（仅需 2 行代码）

给现有智能体加上记忆的最简单方式是 LLM 封装。把你的 LLM 客户端换成封装后的版本即可，此后每次调用都会自动存储和检索记忆，代码其余部分无需任何改动。

```bash
pip install hindsight-litellm
```

```python
from openai import OpenAI
from hindsight_litellm import wrap_openai

# Wrap your existing LLM client and you're done.
# Defaults to Hindsight Cloud; pass hindsight_api_url for a self-hosted server.
client = wrap_openai(
    OpenAI(),
    bank_id="user-123",
    hindsight_api_url="http://localhost:8888",
)

# Hindsight recalls relevant memories before the call
# and retains the conversation after it.
response = client.chat.completions.create(
    model="gpt-5-mini",
    messages=[{"role": "user", "content": "What do you know about me?"}],
)
```

`wrap_anthropic()` 为 Anthropic SDK 提供同样能力，且每一项设置，包括记忆库、检索预算、事实类型、以 reflect 替代 recall，都可以按次调用通过 `hindsight_*` 关键字参数覆盖。底层是 LiteLLM，因此同一套集成覆盖 **100+ 个模型**。参见 [LiteLLM 集成](https://hindsight.ai/oss/sdks/integrations/litellm)。

如果你需要显式控制记忆在*何时*被存储和检索，请直接使用 [SDK 或 REST API](#2-连接一个客户端)。

### 集成

**60+ 项集成**，其中大多数无需改动任何代码。

| | |
|---|---|
| **编码智能体** | [Claude Code](https://hindsight.ai/oss/sdks/integrations/claude-code) · [Codex](https://hindsight.ai/oss/sdks/integrations/codex) · [Cursor](https://hindsight.ai/oss/sdks/integrations/cursor) · [GitHub Copilot](https://hindsight.ai/oss/sdks/integrations/github-copilot) · [opencode](https://hindsight.ai/oss/sdks/integrations/opencode) · [Cline](https://hindsight.ai/oss/sdks/integrations/cline) · [Aider](https://hindsight.ai/oss/sdks/integrations/aider) · [Zed](https://hindsight.ai/oss/sdks/integrations/zed) · [Continue](https://hindsight.ai/oss/sdks/integrations/continue) · [Roo Code](https://hindsight.ai/oss/sdks/integrations/roo-code) · [OpenHands](https://hindsight.ai/oss/sdks/integrations/openhands) |
| **智能体框架** | [LangGraph / LangChain](https://hindsight.ai/oss/sdks/integrations/langgraph) · [LlamaIndex](https://hindsight.ai/oss/sdks/integrations/llamaindex) · [CrewAI](https://hindsight.ai/oss/sdks/integrations/crewai) · [Pydantic AI](https://hindsight.ai/oss/sdks/integrations/pydantic-ai) · [OpenAI Agents SDK](https://hindsight.ai/oss/sdks/integrations/openai-agents) · [Google ADK](https://hindsight.ai/oss/sdks/integrations/google-adk) · [Agno](https://hindsight.ai/oss/sdks/integrations/agno) · [Strands](https://hindsight.ai/oss/sdks/integrations/strands) · [AutoGen](https://hindsight.ai/oss/sdks/integrations/autogen) · [Microsoft Agent Framework](https://hindsight.ai/oss/sdks/integrations/agent-framework) · [Vercel AI SDK](https://hindsight.ai/oss/sdks/integrations/ai-sdk) · [Haystack](https://hindsight.ai/oss/sdks/integrations/haystack) |
| **无代码 / 低代码** | [n8n](https://hindsight.ai/oss/sdks/integrations/n8n) · [Zapier](https://hindsight.ai/oss/sdks/integrations/zapier) · [Dify](https://hindsight.ai/oss/sdks/integrations/dify) · [Flowise](https://hindsight.ai/oss/sdks/integrations/flowise) |
| **应用与工具** | [ChatGPT](https://hindsight.ai/oss/sdks/integrations/chatgpt) · [Perplexity](https://hindsight.ai/oss/sdks/integrations/perplexity) · [Obsidian](https://hindsight.ai/oss/sdks/integrations/obsidian) · [Pipecat](https://hindsight.ai/oss/sdks/integrations/pipecat) · [Vapi](https://hindsight.ai/oss/sdks/integrations/vapi) |

👉 [**浏览全部集成**](https://hindsight.ai/oss/integrations)

### 编码智能体

一个软件包就能为命令行编码智能体提供长期的项目记忆：基于 git 历史和过往会话自动构建的按仓库记忆库，在智能体开始工作时注入其中，外加覆盖架构、规范和进行中工作的精选页面。

```bash
npx @vectorize-io/hindsight-coding-agents install all          # every detected agent, wired natively
npx @vectorize-io/hindsight-coding-agents install claude-code  # or just one
```

支持 Claude Code、Codex CLI、Cursor CLI、GitHub Copilot CLI、opencode、Kilo CLI、Cline CLI、Antigravity CLI、Devin CLI、pi、Prime Agent、Grok Build 和 DeepSeek Harness。数据摄取是自动完成的，没有额外的初始化命令。参见[编码智能体集成](https://hindsight.ai/oss/sdks/integrations/coding-agents)。

### MCP 服务

每个服务都内置了 [Model Context Protocol](https://modelcontextprotocol.io/) 端点，每个记忆库一个，默认启用：

```
http://localhost:8888/mcp/{bank_id}/
```

把任意 MCP 客户端指向它，即可把 retain、recall 和 reflect 暴露为工具。参见 [MCP 服务文档](https://hindsight.ai/oss/developer/mcp-server)。

---

## 核心概念

![Overview](./hindsight-docs/static/img/hindsight-overview.webp)

### 记忆类型

大多数智能体记忆实现依赖基础的向量检索，有时也会用知识图谱。Hindsight 采用仿生数据结构来组织智能体记忆，更贴近人类记忆的工作方式：

- **世界事实**：关于世界的事实（"The stove gets hot"）
- **经历**：智能体自身的经历（"I touched the stove and it really hurt"）
- **观察**：由大量记忆沉淀而成、有证据支撑的信念
- **心智模型**：从观察和事实中综合出的、对智能体所处世界的习得性理解

记忆存放在**记忆库**中。记忆被加入时，会被推入世界事实或经历这两条通路之一，然后表示为实体、关系和时间序列的组合，并配以稀疏/稠密向量表示，以辅助后续检索。

### 三种操作

#### Retain

`retain` 操作用于把新记忆推入 Hindsight。它告诉 Hindsight，把你传入的内容作为输入予以*保留*。

```python
client.retain(
    bank_id="my-bank",
    content="Alice got promoted to senior engineer",
    context="career update",
    timestamp="2025-06-15T10:00:00Z",
)
```

在底层，retain 会用一个 LLM 抽取关键事实、时间信息、实体和关系，并经过一道归一化流程，把抽取出的数据转换为规范实体、时间序列和搜索索引，并附带元数据。这些表示构成了 recall 和 reflect 操作中精确记忆检索的通路。

<video src="https://github.com/user-attachments/assets/0555177d-6635-467d-97cb-9dcddb999b15" controls muted></video>

[Retain 文档 →](https://hindsight.ai/oss/developer/retain)

#### Recall

recall 操作用于检索记忆。这些记忆可以来自任意一种记忆类型（世界事实、经历等）。

```python
client.recall(bank_id="my-bank", query="What does Alice do?")
client.recall(bank_id="my-bank", query="What happened in June?")   # temporal
```

Recall 并行执行 4 种检索策略：
- 语义：向量相似度
- 关键词：BM25 精确匹配
- 图谱：实体/时间/因果关联
- 时间：时间范围过滤

<video src="https://github.com/user-attachments/assets/1c02eac8-1c5a-4e42-9a00-7201d44975a0" controls muted></video>

各个结果会被合并，使用倒数排名融合（reciprocal rank fusion）和交叉编码器重排模型按相关性排序，然后按需裁剪以适配 token 上限。

[Recall 文档 →](https://hindsight.ai/oss/developer/retrieval)

#### Reflect

reflect 操作对已有记忆做更深入的分析。这让智能体能够在记忆之间建立新的联系，形成对其所处世界更完整的理解，或者回答那些需要深度思考而非简单查询的问题。

```python
client.reflect(bank_id="my-bank", query="What should I know about Alice?")
```

例如，reflect 支持以下使用场景：

- **AI 项目经理**反思某个项目上有哪些风险需要缓解。
- **销售智能体**反思为什么某些外联消息得到了回复，而另一些没有。
- **客服智能体**反思在哪些场景下客户提出了当前产品文档无法回答的问题。

<video src="https://github.com/user-attachments/assets/1dd8aa20-5ad0-4536-823e-0fadf8051d57" controls muted></video>

[Reflect 文档 →](https://hindsight.ai/oss/developer/reflect)

### 观察

被保留的事实不会一直停留在一堆平铺的条目中。在后台，Hindsight 会把相关事实整合为**观察**，即记忆库随时间积累起来的、去重后的信念。每条观察都会保留其支撑证据，包括精确引用和一个佐证计数；当新证据到来时，观察会被*精炼*而不是被覆盖，因此新信息会强化、削弱或扩展既有信念，而不是悄无声息地把它替换掉。

[观察文档 →](https://hindsight.ai/oss/developer/observations)

### 心智模型与页面

**心智模型**是针对某个记忆库某个问题的常驻答案（"What are this user's preferences?"）。你只需定义一次问题，Hindsight 会写出答案、存储它，并在记忆库学到更多东西时于后台重写。读取心智模型只是一次数据库读取，无需检索，无需调用 LLM，因此智能体可以带着一页已经定论的知识启动，而不必每个会话都重新发现一遍。

**页面**是隐藏了实现细节的心智模型：记忆库为自己撰写的活文档，像 wiki 一样按文件夹组织，可搜索，并且可以投影到磁盘上成为普通的 markdown 文件。你只需提供名称和问题，其余决策都有默认值，且都可以覆盖。

[心智模型 →](https://hindsight.ai/oss/developer/mental-models) · [页面 →](https://hindsight.ai/oss/developer/pages)

### 决策模型

记忆系统在存储与检索之间所做的大多数事情，本质上都是些小判断：这个事实是不是新的，这些记忆里哪几条与问题相关，这条能不能改变某个页面。**决策模型**直接给出这些判断的答案，输出的是带类型的答案而不是需要解析的文本，因此 Hindsight 送给你的 LLM 的这类内容要少得多。启用之后，recall、整合、reflect 和页面都会使用它。

| 模型 | 作用 | 规模 | 许可证 |
|---|---|---|---|
| [`hs-decide-1-flash`](https://huggingface.co/hindsight-ai/hs-decide-1-flash) | 决策模型：recall、整合、reflect 和页面内部的那些判断 | 0.8B | Apache 2.0 |
| [`hs-rerank-1`](https://huggingface.co/hindsight-ai/hs-rerank-1) | 重排模型：按相关性对检索到的记忆排序 | 114M | MIT |
| [`hs-embed-1`](https://huggingface.co/hindsight-ai/hs-embed-1) | 嵌入模型：用于检索的 384 维向量 | 112M | MIT |

三者均支持八种语言。你可以自行运行它们，也可以使用 Hindsight Inference 上的托管版本：

```bash
hindsight-admin cloud login
export HINDSIGHT_API_DECISION_MODEL_PROVIDER=hindsight
```

[决策模型文档 →](https://hindsight.ai/oss/developer/decision-models) · [发布文章 →](https://hindsight.ai/oss/blog/2026/11/03/hindsight-models)

### 记忆库

**记忆库**是一个隔离的记忆存储，相当于给某个用户、智能体或项目各自一个"大脑"。隔离是严格的：不会跨库泄漏。记忆库携带背景上下文和**倾向特质**（怀疑倾向、字面倾向、同理心），会影响 reflect 如何基于记忆进行推理，也可以通过声明式的[记忆库模板](https://hindsight.ai/oss/developer/api/bank-templates)来创建。

另外还有两点值得知道：

- **默认多语言。** 输入语言会被识别并端到端保留，事实保持原始语言，实体保持其原生文字（张伟仍然是张伟，而不是 "Zhang Wei"）。[文档 →](https://hindsight.ai/oss/developer/multilingual)
- **记忆防御。** 一项按记忆库可选启用的策略，会针对 45 种模式扫描每一次 retain 中的密钥和 PII，要么把命中内容脱敏（`[REDACTED:github_token]`），要么在入库前直接拦截该条目。[文档 →](https://hindsight.ai/oss/developer/memory-defense)

---

## 使用场景

Hindsight 既支持对话式 AI 智能体，也支持那些注定要自主执行任务的智能体。Hindsight 的理想用例，是那些需要混合上述多种能力的智能体，例如需要处理开放式任务、能根据用户反馈调整行为、并能学会执行复杂任务以在接近人类工作水平的程度上实现自动化的 AI 员工。Hindsight 也可以用在诸如 n8n 等工具搭建的简单 AI 工作流中，但对这些应用来说可能过重了。

### 按用户划分的记忆与对话历史

Hindsight 最容易上手的用例之一，是通过存储和检索与单个用户关联的记忆，来实现 AI 聊天机器人和其他对话式智能体的个性化。

这一用例的需求通常大致如下：

![Per-User Memories](./hindsight-docs/static/img/per-user-memory-requirements.png)

<video src="https://github.com/user-attachments/assets/4805e8e1-e7d1-47c6-a4f8-2344a5ec8906" controls></video>

在 Hindsight 中满足这些需求并不复杂。当新的用户输入和工具调用通过 retain 操作被摄取进来时，可以用自定义元数据来丰富这些新记忆。元数据提供了一条方便的途径，把需要限制给特定用户的记忆隔离开来。一旦这些内容送入 retain 操作，之后在检索相关记忆时，任何原始记忆和生成的心智模型都可以被过滤掉。

![Per-User Memories](./hindsight-docs/static/img/per-user-memory-howto.png)

更多模式见 [Cookbook](https://hindsight.ai/oss/cookbook) 和 [最佳实践](https://hindsight.ai/oss/best-practices)。

---

## 生产环境部署

| | |
|---|---|
| **存储** | PostgreSQL + pgvector，或功能完全对等的 Oracle AI Database 23ai ： [存储](https://hindsight.ai/oss/developer/storage) |
| **配置** | 分层结构：全局环境变量 → 按租户 → 按记忆库 ： [配置](https://hindsight.ai/oss/developer/configuration) |
| **监控** | 针对 LLM 调用、token 和延迟的 Prometheus 指标与仪表盘 ： [监控](https://hindsight.ai/oss/developer/monitoring) |
| **运维** | 用于迁移、记忆库修复和卡住操作的管理员 CLI ： [管理员 CLI](https://hindsight.ai/oss/developer/admin-cli) |
| **事件** | 针对 retain、整合和刷新生命周期事件的 Webhook ： [Webhooks](https://hindsight.ai/oss/developer/api/webhooks) |
| **可扩展性** | 租户、认证和存储扩展点 ： [扩展](https://hindsight.ai/oss/developer/extensions) |
| **托管** | 用 [Hindsight Cloud](https://hindsight.ai/pricing) 省去这一切 ： 托管、按用量计费、99.9% 可用性 SLA |

---

## 资源

**文档：**
- [文档首页](https://hindsight.ai/oss) · [FAQ](https://hindsight.ai/oss/faq) · [最佳实践](https://hindsight.ai/oss/best-practices) · [Cookbook](https://hindsight.ai/oss/cookbook) · [博客](https://hindsight.ai/oss/blog)
- [论文](https://arxiv.org/abs/2512.12818) · [基准测试](https://benchmarks.hindsight.ai/) · [RAG 与记忆之别](https://hindsight.ai/oss/developer/rag-vs-hindsight)

**客户端：**
- [Python](https://hindsight.ai/oss/sdks/python) · [Node.js](https://hindsight.ai/oss/sdks/nodejs) · [Go](https://hindsight.ai/oss/sdks/go) · [CLI](https://hindsight.ai/oss/sdks/cli) · [REST API](https://hindsight.ai/oss/api-reference)

**社区：**
- [Slack](https://hindsight.ai/slack)
- [GitHub Issues](https://github.com/hindsightai/hindsight/issues)

---

## Star History

[![Star History Chart](https://api.star-history.com/chart?repos=hindsightai/hindsight&type=date&legend=top-left)](https://www.star-history.com/?repos=hindsightai%2Fhindsight&type=date&legend=top-left)

---

## 贡献指南

参见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 许可证

MIT，参见 [LICENSE](./LICENSE)

---

由 [Hindsight AI](https://hindsight.ai) 构建 <img src="https://umami-pixel.chris-latimer.workers.dev/?id=a8b043e6-6964-454d-80df-69b69d3f0d50&host=github.com&url=/vectorize-io/hindsight" width="1" height="1" alt="" />

