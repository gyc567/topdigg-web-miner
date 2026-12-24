# 工作流商店

首发把可安装工作流做成单独商品。阅读会员仍只管 Money Lab 和 AI Daily。

## 货架

- 路由：`/workflows`、`/workflows/:slug`、`/workflows/:slug/install`
- 只有通过样片和出片验收的工作流才会进入 `listedWorkflows()`
- 公开 MIT 的 `alien-commerce` 不是付费包，当前不上架
- 标价：单品 `$29` / `¥199`
- 首发不卖月付、年付、终身通行证

## 购买开关

`workflowPurchaseGate()` 固定关闭。原因写在页面上：

- 没有通过验收的工作流
- 工作流真实结账尚未核实

`POST /api/checkout` 不接受 `workflow` 计划，因此不会创建付款会话。页面展示人民币标价，但不放支付宝或微信支付按钮。大陆支付宝未在本次核对中确认；微信文档虽写支持一次性支付，商户账号也未实测。

## 权益

- 表：`workflow_purchase`
- 阅读会员、积分、邀请、单篇解锁都不能打开工作流
- `GET /api/workflows?slug=` 先要求登录，再检查未退款的购买记录。该路径改写到现有的 `/api/account` 函数，避免 Hobby 部署超过 12 个 Serverless Function
- Node 函数走到的相对导入必须带 `.js` 或 `.json`。Vercel 把 TypeScript 编成 Node ESM 后，`./catalog` 会在运行时找不到模块
- 当前没有已发布安装包，通过权益检查后仍返回未发布

## 账户与退款文案

账户页单独列出已购工作流。退款、授权、登录规则写在工作流列表页。隐私政策改为需要账号登录和付款。
