---
title: "64K 星的 Hindsight：你的 AI 员工终于不用每天重新认识你了"
date: "2026-12-03"
description: "Hindsight 开源了 6.4 万星的智能体记忆系统，把记忆拆成四层并区分证据与推断，用 0.8B 判断模型省下 40% 大模型调用。本文含项目说明、核心思想、设计哲学、完整教程、六个观点和必须知道的坑。"
author: "瑞哥观势"
tags:
  - AI安全
  - 人工智能
  - 开源项目
  - AI趋势
  - 降本增效
  - 科技战略
categories:
  - 产业趋势
keywords:
  - "Hindsight"
  - "智能体记忆"
  - "RAG 对比"
  - "记忆系统"
  - "决策模型"
  - "开源项目分析"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---
# 64K 星的 Hindsight：你的 AI 员工终于不用每天重新认识你了

## 结论先行

一个 6.4 万星的开源项目，正在把「AI 智能体的记忆」从堆向量库的中间件，做成一套真正的基础设施。

Hindsight 是 Vectorize AI（现已改名 Hindsight AI）开源的智能体记忆系统，MIT 协议，2025 年 10 月底建仓，到 2026 年 12 月已经积累了 6.4 万星、7400 多个 fork、289 位贡献者。

它跟市面上的记忆系统最大的区别，是把「记忆」拆成了四层，并且明确区分了**证据**和**推断**。

对应到你的生意上，这三件事最值钱：

• **成本塌了。** 支撑这套记忆体系的三个小模型分别是 0.8B 的判断模型、114M 的重排模型、112M 的嵌入模型。不是拿最贵的大模型去存记忆，是用小模型做判断，让大模型只做它该做的事。

• **护城河从模型搬到数据。** 智能体的记性如果建立在你的客户历史、你的话术、你的踩坑记录上，那这部分积累别人抄不走。

• **但有个坑必须现在就知道。** 默认配置下，它的 MCP 记忆接口是**不鉴权**的，敏感信息脱敏功能（Memory Defense）也是**默认关闭**且**不追溯**的。你往里面灌客户数据之前，这两件事必须先关掉。

下面的内容包含完整的项目说明、核心思想、设计哲学、可跑起来的详细教程，以及我归纳出来的观点和必须知道的坑。

---

## 一、项目说明：它到底交付了什么

### 1.1 它是什么

Hindsight 是一个智能体记忆系统，官方文档站是 hindsight.ai/oss，论文在 arXiv 上编号 2512.12818，标题叫《Hindsight is 20/20: Building Agent Memory that Retains, Recalls, and Reflects》。

作者自己把论文摘要里的对比说得很清楚：当前这一代记忆系统把记忆当成一层外挂，从对话里抽取零散片段，存进向量库或者图数据库，再把 top-k 塞进一个本来无状态的模型的提示词里。这种做法能改善个性化，但有三个硬伤：

• **证据和推断混在一起。** 你分不清哪句是客户真的说过，哪句是模型自己脑补的。

• **长周期组织能力弱。** 记忆堆成一座山，没有结构。

• **解释不了推理过程。** 智能体没法告诉你「我是根据哪几条记忆得出这个结论的」。

Hindsight 的做法是：把记忆当成结构化的、一等的推理基座，组织成**四个逻辑网络**。

### 1.2 四层记忆结构

这是整个项目的骨架，你必须理解这四层，否则后面的 API 看不懂。

| 记忆类型 | 是什么 | 谁生成的 |
|---|---|---|
| 世界事实 (world facts) | 关于世界的客观事实，比如「炉子很烫」 | retain 自动抽取 |
| 经历 (experiences) | 智能体自己的经历，比如「我摸了炉子，真的疼」 | retain 自动抽取 |
| 观察 (observations) | 从多条记忆里固化出来的、有证据支撑的信念 | 整合引擎自动生成 |
| 心智模型 (mental models) | 对某个问题的常驻答案，比如「这个用户的偏好是什么」 | 你定义问题，系统写答案 |

论文摘要里的核心数字：用一个开源的 20B 模型，Hindsight 在长期记忆基准上把整体准确率**从 39% 提到 83.6%**（对比同样骨干的全上下文基线），并且**超过了全上下文的 GPT-4o**。骨干再往上放大，LongMemEval 达到 **91.4%**，LoCoMo 达到 **89.61%**，而此前最强的开源系统是 75.78%。

### 1.3 三个操作

整个系统只有三个核心操作，记住这三个就够用了。

**retain（存）**：把新记忆推进去。

```python
client.retain(
    bank_id="my-bank",
    content="Alice got promoted to senior engineer",
    context="career update",
    timestamp="2025-06-15T10:00:00Z",
)
```

底层用大模型抽取事实、时间数据、实体和因果关系，再经过一层归一化，把抽取结果变成规范化的实体、时间序列和检索索引。

**recall（取）**：检索记忆。

```python
client.recall(bank_id="my-bank", query="What does Alice do?")
client.recall(bank_id="my-bank", query="What happened in June?")   # 时间维度
```

**reflect（想）**：对已有记忆做深度分析，形成新的连接。这不是查询，是推理。

```python
client.reflect(bank_id="my-bank", query="What should I know about Alice?")
```

官方给的三个场景很说明问题：AI 项目经理用它反思项目上有哪些风险要缓解；销售智能体用它分析为什么某些外联消息有回复、某些没有；客服智能体用它找出客户问了哪些现有产品文档没覆盖的问题。

**reflect 的价值在于，它不是查表，是跨记忆建立连接。** 这是从「记忆」跨到「学习」的那道坎。

### 1.4 事实核验

几个数字必须说清楚来源，免得你被销售话术糊弄：

• **6.4 万星、7446 fork、156 个 open issue、289 位贡献者**，来自 GitHub API，仓库 2025-10-30 创建，最近一次推送是 2026-12-03。

• **基准分数**：BEAM 的 10M token 档，Hindsight 64.1%，Honcho 40.6%，LIGHT 26.6%，RAG 基线 24.9%。100K 档是 73.4%，500K 档 71.1%，1M 档 73.9%。

• **谁背书**：Viriginia Tech 的 Sanghani Center for Artificial Intelligence and Data Analytics 和 The Washington Post 独立复现过 Hindsight 的成绩。README 里很诚实地写了「其他厂商的分数是自报的」。这一点态度比分数本身更值得信任。

• **代码规模**：仓库共 5649 个文件，其中 2220 个 Python 文件，约 66 万行 Python 代码（不含测试约 35 万行）。

• **集成广度**：49 个现成集成目录，官方客户端覆盖 Python、TypeScript、Rust、Go 四种语言，支持 25 家以上的 LLM 提供商。

---

## 二、核心思想：为什么它跟 RAG 不是一回事

RAG 是什么？把文档切块、嵌入、检索、塞进提示词。Hindsight 的官方对比文档说得很直白。

### 2.1 架构层面的差别

**RAG 的四步**：嵌入查询 → 向量相似度检索 → 返回 top-k 块 → 生成回答。单一检索策略，查询之间无状态。

**Hindsight 的六步**：解析查询（抽取时间表达式和实体）→ 并行执行 4 路检索 → RRF 融合结果 → 交叉编码器重排 → 施加倾向特征 → 生成回答。多路检索策略，跨会话有持久状态。

我读了源码，这 4 路分别是：

• **语义路**：向量相似度

• **关键词路**：BM25 精确匹配

• **图路**：实体、时间、因果链接

• **时间路**：时间范围过滤

### 2.2 融合算法

我读了 `hindsight-api-slim/hindsight_api/engine/search/fusion.py` 里的实现，用的是标准的**倒数排名融合（RRF）**：

```
score(d) = sum_over_lists(1 / (k + rank(d)))
```

默认 k = 60。这是对四个检索臂的结果做排名融合，不是分数加权。这个选择很关键：不同检索臂的分数量纲完全不同（余弦相似度和 BM25 分数没法直接比），只有排名可以融合。

源码里有个细节值得说，它暴露了这个项目被真实用户打磨过。第 11 行开始的 `_merge_retrieval` 函数，注释里写着：

> 每个检索臂都会加载同一行数据，但每个臂只设置自己那一个分数字段。只保留第一个臂的副本会丢掉其余的：一个语义路也找到的事实，会丢掉时间臂的邻近度，导致重排器读到的是中性的 0.5。

这是 issue #6991 的修复。**先取第一个非空字段**。一个细节就能看出维护者是真的在用。

### 2.3 观察：证据可追溯，不覆盖

这是我认为最该学的设计。

被 retain 进来的事实不会一直摊平。整合引擎在后台把相关事实固化成**观察**，每个观察都带着：支撑它的原始记忆（带精确引文）、证据计数（proof_count）、以及变更历史。

关键在于**新证据到来时，观察是被「精化」而不是被「覆盖」**。新信息会加强、削弱或扩展已有信念，而不是悄悄替换掉。这跟大多数记忆系统「后写的覆盖先写的」是两种哲学。

### 2.4 分层检索阶梯

reflect 的检索是分层的，从便宜到贵：

| 层级 | 谁产生 | 粒度 |
|---|---|---|
| 心智模型 | 你显式定义 | 每个问题一份完整文档 |
| 观察 | 整合引擎自动 | 每个事实簇一条信念 |
| 原始事实 | retain 自动 | 每条陈述一个事实 |

每一层都是下面那层的**更便宜、更已定稿**的版本。如果第一步就找到一个新鲜且覆盖了问题的心智模型，reflect 直接用它作答，不再往下钻。

心智模型还有个很实际的性能价值：**读它是一次数据库读取**。没有检索、没有合成、没有大模型调用。智能体启动时加载心智模型，等于开机就有一页已定稿的知识，而不是前几秒在重新发现。

---

## 三、设计哲学：作者在权衡里放弃了什么

这一节是我认为全文最有价值的部分。看一个项目的设计哲学，不是看它加了什么功能，是看它**主动放弃了什么**。

### 3.1 放弃「记忆是一个外挂层」

论文摘要第一句就在挑战这个前提。既然记忆是外挂，那它天然是「抽取片段 → 存储 → top-k 注入」的三段式，这个范式决定了它一定会有证据和推断混在一起的问题。

Hindsight 的选择是把记忆提为一等推理基座。代价是复杂度：你要写数据库迁移，要管整合引擎后台任务，要理解四种记忆类型的语义。**换来的是可解释性和跨会话的学习能力。**

### 3.2 放弃「一个大模型包办所有判断」

memory_engine.py 单文件 25559 行，config.py 6810 行。这么大一块，里面塞的是大量本可以用大模型一句话搞定、但作者选择用小模型或规则来做的判断。

具体做法是**决策模型（decision model）**。

它替代大模型回答的是那类「小判断」：这个事实是不是新的？这几条记忆跟问题相关吗？新证据会不会改变心智模型？

决策模型给的是**带类型的答案，不是待解析的文本**，所以 Hindsight 送给你大模型的东西少了很多。

官方文档给了一个实测数字：配置决策模型后，在整合评估上**大模型调用量减少了约 40%，而通过率不变**。

还有个更细的设计：决策模型**从不写观察的文本**。它只做三件事的判断，这条事实是在复述某个已有观察（那就挂为证据）、这是废话（跳过）、这改变了观察的说法或带来了新东西（才交给大模型）。

回答不一致的、请求失败的，也都交给大模型。**也就是说，决策模型挂了只会损失那点节省，不会造成数据损坏。** 这个降级设计比 40% 那个数字本身更值得抄。

### 3.3 放弃「把记忆翻译成英文」

多语言支持是自动检测输入语言，全链路保持原语言。

文档里给的例子是：张伟就还是张伟，不会变成「Zhang Wei」。事实用原语言抽取，实体用原生文字存储，查询用中文问就用中文答。

这条哲学的实际意义是：你的中文客户对话，记忆里不会留下一层翻译损耗。很多系统把中文客户对话翻成英文再存，语义细节在翻译那一层就掉了。

### 3.4 放弃「让智能体自己选择值得记什么」

记忆里有一层筛选。文档明确写了反面案例：「chatter stores nothing」（闲聊不存）、「a fact said three times is stored once」（同一个事实说三遍只存一次）。

**智能体不是所有对话都要记。** 这一条对做企业落地的人来说是省钱的关键：智能体跑的对话量是天文数字，全存就是全烧钱。

### 3.5 放弃「默认安全」

这条我要专门提出来，因为它跟前面几条相反。

Memory Defense 这个功能用 45 条正则扫描每次 retain，抓密钥、API key、数据库连接串和已知 PII 格式，命中就替换成 `[REDACTED:github_token]` 这样的标记。支持 redact（替换后存储）和 block（整条丢弃）两种动作。

但是：

• 它**默认关闭**，要按 bank 单独开策略。

• 它**只影响之后的 retain**。你在启用策略之前存进去的记忆，不会被回溯扫描。

• MCP 记忆端点**默认无鉴权**，挂在 `/mcp/{bank_id}/` 上。

**这三个默认值，对于要把客户数据放进去的企业，是必须先改的。** 我下面教程里会给出具体的配置。

---

## 四、详细教程：从零跑起来

以下命令与配置都来自仓库的官方文档和源码，逐字给出，不做省略。

### 4.1 环境要求

• Linux（x86_64 / ARM64）、macOS（Apple Silicon）、Windows 都支持

• PostgreSQL 14+，带向量扩展。可选 pgvector（默认）、pgvectorscale、vchord、scann（AlloyDB）

• 用 `HINDSIGHT_API_VECTOR_EXTENSION` 指定扩展

**默认用 pg0**（跑在本地的内嵌 PostgreSQL），开发方便，但**官方明确写了不推荐用于生产**。生产建议外部 PostgreSQL：Supabase、Neon、Azure Database for PostgreSQL 都行。

### 4.2 方式一：Docker 启动（推荐）

```bash
export OPENAI_API_KEY=sk-xxx

docker run -it --pull always --name hindsight --restart unless-stopped \
  -p 8888:8888 -p 9999:9999 \
  -e HINDSIGHT_API_LLM_API_KEY=$OPENAI_API_KEY \
  -v hindsight-data:/home/hindsight/.pg0 \
  images.hindsight.ai/hindsight:latest
```

API 在 `http://localhost:8888`，控制台 UI 在 `http://localhost:9999`。

### 4.3 方式二：外部 PostgreSQL

```bash
export OPENAI_API_KEY=sk-xxx
export HINDSIGHT_DB_PASSWORD=choose-a-password
cd docker/docker-compose
docker compose up
```

### 4.4 方式三：裸机 pip

```bash
pip install hindsight-api
export HINDSIGHT_API_LLM_API_KEY=sk-xxx
hindsight-api
```

### 4.5 方式四：Kubernetes

```bash
helm install hindsight oci://images.hindsight.ai/charts/hindsight \
  --set api.llm.provider=openai \
  --set api.llm.apiKey=sk-xxx \
  --set postgresql.enabled=true
```

### 4.6 装客户端

Python 客户端叫 `hindsight-client`，官方仓库里当前版本是 1.3.1。

```bash
pip install hindsight-client
```

最小可运行示例，三个操作各一行：

```python
from hindsight_client import Hindsight

client = Hindsight(base_url="http://localhost:8888")

# 存
client.retain(bank_id="my-bank", content="Alice works at Google as a software engineer")

# 取
client.recall(bank_id="my-bank", query="What does Alice do?")

# 想
client.reflect(bank_id="my-bank", query="Tell me about Alice")
```

保存成 `quickstart.py` 跑起来，能连上就说明整条链路通了。

### 4.7 挂到你的编码助手上（MCP）

MCP 服务默认开启，每个记忆库一个端点：

```
http://localhost:8888/mcp/{bank_id}/
```

挂到 CC：

```bash
claude mcp add --transport http hindsight http://localhost:8888/mcp \
  --header "Authorization: Bearer your-secret-key" \
  --header "X-Bank-Id: my-bank"
```

**注意这一步必须先做鉴权配置**，否则你的记忆端点是裸奔的：

```bash
export HINDSIGHT_API_MCP_ENABLED=true
export HINDSIGHT_API_TENANT_EXTENSION=hindsight_api.extensions.builtin.tenant:ApiKeyTenantExtension
export HINDSIGHT_API_TENANT_API_KEY=your-secret-key
```

要关掉 MCP 服务：`export HINDSIGHT_API_MCP_ENABLED=false`。

### 4.8 开启敏感信息脱敏（企业必做）

按 bank 配置，在建库时给，或者事后用 `PATCH /v1/{tenant}/banks/{bank_id}/config` 改：

```json
{
  "memory_defense": {
    "enabled": true,
    "rules": [
      { "on": "sensitive_data", "action": "redact" }
    ]
  }
}
```

`action` 有两个取值：

• `redact`：命中片段替换成 `[REDACTED:type]` 标记，存清洗后的版本。

• `block`：含命中的整条丢弃。如果一个 retain 请求里所有条目都被拦，接口返回 `422`。

**再强调一次：策略只对之后的 retain 生效，已有记忆不会被回溯扫描。** 你已经存进去的东西，得自己处理。

### 4.9 开启决策模型（省钱的正确做法）

跑 Hindsight 自己的模型：

```bash
hindsight-admin cloud login
export HINDSIGHT_API_DECISION_MODEL_PROVIDER=hindsight
```

或者只给某一个库关掉：

```bash
export HINDSIGHT_API_CONSOLIDATION_DECISION_MODEL_PROVIDER=none
```

### 4.10 调整智能体的「性格」

记忆库带三个倾向特征，会影响 reflect 的推理方式：

```bash
export HINDSIGHT_API_DISPOSITION_SKEPTICISM=...
export HINDSIGHT_API_DISPOSITION_LITERALISM=...
export HINDSIGHT_API_DISPOSITION_EMPATHY=...
```

### 4.11 Intel Mac 的特殊处理

这条坑很实在，值得单独说。PyTorch 在 2.2.2 之后不再发布 Intel Mac 构建，而 Hindsight 需要更新的版本，所以完整包在 Intel Mac 上装不上。**而且 pip 会静默回溯到几个月前的版本**，不报错，这种坑最耗人时间。

解法是用 slim 包加 ONNX：

```bash
python3.13 -m venv ~/.hindsight/venv
~/.hindsight/venv/bin/pip install "hindsight-api-slim[local-onnx,embedded-db]" flashrank hindsight-embed

export HINDSIGHT_API_EMBEDDINGS_PROVIDER=onnx
export HINDSIGHT_API_RERANKER_PROVIDER=flashrank

~/.hindsight/venv/bin/hindsight-api
```

ONNX Runtime 最后一个 Intel Mac 构建是 1.23.2，支持 Python 3.10 到 3.13，所以**必须用 Python 3.13 或更低**。3.14 上只能用托管的提供商。

### 4.12 中文使用注意

多语言是自动的，你不需要为中文做任何额外配置。直接用中文 retain：

```python
client.retain(
    bank_id="my-bank",
    content="张伟是公司的技术负责人，他负责的海外项目下个月上线。",
)
```

存进去之后，实体保持「张伟」，不是「Zhang Wei」。用中文 recall 得到的也是中文。

---

## 五、归纳总结的观点

以下是我读完代码和文档后的判断，不是官方说法。

### 观点一：真正的分水岭不是模型能力，是「记性」

过去两年 AI 应用的竞争焦点全在模型能力和提示词技巧上。但当基础模型的能力差距在收窄，**差距就会转移到「谁更懂这家公司的具体业务」**上。

而「更懂」这件事，载体只能是记忆。

这跟你做电商、做 SaaS、做投顾的逻辑是同一个：**同样用大模型，你的客户数据和你的服务过程数据是你的，别人拿不走。** Hindsight 把这件事的产品化做到了可以自己部署的程度。

### 观点二：0.8B 的判断模型，比省大模型的钱更值得学

40% 的大模型调用量削减，来源是一个 0.8B 的小模型在做判断。

这件事对做企业的启发是：**你的 AI 系统里，有多少比例的调用是在做「小判断」？** 「这个文档跟这个问题相关吗」「这条反馈是有效建议还是闲聊」「这个订单要不要升级人工」。这些如果都在用最贵的大模型做，那就是纯烧钱。

拿小模型做带类型的判断，把大模型留给真正需要推理的部分，这是成本结构能拉开差距的地方。

### 观点三：决策模型的降级设计，比它的准确率更值得抄

它判断失败或判断不一致的时候，全部回退给大模型。也就是说**决策模型是一个纯优化层，不是一个依赖层**。

你给客户的 AI 产品加任何一层「加速/分流」组件时，都应该按这个标准设计：**这一层挂掉，系统是变慢，还是变坏？** 变慢可以接受，变坏不行。

### 观点四：把「证据可追溯」当成硬指标，而不是加分项

观察被精化而不是被覆盖、带精确引文、带证据计数。这个设计一开始会增加存储和同步的复杂度，但它是**能不能被信任**的分界线。

一个不能告诉你依据的 AI 记忆系统，在企业内部推不动。老板问一句「你凭什么这么判断」，答不上来，这个系统就废了。

### 观点五：默认安全是这套系统目前最薄的一环

三个默认值放一起看：MCP 端点无鉴权、敏感信息脱敏默认关闭、脱敏不追溯历史。

开源项目这样设计很常见（方便试玩），但**企业接入的时候必须逐条改**。这不是挑刺，是接入清单的一部分。

### 观点六：先做单库单场景，不要一上来铺全量

成本结构决定了这个系统的运行成本随对话量线性增长（虽然有「闲聊不存」这层筛选，但抽取本身要调大模型）。

我的建议是：先选一个**记忆价值最高、且数据边界最清晰**的场景跑通。比如销售智能体的历史对话、或者客服的历史工单。先把一个库跑出数据，再决定要不要扩。

---

## 六、必须知道的坑

### 1. 基准分数部分是自报

Hindsight 自己的成绩被 Virginia Tech 的研究合作方和 The Washington Post 独立复现过，这是加分项。但**对比表里其他厂商的分数是自报的**。

所以看这张表的方式应该是：看 Hindsight 自己在同一套设置下的绝对水平，不要把跨厂商的横向对比当成严谨结论。

### 2. 决策模型默认是关的

`DEFAULT_DECISION_MODEL_PROVIDER = "none"`。装完不配，就是全量走大模型，钱按最贵的方式花。**这是最容易被忽略的成本开关。**

### 3. pg0 内嵌数据库不能上生产

官方文档原话是「方便开发，但不推荐用于生产」。它就是个免装 PostgreSQL 的便利工具，不是数据库方案。

### 4. Intel Mac 会静默回退到旧版本

前面 4.11 说过。pip 不报错，装上了几个月前的版本，然后你花两天查为什么行为不对。**装之前先确认 Python 版本。**

### 5. 迭代极快，接口会变

仓库 2025 年 10 月建仓，现在 6.4 万星，最近一次推送是 2026 年 12 月 3 日，156 个 open issue。API 表面很大（光 `/v1/default/banks/{bank_id}/` 下面就有几十个子路径）。

**锁定版本号，不要跟着 latest 跑生产。**

### 6. 贡献者极度集中

289 位贡献者，但核心引擎的代码集中在很小的团队手里。参考之前那篇 EGM 的分析里提过的同一类风险：项目热度不等于维护者集中度低。

### 7. 中文的边界情况要自己测

多语言是自动检测的，文档说支持八种语言。但你的业务里如果有大量方言化表达、行业黑话、中英混排的实体名，**必须自己造一批样本测一遍**，不要默认它没问题。

---

## 七、老板可以马上做的四件事

**第一件事：这周就把你的 AI 智能体对话量摸一遍底。**

统计三个数：总对话量、其中真正有业务信息量的比例、以及现在的存储方式。如果超过 30% 的对话是有价值的，说明你现在在扔钱，也说明记忆层有真实收益。

**第二件事：选一个库，一个场景，跑通 30 天。**

不要全量接入。选客户历史对话或者历史工单这类数据边界最清晰的。30 天后看两个指标：召回准确率，和每个活跃客户的记忆维护成本。

**第三件事：接入当天就把三个默认值改掉。**

MCP 端点开鉴权，Memory Defense 开 redact，敏感数据不追溯这件事写进你的运维手册，明确「策略变更前需人工清理」。**这三条是上线前的硬门槛，不是上线后的优化项。**

**第四件事：把「小判断下沉」当成独立的成本项目。**

审计你现有 AI 系统里有多少大模型调用是在做分类和判断。哪怕不接 Hindsight，这些判断也该换成小模型或者规则。这件事的 ROI 往往比换记忆系统更直接。

---

## 总结

Hindsight 的价值不在于它又是一个开源记忆框架。它把三个东西做在了一起：**可追溯的证据结构**、**分层检索的推理阶梯**、**用小模型承担判断的成本结构**。

对老板来说，最实际的一条是：**你的 AI 员工的记性，现在可以自己拥有、自己部署、自己审计了。** 而这直接决定了你的客户数据和业务经验，能不能沉淀成别人抄不走的东西。

但别急着全量上。先摸底、再单场景、跑够 30 天、把三个默认值改掉。这四步走完，你才有资格决定这套东西进不进生产。

对了，你公司的 AI 智能体现在是怎么存记忆的？如果还在往提示词里塞原始对话，那成本曲线很快就会难看。可以在底下聊聊你的场景，我帮你看怎么切。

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
