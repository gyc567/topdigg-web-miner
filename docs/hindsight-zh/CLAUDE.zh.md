> 原文：https://github.com/hindsightai/hindsight/blob/main/CLAUDE.md ｜ 译自英文原文，仅供中文读者参考，权威版本以英文原文为准

# CLAUDE.md

本文件为 Claude Code (claude.ai/code) 在本仓库中处理代码时提供指导。

## 项目概览

Hindsight 是一个智能体记忆系统，采用仿生数据结构为 AI 智能体提供长期记忆。记忆按以下方式组织：
- **世界事实**：通用知识（"The sky is blue"）
- **经历事实**：个人经历（"I visited Paris in 2023"）
- **心智模型**：从事实中综合出的沉淀知识（"User prefers functional programming patterns"）

## 开发命令

### 本地开发（API + UI）
```bash
# Start both API server and control plane UI
./scripts/dev/start.sh
```

### API 服务（Python/FastAPI）
```bash
# Start API server only (loads .env automatically)
./scripts/dev/start-api.sh

# Run all tests (parallelized with pytest-xdist)
cd hindsight-api-slim && uv run pytest tests/

# Run specific test file
cd hindsight-api-slim && uv run pytest tests/test_http_api_integration.py -v

# Run single test function
cd hindsight-api-slim && uv run pytest tests/test_retain.py::test_retain_with_chunks -v

# Lint and format
cd hindsight-api-slim && uv run ruff check .
cd hindsight-api-slim && uv run ruff format .

# Type checking (uses ty - extremely fast type checker from Astral)
cd hindsight-api-slim && uv run ty check hindsight_api/
```

### 控制平面（Next.js）
```bash
./scripts/dev/start-control-plane.sh
# Or manually:
cd hindsight-control-plane && npm run dev

# Run frontend unit tests
cd hindsight-control-plane && npm test

# Run frontend linter
cd hindsight-control-plane && npm run lint
```

### CLI 工具（Rust）
```bash
# Build CLI binary (hindsight-cli/target/release/hindsight)
cd hindsight-cli && cargo build --release

# Run CLI tests
cd hindsight-cli && cargo test
```

### 系统测试（黑盒端到端）
```bash
# Prerequisite: server needs pg0 installed in api-slim
(cd hindsight-api-slim && uv sync --frozen --extra embedded-db)

# Run blackbox integration tests against local embedded Postgres & stub provider
# (The stub handles LLM, embeddings, and reranking without downloading models)
cd hindsight-system-tests && uv run pytest tests/ -v
```

### 文档站点（Docusaurus）
```bash
./scripts/dev/start-docs.sh          # pages compile on first visit (~1 GB)
./scripts/dev/start-docs.sh --full   # compile every page up front, like the build (~3.5 GB)
```


### 生成客户端 / OpenAPI
```bash
# Regenerate OpenAPI spec after API changes (REQUIRED after changing endpoints)
./scripts/generate-openapi.sh

# Regenerate all client SDKs (Python, TypeScript, Rust, Go)
./scripts/generate-clients.sh
```

### 基准测试
```bash
# Accuracy benchmarks: LoComo, LongMemEval, BEAM and the coding-agent suite come
# from AMB (vectorize-io/agent-memory-benchmark), which owns their datasets,
# judge and scoring. Run them against a local server, or any deployment with
# --api-url. See hindsight-system-evals/README.md.
cd hindsight-system-evals
uv run run-amb --dataset locomo --split locomo10
uv run run-amb --dataset longmemeval --split s -- --category single-session-user

# Performance benchmarks
./scripts/benchmarks/run-perf-test.sh                      # System perf (mock LLM + pg0)
./scripts/benchmarks/run-perf-test.sh --scale tiny          # Quick smoke test
./scripts/benchmarks/run-consolidation.sh
```

## 架构

### Monorepo 目录结构
- **hindsight-api-slim/**：带记忆引擎的核心 FastAPI 服务（Python，uv）
- **hindsight-api/**：对外发布的分发包，提供 `hindsight-api`、`hindsight-worker`、`hindsight-local-mcp` 以及 `hindsight-admin` CLI 入口
- **hindsight-all/** 与 **hindsight-all-slim/**：完整版与精简版独立分发捆绑包
- **hindsight-all-npm/**：内嵌本地守护进程的 Node.js 生命周期管理器（发布为 `@vectorize-io/hindsight-all`）
- **hindsight-control-plane/**：管理后台 UI（Next.js，npm）
- **hindsight-cli/**：CLI 工具（Rust，cargo，API 客户端使用 progenitor）
- **hindsight-clients/**：生成的 SDK 客户端（Python、TypeScript、Rust、Go）
- **hindsight-docs/**：Docusaurus 文档站点
- **hindsight-integrations/**：各框架集成（LiteLLM、CrewAI、LangGraph、Pydantic AI、AG2、Claude Code、coding-agents 等）
- **hindsight-embed/**：嵌入式 Python CLI 和本地守护进程管理器（连接本地 API，或回退到 uvx hindsight-api）
- **hindsight-system-tests/**：通过 SDK 针对本地桩服务驱动的黑盒端到端集成测试套件
- **hindsight-system-evals/**：由独立 LLM 评判模型针对真实提供商打分的端到端质量评测套件
- **hindsight-integration-tests/**：需要运行中服务（在线 API 或 docker-compose）的 E2E 与集成测试套件
- **hindsight-extensions/**：服务端扩展槽位（多租户/认证、HTTP 端点、MCP 工具、操作校验器、记忆防御）
- **hindsight-dev/**：开发工具与基准测试

### 核心引擎（hindsight-api-slim/hindsight_api/engine/）
- `memory_engine.py`：retain/recall/reflect 操作的主调度器
- `llm_wrapper.py`：LLM 抽象层，支持 OpenAI、Anthropic、Gemini、VertexAI、Groq、MiniMax、Ollama、LM Studio、LiteLLM、Claude Code、Cursor、Antigravity、GitHub Copilot、DeepSeek、Fireworks、Codex (openai-codex)、xAI (xai-oauth)、Llama.cpp、Nous 等（完整提供商列表见 `hindsight-docs/docs/developer/configuration.mdx`）
- `embeddings.py`：嵌入生成，支持本地（SentenceTransformers）以及独立/远程提供商（进程内：onnx；远程：tei、openai、cohere、zeroentropy、litellm、google 等）
- `cross_encoder.py`：重排，支持本地（CrossEncoder）以及独立/远程提供商（进程内：flashrank、onnx、jina-mlx；远程：tei、cohere、siliconflow、zeroentropy、litellm、google、alibaba 等）
- `query_analyzer.py`：查询意图分析

**retain/**：记忆摄取流水线
- `orchestrator.py`：协调 retain 流程
- `fact_extraction.py`：基于 LLM 的事实抽取

**search/**：多策略检索
- `retrieval.py`：主检索调度器
- `graph_retrieval.py`：图谱检索抽象基类
- `fusion.py`：用于合并结果的倒数排名融合
- `reranking.py`：交叉编码器重排

**memories/**：记忆存储，拥有记忆触及的每一张表（`base.py` 是接口，`postgres.py` + `pg/` 是默认的 Postgres 存储，也是唯一允许出现这些表名的地方）
- `pg/entity_resolver.py`：实体抽取与归一化
- `pg/links.py`：实体链接的创建与管理
- `pg/link_expansion.py`：基于链接扩展的图谱检索

### API 层（hindsight-api-slim/hindsight_api/api/）
- `http.py`：覆盖全部 REST 端点的 FastAPI HTTP 路由
- `mcp.py`：Model Context Protocol 服务端实现

主要操作：
- **Retain**：存储记忆，抽取事实/实体/关系，支持文档分块
- **Recall**：通过 4 种并行策略（语义、BM25、图谱、时间）加重排来检索记忆
- **Reflect**：基于记忆和心智模型、考虑倾向特质的推理
- **Pages**：自动刷新的合成文档树（心智模型），由 LLM 基于记忆库观察综合而成；可搜索、可导出为 markdown，并可通过 hindsight-cli（`hindsight fs mount`）以只读方式挂载到文件系统
- **指令与心智模型**：管理行为准则（Directives）和沉淀事实（Mental Models）

### 数据库
PostgreSQL 加 pgvector（同时也支持 Oracle 23ai）。Schema 通过 `hindsight-api-slim/hindsight_api/alembic/` 下的 Alembic 迁移管理。迁移在 API 启动时自动执行。

关键表：`banks`、`documents`、`chunks`、`entities`、`memory_units`、`unit_entities`、`memory_links`

### 添加数据库迁移

Hindsight 用同一棵 Alembic 迁移树同时支持 PostgreSQL 和 Oracle 23ai。每个迁移文件都通过 `run_for_dialect` 分发，它会根据当前连接调用 `_pg_upgrade` 或 `_oracle_upgrade`。如果某个迁移遗漏了这个分发器，pytest lint（`tests/test_migration_shape.py`）会让 CI 失败。

1. **在 `hindsight-api-slim/hindsight_api/alembic/versions/` 中新建迁移文件**：
   - 文件名格式：`<revision_id>_<description>.py`（例如 `f1a2b3c4d5e6_add_new_index.py`）
   - 使用唯一的十六进制 revision ID（12 个字符）
   - 将 `down_revision` 设为上一个迁移的 revision ID

2. **迁移模板**（`script.py.mako` 模板会生成骨架，你需要补全函数体）：
   ```python
   """Description of the migration

   Revision ID: f1a2b3c4d5e6
   Revises: <previous_revision_id>
   Create Date: YYYY-MM-DD
   """
   from collections.abc import Sequence
   from alembic import context, op

   from hindsight_api.alembic._dialect import run_for_dialect

   revision: str = "f1a2b3c4d5e6"
   down_revision: str | Sequence[str] | None = "<previous_revision_id>"
   branch_labels: str | Sequence[str] | None = None
   depends_on: str | Sequence[str] | None = None


   def _pg_schema_prefix() -> str:
       """Schema-qualifier for raw SQL on PG (multi-tenant search_path)."""
       schema = context.config.get_main_option("target_schema")
       return f'"{schema}".' if schema else ""


   def _pg_upgrade() -> None:
       schema = _pg_schema_prefix()
       op.execute(f"CREATE INDEX ... ON {schema}table_name(...)")


   def _pg_downgrade() -> None:
       schema = _pg_schema_prefix()
       op.execute(f"DROP INDEX IF EXISTS {schema}index_name")


   def _oracle_upgrade() -> None:
       # Oracle 23ai equivalent. Use op.get_bind().exec_driver_sql for forms
       # that Alembic core does not model (vector/text indexes, partitions).
       op.execute("CREATE INDEX ... ON table_name(...)")


   def _oracle_downgrade() -> None:
       op.execute("DROP INDEX IF EXISTS index_name")


   def upgrade() -> None:
       run_for_dialect(pg=_pg_upgrade, oracle=_oracle_upgrade)


   def downgrade() -> None:
       run_for_dialect(pg=_pg_downgrade, oracle=_oracle_downgrade)
   ```

   **仅适用于某一方言的迁移。** 如果某项改动确实不适用于某个方言（例如启用 `pg_trgm` 仅 PG 支持），就省略未使用的槽位：
   ```python
   def upgrade() -> None:
       run_for_dialect(pg=_pg_upgrade)  # oracle slot intentionally absent → no-op
   ```
   要让这种不对称是有意为之。不要仅仅因为没想到就把 Oracle 槽位留空，照抄一个 PG 迁移却漏掉 Oracle 那一半，正是 schema 逐渐漂移的根源。

3. **在本地运行迁移**：
   ```bash
   # Set database URL and run migrations for the base schema plus all tenants
   uv run hindsight-admin run-db-migration

   # Run on a specific tenant schema
   uv run hindsight-admin run-db-migration --schema tenant_xyz
   ```

## 关键约定

### 代码质量

**在写代码之前，先阅读 `.claude/skills/code-review/SKILL.md`**，了解完整的编码规范（Python 风格、类型安全、TypeScript 风格、通用原则）。

**在完成 Python 或 TypeScript/Node 改动后，务必运行 lint 脚本**：
```bash
./scripts/hooks/lint.sh            # packages that differ from origin/main
LINT_ALL=1 ./scripts/hooks/lint.sh # everything, as CI does
```

死代码检测在 CI 中运行（`check-unused-code` 任务），分两个层级：
- **阻断级**：未使用的导入（ruff `F401`）和变量（`F841`），`lint.sh` 会自动移除它们，而 `verify-generated-files` 会在残留差异时失败；此外还有 **knip**，用于发现孤立的控制平面文件以及未使用（或未列入清单）的 `package.json` 依赖。
- **提示级**：整个未使用的 Python 函数（vulture）以及未使用的控制平面*导出*（shadcn/ui 这套界面是刻意保留的），只做提示，不做阻断。

在本地同时运行这两项：
```bash
./scripts/hooks/check-unused.sh
```

**完成任何实现工作后，运行 `/code-review`**，核对你的改动是否符合项目规范（缺少测试、死代码、类型安全等）。在认为任务完成之前，先修复所有"必须修复"的问题。

**强制要求：在推送代码或创建 pull request 之前运行 `/code-review`。** 在所有"必须修复"的问题解决之前，不要推送，也不要创建 PR。

### 测试

大多数测试是确定性的（MockLLM、纯函数），可以直接断言。

**任何面向用户的能力都需要在 `hindsight-system-tests/` 中有一个黑盒故事。**
这些测试通过已发布的 Python 客户端驱动一个真实的 `hindsight-api` 进程，不接触引擎，也不写 SQL，它们的存在是为了捕捉约 500 个文件的 api-slim 套件在结构上无法覆盖的缺陷：那些位于步骤*之间*接缝处的缺陷，例如整合过程把底层事实抹掉，或者一次迁移丢失了它的证据。当一次改动新增了某个可以说出名字的能力，或者让两个既有能力首次相遇时，就补一个故事，而组合本身正是其他任何测试都不覆盖的部分。参见该包的 README，以及 `.claude/skills/code-review/SKILL.md` 第 6b 步的评审清单。

**验证 LLM 行为的测试使用真实 LLM 加 LLM-as-judge。** 当被测对象是*模型如何理解提示词*（分类、归属判定、维度保持、指令遵循）时，MockLLM 无法模拟，且在跨提供商和跨运行时做精确的字符串/枚举断言会不稳定。改用以下模式：

1. 把测试模块标记为 `pytestmark = pytest.mark.hs_llm_core`（单一提供商，CI 在 core-LLM 任务中运行）。只有提供商矩阵验收测试才用 `hs_llm_mat`。
2. 调用真实流水线（`LLMConfig.from_env()`、`_get_raw_config()`），例如 `extract_facts_from_text(...)`。
3. 用评判模型而不是字符串匹配来断言：
   ```python
   from tests.llm_judge import assert_meets_criteria
   facts_summary = "\n".join(f"- [{f.fact_type}] {f.fact}" for f in facts)
   await assert_meets_criteria(
       response=facts_summary,
       criteria="The first-person user statements are classified 'world' and attributed to the user, not the agent.",
       context="What the input said and who was speaking.",
   )
   ```

经验法则：
- **凡是非确定性的都要交给评判模型**，包括 `fact_type` 分类和说话人归属判定。不要硬断言 `fact_type == "..."`；应当把 `[fact_type] fact` 形式的摘要交给评判模型。那些确实确定性的结构性事实（计数、字段是否存在、某个子串是否被注入到提示词中）仍然在快速单元测试中直接断言。
- **拆分测试面**：确定性的机制（提示词组装、抑制逻辑）用快速的非 LLM 单元测试覆盖，模型跟随行为用一个 `hs_llm_core` 评判测试覆盖。（示例组合：`test_narrator_resolution.py` + `test_narrator_context_override.py`。）
- 评判模型与被测提供商相互独立（默认为 Gemini）；绝不要用你正在测试的那次调用来做评判。

### 记忆库
- 每个记忆库是一个隔离的记忆存储（相当于给某个用户/智能体一个"大脑"）
- 倾向特质（怀疑、字面、同理心三个特质，1-5 级）和记忆库使命（`reflect_mission`，原名 background）通过记忆库配置（`PATCH /v1/default/banks/{bank_id}/config`）配置，影响 reflect
- 记忆库隔离是严格的，不会跨库泄漏数据
- 旧版的 profile 和 background 端点已废弃（返回 HTTP 410），改用记忆库配置

### API 设计
- 所有端点在每次请求中只操作单个记忆库
- 跨记忆库查询由客户端负责编排
- 倾向特质只影响 reflect，不影响 recall

### 控制平面 API 路由

在数据平面 API（hindsight-api）中新增或修改参数时，你必须同步更新代理到它的控制平面路由：

1. **API 路由**（`hindsight-control-plane/src/app/api/`）：
   - `recall/route.ts`：代理到 `/v1/default/banks/{bank_id}/memories/recall`
   - `reflect/route.ts`：代理到 `/v1/default/banks/{bank_id}/reflect`
   - `memories/retain/route.ts`：代理到 `/v1/default/banks/{bank_id}/memories/retain`
   - 其他路由遵循相同模式

2. **客户端类型**（`hindsight-control-plane/src/lib/api.ts`）：
   - 更新 `recall()`、`reflect()`、`retain()` 等方法的 TypeScript 类型定义。

3. **新增 API 参数时的检查清单**：
   - 在路由处理函数中提取参数（从 `body` 解构）
   - 把参数传给 SDK 调用
   - 更新 `lib/api.ts` 中的客户端类型定义
   - 更新所有需要使用该参数的 UI 组件

### Harness 归属（某个文档由哪个编码智能体写出）

`hindsight-integrations/coding-agents/` 会给它保留的每个文档打上编码智能体标记，以便控制平面展示对应 logo，而不是显示又一个 `key=value` 标签：

- `metadata.harness = "<id>"`：权威字段
- 标签 `harness:<id>`：同样的值，便于文档列表按其筛选

这些 id 由该集成的 HookSpecs（`src/harness/hook-lifecycle.ts`，15 个 harness）和持久化插件入口（`src/harness/registry.ts`，7 个 harness）定义：
当前包括 `antigravity-cli`、`claude-code`、`cline-cli`、`codebuddy`、`codex`、`copilot-cli`、`cursor-cli`、`dcode`、`devin-cli`、`dsh`、`factory-droid`、`grok-build`、`kilo`、`kimi-code`、`opencode`、`opencode2`、`pi`、`prime-agent`、`qwen-code`、`traecode`、`workbuddy`、`zcode`。

控制平面在 `hindsight-control-plane/src/lib/harness-logo.ts` 中解析该值（元数据优先于标签），并用 `components/ui/harness-logo.tsx` 在文档表格和文档详情对话框中渲染。**把一个 harness 加入集成，意味着要在同一次改动中把它加入那个注册表**：把它的图标从 `hindsight-docs/static/img/icons/` 复制过来（如果文档站点没有收录，就从该智能体自己的品牌素材中取），放到 `hindsight-control-plane/public/img/harness/`，并新增一条记录。不要注册没有任何东西写入的 id，有测试断言注册表与实际产出的集合一致，另外还有一份显式的已废弃 id 清单，以保证已经保留的文档仍能显示其 logo。未注册的 harness 不算错误，它只是不显示 logo，仍作为普通元数据呈现。

### coding-agents 文档由唯一的 README 生成

`hindsight-integrations/coding-agents/README.md` 是该包配置的唯一来源。它会生成两个配套技能，`skill/hindsight-coding-agent/SKILL.md`（日常记忆使用，保持简短）和 `skill/hindsight-coding-agent-setup/SKILL.md`（安装、配置、诊断）。**绝不要手工编辑这两个技能或文档页面**，它们全部是生成的：

```bash
cd hindsight-integrations/coding-agents && npm run skill:build   # README -> skill/*/SKILL.md
node hindsight-docs/scripts/sync-coding-agents-doc.mjs           # README -> docs page
```

技能所复制的区域在 README 中用 `<!-- skill:begin -->` / `<!-- skill:end -->` 标记；标记为 `skill="setup"` 的区域进入 setup 技能，未标记的进入日常技能。
仅供智能体使用的部分（工具、署名、纠错）位于 `skill-src/preamble.md`，setup 技能的开头位于 `skill-src/setup.md`。
`src/docs-freshness.test.ts` 会在技能过期或存在未记录的 `RawConfig` 字段时失败。重新生成之前先运行 `./scripts/hooks/lint.sh`，因为 prettier 会重新调整 README 中表格的排版，而基于未格式化源文件生成的产物会在 CI 的字节比对中失败。

### Hermes 文档由唯一的 README 生成

同样的安排，一个生成器：`hindsight-integrations/hermes/README.md` 是 Hermes 集成页面的唯一来源。**绝不要手工编辑 `hindsight-docs/docs-integrations/hermes.md`**，它是生成的：

```bash
node hindsight-docs/scripts/sync-hermes-doc.mjs                  # README -> docs page
```

文档构建会用同一个脚本加 `--check` 运行，因此过期的页面会导致构建失败。脚本中 `DROP_SECTIONS`（当前是 `Development`）列出的章节仅保留在仓库里，维护者向的说明应当放在那里，README 中的其他内容都会发布到公开页面。

要向该目录交付改动，在 Hermes 插件目录的 pin 移动之前不会触达任何用户：针对 `NousResearch/hermes-agent` 开一个后续 PR，同时把 `sha` 和 `version` 一起更新，位置在 `plugin-catalog/hindsight.yaml`。

### 添加新集成

`hindsight-integrations/` 中的每个新集成在合并前必须满足以下全部条件：

1. **测试是必需的**，测试必须模拟或实际调用外部系统（mock 框架的接口并验证集成确实正确调用了 Hindsight）。只对辅助函数做纯单元测试是不够的。
2. **CI 任务**：在 `.github/workflows/test.yml` 中按现有模式添加一个测试任务（例如 `test-crewai-integration`）。该任务必须构建、安装依赖并运行 `uv run pytest tests -v`。同时把该集成加入 `detect-changes` 的输出，以便只有其文件变更时才运行。
3. **发布流程**：把集成名称加入 `scripts/release-integration.sh` 中的 `VALID_INTEGRATIONS` 数组，以便通过标准发布流程发布。
4. **遵循项目代码规范**：Python 风格、类型安全、结构化数据不用裸 dict、不返回多元素元组（参见 `.claude/skills/code-review/SKILL.md`）。

如果上述任何一项缺失，该集成就是不完整的，不得推送或合并。

### GitHub 标签

只使用已经存在的标签（`gh label list`）。绝不新建标签，也绝不添加清单之外的标签，API 会静默地创建它。任何不在 `.github/workflows/label-allowlist.yml` 白名单中的标签都会被自动删除。区域： `core`、`integration`、`integration:<name>`。依赖他人时使用：`waiting-for-external`。

### 变更日志

绝不要往变更日志里添加"Unreleased"条目（例如 `hindsight-docs/src/pages/changelog/**`）。变更日志条目由发布脚本（`./scripts/release-integration.sh`）在实际发布版本时写入。如果某个缺陷修复或特性需要在发布前记录，就写在 PR/commit 里，发布工具会把它呈现在已发布的变更日志章节中。

### 添加新的 API 配置项

配置遵循分层系统：**全局（环境变量） → 租户（通过扩展） → 记忆库（数据库）**。

字段必须归类为**分层的**（可按租户/记忆库覆盖）或**静态的**（仅限服务器级别）。

#### 添加新的配置字段

1. **config.py**（`hindsight-api-slim/hindsight_api/config.py`）：
   - 为环境变量名添加 `ENV_*` 常量（例如 `ENV_MY_SETTING = "HINDSIGHT_API_MY_SETTING"`）
   - 为默认值添加 `DEFAULT_*` 常量
   - 把字段加入 `HindsightConfig` dataclass，并加上类型标注
   - **标记为可配置**：如果该字段应能通过 API 按租户/记忆库覆盖，就把它加入 `_CONFIGURABLE_FIELDS` 集合
   - 在 `from_env()` 方法中加入初始化逻辑

   ```python
   # Configurable field (can be overridden per-tenant/bank via API)
   _CONFIGURABLE_FIELDS = {
       ...,
       "my_setting",  # Add here for configurable
   }

   # Static field - just don't add to _CONFIGURABLE_FIELDS
   ```

2. **main.py**（`hindsight-api-slim/hindsight_api/main.py`）：
   - 对于普通的由环境变量支撑的配置字段无需改动。CLI 从 `_get_raw_config()` 启动，因此新的 `HindsightConfig` 字段会自动带过去。
   - 如果新字段应能通过 CLI flag 覆盖，在 `_parse_cli_args()` 中添加对应的 argparse 选项，并把该字段加入靠近"CLI override"注释处的 `dataclasses.replace(config, ...)` 调用。

3. **在 MemoryEngine 中使用分层配置**：
   ```python
   # Config is resolved automatically per bank via ConfigResolver
   config_dict = await self._config_resolver.get_bank_config(bank_id, context)
   value = config_dict["my_setting"]
   ```

4. **使用静态配置**（非分层）：
   ```python
   from ...config import get_config
   config = get_config()
   value = config.my_static_field
   ```

5. **文档**（`hindsight-docs/docs/developer/configuration.mdx`）：
   - 加入对应章节的表格，包含变量名、说明、默认值
   - 标注它是否为分层的（可按记忆库覆盖）

6. **环境变量模板**（`.env.example`）：
   - 把该变量加入对应章节，可选项加注释，并配一条简短的行内说明（与文档条目保持一致）。
   - 该文件是环境变量模板的唯一来源：
     `scripts/dev/setup.sh` 会把它复制为 `.env`，而 `hindsight-embed` 附带了一份打包副本（`hindsight-embed/hindsight_embed/env.example`），用于生成 embed/profile 配置。编辑 `.env.example` 后，要把它重新复制到 embed 包（`cp .env.example hindsight-embed/hindsight_embed/env.example`），否则同步测试 `test_bundled_template_matches_repo_root` 会失败。

#### 分层与静态的划分准则

**分层**（可按记忆库覆盖）：
- LLM 设置（提供商、模型、API key、base URL）
- 操作级设置（retain 模式、分块大小等）
- 因客户/记忆库而异的特性开关

**静态**（仅限服务器级别）：
- 基础设施设置（数据库 URL、端口、主机）
- 全局限制（最大并发操作数）
- 系统级特性开关

## 环境搭建

### 推荐：一键引导
运行开发环境搭建脚本，自动安装工具链（uv、Node、Rust）、同步工作区依赖、预热本地 ML 模型，并构建核心产物：
```bash
./scripts/dev/setup.sh
```

### 手动搭建
```bash
cp .env.example .env
# Edit .env with the LLM provider/model and credentials for your setup

# Python deps (workspace-wide)
uv sync

# Node deps (uses npm workspaces)
npm install
```

常见服务设置：
- `HINDSIGHT_API_PORT`：API 服务端口（默认：`8888`）
- `HINDSIGHT_CP_PORT`：控制平面开发脚本端口（默认：`9999`，Next.js 应用读取 `PORT`）
- `HINDSIGHT_CP_DATAPLANE_API_URL`：控制平面后端 URL（默认：`http://localhost:8888`）

LLM 设置：
- `HINDSIGHT_API_LLM_PROVIDER`：openai、anthropic、gemini、deepseek、groq、minimax、ollama、lmstudio、fireworks、openai-codex、xai-oauth 等（完整提供商列表见 `hindsight-docs/docs/developer/configuration.mdx`）
- `HINDSIGHT_API_LLM_API_KEY`：需要密钥的提供商所用的 API key
- `HINDSIGHT_API_LLM_MODEL`：模型名称（默认值因提供商而异）

可选（默认使用本地模型，完整列表见配置文档）：
- `HINDSIGHT_API_EMBEDDINGS_PROVIDER`：local（默认）、tei、onnx、openai、cohere、zeroentropy、litellm、google 等
- `HINDSIGHT_API_RERANKER_PROVIDER`：local（默认）、tei、cohere、flashrank、siliconflow、zeroentropy、litellm、google、alibaba 等
- `HINDSIGHT_API_DATABASE_URL`：外接 PostgreSQL（默认使用内嵌的 pg0）
- `HINDSIGHT_API_ENABLE_BANK_CONFIG_API`：允许按记忆库写入配置（默认 true，读取始终允许）
