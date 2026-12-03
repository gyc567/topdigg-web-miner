> 原文：https://github.com/hindsightai/hindsight/blob/main/hindsight-docs/docs/developer/multilingual.mdx ｜ 译自英文原文，仅供中文读者参考，权威版本以英文原文为准

---
sidebar_position: 5
---

import CodeSnippet from '@site/src/components/CodeSnippet';
import multilingualPy from '!!raw-loader!@site/examples/api/multilingual.py';
import Figure from '@site/src/components/Figure';
import multilingualFigure from '@site/figures/multilingual.json';

# 多语言支持

Hindsight 会自动检测输入的语言，并用相同的语言作答。这意味着事实、实体和 reflect 的回复都会保留其原始语言，而不会被翻译成英文。

## 工作原理

<Figure doc={multilingualFigure} />

当你保留内容或对某个查询做反思时，Hindsight 会：

1. **自动检测输入语言**：从内容中判断
2. **用原始语言提取事实**：保留细微差别和含义
3. **以原生文字存储实体**：张伟仍然是张伟，而不是 "Zhang Wei"
4. **用相同语言作答**：中文查询得到中文答案

---

## 保留非英文内容

当你用任何语言保留内容时，Hindsight 都会用同一种语言提取并存储事实。

### 示例：中文内容

<CodeSnippet code={multilingualPy} section="retain-chinese" language="python" />

### 示例：日文内容

<CodeSnippet code={multilingualPy} section="retain-japanese" language="python" />

---

## 用非英文查询做反思

`reflect` 操作同样尊重输入语言，会用与查询相同的语言生成有深度的回复。

### 示例：中文反思

<CodeSnippet code={multilingualPy} section="reflect-chinese" language="python" />

---

## 混合语言内容

Hindsight 能优雅地处理混合语言内容，在适当的地方同时保留两种语言。

### 示例：带英文公司名的中文文本

<CodeSnippet code={multilingualPy} section="mixed-language" language="python" />

---

## 支持的语言

**Hindsight 的多语言支持完全取决于你所用的 LLM 的语言能力。** Hindsight 会指示 LLM 检测输入语言，并用相同的语言作答。只要你的 LLM 支持某种语言，Hindsight 就能与之配合。

大多数现代 LLM（GPT-4、Claude、Gemini、Llama 3 等）支持数十种语言，包括：

- **东亚**：中文（简体/繁体）、日语、韩语
- **欧洲**：西班牙语、法语、德语、意大利语、葡萄牙语、荷兰语、波兰语、俄语
- **中东**：阿拉伯语、希伯来语、土耳其语
- **南亚**：印地语、孟加拉语、泰米尔语
- **东南亚**：泰语、越南语、印尼语

**要验证你的目标语言是否受支持**，请直接用该语言的内容测试你的 LLM。如果 LLM 能理解并生成该语言的内容，Hindsight 就能正确保留。

---

## 为多语言使用做配置

要获得最佳的多语言表现，请配置流水线的全部四个组件：

### 1. LLM（必需）
你的 LLM 必须支持目标语言。大多数现代 LLM 都支持，但仍要用你实际使用的模型验证。

### 2. 嵌入模型（推荐）
默认嵌入模型（`BAAI/bge-small-en-v1.5`）**仅支持英文**。对于多语言内容，请使用多语言嵌入模型：

```bash
# In your .env file
HINDSIGHT_API_EMBEDDINGS_LOCAL_MODEL=BAAI/bge-m3
```

**推荐的多语言嵌入模型：**
| 模型 | 语言数 | 备注 |
|-------|-----------|-------|
| `BAAI/bge-m3` | 100+ | 综合多语言表现最佳 |
| `intfloat/multilingual-e5-large` | 100+ | 不错的替代方案 |
| `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` | 50+ | 体积更轻 |

### 3. 重排模型（仅当需要其他语言时）
默认重排器（`hindsight-ai/hs-rerank-1`）**支持多语言**：英语、西班牙语、法语、德语、葡萄牙语、日语、韩语和中文。对于其他语言，请使用覆盖它们的重排器：

```bash
# In your .env file
HINDSIGHT_API_RERANKER_LOCAL_MODEL=BAAI/bge-reranker-v2-m3
```

**推荐的多语言重排模型：**
| 模型 | 语言数 | 备注 |
|-------|-----------|-------|
| `BAAI/bge-reranker-v2-m3` | 100+ | 最佳多语言重排效果 |
| `cross-encoder/mmarco-mMiniLMv2-L12-H384-v1` | 14 | 更轻量的替代方案 |

### 4. BM25 / 全文检索后端

语义（嵌入）这一路通过含义覆盖跨语言匹配。Hindsight 会并行运行一条 BM25 关键词检索路径，而 **BM25 天然是语言内部的技术**：它是针对分词器词元的字符/词元匹配。默认的 `native` 后端使用 PostgreSQL 的英文词典，对非英文内容效果很差（对中文/日文/韩语更是完全没有有用的分词，因为这些语言没有空格词边界）。

有两个相互影响的开关：

- `HINDSIGHT_API_TEXT_SEARCH_EXTENSION`：选择后端（`native`、`vchord`、`pg_textsearch`、`pgroonga` 或 `pg_search`）。
- `HINDSIGHT_API_TEXT_SEARCH_EXTENSION_NATIVE_LANGUAGE`：选择 `native` 后端所用的 PostgreSQL 词典（默认：`english`）。

请根据知识库中存储的语言来选择后端：

| 后端 | 多语言 / CJK | 备注 |
|---------|--------------------|-------|
| `native` | 仅欧洲语言（英语、法语、德语、西班牙语、意大利语、葡萄牙语、俄语、荷兰语、瑞典语、挪威语、丹麦语、芬兰语、匈牙利语、土耳其语、阿拉伯语，以及 `simple`）。CJK 需要 `zhparser` 之类的第三方词典。 | 原生 PostgreSQL，无需额外扩展。通过 `HINDSIGHT_API_TEXT_SEARCH_EXTENSION_NATIVE_LANGUAGE` 配置语言。 |
| `vchord` | 通过 `llmlingua2` 分词器支持多语言。 | 当你已经用 vchord 做向量检索时最合适。 |
| `pg_textsearch` | 仅英文（硬编码）。 | 行业标准的 BM25 排序 + Block-Max WAND。 |
| `pgroonga` | **开箱即用。** 单一索引通过 `TokenBigram` 通用分词器和 `NormalizerNFKC150` Unicode 规范化处理英文、CJK 和混合文字内容。 | 推荐用于非英文/混合语言知识库。需要 `pgroonga` 扩展。参见 `docker/docker-compose/pgroonga/`。 |
| `pg_search` | 通过可配置的分词器支持多语言（如 `chinese_compatible`、`jieba`、`chinese_lindera`、`japanese_lindera`、`korean_lindera`、`ngram`）。 | ParadeDB 的 `pg_search` 扩展；唯一与 Citus 兼容的 BM25 后端。分词器通过 `HINDSIGHT_API_TEXT_SEARCH_EXTENSION_PG_SEARCH_TOKENIZER` 设置。参见 `docker/docker-compose/pg_search/`。 |

**为单语言知识库选择**（例如全部是西班牙语内容）：
```bash
HINDSIGHT_API_TEXT_SEARCH_EXTENSION=native
HINDSIGHT_API_TEXT_SEARCH_EXTENSION_NATIVE_LANGUAGE=spanish
```

**为 CJK 或混合语言知识库选择**：
```bash
HINDSIGHT_API_TEXT_SEARCH_EXTENSION=pgroonga
```

:::note 需要外部 PostgreSQL

`pgroonga` 和 `pg_search` 后端依赖若干 PostgreSQL 扩展，而当 `HINDSIGHT_API_DATABASE_URL` 未设置时，
Hindsight 使用的是内嵌的 `pg0` 数据库，**并不**附带这些扩展。在这种默认的单容器部署下，
两个后端都无法启用，请把 `HINDSIGHT_API_DATABASE_URL` 指向一个已安装相应扩展的外部 PostgreSQL，
就像 `docker/docker-compose/pgroonga/` 和 `docker/docker-compose/pg_search/` 这两个配方所做的那样。

:::

`native` 与 `pgroonga` 的开关互不适用，`pgroonga` 的分词器在创建索引时就已确定，会忽略 `HINDSIGHT_API_TEXT_SEARCH_EXTENSION_NATIVE_LANGUAGE`。

#### 强制 LLM 输出语言

与 BM25 后端相互独立，`HINDSIGHT_API_LLM_OUTPUT_LANGUAGE` 会强制所有由 LLM 生成的产物使用同一种语言，无论源内容是什么语言。它统一适用于：

- **保留（Retain）**：从源文档中提取的事实文本、上下文和实体名称。
- **固化（Consolidation）**：由这些事实综合出的观察/心智模型。
- **反思（Reflect）**：reflect API 返回的最终自然语言回复。

```bash
# Every LLM call (retain, consolidation, reflect) emits Spanish regardless of source language.
HINDSIGHT_API_LLM_OUTPUT_LANGUAGE=Spanish
```

常见搭配：
- **对齐的单语言知识库**：`HINDSIGHT_API_TEXT_SEARCH_EXTENSION_NATIVE_LANGUAGE=spanish` + `HINDSIGHT_API_LLM_OUTPUT_LANGUAGE=Spanish`：即使来源混杂，存储、索引和回复都用西班牙语。
- **带多语言索引的混合语言知识库**：`HINDSIGHT_API_TEXT_SEARCH_EXTENSION=pgroonga` + 保持 `HINDSIGHT_API_LLM_OUTPUT_LANGUAGE` 未设置，保留源语言的事实；pgroonga 在一个索引里处理全部内容；reflect 用查询的语言作答。
- **跨语言统一**：`HINDSIGHT_API_LLM_OUTPUT_LANGUAGE=English`：无论来源如何，每条事实、观察和 reflect 回复都用英文。当消费方（仅支持英文的 LLM、仪表盘或下游流水线）需要统一输出时，这很有用。

保持 `HINDSIGHT_API_LLM_OUTPUT_LANGUAGE` 未设置，即可让整条流水线保留源/查询语言（默认行为）。

#### 未设置输出语言时的默认行为

当 `HINDSIGHT_API_LLM_OUTPUT_LANGUAGE` 未设置时，保留和固化都会被指示让输出保持源材料的语言。具体到观察：

- **语言按每条观察单独决定**，取决于该观察所基于的事实，而不是取决于整批。一批混合了中文和英文事实的内容，会为中文事实产生中文观察、为英文事实产生英文观察。当一条观察合并了用多种语言写成的事实时，这些事实中的多数语言胜出。
- **更新跟随新事实。** 当一条已有观察用与更新它的事实不同的语言书写时，整条观察会用新事实的语言重写。一个观察曾经漂移到错误语言的知识库，会随着新事实到来而收敛回来。
- **名称和技术术语绝不翻译**：专有名词、产品名和地名、标识符、代码和单位都保持源事实中的写法，无论周围的语言是什么。

这是提示词层面的指引，不是硬性保证：一个无视指令的模型仍可能输出错误的语言。当一个知识库无论来源如何都必须保持单语言时，请显式设置 `HINDSIGHT_API_LLM_OUTPUT_LANGUAGE`。

---

## 最佳实践

### 1. 非英文内容要使用多语言模型
如果你主要处理非英文内容，请配置多语言嵌入模型（默认重排器已覆盖 8 种语言；在这些语言之外，也要一并更换它）。仅支持英文的模型仍能正确存储你的内容，但语义检索质量会下降。

### 2. 每次保留调用保持单一语言
虽然混合内容也能工作，但每次 `retain` 调用保持单一种语言会产生更一致的结果。

### 3. 用与内容相同的语言查询
为获得最佳效果，请用与已存内容相同的语言查询。跨语言查询（例如用英文查询中文内容）可能可行，但结果会因你的嵌入模型而异。

---

## 技术细节

多语言支持是通过 LLM 提示词指令实现的，而不是依赖外部语言检测库。这种做法：

- **不需要额外依赖**
- **适用于任何支持多语言的 LLM**
- **能自然处理混合语言内容**这类边缘情况
- **比基于规则的翻译更好地保留语义含义**

LLM 被指示：
1. 检测输入语言
2. 用同一种语言提取全部事实、实体和描述
3. 除非输入是英文，否则绝不翻译成英文
