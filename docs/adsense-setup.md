# Google AdSense 展示广告

> TopDigg — `src/components/ads/AdUnit.tsx`

文章页上的手动展示广告位。和 [Analytics](analytics-setup.md) 一样由 env 开关：两个 ID 都为空（或格式不对）时，不插入脚本、不渲染广告 DOM、构建也不产出 `ads.txt`。

这是 AdSense 展示广告（`ca-pub-`），不是 Google Ads 转化标签（`AW-`）。脚本只在挂了 `<AdUnit />` 的文章页加载，结账、登录、隐私页不会带上广告脚本。

| 变量 | 格式 | 作用 |
|---|---|---|
| `VITE_ADSENSE_CLIENT_ID` | `ca-pub-` + 10–20 位数字 | 发布商 ID。非法值视为未配置 |
| `VITE_ADSENSE_CONTENT_SLOT` | 6–20 位数字 | 文章内广告位 slot。缺一个 ID 则整块不渲染 |

仓库里这两个值保持为空。不要把真实 `ca-pub-` 写进 git。

## 设置步骤

### 1. 拿 ID

1. 打开 <https://www.google.com/adsense/>，站点通过审核后进入 **Account → Account information**，复制发布商 ID（形如 `ca-pub-0000000000000000`）。
2. **Ads → By ad unit → Display ads**，新建一个展示广告单元，复制 **data-ad-slot** 的数字。

### 2. 写入 Vercel

Vercel → Project → Settings → Environment Variables，加到 **Production**（需要预览广告时再加 Preview）：

```
VITE_ADSENSE_CLIENT_ID      = ca-pub-0000000000000000
VITE_ADSENSE_CONTENT_SLOT   = 1234567890
```

把上面的占位换成你自己的 ID。Vite 在 `npm run build` 时把 `import.meta.env.VITE_*` 内联进 `dist/`，改 env 后要重新构建。

发布商 ID 通过校验时，同一次 build 会写出 `dist/ads.txt`：

```
google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0
```

`f08c47fec0942fa0` 是 Google 公开的 ads.txt 认证 ID，不是密钥。ID 为空时不生成该文件。

### 3. 本地

复制 `.env.example` 为 `.env.local` 再填写。`.env.local` 已在 `.gitignore` 中。

### 4. 放广告的页面

`<AdUnit />` 已放在正文之后：

- `/blog/:slug`
- `/money-lab/:slug`
- `/ai-daily/:slug`（仅解锁后的正文；付费墙摘要页不放）
- `/ai-products/:slug`
- `/finance-daily/:slug`
- `/twitter/:slug`

其他位置：`<AdUnit slot="另一组数字" />`。slot 同样必须是纯数字，否则该处不渲染。

### 5. 验证

- **默认（env 空）**：打开任意文章，页面里没有 `pagead2.googlesyndication.com` 脚本，也没有 `ins.adsbygoogle`。
- **配好 ID 并重新部署后**：文章页有广告容器；浏览器请求 `adsbygoogle.js?client=ca-pub-…`；`https://www.topdigg.com/ads.txt` 返回上面那一行。AdSense 后台的爬虫可能要过几小时才标绿。

## 隐私文案

隐私政策的 Cookie 段落按实际行为写：未配置发布商 ID 时不加载广告脚本；配置并启用后，Google 可能按其广告技术政策设置 Cookie（<https://policies.google.com/technologies/ads>）。五种语言的 `pages.privacy.cookieDesc` 已同步。
