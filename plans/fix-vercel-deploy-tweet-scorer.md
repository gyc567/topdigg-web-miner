# Plan: 修复生产部署使「推文打分器」下线生效

## Context
代码 `729d3c2` 已在 main，但 https://www.topdigg.com 仍显示推文打分器。根因：Deploy to Vercel Production 在 `vercel pull` 失败（Could not retrieve Project Settings）；线上 last-modified 停在 2026-11-26。

## Goals
- [ ] 修复 CI：改用 GitHub Secrets 中的 ORG/PROJECT ID，避免硬编码失效
- [ ] 重新部署生产
- [ ] 浏览器确认 www.topdigg.com 无推文打分器入口与首页推广

## Tasks
- [ ] 更新 `.github/workflows/deploy.yml`
- [ ] 提交并 push，触发 / 重跑 workflow
- [ ] 验收线上页面

## Verification
- GHA Deploy 成功
- 线上导航无「推文打分器」，无 x.topdigg.com 推广
