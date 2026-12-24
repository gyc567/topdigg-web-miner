# TopDigg 功能与质量测试报告

2026-12-24 · [main 固定版本 f681552](https://github.com/gyc567/topdigg-web-miner/commit/f6815528aefc096891f6abc2ed48bdc7d00ff53f) · Ubuntu / Node 24.22.3 / npm 10.8.3 / Chromium 系浏览器

**结论：核心浏览流程可用，但建议先修预渲染再发布。** 两次独立构建都显示 469 页成功，逐页核对后却各有一篇详情页输出首页，而且出错的文章不同。这个问题会影响直接读取 HTML 的读者、搜索引擎与分享预览，不能靠构建退出码或单元测试判断。没有检查线上部署，不能据此认定线上已经出错。

## 1. 实测结果

| 检查 | 结果 | 说明 |
|---|---|---|
| 锁文件安装 | 通过 | 655 个包；禁安装脚本，使用本机 Chrome |
| Vitest + V8 | 51 个文件，367 通过、0 失败、0 跳过 | 含内容加载、路由、国际化、工作流、会员权益、结账和支付回调逻辑；不代表真实交易 |
| 覆盖率 | 行 36.47%（3530/9677），分支 77.51%（493/636） | 语句 36.47%，函数 29.40%；项目配置只统计 src 下 TS/TSX，不含 API 和构建脚本。登录、雷达等页面行覆盖为零，另做了浏览器测试 |
| npm run build | 两轮退出码均为 0 | 各 469 页、0 缓存、0 跳过、0 报错；另在现有产物上关闭缓存重跑预渲染一次，亦成功。Aura 外部请求被隔离，使用仓库缓存 |
| 本地静态资源 | 30/30 HTTP 200 | 仅项目 smoke 脚本枚举的媒体、图标等，不等于线上所有 URL 可用 |
| TypeScript | 失败 | 干净检出 28 文件 60 错；生成数据后强制复检 26 文件 58 错 |
| ESLint | 失败 | 239 错、6 警告；其中 .agents 185 错，api 34、src 16、其他 4 |
| TK 数据时效 | 失败 | 12 月 17 日快照距测试日 7 天，阈值 2 天；前端正确提示过期 |

## 2. 优先处理的问题

### P1 · 内容页偶发输出首页，构建仍判成功

| 干净构建 | 错误路径 | 另一轮的同一路径 |
|---|---|---|
| A | /finance-daily/2026-11-28-finance-daily | 正确显示 11 月 28 日简报 |
| B | /blog/2026-08-28-waza-analysis | 正确显示 Waza 深度解析 |

两份错误 HTML 的标题都是“Discover Web Traffic & Business Opportunities | TopDigg”，H1 为“用内容与数据，系统性挖掘 Web 流量的商业机会”，canonical 指向首页。在 A 的已有产物上禁用缓存单独重跑预渲染，未再发现详情错页。**问题可复现，具体路径不固定。**

可能原因（尚未通过插桩证实）：scripts/prerender.mjs:164–179 对未生成路径回退到正在写入的首页；第 253 行只要出现 article 就认为详情就绪，再等 150 ms 保存。首页本身有 8 个 article，因此旧 DOM 也能满足条件。建议固定使用独立、只读的 SPA 模板，等目标 slug 与 canonical 同时匹配再写入和缓存；错页重试，仍失败则阻止发布。验收：连续三轮冷构建核对全部详情的标题、主内容和 canonical，错页为零。

### P2 · 搜索索引信号不一致

- 每轮 sitemap 有 467 个不重复 URL，均有对应 HTML。全部使用 topdigg.com，而 canonical 使用 www.topdigg.com；vercel.json:22–45 配置了裸域到 www 的 301。建议用同一站点常量生成最终地址，避免让搜索引擎绕经重定向。未对线上发请求。
- 三轮 /external-links 标题和正文正确，但 canonical 恒为首页。src/pages/ExternalLinks.tsx:206–221 未传 path，src/components/SEO.tsx:39 默认用根路径。传入对应路径并增加断言。
- 两轮冷构建各有 218 页出现两个 H1，例如 /blog/2026-11-23-magpie-beginner-guide 重复文章标题。建议消除模板和 Markdown 的重复标题，不将多 H1 直接等同排名损失。额外预渲染的 /contact 实际为 404 且 noindex，不在 sitemap 中；如无联系页需求可移出预渲染清单。

### P2 · 内容完整性与更新

按构建后 blog-data.json 的唯一 slug 核对非空标题、摘要、正文，不把语言回退算翻译。247 篇中仅 160 篇五语齐全（64.8%），87 篇有缺口。下表各列可重叠；未评估翻译质量。

| 缺失项 | 简中 | 繁中 | 英语 | 日语 | 越南语 |
|---|---:|---:|---:|---:|---:|
| 正文、标题、摘要各自缺失篇数 | 4 | 83 | 54 | 55 | 58 |

例：2026-11-13-b2a-economy 只有简体中文；英文 UI 打开后回退中文，符合当前逻辑，但不是英文内容。建议先补重点文章并显示实际语言，发布检查新增缺失项。另查 TK 数据生成任务和快照入库环节，在部署前运行时效检查；本次未验证定时任务实际状态。

### P2 · 工程检查失败

- 预生成数据消除两条缺模块错误，但仍有 18 条会话 user 被推断为 never，CreatorHub 的 Platform 未定义，api/checkout.ts:85 的 always_create_new_customer 不符合 SDK 类型。先核实会话和 SDK 契约，再处理内容类型；类型报错本身不能证明支付失败。
- ESLint 最多的是显式 any（159 条）。建议单列工具脚本与应用检查，先修应用和 API 的 50 条，再将类型检查与 lint 纳入发布门槛。Vite 能打包不代表通过类型检查。
- 财经详情数据单块 2309.48 kB，gzip 后 1517.79 kB。src/lib/finance-daily-data.ts:169 载入全量数据，建议按日期拆分，实测弱网首开再定优先级；未测线上 Web Vitals。

## 3. 浏览器验证

测试环境：本地 Vite，拦截非回环请求。

| 场景 | 结果 |
|---|---|
| 博客搜索、详情、返回 | 无匹配词显示空状态；3D Modeling 命中 4 篇，能读正文，返回后恢复全列表 |
| 语言与财经简报 | 简英切换有效，12 月 24 日最新一期居首，英文标题与摘要更新；B2A 回退见上 |
| 390 px 导航与 TK 雷达 | 菜单可展开并在跳转后收起，锚点与两组 Top 10 可用；英文 Chart 圆徽标断行溢出，建议放宽尺寸并禁止断词（P3） |
| 未知路径 | 显示 404、可返回；英文下仍显示中文，NotFound.tsx 硬编码提示与链接，应接入翻译（P3）。Vite 返回 200 不能推断生产状态码 |
| 登录空值 | 显示 Please fill in all fields，无新增 API 请求；未提交真实凭据 |

隔离环境无中文字体，外部字体也被拦截，部分汉字显示为方框。语言内容按 DOM 核实；中文字体呈现需在具备 CJK 字体的环境复测。

## 4. 复测步骤

在独立副本安装依赖后，业务脚本运行于只启用回环网络的命名空间；预渲染通过 PRERENDER_CHROME_PATH 指定本机 Chrome。两次冷构建使用独立目录。命令示例：

~~~sh
npm ci --ignore-scripts --no-audit --no-fund --fetch-retries=1
npm run test:coverage -- --coverage.reportsDirectory=../cov --coverage.reporter=text --coverage.reporter=json-summary
node_modules/.bin/tsc -b --pretty false
npm run lint
npm run check:tk-radar
npm run build
node_modules/.bin/tsc -b --force --pretty false
PRERENDER_CACHE=0 npm run build:prerender
# 在同一隔离网络启动本地静态服务后，另开终端检查
python3 -m http.server 9125 -b 127.0.0.1 -d dist
BASE_URL=http://127.0.0.1:9125 npm run smoke:assets
~~~

每次构建后，在下一轮开始前保存 dist 副本。解析 sitemap.xml 中每个 loc，按路径读取 dist/<路径>/index.html，核对 canonical 的路径是否与 loc 相同，并比对 title、首个 H1 与对应文章元数据。单独记录域名差异，避免路径问题被重定向配置掩盖。

测试未访问线上站点，未采集外部内容、进行安全测试、部署或修改业务代码。未覆盖真实数据库、登录与邮件、支付和回调、线上 CDN 与中间件、搜索收录、跨浏览器兼容及负载；这些项目不能按通过计。
