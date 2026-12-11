# Plan: TK 爆款雷达页面上线 + Twitter 专栏下线

## Context

TikTok Shop 美国店爆款雷达已产出首份日报（2026-12-11），数据在 `~/workspace/tk-bestseller-radar/site-data/tk-radar.json`，每天 07:00（Asia/Shanghai）由 cron 重新生成。用户已确认：站点新增 `/tk-radar` 真实页面，主菜单“Twitter专栏”替换为“TK 爆款雷达”，旧 Twitter 专栏页面直接删除。

调查结论（2026-12-11，读代码确认）：

- “Twitter专栏” = 导航项 `site.ts nav.main` → `/columns/twitter` → `ColumnPage`（`siteConfig.columns.twitter`，栏目记录里唯一的栏目）。
- “Twitter分析” = `/twitter` → `TwitterIndex` / `TwitterPost` + `siteConfig.twitter.analyses` + `public/content/twitter/*.md`，是另一个独立功能，用户没有要求删除，**本次不动**。
- 首页 `Index.tsx` 有一张 Twitter 专栏卡片（`siteConfig.columns.twitter`），随专栏一起替换为雷达预告卡。
- 数据惯例：JSON 数据文件放 `src/lib/`，静态 import（见 `blog-data.ts` / `money-lab-data.ts` 导入 `*-meta.json`）。预渲染缓存 `computeDataHash` 会自动把 `src/lib/*.json` 计入 dataHash，`/tk-radar` 作为静态路由随数据变化自动重渲染，无需改缓存逻辑。
- 参考设计：Muse web artifact《爆款雷达日报》（slug `bao-kuan-lei-da-ri-bao`）：顶部双冠军、4 张图、6 原因、6 题材、5 启发、skill 全文复制、3 条口播脚本复制。

## Goals

- [x] `/tk-radar` 页面上线，数字全部来自 `src/lib/tk-radar.json`，组件内不硬编码数字
- [x] 主菜单“Twitter专栏”改为“TK 爆款雷达”→ `/tk-radar`（5 语言）
- [x] Twitter 专栏彻底删除：路由、页面组件、栏目配置、首页卡片、预渲染与 sitemap 列表、llms.txt 栏目段
- [x] “Twitter分析”（`/twitter`）不受影响
- [x] 新增功能有 vitest 测试（雷达数据纯函数）
- [x] 不新增依赖；图表用纯 CSS 横条 + 手写 SVG 环形图

## Tasks

- [x] 数据：`tk-radar.json` 拷入 `src/lib/tk-radar.json`，补 `top_sellers.tiktok_by_sold.reviews: 180046`（简报值；字段可选，未来刷新缺失时页面不崩）
- [x] 新建 `src/lib/tk-radar.ts`（类型 + 纯函数：Top10 排序、环形图分段、价格事实、复制文本构造）与 `src/lib/tk-radar.test.ts` —— 类型后拆入 `src/lib/tk-radar-types.ts`，使 `tk-radar.ts` ≤ 200 行（STEERING.md 文件大小限制）
- [x] 新建 `src/components/tk-radar/`：`CopyButton.tsx`、`BarChart.tsx`、`CategoryDonut.tsx`、`ChampionCards.tsx`、`ChartPanels.tsx`、`CopyBlocks.tsx`
- [x] 新建 `src/pages/TkRadar.tsx` + `App.tsx` 路由 `/tk-radar`
- [x] `site.ts`：导航项替换；删除 `columns`、`ColumnConfig`、`Account`、`getColumnById`
- [x] `Index.tsx`：专栏卡片改为雷达预告卡（不带数字，避免过期）
- [x] `scripts/build-routes.mjs`：`/columns/twitter` → `/tk-radar`；`scripts/build-sitemap.js` 同上（priority 0.8）；`scripts/build-llms.mjs`：descMap 同上并删除“Columns — Top Accounts”硬编码段，改为雷达段
- [x] 删除 `src/pages/ColumnPage.tsx`（进废纸篓，可恢复）
- [x] 验证：重读全部新建/改动文件；JSON 回拷 VM 做 `json.load`；VM 内用 Node 跑真实 helper 逻辑冒烟（仅 JSON import 行需加 `with { type: "json" }` 以适配 Node，其余代码原样）—— 冒烟通过；期间发现并修正测试断言错误：评分区间实为 4.2–4.8，不是简报写的 4.0–4.9（页面显示值由 JSON 计算，不受影响）

## Verification

- `npm run build`（含 build:sitemap/build:prerender）全绿 —— **本次无法在 Mac 上跑 shell，需用户确认后自行执行**
- `npm test`（`npx vitest run src/lib/tk-radar.test.ts`）通过 —— 同上，需用户执行
- 手工验收：打开 `/tk-radar`，双冠军、4 张图、6 原因、6 题材、5 启发、skill 与 3 脚本复制按钮、底部数据口径齐全；打开 `/columns/twitter` 应 404；主菜单无“Twitter专栏”；`/twitter` 正常
- 数据铁律：TikTok sold 不写成“30 天销量”（写“榜单显示销量”）；Deviantly 收入标“预估收入（估算值）”；原因标“分析推测，仅供参考”；镁脚本配“非医疗建议”声明；首日基线，无昨日对比（变化从 2026-12-12 起）

## 每日更新

雷达数据每天 07:00（Asia/Shanghai）由 cron 在 VM 侧重新生成 `~/workspace/tk-bestseller-radar/site-data/tk-radar.json`。更新站点只需两步：把新 JSON 拷到仓库 `src/lib/tk-radar.json`（覆盖），重新部署（Vercel 自动构建）。不用改任何组件代码；`computeDataHash` 会让预渲染缓存随数据失效。注意：新 JSON 若缺 `top_sellers.tiktok_by_sold.reviews`，冠军卡的评价数芯片自动隐藏，不会报错。
