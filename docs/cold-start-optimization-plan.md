# 冷启动优化方案：错误上报 · 用户反馈 · 激活码 · 折扣码

> 依据：[X 推文 @kongge_space（2027-01-01 17:48 CST）](https://x.com/kongge_space/status/2138935428757786891)
> ——「用 AI 做产品冷启动一定要做的事」第 7、8 条。
> 撰写日期：2027-01-02　仓库：`topdigg-web-miner`

---

## 0. 推文原文与解读

> 继续更新，用 AI 做产品冷启动一定要做的事：
>
> 7. 一定要做的事，让你的软件上报错误到后台，上报的错误可以直接给 Agent 来修复
> 8. 做用户反馈入口，然后用户反馈自己遇到的问题

两条都是**闭环**而非单点：

- **第 7 条**：错误必须从「用户手机上」流到「后台」，再流到「Agent」手里自动修。关键不是「接个 Sentry」，而是**错误要结构化到 Agent 能直接消费**（指纹、复现上下文、可判定的状态机）。
- **第 8 条**：反馈入口是「用户自己报问题」的口子，但真正价值在于**反馈和错误/日志互相印证**——用户说「这个页面打不开」+ 后台同时间有 `TypeError`，Agent 就能一次定位，不用追问。

作者原系列的前 1–6 条在 X 上已不可检索（账号在 FxTwitter 索引中返回 404，2027-01-02 核实）。本方案只锚定能验证的第 7、8 条，其余部分按项目自身缺口补齐。

---

## 1. 现状盘点（2027-01-02 实测代码，非推测）

### 1.1 变现与权益层（已相当完整）

| 能力 | 位置 | 状态 |
|---|---|---|
| 分区付费墙开关 | `src/config/paywall.ts` | `ai-daily`、`money-lab` = true；其余 false |
| 单篇解锁单价 | `src/config/paywall.ts` | `ARTICLE_UNLOCK_CREDITS = 20` |
| **credits 换文章** | `api/credits/redeem.ts` | 幂等：先插 `content_unlock` 行再扣款，扣款失败回滚行；`idempotency_key = redeem:{user}:{section}:{slug}` 防重复扣 |
| 支付下单 | `api/checkout.ts` | 只收 plan slug，product id 服务端白名单映射（不收浏览器传的产品 id） |
| 支付回调 | `api/webhooks/dodo.ts` | `payment.succeeded` → 写 `content_unlock`；`subscription.*` → 会员态；`credit.*` → 余额日志 |
| 邀请码 | `src/lib/membership/invite/invite-code.ts` | 8 位码（`abcdefghjkmnpqrstuvwxyz23456789`），`normalizeInviteCode` 限 `^[a-z0-9]{6,16}$` |
| 邀请奖励 | `src/lib/membership/constants.ts` | 邀请 3 人且对方完成邮箱验证 → `INVITE_GRANT_DAYS = 7` 天 |
| 数据表 | `src/db/app-schema.ts` | `content_unlock` / `workflow_purchase` / `invite_profile` / `invite_referral` |
| 建表方式 | `src/lib/membership/ensure-schema.ts` | `CREATE TABLE IF NOT EXISTS` 幂等语句列表，无 drizzle migration 流水线 |
| 账户中心 | `src/pages/Account.tsx` | 会员状态 / credits 余额 / 解锁记录 / 订阅门户 / 退出 |
| 付费墙 UI | `src/components/paywall/PaywallLock.tsx` | 「用 credits 解锁」+「直接购买」双按钮 |

### 1.2 观测层（第 7 条）—— **几乎为零**

| 能力 | 位置 | 状态 |
|---|---|---|
| 数据埋点 | `src/components/Analytics.tsx` | 仅 GA4 + Microsoft Clarity，env 驱动。**是行为分析，不是异常监控** |
| 全局异常捕获 | `src/main.tsx` | 有 `vite:preloadError` / `unhandledrejection` 监听，但**只用于 chunk 恢复（最多刷 3 次）**，不向任何后台上报 |
| React ErrorBoundary | — | **不存在**（`grep ErrorBoundary / componentDidCatch` 无结果） |
| 服务端错误上报 | — | **不存在**。Vercel 函数 try/catch 未接任何聚合服务，错误只进平台日志 |
| 错误落库 | — | **不存在**。没有任何 `error` 相关表 |

> 结论：今天用户在生产上遇到的任何 JS 异常，**我们既不知道它发生了，也不知道它发生在哪个页面的哪个用户身上**。第 7 条目前是 0 分。

### 1.3 反馈层（第 8 条）—— **只有一个「联系我们」文案**

全站检索 `feedback|反馈|contact` 的结果只有 `Privacy.tsx` / `About.tsx` / `AIDailyPost.tsx` / `AuthorBio.tsx` / `AdminLogin.tsx` / `AuraWorkbench.tsx` 里的静态文案，指向社交媒体或微信号。

- 无表单、无落库、无状态机、无法按页面归因、无法统计
- i18n 词条里**没有** `feedback` / `report` / `error` 任何顶层 key

> 结论：第 8 条目前是 0 分。用户想反馈，唯一路径是找到社交媒体账号——这一步会流失掉绝大部分真实反馈。

### 1.4 激活码 / 折扣码 —— **都不存在，但基础设施齐备**

| 需求 | 现状 | 关键发现 |
|---|---|---|
| 激活码（输入码 → 换 credits / 权益） | **不存在** | 现有 `api/credits/redeem.ts` 方向**相反**：是「花 credits 买文章」，不是「输入码换 credits」。两者名字极易混淆，实施时必须显式区分 |
| 折扣码（减价） | **不存在** | **Dodo Payments 原生支持**，`dodopayments@^2.63.0` 已安装，`node_modules/dodopayments/resources/discounts.d.ts` 有完整 `Discounts` 类：`create` / `retrieveByCode` / `update` / `delete` / `list` |
| 折扣码在结算页生效 | 未接 | `CheckoutSessionCreateParams` 有 `discount_codes?: Array<string>`（最多 20 个叠加）、`discount_id`、以及 `allow_discount_code?: boolean`（默认 true） |

**Dodo `DiscountCreateParams` 可用能力**（读自本地 SDK 类型，非文档猜测）：

```
amount                    折扣额，**basis points**（540 = 5.4%，10000 = 100%），最小 1
type                      'percentage' | 'flat'（'flat_per_unit' 被禁）
code                      ≤16 字符，服务端自动大写；不给则随机生成 16 位
customer_eligibility      'any' | 'first_time' | 'existing' | 'specific'
starts_at / expires_at    定时生效 / 过期
usage_limit               总兑换次数上限（≥1）
per_customer_usage_limit  单客户兑换次数上限（必须 ≤ usage_limit）
restricted_to             限定可用的 product id 列表
subscription_cycles       订阅折扣生效的计费周期数
metadata                  任意 KV —— **用于记录 campaign 归因**
currency_options          flat 码必填（要有可解析的 default 行）；percentage 码可选加封顶与最低消费
```

---

## 2. 方案总览

```
                        ┌──────────────── 用户侧 ────────────────┐
   浏览器异常  ────────▶ │  window.onerror / unhandledrejection  │
   React 崩溃  ────────▶ │  ErrorBoundary                        │
   API 异常   ────────▶ │  fetch 包装层 / Vercel 函数 try-catch  │
   用户反馈   ────────▶ │  反馈入口（浮动按钮 → 抽屉表单）        │
                        └───────────────┬──────────────────────┘
                                        │ sendBeacon / fetch(keepalive)
                        ┌───────────────▼──────────────────────┐
                        │  POST /api/telemetry/error           │
                        │  POST /api/feedback                  │
                        └───────────────┬──────────────────────┘
                                        │
        ┌───────────────────────────────▼───────────────────────────────┐
        │  Postgres: error_report · feedback · activation_code ·         │
        │           activation_redemption · discount_code                │
        └───────────────────────────────┬───────────────────────────────┘
                                        │
                        ┌───────────────▼───────────────────────────────┐
                        │  Agent 消费层（定时任务）                       │
                        │  ① 拉 open 的 error_report → 定位 → 改 → 标记   │
                        │  ② 拉 new 的 feedback → 归类 → 生成 issue       │
                        │  ③ 跑兑换漏斗 → 生成冷启动周报                  │
                        └───────────────────────────────────────────────┘

   激活码输入 ──▶ POST /api/credits/activate ──▶ 加 credits / 会员天数
   折扣码输入 ──▶ POST /api/checkout (discountCode) ──▶ Dodo discounts
```

**四个模块的分工（这是整套方案的关键，不是四个孤立功能）：**

| | 解决什么 | 作用在用户旅程 | 对应推文 |
|---|---|---|---|
| 错误上报 | 我们**知道自己坏在哪** | 静默，兜底 | 第 7 条 |
| 用户反馈 | 用户**把问题说出来** | 显式，主动 | 第 8 条 |
| 激活码 | 给**额度**，拉活/留存/补偿 | 事后 | 冷启动配套 |
| 折扣码 | 给**优惠**，拉新/转化 | 事前 | 冷启动配套 |

- **折扣码管「进来」**（首次下单减价）
- **激活码管「留下」**（已注册用户换额度、解锁权益）
- 两者归因到同一 `campaign` 字段，才能算出「哪个渠道带来的用户最后付费了」

---

## 3. 模块 A：错误上报后台（P0，对应第 7 条）

### 3.1 选型

| 方案 | 成本 | 能否满足「Agent 直接修」 | 结论 |
|---|---|---|---|
| Sentry / Bugsnag | 免费额度有限，错误上下文要再接一层导出 | 能，但要多写适配 | 备选 |
| Vercel 平台日志 | 免费 | ❌ 日志是文本流，没有状态机，Agent 拿不到「已修复/待确认」 | 不够 |
| **自建端点 + Postgres** | 一张表 + 一个 API 函数 | ✅ 表结构直接就是 Agent 的工作队列 | **推荐** |

推荐自建的理由：项目已有 Postgres + Drizzle + `ensure-schema.ts` 幂等建表模式，错误表天然就是 Agent 的任务队列；而「错误状态机」是通用监控产品不提供的。

### 3.2 数据模型

新增 `src/db/telemetry-schema.ts`（与 `app-schema.ts` 同风格），表 `error_report`：

```sql
CREATE TABLE IF NOT EXISTS error_report (
  id                TEXT PRIMARY KEY,
  fingerprint       TEXT NOT NULL,          -- 归一化 message+stack 的 hash，用于聚合
  message           TEXT NOT NULL,
  stack             TEXT,
  source            TEXT NOT NULL,          -- 'window' | 'react' | 'api' | 'fetch'
  route             TEXT,                   -- 当前路由 pathname
  url               TEXT,                   -- 完整 URL（须脱敏）
  user_agent        TEXT,
  user_id           TEXT,                   -- 已登录则填，否则 NULL
  session_id        TEXT,
  release           TEXT,                   -- 构建版本标识，便于对比「新版本引入的错」
  context           JSONB,                  -- 结构化上下文，禁止放 PII
  occurrence_count  INTEGER NOT NULL DEFAULT 1,
  status            TEXT NOT NULL DEFAULT 'open',  -- open|seen|fixed|ignored|wont_fix
  first_seen_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fixed_at          TIMESTAMPTZ,
  fix_note          TEXT
);
CREATE INDEX IF NOT EXISTS error_report_status_idx ON error_report (status, last_seen_at DESC);
CREATE INDEX IF NOT EXISTS error_report_fingerprint_idx ON error_report (fingerprint);
```

**指纹聚合规则**（`src/lib/telemetry/fingerprint.ts`，纯函数，必须可测）：
1. 取 `error.stack` 的**前 3 帧**，去掉行号、哈希化模块路径、绝对路径前缀
2. 消息里的数字、UUID、引号内容替换为占位符（`/:\d+/g` → `:N`）
3. `sha256(message + '|' + frames.join('|')).slice(0, 16)`
4. 同一 fingerprint 命中已存在行 → `occurrence_count + 1`、`last_seen_at` 更新，**不插入新行**

> 不聚合的后果：同一个错在 100 个用户身上 = 100 条记录，Agent 要去 dedupe；聚合后是 1 条、计数 100 —— 这才是「Agent 能直接修」的前提。

### 3.3 API 契约

**`POST /api/telemetry/error`**（Vercel Node function，放 `api/telemetry/error.ts`）

请求：
```jsonc
{
  "message": "TypeError: Cannot read properties of undefined (reading 'post')",
  "stack": "at fetchCredits (assets/index-a1b2.js:120:33) ...",
  "source": "fetch",          // window|react|api|fetch
  "route": "/ai-daily",
  "url": "https://www.topdigg.com/ai-daily",   // 服务端会剥离 query 中的敏感参数
  "release": "2027-01-02T08:14:00Z",
  "context": { "slug": "xxx", "status": 402 }  // 只放非 PII 的诊断字段
}
```

响应：`200 { ok: true, id, fingerprint, occurrenceCount }` / `202 { ok: true, deduped: true }`

**鉴权**：不要求登录（匿名错误也要抓），但登录态下从 session 取 `user_id`。绝不要求 token。

**`GET /api/telemetry/error`**（Agent 消费，需 `Authorization: Bearer $TELEMETRY_AGENT_TOKEN`）

- `?status=open&limit=50` → 按 `occurrence_count DESC, first_seen_at ASC` 排序返回
- `?fingerprint=xxx` → 返回该指纹的全部历史

**`PATCH /api/telemetry/error`**（Agent 回写）

```jsonc
{ "id": "...", "status": "fixed", "fixNote": "改用 safeOptional() 兜底，见 PR #123" }
```

### 3.4 前端接入点

| 位置 | 接入内容 |
|---|---|
| `src/lib/telemetry/reporter.ts`（新增） | `reportError(err, ctx)` —— **永不抛错**（上报失败静默吞掉），内部去重 5 秒内同 fingerprint 只发一次，`navigator.sendBeacon` 优先、`fetch(keepalive)` 兜底 |
| `src/main.tsx` | 在现有 `vite:preloadError` / `unhandledrejection` 监听**旁边**追加上报（**不要改动 chunk 恢复逻辑**，那是 2026-12-03 事故的修复点） |
| `src/components/ErrorBoundary.tsx`（新增） | 包住 `<Router>`，捕获 React 渲染期崩溃，渲染降级 UI 并上报；降级 UI 必须提供「复制诊断信息」按钮（用户能把它粘给反馈表单） |
| `src/lib/telemetry/fetch-wrap.ts`（新增） | 包装 `fetch`：非 2xx 且 `content-type` 是 JSON 时上报 `status` + `path`；**不读 body 内容**（避免采到用户数据） |
| `src/App.tsx` | `<ErrorBoundary>` 包住路由树；React Router 的 `errorElement` 接同一个上报函数 |

### 3.5 服务端接入点

`api/webhooks/dodo.ts` / `api/checkout.ts` / `api/credits/redeem.ts` 等 Vercel 函数：
在现有 try/catch 里，catch 分支追加一次 `reportError`，**但必须保留原有 `res.status(...)` 响应语义**——错误上报是旁路，不能改变接口行为。

### 3.6 Agent 修复闭环

```
cron（每 30 分钟）
  → GET /api/telemetry/error?status=open&limit=50
  → 按 occurrence_count 降序
  → 取 fingerprint + stack + route + release
  → Agent 定位代码
  → 改代码 → 跑 vitest → PATCH status=fixed + fixNote
  → 24 小时后复查 occurrence_count 未再增长 → 归档
```

#### ⚠️ 已知阻塞：sourcemap 当前是关闭的

**2027-01-02 实测 `vite.config.ts`：`build.sourcemap: false`**（注释写明「避免生成 .map 文件，减少 30-40% 构建产物大小」）。

后果：生产环境的 stack 长这样 —— `at fetchCredits (assets/index-a1b2.js:120:33)`。
**行号 120 是压缩后的行号，Agent 无法据此定位到 `src/lib/credits.ts`。** 没有 sourcemap，这条闭环断在最后一步，等于第 7 条只做了一半。

三个选项，各有取舍：

| 方案 | 做法 | 代价 / 风险 |
|---|---|---|
| **A（推荐）** 私有 sourcemap | 构建时额外产出 `sourcemap: 'hidden'`，`.map` 文件**不部署到公开 CDN**（构建后移到私有目录，存 GitHub artifact / 私有 S3 / 私有 Blob）；Agent 侧用私有 map 反查源码位置 | 需要一条「构建产物 → 私有存储」的流水线；错误上报只带 fingerprint + chunk 名，Agent 反查时用私有 map |
| B 开 `hidden` 且照常部署 | `sourcemap: 'hidden'` → 有 `.map` 文件但产物里没有 `//# sourceMappingURL=`，浏览器不自动加载 | **`.map` 文件仍在 CDN 上，用户直接访问 `/assets/index-a1b2.js.map` 就能拿到完整源码**。对一个公开内容站 = 源码与内容逻辑泄露。**不推荐** |
| C 不开 map，靠人工定位 | 只靠 fingerprint 聚合 + 错误上下文人工判断 | 每个错误仍要人肉看，Agent 自动修做不到。第 7 条的价值折损大半 |

**结论：走 A。** 具体改动：
1. `vite.config.ts` 保持 `sourcemap: false` 对外产物不变，另加一条构建后脚本 `scripts/extract-private-sourcemap.mjs`：在 `vite build` 产出后把 `dist/assets/*.map` 移到 `private-sourcemap/`（**在 `.gitignore` 内**），并上传到私有存储；同时生成一份 `sourcemap-index.json`（`chunk 文件名 → 源文件列表`），这份索引可以公开（只有文件名，没有源码）。
2. 错误上报时前端附带当前已加载的 chunk 名（`performance.getEntriesByType('resource')` 取 `.js` 结尾项，或直接用 `import.meta` 下的构建信息），Agent 用 chunk 名 + 私有 map 反查。
3. `release` 字段必须带**构建唯一标识**（当前是时间戳），否则 map 与产物对不上号。

> 这条是 P0-1 的**前置项**，不解决就不要承诺「Agent 自动修」。
> 验收：故意制造一个源码已知位置的错误 → 库里 fingerprint 记录正确 → Agent 用私有 map 能反查到**源文件与行号**（不是压缩产物行号）。

#### ✅ P0-0 实施记录（2027-01-02 已落地并实测通过）

**落地文件**

| 文件 | 作用 |
|---|---|
| `scripts/lib/build-id.mjs` | build id 生成/读写（单一事实源） |
| `scripts/lib/build-id.d.mts` | 供 `vite.config.ts` 的类型声明 |
| `scripts/lib/sourcemap-index.mjs` | 公开/私有索引 + **泄漏审计** |
| `scripts/lib/sourcemap-lookup.mjs` | 压缩行号 → 源码位置反查 |
| `scripts/extract-private-sourcemap.mjs` | 抽 map + 建索引 + 跑审计（失败即 exit 1） |
| `scripts/sourcemap-lookup.mjs` | 反查 CLI（`npm run sourcemap:lookup`） |
| `src/lib/build-info.ts` | 前端暴露 `BUILD_ID`（编译期内联，零请求） |

**关键改动**
- `vite.config.ts`：`build.sourcemap: false` → `'hidden'`；新增 `define.__BUILD_ID__`；新增 `topdigg:build-meta` 插件（closeBundle 写 `dist/build-meta.json`）
- `package.json`：`build:vite` 改为 `vite build && node scripts/extract-private-sourcemap.mjs`
- `.gitignore`：新增 `private-sourcemap/`
- 新增依赖：`source-map-js@1.3.0`（devDependency）

**实测结果（2027-01-02，真实构建）**
- 354 个 map 生成 → 全部移入 `private-sourcemap/<buildId>/`
- `dist` 残留 `.map` = **0**；产物 JS 含 `sourceMappingURL` = **0**
- 公开索引 `dist/sourcemap-index.json` 含源码路径 = **0**（只有 chunk 名与 map 相对路径）
- 私有索引含源文件列表 → Agent 反查可用
- 端到端反查：压缩产物 `assets/index-*.js` 第 2 行第 2053 列 → `src/components/ui/sonner.tsx:6` ✅ 与 map ground truth 完全一致
- 全量测试 **413/413 通过**（含新增 44 项），ESLint 无告警

**实施中踩到的三个坑（都记下来，别再踩）**

1. **块注释里出现 `*/` 会提前闭合注释** —— 文档里写 `private-sourcemap/<buildId>/**/*.map`，其中 `**/` 含 `*/`，直接导致 `SyntaxError: Unexpected token '*'`。写路径 glob 时避开 `*/` 连续出现。

2. **source-map-js 的行号是 1-based，列号是 0-based**（实测确认，与官方规范一致）：
   - `originalPositionFor({ line: 0 })` 会抛 `"Line must be greater than or equal to 1, got 0"`
   - 浏览器 stack 的列号是 1-based → 查 map 时**列号要减 1，行号不动**
   - 我一开始误判成「行号也要减 1」，改完测试立刻挂了 —— 幸好测试是多行 fixture，单行 fixture 靠 fallback 会"通过"（这正是「测试没失败 ≠ 校验器生效」的又一例）
   - 该结论已写成断言锁进 `sourcemap-lookup.test.mjs`

3. **`eachMapping` 的 `generatedLine` 与 `originalPositionFor` 的 `line` 同为 1-based**，但构造 stack 时别再 `+1`（我第一版验证脚本多加了 1，反查落到相邻 mapping，一度以为是库的问题）。

### 3.7 隐私与安全红线

1. **绝不采集**：密码、token、cookie、邮箱、手机号、用户输入框内容、聊天记录、完整 URL 的 query string（只取 pathname）
2. **context 字段白名单**：只允许 `slug` / `status` / `count` / `feature` 这类枚举型诊断字段，值长度截断 200 字符
3. **存储**：stack 与 message 截断至 8KB；`url` 剥离 query；`user_agent` 截断 512
4. **写入频率**：单用户 60 秒内最多 5 条；同一 fingerprint 全站每分钟最多新增 1 行（防错误风暴打爆数据库）
5. **访问控制**：`GET`/`PATCH` 必须带 agent token；错误表不得出现在任何面向用户的接口里

---

## 4. 模块 B：用户反馈入口（P0，对应第 8 条）

### 4.1 数据模型

表 `feedback`：

```sql
CREATE TABLE IF NOT EXISTS feedback (
  id            TEXT PRIMARY KEY,
  user_id       TEXT REFERENCES "user"(id) ON DELETE SET NULL,  -- 匿名可提交
  session_id    TEXT,
  email         TEXT,                   -- 用户主动填写才存，否则 NULL
  kind          TEXT NOT NULL,          -- bug | content_error | feature | billing | other
  message       TEXT NOT NULL,
  page_url      TEXT,                   -- 自动带当前 pathname
  app_route     TEXT,
  error_id      TEXT,                   -- 关联 error_report.id（见 4.4）
  browser       TEXT,                   -- UA 摘要
  attachment    TEXT,                   -- 截图 URL，可空
  status        TEXT NOT NULL DEFAULT 'new',  -- new|triaged|in_progress|resolved|rejected
  triage_note   TEXT,
  resolved_at   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS feedback_status_idx ON feedback (status, created_at DESC);
```

### 4.2 API

**`POST /api/feedback`** — 允许匿名；`kind` 枚举校验；`message` 长度 1–5000；同一 session 60 秒内最多 3 条。

**`GET /api/feedback`** — 仅 agent token。`?status=new&kind=bug`。

**`PATCH /api/feedback`** — agent token，回写 `status` / `triage_note`。

### 4.3 前端交互

- **入口**：`src/components/feedback/FeedbackButton.tsx` —— 全站右下角浮动按钮（所有路由可见），点击展开抽屉。
- **表单字段**：`kind`（单选 5 项） + `message`（多行，实时字数） + `email`（可选，填了才能回访） + 复选「附上我的错误诊断」（勾选则把当前页面最近的 `error_report` id 带上）。
- **自动附带**：页面 URL（pathname）、当前 locale、当前路由、上一次错误 id。
- **成功态**：明确告知「已收到」，并给出**可查询的反馈编号**（短 id），用户截图这编号就能被定位 —— 这是让反馈可闭环的前提。
- **移动端**：按钮不遮挡右下角内容；抽屉全屏化。
- **入口位置**：`src/App.tsx` 挂在 `<Router>` 内、`<ErrorBoundary>` 内（反馈组件自身出错时不能连反馈也报不了）。

### 4.4 与错误上报的联动（这是第 7、8 条的交叉点）

用户勾选「附上错误诊断」时，前端从 `reporter` 的本地环形缓冲（最近 5 条，内存态，不落库）里取最近的 error fingerprint 一并提交。后台建立 `feedback.error_id → error_report.id` 关联。

这样 Agent 拿到的不再是「用户说打不开」，而是「用户说打不开 + 后台同时段同路由有 `TypeError`，fingerprint=abc123，occurrence_count=37」。

### 4.5 i18n

新增顶层 key `feedback`（`kind`/`title`/`placeholder`/`submit`/`success`/`optionalEmail`/`attachError`/`error` 等约 18 条），**5 个语言目录必须同步**：`src/locales/{en,ja,vi,zh-Hans,zh-Hant}/translation.json`。
> `src/locales/i18n-keys.test.ts` 会校验 key 对齐 —— 只改一个语言会直接测试失败。这是现成的闸门，不要绕过。

---

## 5. 模块 C：激活码（P1）

### 5.1 定义（必须先说清，否则和现有代码混淆）

| | 现有 `api/credits/redeem.ts` | 本模块「激活码」 |
|---|---|---|
| 方向 | 花 **credits** → 买**文章** | 输入**码** → 得 **credits / 会员天数** |
| 触发 | 付费墙弹窗里的按钮 | 账户中心 / 兑换中心的输入框 |
| 语义 | 消费 | 发放 |

**激活码 = 可批量生成、可定向发放、可追踪来源的一次性（或限次）权益凭证。**

### 5.2 使用场景（冷启动怎么用）

| 场景 | 码类型 | 发放方式 |
|---|---|---|
| 社群/直播限量福利 | `credits` 100 分 | 评论区/群内发码 |
| KOL 合作返利 | `credits` 200 分 | 定向发给 KOL，metadata 记 `campaign=kol_xxx` |
| 新客激活礼包 | `days` 7 天会员 | 注册后弹窗发放 |
| 服务故障补偿 | `credits` 50 分 | 事故当天批量发给受影响用户 |
| 邀请加速 | `days` 3 天 | 邀请里程碑奖励 |

### 5.3 数据模型

```sql
CREATE TABLE IF NOT EXISTS activation_code (
  id               TEXT PRIMARY KEY,
  code_hash        TEXT NOT NULL UNIQUE,   -- sha256(归一化后的码)，不存明文
  code_hint        TEXT NOT NULL,          -- 前 4 位 + 后 2 位，如 "K7F3**Q9"，便于人工核对
  kind             TEXT NOT NULL,          -- 'credits' | 'days' | 'unlock'
  credits_amount   INTEGER NOT NULL DEFAULT 0,
  days             INTEGER NOT NULL DEFAULT 0,
  section          TEXT,                  -- kind='unlock' 时限定分区
  slug             TEXT,                  -- kind='unlock' 时限定文章
  max_redemptions  INTEGER NOT NULL DEFAULT 1,
  redeemed_count   INTEGER NOT NULL DEFAULT 0,
  expires_at       TIMESTAMPTZ,
  campaign         TEXT,                  -- 渠道归因
  created_by       TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS activation_code_campaign_idx ON activation_code (campaign);

CREATE TABLE IF NOT EXISTS activation_redemption (
  id          TEXT PRIMARY KEY,
  code_id     TEXT NOT NULL REFERENCES activation_code(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS activation_redemption_user_code_idx
  ON activation_redemption (user_id, code_id);   -- 同用户同码只能兑一次
```

**为什么存 hash 不存明文**：码会批量生成并分发给外部渠道，数据库泄露不应等于「所有码同时可用」。运营侧保留一份离线明文清单（不在仓库、不在数据库）用于人工核对，`code_hint` 用于客服核对。

**码的字符集**（复用 `invite-code.ts` 的无歧义字母表，避免 `0/O`、`1/l/I`）：
`abcdefghjkmnpqrstuvwxyz23456789`，长度 12，去掉分隔符后输入。

### 5.4 API

**`POST /api/credits/activate`**（需登录）
```jsonc
{ "code": "K7F3QX9MNP2V" }   // 12 位，无歧义字母表；示例值
```
处理顺序（幂等，任一步失败整体回滚）：
1. 归一化码（trim + lowercase），算 `code_hash`
2. 查 `activation_code` → 不存在 → `404 Invalid code`
3. 校验 `expires_at`、`redeemed_count < max_redemptions`
4. **先**插 `activation_redemption`（唯一索引拦重复）→ 冲突 → `200 { alreadyRedeemed: true }`（不重复发放）
5. 按 `kind` 发放：
   - `credits` → `dodo.creditEntitlements.balances.createLedgerEntry(..., { entry_type: "credit", idempotency_key: "activate:{code_id}:{user_id}" })`
   - `days` → 写 `invite_profile.access_until`（复用现有会员时长字段，取较大值）
   - `unlock` → 复用 `src/lib/membership/access/unlock-write.ts` 写 `content_unlock`（`source: "code"`）
6. `activation_code.redeemed_count + 1`
7. 失败 → 删除 redemption 行 + 回滚已发放额度（ledger entry 用负数冲正）→ `502`

> `idempotency_key` 必须沿用 `api/credits/redeem.ts` 的既有约定（`{prefix}:{user}:{section}:{slug}`），dodo 侧才不会重复入账。

**`GET /api/credits/activate`** — 登录用户查看自己的兑换历史与剩余额度。

### 5.5 管理端（发码）

项目当前只有 `src/pages/AdminLogin.tsx`（给 `/creators/admin` 用），**没有通用后台**。两条路：

- **路线 A（推荐，先做）**：一个 Node 脚本 `scripts/gen-activation-codes.mjs`，本地/服务器执行，参数 `--kind credits --amount 100 --count 50 --campaign kol_xxx --expires 2027-02-01`，输出 CSV（含明文码 + hash）。适合冷启动阶段——量小、批次少、需要人工把码发到群里。
- **路线 B（后做）**：`/admin/codes` 后台页，管理员登录后可生成、导出、停用、看兑换统计。**前置依赖通用 admin 鉴权**（当前没有），工作量更大，冷启动期性价比低。

### 5.6 前端

- `src/pages/Redeem.tsx`（新增路由 `/redeem`）：**兑换中心**，一个页面放三种入口 —— 激活码输入框、折扣码输入框、邀请码（现有 `api/invite/index.ts` 的输入）。
- `src/pages/Account.tsx`：在 credits 余额下方加「兑换激活码」入口 + 兑换历史列表。
- i18n 新增 `redeem` 顶层 key，5 语言同步。

---

## 6. 模块 D：折扣码（P1）

### 6.1 原则：**不自建金额逻辑，直接用 Dodo 原生 discounts**

理由：折扣涉及税费、订阅续费周期、退款比例、`restricted_to`、多码叠加上限（20）——自己算必然和 Dodo 对不上账。`dodopayments@^2.63.0` 的 `Discounts` 类已具备全部所需能力（见 §1.4）。

### 6.2 归因表（本地留一份，用于运营统计）

Dodo 的 `metadata` 能存 KV，但**没法在本站做 SQL 聚合**，所以本地镜像一张表：

```sql
CREATE TABLE IF NOT EXISTS discount_code (
  id               TEXT PRIMARY KEY,
  dodo_discount_id TEXT NOT NULL,
  code             TEXT NOT NULL UNIQUE,
  kind             TEXT NOT NULL,        -- 'percentage' | 'flat'
  amount           INTEGER NOT NULL,     -- basis points
  currency         TEXT,
  campaign         TEXT,                 -- 与 activation_code.campaign 同命名空间
  usage_limit      INTEGER,
  times_used       INTEGER NOT NULL DEFAULT 0,
  starts_at        TIMESTAMPTZ,
  expires_at       TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 6.3 创建折扣码

**脚本 `scripts/gen-discount-code.mjs`**（或复用 §5.5 的管理端）：

```js
const discount = await dodo.discounts.create({
  type: "percentage",          // 或 "flat"
  amount: 2000,                // 20% = 2000 basis points（注意不是 20）
  code: "WELCOME20",
  customer_eligibility: "first_time",   // 首单优惠的核心限制
  usage_limit: 500,
  per_customer_usage_limit: 1,
  expires_at: "2027-02-01T00:00:00Z",
  metadata: { campaign: "launch_jan", source: "x_bio" },
});
```

> **单位陷阱**：`amount` 是 basis points，`20%` 要写 `2000`，不是 `20`。写错就是 0.2% —— 这类错不会报错，只会让优惠看起来「没生效」，且退款率上升。必须写一个断言测试：`createDiscountAmount(20) === 2000`。

### 6.4 接入结算

**`api/checkout.ts` 改动**：
1. `createCheckoutSession` 的 `opts` 增加 `discountCode?: string`
2. 传给 Dodo：
```js
const payload = {
  product_cart: [{ product_id: productId, quantity: 1 }],
  customer,
  always_create_new_customer: false,
  allow_customer_editing_email: false,
  allow_discount_code: true,                 // 让用户在结算页也能改码
  ...(opts.discountCode ? { discount_codes: [opts.discountCode] } : {}),
  metadata: { plan, user_id: user.id, ...(opts.discountCode ? { discount_code: opts.discountCode } : {}) },
  ...(opts.returnUrl ? { return_url: opts.returnUrl } : {}),
};
```
3. **服务端预校验**：`dodo.discounts.retrieveByCode(code)` → 校验未过期、未超 `usage_limit`、`customer_eligibility` 匹配当前客户 → 不合法返回 `400 { error: "Invalid discount code" }`，**不创建 session**（避免建了 session 但折扣没生效，用户以为没优惠）
4. **不信任前端金额**：折扣后的最终金额以 Dodo 结算为准，前端只显示「已应用折扣码」，**不自行计算折后价**

### 6.5 前端

- `src/pages/Redeem.tsx` 的折扣码输入框：输入 → `POST /api/checkout/discount/preview`（新增轻量端点，服务端调 `retrieveByCode` + `CheckoutSessionPreview` 拿真实折后价）→ 展示「20% off，剩余 312 份」→ 用户确认 → 带码进结算。
- **必须有真实折后价预览**。用 Dodo 的 preview API，不要用本地算术——flat 码的 `currency_options`、最低消费门槛、封顶规则本地算不出来。
- `PaywallLock.tsx` 的「购买」按钮旁加折扣码输入（可折叠）。
- i18n 5 语言同步。

### 6.6 冷启动打法（激活码 vs 折扣码怎么配合）

| 阶段 | 手段 | 目的 | 归因字段 |
|---|---|---|---|
| 曝光 | X / 博客文章 / 落地页 | 引流 | `campaign` |
| 首单 | 折扣码 `WELCOME20`（`customer_eligibility: first_time`，20% off，限 500 份） | 转化 | `discount_code.campaign` |
| 注册 | —— | —— | `invite_referral` / 账号创建时间 |
| 激活 | 激活码 `WELCOME100`（100 credits，注册后弹窗发放） | 首次体验完整（能解锁 5 篇） | `activation_code.campaign` |
| 留存 | 激活码 `KEEP7`（7 天会员） | 二次回访 | 同上 |

**为什么两个都要**：折扣码把人拉进来但拉不进来「用起来」——新用户注册后面对付费墙，没额度会直接走。激活码解决「第一眼看到的内容值不值 20 credits」这个卡点。

---

## 7. 模块 E：冷启动运营闭环（P2）

### 7.1 统一兑换中心

`/redeem` 一个页面收三种码，避免用户在三个地方找入口：

```
/redeem
├── 激活码输入   → POST /api/credits/activate     → 加 credits / 会员天数 / 解锁
├── 折扣码输入   → POST /api/checkout/discount/preview → 预览折后价 → 进结算
└── 邀请码输入   → POST /api/invite                → 现有接口（邀请 3 人给 7 天）
```

### 7.2 漏斗口径

```
曝光 → 落地页 → 注册 → 首单（折扣码）→ 激活（激活码）→ 解锁 ≥1 篇 → 7 日回访 → 续费
```

每一步的事件写入各自的表，统一用 `campaign` 关联。出一张周表：

| campaign | 注册 | 首单 | 激活 | 解锁 | 7日回访 | 续费 | CAC |
|---|---|---|---|---|---|---|---|
| launch_jan | | | | | | | |

### 7.3 Agent 周报（复用模块 A 的消费模式）

`GET /api/telemetry/…` 那套「Agent 拉取 → 处理 → 回写状态」已经跑通的话，同一个 cron 里加第二个任务：

- 拉本周 `feedback`（status=new）→ Agent 归类（bug / 内容纠错 / 需求 / 计费）→ 回写 `status` + `triage_note`，bug 类自动关联 `error_report`
- 拉本周错误报表 → Top 10 指纹 + 修复状态
- 拉兑换漏斗 → 生成本周冷启动周报（Markdown，发到 X / 邮件）

---

## 8. 落地顺序与验收

### 阶段划分

| 阶段 | 内容 | 依赖 | 预估 | 状态 |
|---|---|---|---|---|
| **P0-0** ⭐ | 私有 sourcemap 流水线（`build.sourcemap` 保持 false，额外产出私有 `.map` + 公开索引） | 无 | 0.5 天 | ✅ **2027-01-02 完成** |
| **P0-1** | `error_report` 表 + `POST/GET/PATCH /api/telemetry/error` + `fingerprint.ts` + vitest | P0-0 | 1 天 | 待做 |
| **P0-2** | `reporter.ts` + `ErrorBoundary` + `main.tsx` 挂钩 + `fetch-wrap` | P0-1 | 1 天 | 待做 |
| **P0-3** | `feedback` 表 + `POST/GET/PATCH /api/feedback` + `FeedbackButton` 抽屉 + 5 语言 i18n | P0-1 | 1.5 天 | 待做 |
| **P0-4** | feedback ↔ error 联动 + 反馈编号回执 | P0-2, P0-3 | 0.5 天 | 待做 |
| **P1-1** | `activation_code` + `activation_redemption` 表 + `POST /api/credits/activate` + `gen-activation-codes.mjs` | 无 | 1.5 天 | 待做 |
| **P1-2** | `discount_code` 表 + `gen-discount-code.mjs` + `checkout.ts` 接入 + preview 端点 | P1-1 | 1 天 | 待做 |
| **P1-3** | `/redeem` 兑换中心页 + Account 入口 + 5 语言 i18n | P1-1, P1-2 | 1 天 | 待做 |
| **P2** | Agent 周报 cron + 漏斗表 | P0-*, P1-* | 1 天 | 待做 |

**合计 ≈ 10 人日。** P0 五个小步各自独立可上线，不必等 P1。
**P0-0 必须最先做** —— 没有它，第 7 条的「Agent 自动修」不成立（§3.6）。

### 每阶段的验收（客观量，不看「没报错」）

**P0-1/2（错误上报）**
- 注入一个已知错误（`window.onerror` 手动触发）→ 库里**恰好 1 行**，`occurrence_count=1`
- 同一错误触发 3 次 → **仍然 1 行**，`occurrence_count=3`
- 同一错误但 stack 第 4 帧不同 → **仍 1 行**（验证指纹只取前 3 帧）
- 改 message 里的数字（`id=1` → `id=2`）→ 指纹**相同**（验证数字归一化）
- 未登录状态报错 → 库里 `user_id IS NULL`，且**能查到**（匿名错误不丢）
- 上报接口返回 500 → 页面**不崩**（reporter 永不抛错）
- **生产构建产物里不存在可公开访问的 `.map`**（`curl -I https://<domain>/assets/<chunk>.js.map` → 404）
- 私有 map 反查：故意在 `src/lib/credits.ts` 制造错误 → Agent 反查得到**源文件路径 + 源行号**（不是压缩产物行号）

**P0-3/4（反馈）**
- 提交一条反馈 → 返回**短编号**，该编号能在库里查到
- `kind` 传非法值 → `400`
- `message` 超 5000 字 → `400`
- 同 session 60 秒内第 4 条 → `429`
- 勾选「附错误诊断」→ 反馈行的 `error_id` 非空且能 join 到 `error_report`
- **改一个语言的 i18n 而不改其余 4 个 → `i18n-keys.test.ts` 必须失败**（验证闸门真的会拦）

**P1-1（激活码）**
- 正常码 → credits 增加、`redemption` 落 1 行、`redeemed_count` +1
- **同一用户兑同一码两次 → 只发放一次**（第二次返回 `alreadyRedeemed`）
- 码被用满（`redeemed_count == max_redemptions`）→ `409`
- 过期码 → `410`
- 发放中途 dodo 扣款失败 → **redemption 行被删除、credits 未变**（补偿逻辑）
- **同一码并发兑换 10 次 → 只成功 1 次**（唯一索引压测）
- 库里**搜不到明文码**（只有 hash + hint）

**P1-2（折扣码）**
- `createDiscountAmount(20) === 2000` 断言通过（basis points 单位）
- `first_time` 码：已付费用户再输入 → **不能叠加**
- 过期码 → `400`，**且不创建 checkout session**
- 结算页最终金额 = Dodo 预览金额（**不得由前端计算**）
- `usage_limit` 用尽 → 拒绝

**P1-3（兑换中心）**
- 三种码各自走通，入口在 `/redeem` 与 `/account` 都能到达
- 5 语言 key 对齐测试通过

### 跨阶段的硬性要求

1. **每张新表都要加进 `ensure-schema.ts`**（或新建同风格的 `ensure-schema.ts`），保持 `CREATE TABLE IF NOT EXISTS` 幂等
2. **5 语言 i18n 必须同步**，`i18n-keys.test.ts` 是现成闸门
3. **每个新 API 函数配一个 vitest 用例**（项目已有 `api/checkout.test.ts`、`api/webhooks/dodo.test.ts` 的先例）
4. **不许留 `test.skip` / 占位实现**
5. 涉及金额的逻辑必须有**正反例双向测试**（本项目教训：只测正例，校验器根本没生效）

---

## 9. 风险与不做的事

| 风险 | 应对 |
|---|---|
| 错误上报采到用户隐私 | §3.7 白名单；上线前人工审一遍 `context` 的所有写入点 |
| 错误风暴打爆数据库 | 采样 + 限流 + 指纹聚合（§3.2/3.7） |
| 上报本身拖慢首屏 | `sendBeacon` + `keepalive`，绝不同步阻塞 |
| sourcemap 缺失导致 Agent 无法定位 | P0-1 必须同步确认 `vite.config.ts` 的 `build.sourcemap`；否则闭环断在最后一步 |
| 折扣码金额算错（basis points） | §6.3 断言 + 预览用 Dodo API |
| 折扣被薅（一人多号） | `customer_eligibility: first_time` + `per_customer_usage_limit: 1` + 邮箱验证 |
| 激活码被批量套利 | 存 hash + 限次 + 归因 campaign + 异常兑换量告警 |
| 反馈里混入垃圾/攻击 | 限流 + kind 枚举 + Agent 预分类，不自动进开发队列 |
| i18n 漏一个语言 | `i18n-keys.test.ts` |

### 明确不做（本次范围外）

- **不做通用 admin 后台**（当前没有通用鉴权体系，冷启动期性价比低）→ 发码走脚本
- **不做 Sentry 接入**（自建已满足 Agent 消费需求，且不引外部依赖）
- **不做附件/截图上传**（一期只留字段；二期再评估 Vercel Blob）
- **不做反馈自动开 issue**（先人工 triage，避免 Agent 把噪声当需求）
- **不做 iOS/Android 端埋点**（当前只有 Web）

---

## 10. 附录：新增文件清单

```
api/telemetry/error.ts                      # 错误上报 API（POST/GET/PATCH）
api/feedback.ts                             # 反馈 API（POST/GET/PATCH）
api/checkout/discount/preview.ts            # 折扣码预览（折后价以 Dodo 为准）

src/db/telemetry-schema.ts                  # error_report + feedback 表（Drizzle）
src/db/redeem-schema.ts                     # activation_code + activation_redemption + discount_code
src/lib/telemetry/fingerprint.ts            # 错误指纹归一化（纯函数）
src/lib/telemetry/reporter.ts               # 前端上报（永不抛错）
src/lib/telemetry/fetch-wrap.ts             # fetch 包装（只上报状态码，不读 body）
src/lib/telemetry/ensure-schema.ts          # 新表幂等建表
src/lib/redeem/activation.ts                # 激活码校验与发放（幂等）
src/lib/redeem/discount.ts                  # 折扣码创建与金额换算（basis points）
src/components/ErrorBoundary.tsx            # React 错误边界
src/components/feedback/FeedbackButton.tsx  # 浮动入口 + 抽屉表单
src/pages/Redeem.tsx                        # 兑换中心（激活码/折扣码/邀请码）

scripts/gen-activation-codes.mjs            # 批量生成激活码 → CSV
scripts/gen-discount-code.mjs               # 创建 Dodo 折扣码 + 落本地表
scripts/extract-private-sourcemap.mjs        # 构建后抽出 .map 到私有目录（不进 CDN）

docs/cold-start-optimization-plan.md        # 本方案
```

**新增 .gitignore 条目**（实施时加）：`private-sourcemap/`

**i18n 需同步的文件（5 个）**：
`src/locales/{en,ja,vi,zh-Hans,zh-Hant}/translation.json` —— 新增 `feedback`、`redeem`、`telemetry` 三个顶层 key。

---

## 11. 与推文的对应关系（一句话验收）

| 推文条目 | 本方案对应 | 完成的标志 |
|---|---|---|
| 第 7 条：软件上报错误到后台，错误直接给 Agent 修 | 模块 A（P0-1/2） | 线上任意 JS 报错 → 后台有结构化行 → Agent 拉到 → 改完 → 状态变 `fixed` → occurrence 停止增长 |
| 第 8 条：做用户反馈入口，用户反馈自己遇到的问题 | 模块 B（P0-3/4） | 任意页面右下角可提交 → 落库带页面/路由 → 有编号可回执 → Agent 分拣 → 用户拿到回应 |
| 冷启动配套：激活码 | 模块 C（P1-1） | 批量发码 → 用户在 `/redeem` 输码 → 额度到账 → 渠道可归因 |
| 冷启动配套：折扣码 | 模块 D（P1-2） | 创建带 `first_time` 限制的码 → 结算页生效 → 折后价以 Dodo 为准 → 用量可统计 |
