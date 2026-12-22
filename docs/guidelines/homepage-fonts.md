# 首页标题字体与 LCP 验证

首页沿用全站的 ZCOOL XiaoWei 标题、Nunito Sans 正文和系统回退字体。Google Fonts 默认按 Unicode 范围拆分中文字体；首页几行标题就可能触发十几个分片。浏览器也会排版折叠线以下的卡片和页脚，它们同样会提前请求字体。

## 维护规则

- `Index` 通过 Helmet 追加 Google Fonts `text=` 样式表。它在预渲染 HTML 中排在全站字体之后，同名字体优先匹配标题子集。离开首页时由 Helmet 移除。
- 仅收集公开字标、各级标题及作者栏标题。按 Unicode 码点去重、排序并编码；不要加入账号、搜索词、付费内容或用户输入。
- 新增使用展示字体的文字时同步更新字符来源和测试。博客、产品卡片直接复用渲染时的本地化标题。切换语言会请求对应子集，初始预渲染仍为简中。
- 中文、英文、越南文标题继续用 ZCOOL XiaoWei 子集。日文标题改用 Noto Serif JP 子集，因为 ZCOOL XiaoWei 不含假名，否则会和回退字体混排。`html[lang="ja"]` 的 h1/h2/h3 使用同一套日文字体栈；字标 TopDigg 仍用 ZCOOL XiaoWei。
- 各语言缺字继续由已有字体栈处理。不要删除全站字体样式表；其他路由仍需它，子集样式请求失败也能继续显示原有字体。

## 在博客加载完成前返回

React 18 的 Suspense 如果隐藏当前路由，Helmet 会注销对应的标签。此时立即返回可能复用旧组件却没有恢复 `lang`、canonical 和首页字体。`BrowserRouter` 在所有环境启用 `v7_startTransition`，让已显示的页面在新路由可提交前保持挂载。

回归测试：简中首页切换到英语，暂停 `BlogIndex` 模块的网络响应，点击博客并立即后退。返回后及放行迟到的响应后，都要检查 `lang=en`、唯一的首页 canonical 和原英文子集 URL。再前进到博客，确认 canonical 已切换且首页字体链接已移除；正常后退应恢复首页。不要用固定延时模拟模块仍在下载。

## 如何复测

1. 各自构建基线和候选版本，使用相同的 HTTP/2、压缩设置、Chrome 版本和主机。确认首页已预渲染，不能对比开发服务器和线上站点。
2. 在 `/?lang=zh-Hans` 使用独立 Chrome 冷启动、禁用缓存。移动端 412×823、DPR 1.75、CPU ×4、延迟 150 ms、下行 1.6 Mbps、上行 750 kbps。交替运行至少五对，录制 Performance trace。不要屏蔽第三方字体。
3. 对比 LCP 元素、图片请求起止时间、LCP 前发起的字体请求、总传输量、FCP 和 CLS。另查桌面端与五种语言，核对实际渲染字体、换行、溢出和路由切换。
4. `npm test -- --coverage --coverage.include=src/pages/Index.tsx`；`npm run build`。改字体源或标题后检查实际样式表响应和字体文件，不只检查 URL。

本次移动端本地中位数：字体 15 → 2 个、644,679 → 63,286 字节，LCP 3,300 → 2,288 ms，CLS 0 → 0.00025。代价是多一张阻塞渲染的样式表，网络和地区会影响收益；这不是生产实测改进或 Lighthouse 模拟分数。参见[性能调优规范](performance-tuning.md)和[前端验证](frontend-optimization.md)。
