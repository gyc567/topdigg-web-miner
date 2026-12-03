---
title: "Hindsight with 64K Stars: Your AI Employee No Longer Has to Meet You from Scratch Every Day"
date: "2026-12-03"
description: "Hindsight open-sourced an agent memory system with 64K stars, splitting memory into four layers and separating evidence from inference, and using a 0.8B decision model to cut LLM calls by 40%. This piece covers the project overview, core ideas, design philosophy, a full tutorial, six takeaways, and the pitfalls you must know."
author: "瑞哥观势"
tags:
  - AI Safety
  - Artificial Intelligence
  - Open Source Project
  - AI Trends
  - Cost Reduction
  - Tech Strategy
categories:
  - Industry Trends
keywords:
  - "Hindsight"
  - "agent memory"
  - "RAG comparison"
  - "memory system"
  - "decision model"
  - "open source project analysis"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---
# Hindsight with 64K Stars: Your AI Employee No Longer Has to Meet You from Scratch Every Day

## Bottom line first

An open source project with 64K stars is turning "memory for AI agents" from another vector-database middleware into real infrastructure.

Hindsight is the agent memory system open-sourced by Vectorize AI (now renamed Hindsight AI). It is MIT licensed, the repository was created in late October 2025, and by December 2026 it has accumulated 64K stars, more than 7,400 forks, and 289 contributors.

The biggest difference from other memory systems on the market is that it splits "memory" into four layers and draws an explicit line between **evidence** and **inference**.

Mapped onto your business, three things matter most:

• **The cost collapsed.** The three small models that power this memory system are a 0.8B decision model, a 114M reranker, and a 112M embedding model. It does not use the most expensive LLM to store memory. Small models do the judging, and the big model only does what it should.

• **The moat moves from models to data.** If an agent's memory is built on your customer history, your sales scripts, and your record of the mistakes you have made, nobody else can copy that accumulation.

• **But there is one pitfall you must know right now.** By default, its MCP memory endpoints are **unauthenticated**, and the sensitive-data redaction feature (Memory Defense) is **off by default** and **does not apply retroactively**. Before you pour customer data into it, both of these must be turned off.

What follows includes a complete project overview, core ideas, design philosophy, a tutorial you can actually run, plus the takeaways and pitfalls I have drawn out myself.

---

## I. Project overview: what it actually delivers

### 1.1 What it is

Hindsight is an agent memory system. The official documentation site is hindsight.ai/oss, and the paper on arXiv is number 2512.12818, titled "Hindsight is 20/20: Building Agent Memory that Retains, Recalls, and Reflects".

The authors state the comparison in the abstract very clearly: the current generation of memory systems treats memory as an add-on layer. They extract scattered fragments from conversations, store them in a vector database or a graph database, and then stuff the top-k into the prompt of an otherwise stateless model. This improves personalization, but it has three hard flaws:

• **Evidence and inference are mixed together.** You cannot tell which sentence the customer actually said and which one the model made up.

• **Weak long-horizon organization.** Memory piles up into a mountain with no structure.

• **No explanation of the reasoning.** The agent cannot tell you "which specific memories did I base this conclusion on".

Hindsight's approach is to treat memory as a structured, first-class reasoning substrate, organized into **four logical networks**.

### 1.2 The four-layer memory structure

This is the skeleton of the whole project. You must understand these four layers, otherwise the API sections later will make no sense.

| Memory type | What it is | Who produces it |
|---|---|---|
| World facts | Objective facts about the world, e.g. "the stove is hot" | extracted automatically by retain |
| Experiences | The agent's own experiences, e.g. "I touched the stove, and it really hurt" | extracted automatically by retain |
| Observations | Beliefs with evidentiary support, consolidated out of multiple memories | generated automatically by the consolidation engine |
| Mental models | Standing answers to a given question, e.g. "what are this user's preferences" | you define the question, the system writes the answer |

The core numbers in the abstract: with an open source 20B model, Hindsight raised overall accuracy on long-term memory benchmarks **from 39% to 83.6%** (against a full-context baseline with the same backbone), and it **beat full-context GPT-4o**. Scale the backbone up further and LongMemEval reaches **91.4%**, LoCoMo reaches **89.61%**, while the strongest previous open source system was 75.78%.

### 1.3 Three operations

The whole system has only three core operations. Remember these three and you are set.

**retain (store)**: push a new memory in.

```python
client.retain(
    bank_id="my-bank",
    content="Alice got promoted to senior engineer",
    context="career update",
    timestamp="2025-06-15T10:00:00Z",
)
```

Under the hood, an LLM extracts facts, temporal data, entities, and causal relations, then a normalization layer turns the extraction result into normalized entities, timelines, and retrieval indexes.

**recall (fetch)**: retrieve memories.

```python
client.recall(bank_id="my-bank", query="What does Alice do?")
client.recall(bank_id="my-bank", query="What happened in June?")   # temporal dimension
```

**reflect (think)**: perform deep analysis over existing memories and form new connections. This is not a query, it is reasoning.

```python
client.reflect(bank_id="my-bank", query="What should I know about Alice?")
```

The three scenarios the authors give say a lot: an AI project manager uses it to reflect on what risks on the project need to be mitigated; a sales agent uses it to analyze why some outreach messages get replies and others do not; a customer support agent uses it to find which questions customers asked that existing product documentation does not cover.

**The value of reflect is that it is not a table lookup, it builds connections across memories.** That is the step from "memory" to "learning".

### 1.4 Fact verification

A few numbers must have their sources stated clearly, so that you do not get fooled by sales talk:

• **64K stars, 7446 forks, 156 open issues, 289 contributors**, from the GitHub API. The repository was created on 2025-10-30 and the last push was 2026-12-03.

• **Benchmark scores**: on the BEAM 10M token tier, Hindsight scores 64.1%, Honcho 40.6%, LIGHT 26.6%, and the RAG baseline 24.9%. The 100K tier is 73.4%, the 500K tier 71.1%, and the 1M tier 73.9%.

• **Who endorses it**: the Sanghani Center for Artificial Intelligence and Data Analytics at Virginia Tech and The Washington Post have independently reproduced Hindsight's results. The README honestly states that "other vendors' scores are self-reported". That attitude is more trustworthy than the scores themselves.

• **Code scale**: the repository has 5,649 files in total, of which 2,220 are Python files, about 660,000 lines of Python code (about 350,000 lines excluding tests).

• **Integration breadth**: 49 ready-made integration directories, official clients covering four languages (Python, TypeScript, Rust, Go), and support for 25+ LLM providers.

---

## II. Core idea: why it is not the same thing as RAG

What is RAG? Chunk documents, embed them, retrieve, and stuff the results into the prompt. Hindsight's official comparison doc says it very plainly.

### 2.1 The architectural difference

**RAG's four steps**: embed the query -> vector similarity retrieval -> return top-k chunks -> generate the answer. A single retrieval strategy, stateless across queries.

**Hindsight's six steps**: parse the query (extract temporal expressions and entities) -> run 4 retrieval routes in parallel -> fuse the results with RRF -> rerank with a cross-encoder -> apply disposition traits -> generate the answer. Multi-route retrieval, with persistent state across sessions.

I read the source code, and these 4 routes are:

• **Semantic route**: vector similarity

• **Keyword route**: BM25 exact matching

• **Graph route**: entity, temporal, and causal links

• **Temporal route**: time range filtering

### 2.2 The fusion algorithm

I read the implementation in `hindsight-api-slim/hindsight_api/engine/search/fusion.py`. It uses standard **reciprocal rank fusion (RRF)**:

```
score(d) = sum_over_lists(1 / (k + rank(d)))
```

The default k = 60. This is rank fusion over the results of four retrieval arms, not score weighting. That choice matters: the score scales of different retrieval arms are completely different (a cosine similarity and a BM25 score cannot be compared directly), and only ranks can be fused.

There is a detail in the source worth mentioning, because it shows the project has been polished by real users. The `_merge_retrieval` function, starting at line 11, carries this comment:

> Every retrieval arm loads the same row of data, but each arm sets only its own single score field. Keeping only the first arm's copy would lose the rest: a fact that the semantic route also found would lose the temporal arm's proximity, so the reranker would read a neutral 0.5.

This is the fix for issue #6991. **Take the first non-empty field.** One detail like this shows the maintainers really are using it.

### 2.3 Observation: evidence is traceable, never overwritten

This is the design I think is the most worth learning.

Facts that enter through retain do not just stay flat. In the background, the consolidation engine freezes related facts into **observations**, and each observation carries: the raw memories supporting it (with exact citations), an evidence count (proof_count), and a change history.

The key point is that **when new evidence arrives, an observation is "refined", not "overwritten"**. New information strengthens, weakens, or extends an existing belief rather than quietly replacing it. This is the opposite philosophy from most memory systems, where "the later write overwrites the earlier one".

### 2.4 The layered retrieval ladder

reflect retrieves in layers, from cheap to expensive:

| Layer | Who produces it | Granularity |
|---|---|---|
| Mental models | you define it explicitly | one complete document per question |
| Observations | the consolidation engine, automatically | one belief per fact cluster |
| Raw facts | retain, automatically | one fact per statement |

Each layer is a **cheaper and more finalized** version of the layer below it. If the first step already finds a fresh mental model that covers the question, reflect answers with it directly and does not drill further down.

Mental models also have a very practical performance benefit: **reading one is a single database read**. No retrieval, no synthesis, no LLM call. Loading mental models when the agent starts up means the agent boots with a page of finalized knowledge instead of spending the first few seconds rediscovering it.

---

## III. Design philosophy: what the authors gave up in their tradeoffs

This section is, in my view, the most valuable part of the whole piece. You do not judge a project's design philosophy by the features it adds, you judge it by **what it actively gave up**.

### 3.1 Giving up "memory as an add-on layer"

The first sentence of the abstract challenges this premise. If memory is an add-on, then it is naturally a three-stage "extract fragments -> store -> inject top-k" affair, and that paradigm guarantees that evidence and inference get mixed together.

Hindsight chooses to promote memory to a first-class reasoning substrate. The price is complexity: you have to write database migrations, manage consolidation engine background jobs, and understand the semantics of four memory types. **What you get in return is explainability and the ability to learn across sessions.**

### 3.2 Giving up "one big model handles every judgment"

memory_engine.py is 25,559 lines in a single file, config.py is 6,810 lines. In such a large body of code sits a lot of judgment that an LLM could have handled in one sentence, but where the authors chose to use a small model or plain rules instead.

The concrete mechanism is the **decision model**.

It replaces the LLM for the class of "small judgments": is this fact new? Are these memories relevant to the question? Will new evidence change the mental model?

The decision model returns **typed answers, not free text to be parsed**, so a lot of the text Hindsight hands to your LLM goes away.

The official docs give a measured number: after configuring the decision model, **LLM calls drop by about 40% on consolidation evaluation, while the pass rate stays the same**.

There is an even finer design point: the decision model **never writes the text of an observation**. It only makes three kinds of judgment: this fact is restating an existing observation (then attach it as evidence), this is noise (skip it), this changes what the observation says or brings something new (only then hand it to the LLM).

Inconsistent answers and failed requests also go to the LLM. **In other words, if the decision model goes down you only lose that savings, you do not get data corruption.** This degradation design is more worth copying than the 40% number itself.

### 3.3 Giving up "translating memory into English"

Multilingual support automatically detects the input language and keeps the original language end to end.

The example in the docs: Zhang Wei stays Zhang Wei, and does not become "Zhang Wei" in pinyin. Facts are extracted in the original language, entities are stored in their native script, and if you ask the question in Chinese you get the answer in Chinese.

The practical meaning of this philosophy: your Chinese customer conversations will not carry a layer of translation loss in memory. Many systems translate Chinese customer conversations into English before storing them, and the semantic detail is already gone at the translation layer.

### 3.4 Giving up "letting the agent decide what is worth remembering"

There is a filtering layer in memory. The docs explicitly give the counterexamples: "chatter stores nothing" and "a fact said three times is stored once".

**The agent does not need to record every conversation.** For anyone doing enterprise deployment this is the key to saving money: the volume of conversations an agent handles is astronomical, and storing all of it means burning all of it.

### 3.5 Giving up "secure by default"

I want to call this one out separately, because it runs against the grain of the previous ones.

The Memory Defense feature scans every retain with 45 regular expressions, catching secrets, API keys, database connection strings, and known PII formats, and replaces a hit with a marker such as `[REDACTED:github_token]`. It supports two actions: redact (store the replaced version) and block (drop the whole entry).

But:

• It is **off by default**, and the policy has to be enabled per bank.

• It **only affects subsequent retains**. Memories you stored before enabling the policy are not rescanned retroactively.

• The MCP memory endpoints are **unauthenticated by default**, mounted at `/mcp/{bank_id}/`.

**These three defaults must be changed first for any company that is going to put customer data in.** I will give the exact configuration in the tutorial below.

---

## IV. Detailed tutorial: running it from scratch

Every command and configuration below comes from the repository's official documentation and source code, given verbatim with no omissions.

### 4.1 Requirements

• Linux (x86_64 / ARM64), macOS (Apple Silicon), and Windows are all supported

• PostgreSQL 14+ with a vector extension. Optional pgvector (default), pgvectorscale, vchord, scann (AlloyDB)

• Specify the extension with `HINDSIGHT_API_VECTOR_EXTENSION`

**pg0 is the default** (an embedded PostgreSQL running locally). It is convenient for development, but **the official docs explicitly say it is not recommended for production**. For production, use an external PostgreSQL: Supabase, Neon, and Azure Database for PostgreSQL all work.

### 4.2 Option one: Docker startup (recommended)

```bash
export OPENAI_API_KEY=sk-xxx

docker run -it --pull always --name hindsight --restart unless-stopped \
  -p 8888:8888 -p 9999:9999 \
  -e HINDSIGHT_API_LLM_API_KEY=$OPENAI_API_KEY \
  -v hindsight-data:/home/hindsight/.pg0 \
  images.hindsight.ai/hindsight:latest
```

The API is at `http://localhost:8888`, and the console UI is at `http://localhost:9999`.

### 4.3 Option two: external PostgreSQL

```bash
export OPENAI_API_KEY=sk-xxx
export HINDSIGHT_DB_PASSWORD=choose-a-password
cd docker/docker-compose
docker compose up
```

### 4.4 Option three: bare-metal pip

```bash
pip install hindsight-api
export HINDSIGHT_API_LLM_API_KEY=sk-xxx
hindsight-api
```

### 4.5 Option four: Kubernetes

```bash
helm install hindsight oci://images.hindsight.ai/charts/hindsight \
  --set api.llm.provider=openai \
  --set api.llm.apiKey=sk-xxx \
  --set postgresql.enabled=true
```

### 4.6 Install the client

The Python client is called `hindsight-client`, and the current version in the official repository is 1.3.1.

```bash
pip install hindsight-client
```

A minimal runnable example, one line for each of the three operations:

```python
from hindsight_client import Hindsight

client = Hindsight(base_url="http://localhost:8888")

# store
client.retain(bank_id="my-bank", content="Alice works at Google as a software engineer")

# fetch
client.recall(bank_id="my-bank", query="What does Alice do?")

# think
client.reflect(bank_id="my-bank", query="Tell me about Alice")
```

Save it as `quickstart.py` and run it. If it connects, the whole chain works.

### 4.7 Hook it into your coding assistant (MCP)

The MCP server is enabled by default, with one endpoint per memory bank:

```
http://localhost:8888/mcp/{bank_id}/
```

Attach it to CC:

```bash
claude mcp add --transport http hindsight http://localhost:8888/mcp \
  --header "Authorization: Bearer your-secret-key" \
  --header "X-Bank-Id: my-bank"
```

**Note that this step requires the authentication configuration first**, otherwise your memory endpoints are wide open:

```bash
export HINDSIGHT_API_MCP_ENABLED=true
export HINDSIGHT_API_TENANT_EXTENSION=hindsight_api.extensions.builtin.tenant:ApiKeyTenantExtension
export HINDSIGHT_API_TENANT_API_KEY=your-secret-key
```

To turn the MCP server off: `export HINDSIGHT_API_MCP_ENABLED=false`.

### 4.8 Turn on sensitive-data redaction (mandatory for enterprises)

Configure it per bank, either when creating the bank or afterwards with `PATCH /v1/{tenant}/banks/{bank_id}/config`:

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

`action` has two possible values:

• `redact`: the matched fragment is replaced with a `[REDACTED:type]` marker, and the cleaned version is stored.

• `block`: the whole entry is dropped if it contains a match. If every item in a retain request is blocked, the endpoint returns `422`.

**To emphasize it once more: the policy only applies to subsequent retains, and existing memories are not rescanned retroactively.** What you have already stored, you have to handle yourself.

### 4.9 Turn on the decision model (the right way to save money)

Run Hindsight's own model:

```bash
hindsight-admin cloud login
export HINDSIGHT_API_DECISION_MODEL_PROVIDER=hindsight
```

Or turn it off for just one bank:

```bash
export HINDSIGHT_API_CONSOLIDATION_DECISION_MODEL_PROVIDER=none
```

### 4.10 Adjust the agent's "personality"

A memory bank carries three disposition traits, which affect how reflect reasons:

```bash
export HINDSIGHT_API_DISPOSITION_SKEPTICISM=...
export HINDSIGHT_API_DISPOSITION_LITERALISM=...
export HINDSIGHT_API_DISPOSITION_EMPATHY=...
```

### 4.11 Special handling for Intel Macs

This pitfall is very practical and worth calling out on its own. After 2.2.2, PyTorch stopped publishing Intel Mac builds, and Hindsight needs a newer version, so the full package will not install on an Intel Mac. **And pip silently rolls back to a version from several months ago** without raising an error, which is the most time-consuming kind of pitfall.

The workaround is the slim package plus ONNX:

```bash
python3.13 -m venv ~/.hindsight/venv
~/.hindsight/venv/bin/pip install "hindsight-api-slim[local-onnx,embedded-db]" flashrank hindsight-embed

export HINDSIGHT_API_EMBEDDINGS_PROVIDER=onnx
export HINDSIGHT_API_RERANKER_PROVIDER=flashrank

~/.hindsight/venv/bin/hindsight-api
```

The last Intel Mac build of ONNX Runtime is 1.23.2, which supports Python 3.10 through 3.13, so **you must use Python 3.13 or lower**. On 3.14 you can only use a hosted provider.

### 4.12 Notes on Chinese usage

Multilingual support is automatic, and you do not need any extra configuration for Chinese. Just retain in Chinese:

```python
client.retain(
    bank_id="my-bank",
    content="Zhang Wei is the company's technical lead, and the overseas project he owns goes live next month.",
)
```

After it is stored, the entity stays in its original Chinese script and does not become "Zhang Wei" in pinyin. Recall it with a Chinese query and you get Chinese back.

---

## V. The takeaways I drew out

What follows is my own judgment after reading the code and the docs, not the official line.

### Takeaway one: the real dividing line is not model capability, it is "memory"

Over the past two years, competition in AI applications has focused almost entirely on model capability and prompt tricks. But as the capability gap between foundation models narrows, **the gap shifts to "who understands this particular company's business better"**.

And the only possible carrier of "understanding better" is memory.

This is the same logic as what you do in e-commerce, SaaS, or investment advisory: **everyone uses the same LLMs, but your customer data and your service process data belong to you and nobody else can take them away.** Hindsight takes this all the way, productizing it to the point where you can deploy it yourself.

### Takeaway two: the 0.8B decision model is more worth learning than the LLM savings

The 40% cut in LLM calls comes from a 0.8B small model doing the judging.

The lesson for enterprises is: **in your AI system, what proportion of calls are doing "small judgments"?** "Is this document relevant to the question", "is this piece of feedback a real suggestion or small talk", "should this order be escalated to a human". If all of these are being done with the most expensive LLM, that is pure waste.

Use small models for typed judgments and leave the big model for the parts that genuinely need reasoning. That is where the cost structure starts to separate.

### Takeaway three: the degradation design of the decision model is more worth copying than its accuracy rate

When it fails or gives inconsistent answers, it falls back entirely to the LLM. In other words, **the decision model is a pure optimization layer, not a dependency layer**.

Whenever you add an "acceleration / routing" layer to an AI product for customers, design it to this standard: **if this layer dies, does the system get slower, or does it get broken?** Slower is acceptable. Broken is not.

### Takeaway four: treat "traceable evidence" as a hard requirement, not a bonus

Observations are refined rather than overwritten, they carry exact citations, and they carry an evidence count. This design adds storage and synchronization complexity at the start, but it is **the dividing line for whether the system can be trusted**.

An AI memory system that cannot tell you its grounds cannot be rolled out inside a company. The moment the boss asks "on what basis do you judge that" and you cannot answer, the system is dead.

### Takeaway five: secure by default is currently the weakest link in this system

Put the three defaults side by side: MCP endpoints without authentication, sensitive-data redaction off by default, and redaction that does not reach back into history.

Open source projects often design this way, to make trying it out easy, but **an enterprise integration has to change every one of them**. This is not nitpicking, it is part of the integration checklist.

### Takeaway six: start with one bank and one scenario, do not roll out everything at once

The cost structure means the running cost of this system grows linearly with conversation volume (although the "chatter stores nothing" filter helps, the extraction itself still calls an LLM).

My suggestion is: pick one **scenario with the highest memory value and the clearest data boundary** and get it working. For example the historical conversations of a sales agent, or the historical support tickets. Get real numbers out of one bank first, then decide whether to expand.

---

## VI. Pitfalls you must know

### 1. Part of the benchmark scores are self-reported

Hindsight's own results were independently reproduced by a Virginia Tech research partner and by The Washington Post, which is a plus. But **the other vendors' scores in the comparison table are self-reported**.

So the right way to read that table is: look at Hindsight's own absolute level under the same setup, and do not treat the cross-vendor comparison as a rigorous conclusion.

### 2. The decision model is off by default

`DEFAULT_DECISION_MODEL_PROVIDER = "none"`. If you install and configure nothing, everything goes through the LLM and you pay the most expensive way. **This is the easiest cost switch to overlook.**

### 3. The pg0 embedded database cannot go to production

The official docs say, in their own words, that it is "convenient for development, but not recommended for production". It is just a convenience tool that saves you from installing PostgreSQL, not a database solution.

### 4. Intel Macs silently fall back to an old version

Covered in 4.11 above. pip raises no error, installs a version from several months ago, and then you spend two days wondering why the behavior is wrong. **Check your Python version before installing.**

### 5. Iteration is extremely fast and the interfaces will change

The repository was created in October 2025 and now has 64K stars, with the last push on December 3, 2026, and 156 open issues. The API surface is large (just under `/v1/default/banks/{bank_id}/` there are dozens of subpaths).

**Pin the version number, and do not run production against latest.**

### 6. Contributors are extremely concentrated

There are 289 contributors, but the core engine code sits in the hands of a very small team. This is the same class of risk mentioned in the earlier EGM analysis: project popularity does not mean maintainer concentration is low.

### 7. Test the Chinese edge cases yourself

Multilingual support is automatic, and the docs say eight languages are supported. But if your business has a lot of colloquial expressions, industry jargon, or entity names that mix Chinese and English, **you must build a sample set and test it yourself**, rather than assuming it is fine.

---

## VII. Four things a boss can do right now

**First thing: measure the baseline of your AI agent conversation volume this week.**

Count three numbers: total conversation volume, the share that genuinely carries business information, and how it is stored today. If more than 30% of conversations are valuable, that means you are throwing money away today, and it means a memory layer has real payoff.

**Second thing: pick one bank and one scenario, and run it for 30 days.**

Do not integrate everything. Pick something with the clearest data boundary, such as historical customer conversations or historical support tickets. After 30 days, look at two metrics: recall accuracy, and the memory maintenance cost per active customer.

**Third thing: change the three defaults on the day you integrate.**

Turn on authentication for the MCP endpoints, turn Memory Defense on with redact, and write the fact that redaction does not reach back into history into your operations manual, making it explicit that "a policy change requires manual cleanup first". **These three are hard gates before launch, not post-launch optimizations.**

**Fourth thing: treat "pushing small judgments down" as its own cost project.**

Audit how many LLM calls in your existing AI system are doing classification and judgment. Even if you never adopt Hindsight, those judgments should be moved to a small model or to rules. The ROI here is often more direct than switching memory systems.

---

## Conclusion

Hindsight's value is not that it is yet another open source memory framework. It puts three things together: **a traceable evidence structure**, **a layered reasoning ladder for retrieval**, and **a cost structure where small models carry the judgments**.

For a boss, the most practical point is this: **the memory of your AI employees can now be owned, deployed, and audited by you yourself.** And that directly determines whether your customer data and business experience can accumulate into something nobody else can copy.

But do not rush to roll it out everywhere. Take the baseline, then run one scenario for the full 30 days, then change the three defaults. After those four steps, you are finally entitled to decide whether this thing goes into production.

By the way, how does your company's AI agent store memory today? If you are still stuffing raw conversations into the prompt, the cost curve is going to look ugly very soon. Tell me about your scenario in the comments and I will help you work out how to cut it.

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
