# 赚钱实验室会员锁

列表继续公开标题和摘要。详情全文不进前端包，由 `/api/content/money-lab/:slug` 在权益校验后返回。

## 谁能读正文

- 有效月付或年付订阅：AI Daily 与赚钱实验室都能读
- 邀请 3 个完成邮箱验证的人：获得 7 天，两栏都能读
- `$4.90` 单篇购买或 20 积分解锁：只打开对应栏目的那一篇

现金单篇必须带 `slug` 和 `section` 结账。Dodo `payment.succeeded` webhook 验签后写入 `content_unlock`。

## 构建

`npm run build:money-lab` 在付费开关打开时把全文写到 `api/_gated/`，并删除客户端正文 JSON。

## 预览前的库表

接口会执行 `CREATE TABLE IF NOT EXISTS` 创建邀请表，并把解锁唯一索引改成 `(user_id, section, content_slug)`。本轮不合并正式站、不部署生产。
