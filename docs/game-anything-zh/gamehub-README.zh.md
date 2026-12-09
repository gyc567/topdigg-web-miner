# GameHub

图库在每次构建和本地服务器启动时，发现由 `catalog.config.json` 选中的发布包。
它从每个包的清单和语言环境表格中读取标题、领域和提案。若某个发布清单仍只有单语文案，
`launch-copy.mjs` 会补上缺失的翻译。图库使用 `ga pack` 生成的横版和竖版封面，
在缺少时回退到可用的主视觉，并且只有当有人预览时才请求游玩 WebP 或 GIF。
当包提供环境卡或运行卡时，会出现 AI 游玩指引。

## 本地游玩

```sh
node harness/cli/ga.mjs hub --root .
```

打开命令打印出的 URL。使用 `?lang=en` 或 `?lang=zh-CN`。点击游玩会在一个新的标签页中
以游戏自己的回环源打开。同一条命令还会读取受信任工作区中的 `registry.preview.json`，
并把那些额外的卡片标记为 **Local preview**。

本地服务器和静态构建都会提供 `/hub/catalog.json`。卡片携带贡献者、社区标志、
最后一次提交变更的日期以及可选的游玩类型。默认官方署名是 **Game-Anything Team**。
社区署名来自注册表。在官方游戏的 `ga.json` 中设置 `contributors` 和双语的 `genre`，
以提供它自己的署名和类型。在 Git 检出中未提交的包，以及在 Git 之外的包，
在没有已提交的注册表历史时更新日期均为 null。

## 静态发布

在安装开发依赖并运行 `npm ci` 之后，从仓库检出构建到新的输出目录。
对于含可玩游戏的构建，请在 PATH 中准备好 `zip` 和 `unzip`，
并用 `npx playwright install chromium` 安装验证浏览器。

```sh
GA_HUB_ORIGIN=https://hub.example.com \
GA_GAME_DOMAIN=games.example.net \
node gamehub/build.mjs .ga-tmp/hub-release
```

从 Hub 源提供 `site/` 服务并打开 `/hub/`。在各自的 HTTPS 源上提供每个
`game-origins/<id>/`，即 `https://<id>.games.example.net`，与 Hub 分属不同站点。
在对应的源上应用 `response-headers/hub.json` 和每个 `response-headers/<id>.json`，
其中精确路由优先于通配路由。将 `.mjs` 作为 JavaScript 提供，并把目录 URL 解析到 `index.html`。
没有源设置时，构建仍然可以提供发布图库和 AI 游玩指引，但 Play 会标记为不可用。

当解压后的 `index.html` 能在禁用网络的无头浏览器中启动游戏且没有浏览器错误时，
可玩游戏会在 `site/hub/downloads/` 下获得一个离线 ZIP。解压完整 ZIP 并双击 `index.html`。
双语 README 包含许可信息以及返回 GameHub 的链接。当站点部署在某个路径下时，
把 `GA_HUB_SITE_URL` 设为其在 `GA_HUB_ORIGIN` 上的 HTTPS 基础 URL，使 README 指向那里。
Pages 工作流会自动提供其基础 URL。对于省略的归档以及由本地预览命令提供的卡片，
目录会报告 `download: null`。构建日志会列出离线检查失败的游戏。

本地服务器和静态构建还提供 `/hub/mods.json`，其中是玩家已经拥有的游戏的 mod。
它只列出在 `mod-releases/` 中有可下载内容的 mod：游戏内运行通过的发布，
或标记为未测试的预览。静态构建会把每个包复制到 `site/hub/mod-downloads/<id>/player.zip`。
构建和发布 mod 的方法见 [ga-mod](../harness/skills/ga-mod/SKILL.md)。

对于暂存的 ZIP，构建会把本地 ES 模块打包为传统脚本，并且当桌面浏览器在 `file://` 下阻止它们时，
可以内嵌本地 fetch 数据和 canvas 回读图像。

社区条目来自 `registry.json` 中经过校验的条目。[提交游戏](../CONTRIBUTING.md#submission-steps)

`GA_HUB_REPO` 设置源仓库和提交指南链接。`GA_HUB_CATALOG_FALLBACK` 设置大堂的备用 JSON 地址。
没有覆盖时，构建和本地服务器提供 `./catalog-fallback.json`。对于存放在其他服务上的备用文件，
请通过 Hub 源的某个路径暴露它。直接使用 HTTPS 的备用文件也可以与配置的统计源共用，
并通过 CORS 允许 Hub 访问。Hub 的 CSP 允许其自身源，以及在已配置时允许统计源。

### 部署构建

先部署隔离的游戏文件，并在每个游戏源上只提供对应游戏的
文件。发布匹配的站点，并为 `/hub/catalog.json` 配置重新验证。
每个启动器都作为顶层页面打开，且只内嵌其被分配的游戏源。

仓库中的 `.github/workflows/deploy-hub.yml` 在启用后于 `main` 上运行。
对于 GitHub Pages，设置 `HUB_PAGES=true` 并选择 GitHub Actions 作为 Pages 来源。
设置 `GA_GAME_DOMAIN` 后，工作流可以从 Pages 配置推断出 `GA_HUB_ORIGIN`。
Pages 发布站点，工作流把游戏源和生成的响应头作为构件上传。
请单独部署这些源，并在托管层应用 HTTP 响应头。

对于兼容 S3 的托管，设置 `GA_HUB_DEPLOY_TARGET=s3` 和
`GA_HUB_S3_BUCKET`。按需设置 `GA_HUB_S3_ENDPOINT` 和 `GA_HUB_S3_REGION`，
并配置工作流密钥 `GA_HUB_S3_ACCESS_KEY_ID` 和
`GA_HUB_S3_SECRET_ACCESS_KEY`。请使用专用的 bucket。工作流同步
`site/`、`game-origins/` 和 `response-headers/` 前缀，并最后上传
目录。把每个游戏主机名映射到它自己的前缀，并在网关处应用这些响应头。
在 Pages 模式下，配置 bucket 会同步游戏和响应头前缀，
同时由 Pages 提供大堂。

部署后，对每个新的游戏源从源码检出运行实时检查。
它检查目录、启动器、游戏入口和内嵌策略。
在宣布条目之前，先在两种语言下使用大堂和启动器。

```sh
node gamehub/check-live.mjs https://hub.example.com/hub/ <game-id>
```

### 嵌入大堂

构建时把 `GA_AGX_ORIGIN` 设为嵌入页面的确切 HTTPS 源。
运行实时检查时使用同一个变量以验证嵌入策略。
把生成的 `frame-ancestors` 响应头应用到两条大堂路由。嵌入页面的 CSP 必须在
`frame-src` 中允许 Hub 源。保持嵌入页面与 Hub 分属不同的源。

```html
<iframe
  title="GameHub"
  src="https://hub.example.com/hub/?lang=en"
  width="100%"
  height="840"
  sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads"
  referrerpolicy="no-referrer"
></iframe>
```

为手机浏览调整框架尺寸，并提供一个直达大堂的链接。
用 `?lang=zh-CN` 选择简体中文。不受支持的大堂语言环境会回退到
英语。启动器从游戏声明的语言环境中选择。点击游玩会在新标签页中
打开启动器。游戏运行在启动器独立的沙箱中，使用 `allow-scripts allow-same-origin`
以及无 referrer 策略。

## 计数

把 `GA_HUB_STATS` 设为实现了 `POST /event` 和 `GET /stats` 的服务的确切 HTTPS 源。
未设置时会写入 `meta.stats: null` 并禁用上报。下载事件统计按钮点击。
当游戏的 iframe 触发 load 事件时，启动器上报一次游玩。浏览器即使在 iframe 导航失败时
也可能触发该事件。CLI 和 Python 客户端从各自进程环境读取同一设置，
并在创建环境时上报 AI 游玩。设置 `GA_NO_ANALYTICS=1` 或 `DO_NOT_TRACK=1` 可选择退出。
首次启用时会向 stderr 打印一条提示。`$XDG_STATE_HOME/game-anything/` 或
`~/.local/state/game-anything/` 下的空标记文件记录该提示已出现过。[统计端点参考](stats-worker/README.md)
