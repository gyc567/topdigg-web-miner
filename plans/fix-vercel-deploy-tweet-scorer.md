# Plan: 修复生产部署使「推文打分器」下线生效

## Context
代码 `729d3c2` 已在 main，但 https://www.topdigg.com 仍显示推文打分器。根因：Deploy to Vercel Production 在 `vercel pull` 失败（Could not retrieve Project Settings）；线上 last-modified 停在 2026-11-26。

## Goals
- [x] 修复 CI：改用 GitHub Secrets 中的 ORG/PROJECT ID，避免硬编码失效
- [ ] 重新部署生产（阻塞：VERCEL_TOKEN 无法 retrieve Project Settings）
- [ ] 浏览器确认 www.topdigg.com 无推文打分器入口与首页推广

## Tasks
- [x] 更新 `.github/workflows/deploy.yml`（a7bb005）
- [x] push 触发 workflow（run 46603816941）
- [ ] **需要用户**：轮换 GitHub Secret `VERCEL_TOKEN`，并确认 ORG/PROJECT ID 对应 www.topdigg.com
- [ ] 重跑 Deploy workflow / Vercel Dashboard Redeploy
- [ ] 验收线上页面

## Blocker
`vercel pull` 仍失败：`Could not retrieve Project Settings`（secrets 已注入但仍无权限）。代码侧下线已完成（729d3c2）；线上 last-modified 停在 2026-11-26。

## Verification
- GHA Deploy 成功
- 线上导航无「推文打分器」，无 x.topdigg.com 推广
