# 文档索引

永久文档。文档规则见 [AGENTS.md](AGENTS.md) → 项目文档。

## 指南

- [博客 Frontmatter 规范](docs/blog-frontmatter-guide.md) — 避免 markdown frontmatter 解析失败导致空白页
- [静态资源管理规范](docs/static-resources-guide.md) — 避免 HTML/静态资源链接失效
- [SVG 图片复制功能指南](docs/svg-image-copy-guide.md) — SVG 一键复制为图片到剪贴板
- [AI Daily 多语言工作流](docs/ai-daily-i18n-workflow.md) — 新增一期 5 语言日报的 SOP：zh-Hans 主稿 → AI 生成 4 语言 md → build → 浏览器实测
- [AI 产品分析 多语言工作流](docs/ai-products-workflow.md) — 新增一篇产品拆解的 SOP：frontmatter 模板 + 翻译规范（数据字段跨 5 文件一致）+ 数据准确性巡检
- [TK 爆款雷达每日数据更新](docs/tk-radar-daily-update.md) — 数据源在 VM 的 cron，自动更新/校验规则/过期告警/排障
- [赚钱实验室会员锁](docs/money-lab-membership.md) — 详情上锁、单篇/积分/邀请权益与构建注意
- [工作流商店](docs/workflow-store.md) — 首发货架、购买关闭原因、权益与阅读会员分离

## 优化方案

- [构建速度优化记录](docs/build-speed-optimization.md) — 构建 7m18s→1min；prerender 增量缓存设计；ai-products frontmatter 必填教训
- [TopDigg 优化方案（审计修订版）](docs/optimization-plan.md) — 项目整体优化方案 v2 审计
- [删除首页"联系"菜单方案](docs/delete-contact-nav-plan.md) — 删除导航菜单中的"联系"链接
- [SEO + GEO 优化方案 v3](docs/seo-geo-optimization-plan.md) — 完整 SEO/GEO 优化方案（融合版）
- [SEO + GEO 审计笔记 v2→v3](docs/seo-geo-audit-notes.md) — 方案自审修订记录

## 集成

- [Analytics & Search Console 配置](docs/analytics-setup.md) — GA4 / Clarity / GSC 三件套 env 驱动接入
- [Google AdSense 展示广告](docs/adsense-setup.md) — 文章页广告位；发布商 ID 为空时不加载脚本

## 进度与测试报告

- [SEO/GEO 会话进度（2026-07-28）](docs/seo-progress-2026-07-28.md)
- [测试报告 2026-07-27（死代码/依赖清理）](docs/test-report-2026-07-27.md)
- [修复与测试报告 2026-07-28](docs/test-report-2026-07-28.md)

## 规范（有明确反馈的改进）

- [前端优化规范](docs/guidelines/frontend-optimization.md) — 改前端要看着浏览器
- [性能调优规范](docs/guidelines/performance-tuning.md) — 先测量后优化
  - [首页标题字体与 LCP 验证](docs/guidelines/homepage-fonts.md) — 字符子集维护、导航中断回归、冷启动对照与[前端验证](docs/guidelines/frontend-optimization.md)
- [回测评估规范](docs/guidelines/backtest-evaluation.md) — 量化指标验证
- [SEO/GEO 优化规范](docs/guidelines/seo-geo-optimization.md) — 数据反馈迭代
- [发货迭代流程](docs/guidelines/ship-iteration.md) — 方案、本地全测、预览、等 Eric 同意后再合并；生产 READY 后做 API 和页面检查
  - [开发复盘](docs/guidelines/development-retrospective.md) — 近期发货坑、原因和对应流程改法

---
_Last updated: 2026-12-25_