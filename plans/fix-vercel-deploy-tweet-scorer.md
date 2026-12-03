# Plan: 修复生产部署使「推文打分器」下线生效

## Context
代码 `729d3c2` 已在 main，但 https://www.topdigg.com 仍显示推文打分器。根因：Deploy to Vercel Production 在 `vercel pull` 失败（Could not retrieve Project Settings）；线上 last-modified 停在 2026-11-26。

## Root cause（最终定论，2026-12-03）
**不是 token 权限问题。** 真正的断点是 **本仓库的 Vercel 原生 Git 集成（per-repo 链接）在 12-01 之后断开**：
- 账号级连接、GitHub App、套餐都是好的 —— 同账号下兄弟仓库 `hugo-content-web` 到 12-02 仍有 vercel[bot] 自动部署；
- 本仓库 vercel[bot] deployment 停在 09-03，且无 GitHub hook / App 安装记录；
- 而 `deploy.yml`（token 路径）最后成功是 **11-14**，之后 100 次 run 全 failure —— 它是**错误路径**，不是解法。

11-26 的内容是**原生集成**部署的（线上 llms.txt `Generated: 2026-11-26T10:17:11Z` 与 commit `918115f` 提交时间差 1 分钟 = 同一构建）。

## Resolution
Eric 在 Vercel 后台重新连接了 Git（Settings → Git → `gyc567/topdigg-web-miner`，Production Branch = `main`）。
**`deploy.yml` 已退役（删除），只保留原生 Git 集成这条路径。**

## Goals
- [x] 修复 CI：改用 GitHub Secrets 中的 ORG/PROJECT ID，避免硬编码失效
- [x] 重新部署生产
- [x] 浏览器确认 www.topdigg.com 无推文打分器入口与首页推广

## Tasks
- [x] 更新 `.github/workflows/deploy.yml`（a7bb005）
- [x] push 触发 workflow（run 46603816941）
- [x] **用户操作**：在 Vercel 后台重连本仓库的 Git 集成
- [x] 移除 `.github/workflows/diagnose-vercel.yml`（排查用调试 workflow，f72355c）
- [x] **退役** `.github/workflows/deploy.yml`（90355ea）—— 原生集成已覆盖 prerender 职责
- [x] 更新 README 部署说明（push 即自动部署）
- [x] 验收线上页面

## Verification
- [x] commit status 出现 `Vercel` context → success「Deployment has completed」
- [x] deployments API 出现 vercel[bot]：`2026-12-03T14:38:09Z vercel[bot] f72355c`
- [x] 线上 llms.txt `Generated:` 从 `2026-11-26T10:17:11Z` → `2026-12-03T14:34:27Z`
- [x] 线上文章日期新增 11-29 / 11-30 / 12-01 / 12-02 / 12-03
- [x] 线上导航无「推文打分器」，无 x.topdigg.com 推广
