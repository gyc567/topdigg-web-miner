# TK 爆款雷达每日数据更新（常驻操作手册）

`/tk-radar` 页面的数据来自 `src/lib/tk-radar.json`。这份 JSON 由 VM 上的 cron 每天
07:00（Asia/Shanghai）重新生成，站点需要把它拉进仓库并重新部署才会更新。

## 数据源

| 项 | 值 |
|---|---|
| 生成端 | VM，`~/workspace/tk-bestseller-radar/site-data/tk-radar.json` |
| 生成频率 | 每天 07:00（Asia/Shanghai） |
| 站点副本 | `src/lib/tk-radar.json`（页面直接 import，静态打包） |
| 首次基线 | `2026-12-11`（`RADAR_BASELINE_DATE`，页面显示「首日基线」） |

## 自动更新（推荐）

仓库内置 GitHub Actions：`.github/workflows/tk-radar-daily.yml`

- 触发：`cron: "0 23 * * *"`（= 每天 07:00 CST），也可在 Actions 页手动 `workflow_dispatch`
- 流程：拉取 → 校验 → 写入 `src/lib/tk-radar.json` → commit → push（push 触发 Vercel 部署）→ 过期检测
- 提交者身份：`TopDigg Bot <bot@topdigg.com>`

### 需要配置一次

仓库 **Settings → Secrets and variables → Actions → Variables** 新增：

| 变量 | 说明 |
|---|---|
| `TK_RADAR_SOURCE_URL` | 指向 JSON 的 HTTPS 地址，例如 `https://<VM 可访问地址>/tk-radar.json` |

未配置时任务不会报错，只跳过自动更新、执行过期检测（数据断流时会红叉告警）。

> VM 上的 JSON 需要能被 GitHub Actions 访问（对外可达或走内网穿透）。若不便暴露，
> 改用下面的手工/VM 侧方案。

## 手工或 VM 侧更新

```bash
# 本机有源文件时
npm run update:tk-radar -- --from ~/workspace/tk-bestseller-radar/site-data/tk-radar.json

# 顺手提交（push 后触发 Vercel 部署）
npm run update:tk-radar -- --from /path/to/tk-radar.json --commit
```

来源优先级：`--from` > 环境变量 `TK_RADAR_SOURCE` > 默认路径 `~/workspace/tk-bestseller-radar/site-data/tk-radar.json`。

在 VM 上跑（需有本仓库的 checkout 与 git 凭据）：

```bash
cd <repo> && node scripts/update-tk-radar.mjs --from ~/workspace/tk-bestseller-radar/site-data/tk-radar.json --commit
```

## 校验规则（不通过就拒绝写入，仓库文件保持原样）

- 顶层必需字段齐全（`date`、`top_sellers`、`tiktok_full`、`deviantly_top10`、
  `category_mix_top20`、`shops_top5`、`reasons`、`copyable_angles`、`lessons`、
  `replicate_skill_md`、`scripts` 等）
- `date` 为 `YYYY-MM-DD`，且**不早于**现有数据、**不晚于**今天
- 关键数组非空、`replicate_skill_md` 非空
- 写入格式与现有文件一致（2 空格缩进、无尾换行），避免无意义的整文件 diff

## 过期检测

```bash
npm run check:tk-radar                      # 默认容忍 2 天
node scripts/check-tk-radar-freshness.mjs --max-age-days 1
```

数据落后超过阈值时退出码为 1。CI 每天跑一次，断流当天就能在 Actions 上看到告警。

## 页面上的诚实性提示

数据落后 ≥1 天时，`/tk-radar` 会自动：

- 日期标签从「首日基线」变为「每日更新」（首日快照为 `2026-12-11`）
- 顶部显示黄色提示条：`本页数据为 YYYY-MM-DD 的快照（距今 N 天）`
- 标题从「今天美国店，什么卖得最疯？」改为「N 天前的美国店，什么卖得最疯？」

对应实现：`src/lib/tk-radar.ts` 的 `radarFreshness()`，用例见 `src/lib/tk-radar.test.ts`。

## 排障

| 现象 | 排查 |
|---|---|
| 页面日期没滚动 | 依次查：VM cron 是否跑 → 产物是否更新 → `npm run check:tk-radar` → GitHub Actions 是否成功 → Vercel 是否重新部署 |
| Actions 报「校验失败」 | 新 JSON 缺字段或 date 异常；按上面的校验规则排查，脚本会打印具体原因 |
| Actions 报「找不到来源文件」 | `--from` 路径或 `TK_RADAR_SOURCE_URL` 不对 |
| 部署后页面还是旧数据 | Vercel 未被 push 触发（查 Vercel Deployments），或预渲染缓存未失效（`computeDataHash` 已把 `src/lib/*.json` 计入，通常无需手动清） |
