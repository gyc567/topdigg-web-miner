---
title: "Rust 写视频：fframes 比 Remotion 快 30 倍，但真正的护城河不是速度"
date: "2026-12-18"
description: "fframes 是一个用 Rust 代码渲染视频的框架，GitHub 7286 星，官方实测比 Remotion 快 17 到 30 倍。本文拆解它的 SVG 树渲染管线、编译期哈希缓存、原生预览与 AI 批注 JSON 通道，也核验了官方基准测试必须打折的地方（99,000 个重叠圆形的 SVG 过度绘制压力测试，GPU 那一行还来自另一台机器），并给出八个坑和一套可直接复现的上手教程。"
author: "瑞哥观势"
tags:
  - 开源项目
  - Rust
  - AI视频
  - 视频生成
  - Remotion
  - 降本增效
categories:
  - AI 工具深度解析
keywords:
  - "fframes"
  - "Rust 视频渲染"
  - "Remotion"
  - "svgr 宏"
  - "compile-time-svgtree"
  - "AI 审片"
  - "实时预览"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

**结论先行：**

2026 年 12 月 16 日，一个叫 fframes 的 Rust 框架放出 v1.5.0，GitHub 上已经 7286 个 star。它做一件事：用 Rust 代码渲染视频。

官方 README 第一句写的是「Video vibe coding framework that is actually fast」，官方自己的对比实测里，它比 Remotion 快 **17 到 30 倍**。

但我更想跟你聊的不是这个倍数。这个项目真正有意思的地方，是它**从架构设计上就不是给人写视频的，是给 AI 代理写视频的**。

它的 skill 文件里明确写着：不允许用 Python、shell 或者 ffmpeg 脚本去剪片、拼接、变速、调色，也不允许用脚本生成 Rust 代码或数据表。所有的时间轴、动画曲线、音轨位置必须写在 Rust 代码里。

翻译成人话：**别的框架把代码当草稿纸，fframes 把 Rust crate 当成视频的唯一真相源。**

这对你意味着什么？意味着一个 AI 代理写出来的视频，不是「一段能播放的素材」，而是**一个可以被人 review、可以被打回去重写的程序**。这是两种完全不同的生产资料。

**一个反直觉的事实**：Remotion 是 React 生态，生态成熟、招人好招；fframes 是 Rust，学习曲线陡得多。但如果你现在的痛点是「同一个模板视频，一周要出 30 条不同文案版本」，那你缺的不是生态，是**渲染速度和可迭代性**。前者 Remotion 也能做，但每改一句话都要重启浏览器重新渲染，代理的迭代循环会被拖死。

---

**一、它到底是怎么工作的**

fframes 的核心抽象只有一个：**每一帧返回一个 SVG 树**。

你实现一个 `Video` trait，告诉框架多宽多高多少帧，然后写一个 `render_frame` 方法，返回一棵用 `svgr!` 宏写的 SVG 树。宏的写法和 JSX 几乎一样，只是花括号里塞的是 Rust 表达式。

```rust
fn render_frame(&self, frame: Frame, ctx: &FFramesContext) -> fframes::Svgr<'_> {
    fframes::svgr!(
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
            <rect x="400" y="400" width="200" height="200" fill="blue"
                transform={frame.animate(fframes::timeline!(
                    at 0., animate Transform::translate(0, 0) => Transform::translate(200, 480),
                    Easing::Linear,
                    at 2. => 6.0, animate Transform::translate(200, 480) => Transform::translate(750, -400),
                    Easing::Linear,
                ))}/>
        </svg>
    )
}
```

就这一层。没有场景树、没有时间轴编辑器、没有属性面板。`timeline!` 宏负责关键帧和缓动，`Frame` 结构体告诉你现在是第几帧、第几秒。

然后往下就是一条工业级的渲染管线（这段是我读源码 `fframes/src/lib.rs` 的模块注释得到的，不是猜的）：

1. 视频时长、场景划分、音轨位置在渲染开始时**解析一次**，变成帧时间线
2. 每帧并发渲染，所以 `render_frame` **必须是纯函数**，不读文件、不做 IO、不 panic
3. SVG 树交给渲染后端光栅化：CPU 用 tiny-skia，GPU 用 Skia（Metal 或 Vulkan）
4. 分段编码走 FFmpeg，最后拼接、混音、封装

有几个设计细节值得单独拎出来，这是它快的真正原因：

**编译期生成 SVG 树。** 开启 `compile-time-svgtree` 特性后，宏在编译期就把 SVG 树生成好，而且**不含 `{}` 插值的子树会带一个静态哈希**，渲染后端可以跨帧缓存光栅化结果。反过来，如果你把动画包在静态装饰外面，缓存就失效了。这条规则直接写进了 API 文档。

**场景用 `Overlap::Previous(0.4)` 做交叉淡化**，是加在 `duration()` 之上的，不是替换。所以你算场景时长的时候，得按「cue 差值」算，然后再叠 0.5 秒的转场窗口。这种设计比 Remotion 的 `TransitionSeries` 更直白，也更不容易算错。

**原生实时预览窗口 + AI 审片通道。** 这是我认为整个项目最被低估的部分。预览窗口里可以右键在画面上批注、画圈、手写，回车提交。提交之后，每条批注会以**一行 JSON** 的形式输出到 stdout。

原文写得很清楚：`"event":"fframes.review"`，带 `text`、`frame`、`timecode`，如果有画图还会带 `image_path`（该帧带批注的全分辨率 PNG 的绝对路径）。

**一个正在运行的 AI 代理可以一直读这个 stdout，拿到你的批注，然后去改 Rust 代码，改完重渲染，再让你看下一版。** 整个「提意见 → 改代码 → 出新片」的循环，是程序化闭环，不是人在剪辑软件里拖时间轴。

---

**二、官方的速度实测，要打折看**

仓库里有一个 `render-bench/vs-remotion/` 目录，官方自己写了对比脚本。我把原始数据捞出来了（M5 Max，单次运行）：

| 管线 | 完整 MP4 导出耗时 | fframes GPU 加速比 |
| --- | ---: | ---: |
| fframes + Skia GPU | 4.074 s | — |
| fframes CPU（tiny-skia） | 69.740 s | 17.12× |
| Remotion + FFmpeg，18 标签页 | 109.227 s | 26.81× |
| Remotion + MediaBunny | 121.132 s | 29.73× |

M4 Max 上同机对比：fframes CPU 81.141 秒，Remotion + FFmpeg 118.680 秒，Remotion + MediaBunny 131.637 秒。

**先说好消息**：README 标题写「over 30x faster than remotion」，实测最快 29.73×，这基本是诚实的，没有吹牛。作者还专门用八标签页又跑了一次，得到 98.759 秒，也就是 24.24×。

**现在说必须打折的地方**。这个基准测试的 README 自己写了一句免责声明，原文是：

> This is an SVG overdraw stress test, not a claim about all Remotion videos.

场景是 **9.9 万个互相重叠的圆形加 1000 个变化的数字面板**，1000×1000 的 viewBox 拉伸到 3840×2160，10000 个半径在 16 到 28 之间做动画。这是**极端 SVG 过度绘制压力测试**，不是典型的 Remotion 视频。

差别在哪？Remotion 的强项是 React 组件复用和浏览器里现成的 CSS 动画生态；fframes 的强项是纯 SVG 树 + 原生光栅化。**你视频里 DOM 元素越多、复用越充分，Remotion 的优势就越明显，差距就越小。** 官方自己也承认：「等比特率目标不保证等质量」。

还有几条限制得说清楚：

• 加速比是**同机对比**，不是「fframes 快 30 倍」的普适结论，硬件不同比值会变
• fframes GPU 那一行是在 M4 Max 上测的（usvgr 0.46.1，fast shapes），**和其他三行不是同一台机器**，所以严格说这张表里 GPU 那一行不能直接横比
• 每个管线限时 10 分钟，超时就砍
• 「快」是导出快，**不等于你的迭代快**。你的迭代快不快，取决于你改一行文案之后要重跑多少东西

最后这条才是关键，也是我要说下面那段的铺垫。

---

**三、fframes 真正的护城河：预览**

Remotion 也有预览，也有热更新。但 fframes 的预览是**原生窗口**，不是浏览器 tab。

它支持什么？拖动胶片条擦洗，点场景标记停在首帧，`[` `]` 跳场景，`,` `.` 步进单帧，空格播放/暂停。全屏时时间轴仍然可见，窗口里按 `Shift+T` 隐藏时间轴、`T` 唤回。

视频窗口里右键可以暂停并写批注，按住右键拖动可以手写画圈，Shift + 拖动画矩形，Cmd/Ctrl+Z 撤销，`Cmd/Ctrl+Shift+Z` 重做。批注和标记在播放和擦洗时，会在标注帧前后各五秒内淡入淡出。交叉淡化期间做的批注，只在两个场景重叠时出现。

还有一个细节我觉得是神来之笔：JSON 字段 `anchor` 保存原始右键位置（视频像素坐标），画和撤销都**不会移动这个锚点**。也就是说代理拿到批注时，知道的是「在画面哪个位置」，不是「在窗口哪个位置」。窗口缩放了也不影响。

macOS 上预览会用 VideoToolbox 硬解，格式不支持才回落到软件解码。GPU 预览直接用 Skia 画进窗口 drawable，默认缓冲区最多缓存四棵准备好的场景树，拖时间轴时只准备指针下的那一帧。解码器会复用已经没有任何场景树持有的帧的像素缓冲。

**把这段翻译成经营语言**：你在做 AI 视频生产，瓶颈不是「最终导出多快」，是「从想法到看到第一版要多久」。fframes 的原生预览 + JSON 批注通道，把这个循环从「分钟级」压到「秒级」，前提是你的视频是用代码写的。

这才是 Rust 带来的红利。不是渲染快，是**反馈快**。

---

**四、必须知道的坑**

这是我最想给你省钱的部分。

**坑一：一个人维护的项目。** 作者是 Dmitriy Kovalenko一个人，仓库从 2021 年 11 月创建至今，MIT 协议，40 个 open issue。这不是批评，是说清楚：**你上生产必须自己 fork 兜底**，别指望上游给你 SLA。

**坑二：版本号在飞。** crates.io 上 fframes 最新是 `1.5.1-rc.0`（2026-12-17），往前看是 `1.4.5-rc.9`、`1.4.5-rc.8`、`1.4.5-rc.7`、`1.4.5-rc.4`。**一周内出了好几个 rc**。这意味着两件事：更新很勤快是好事，但 **API 破坏性变更会跟着来**。锁定版本号，别跟 latest。

**坑三：CI 缓存会导致 SIGILL。** 这个坑很硬。README 里明确写：不用 `build-portable` 特性时，源码编译会用 `-march=native -mtune=native`。你在 CI 上缓存了这个产物，换一台 CPU 不同的 runner 恢复，就会 `SIGILL`（非法指令）直接崩。修法是在 Cargo.toml 里加：

```toml
[target.'cfg(not(any(target_arch = "wasm32", windows)))'.dependencies]
fframes = { workspace = true, features = ["build-portable"] }
```

**坑四：字体必须在 media 目录里。** 文字渲染成错的字体时，`inspect` 会报 `No match for ... font-family`。把字体文件放进项目的 `media/` 文件夹，用它的确切 family name。`include_media_dir!` 宏会把每个文件变成一个字段，字体按 family name 注册。

**坑五：multi-scene 模板只支持 16:9。** 竖屏或者方形要用 `--template single-scene`，否则 `cargo fframes new` 直接报错。

**坑六：Skia 从源码编译时的 bindgen 报错。** 只在同时开 `metal` 和 `vulkan` 时出现。macOS 上 `export LIBCLANG_PATH=$(xcode-select -p)/Toolchains/XcodeDefault.xctoolchain/usr/lib` 就好。

**坑七：Windows 上编解码器 feature 要关掉。** Windows 链的是 BtbN 的预编译 FFmpeg 9.0 共享库，不能从源码编，所以 `h264`、`h265` 这些 codec feature 必须留着不开，否则构建直接失败。

**坑八（这条最容易被忽略）：你的代码就是你的视频。** 改一句话措辞，重渲染的是整棵树。fframes 的快是「相对 Remotion 快」，不是「不重渲染」。一个 3000 个元素的场景，改文案照样要重新走一遍光栅化。**指望模板化批量出片，得先想清楚哪些部分是编译期常量。**

---

**五、上手教程，从零到出片**

**环境准备**

macOS：

```sh
brew install pkg-config ffmpeg x264 x265 opus nasm ninja
```

Debian / Ubuntu：

```sh
sudo apt-get install -y yasm nasm ffmpeg libx264-dev libx265-dev libopus-dev libclang-dev clang ninja-build libvpx-dev libasound2-dev
```

Arch：

```sh
sudo pacman -S ninja yasm nasm ffmpeg x264 x265 opus clang
```

**方式一：走 AI 代理（推荐，也是这个项目的主打）**

```sh
npx skills add https://fframes.studio
```

装完 `fframes-video` skill，让你的代理直接开工。官方 skill 里有一条铁律我特别认可：

> 视频就是那个 Rust crate 和 `media/`。

所有可复用的绘制逻辑写进 Rust，定时的字幕文本和逐词元数据可以放在 VTT/JSON 里通过同一套媒体提供器加载。**源文件按用户给的样子放进 `media/`**，不要自己转码改名。

**方式二：手工起项目**

```sh
cargo install --locked cargo-fframes
cargo fframes new my-video --format landscape --fps 30 --yes
cd my-video && cargo run --release -- preview
```

参数：`--template single-scene|multi-scene`、`--format landscape|portrait|square|uhd`、`--fps`、`--title`、`--backend`。

**想跟上游 main 分支走**，加 `--git https://github.com/dmtrKovalenko/fframes`。

**渲染和导出**

```sh
cargo run --release -- render out.mp4
```

从仓库里预览任意示例：

```sh
just preview hello-world
just render beta
```

**只导出单帧检查**，不装 Skia 也能跑：

```sh
cargo fframes new my-cpu-video --backend cpu --yes
cd my-cpu-video && cargo run --release -- frame 1s
```

**CPU 后端项目没有 `preview` 命令**，这是设计如此，不是 bug。

**第三步：把 AI 代理接进审片循环**

这是这套工作流的关键一步，也是官方 skill 里 `Follow live preview comments` 那一节讲的内容。

代理启动预览，然后**持续读 stdout**，直到预览退出。每收到一行 `fframes.review` JSON，就去改对应的 Rust 代码，重新渲染。批注带 `image_path` 的时候，代理可以直接打开那张 PNG 看画在哪。

原文明确写了一句，很见功力：

> Submitting a comment does not start a new agent turn.

提交批注不会触发新的代理回合。也就是说，这套东西设计成**代理主动轮询 stdout**，而不是靠事件唤醒。这避免了「代理等回复、等回复、等回复」的循环空转。

**第四步：交付**

skill 里给的交付顺序是：先定清楚这段视频的调性和要传达的那一件事，再选声音（音乐的节奏和 beat 决定所有时间轴），然后设计运动，**最后**才是写代码。

这条顺序听着像废话，但对 AI 代理是刚需。代理最容易犯的错是一上来就画，然后发现节奏不对，全部推倒重来。

---

**六、我的判断：这个项目适合谁，不适合谁**

**适合的场景，我列三个：**

• **同一模板、大量变体。** 一周出 30 条不同文案的视频，模板骨架用静态子树（享受哈希缓存），变的只有文案和配色。改一个字不用重渲整片的话，你会感谢编译期哈希这个设计。

• **需要人审、需要打回重写的交付流。** 老板给批注，代理接批注改代码，再出片。这个循环在 Remotion 里要靠人把批注变成 issue 或评论再回写代码，摩擦大得多。

• **有音频、需要卡点、需要精确到帧的片子。** 字幕、逐词高亮、VTT 解析、音频混音（求和、闪避、淡入淡出、主限幅）都在库里，不用你自己拼 ffmpeg 滤镜链。

**不适合的场景，我也直说：**

• **团队里没人写 Rust。** 学习曲线不是一周能吃下的，招人成本实打实。你要是只有前端和设计，那 Remotion 的招人优势压倒性。

• **需要大量复用现成 React 组件生态的项目。** fframes 是 SVG 树，不是 DOM。你的图表库、动画库、交互组件库全都用不上。

• **「我要做一条复杂的三维动画」。** 它确实有 3D 能力（`fframes::three_d`、Three.js 集成），还有 GPU shader 层（SkSL 背景 + Shadertoy 光线步进器裁进卡片），但这是 Rust 侧的 3D，不是 WebGL 侧的 3D。生态厚度跟 Three.js 比还是差着量级。

• **纯 Lottie 播放。** 它支持 Lottie，但「每个动画都是 Lottie 文件、音乐在 Rust 里合成」这种片子，用现成工具更快。

**一句总结我的立场**：如果你已经在用 AI 代理批量生产视频，fframes 值得花一个下午试一次；如果你在组建传统视频团队，Remotion 仍然是更安全的选择。

**你现在可以做的三件事：**

1. 拿一条你已经做过的、最简单的 10 秒视频，用 fframes 重做一遍，只为感受「改一行到出片」的真实耗时。这个数字会替你做决定。
2. 把你现在跑批量视频的那套流程里，**最耗人工的那一步**单独拎出来。如果那一步是「人肉看片然后打回」，原生预览 + JSON 批注通道能直接解决它；如果那步是「找素材」，换框架帮不上忙。
3. 如果决定试，**第一件事是 fork 仓库锁版本**，别直接依赖 crates.io 的 latest。一个人维护的项目，你的 fork 就是你的保险。

---

Eric|瑞哥
广东 深圳

✅前IBM架构师｜区块链书《区块链核心技术与应用》合著作者
技术代码仓库:https://github.com/gyc567
个人网站:www.topdigg.com
💼新加坡资管公司前CTO
👉公众号「瑞哥观势」主理人
💎聚焦在:创富和守富
🎯专注老板群体：用AI 降本增效
微信:360369487

---

**🏢 企业 AI 落地：KumoAI 企业知识库定制化开发**

我把企业 AI 的落地做成了自己的产品：**KumoAI 企业级 AI 办公中台**。

企业的知识、业务数据、客户数据，留在自己本地，私有化部署，数据不出门。它不是一个聊天工具，而是一套随业务规模不停进化和优化的数字员工系统：文档放进去就能被检索、被调用；用得越多，AI 越懂这家公司的口径和打法；经验从「躺在某个人的脑子里」变成「长在系统里」。

官网：kumolabsai.com

---

在这个快节奏的时代，我依然相信面对面、小范围、高浓度的链接力量。

我致力于搭建一个"去泡沫化"的老板圈子，重点关注：

🔹 电商全域：国内直播、跨境电商与出海项目孵化

🔹 创投与产投：金融银行资源对接、企业融资与并购

🔹 内容生态：MCN机构、达人矩阵与品牌整合

🔹 组织建设：企业核心团队搭建、高管寻访

**【我的线下局】**

不办大会，只办"小会"。

✅ 创业私董会：深度剖析商业难题

✅ 老板闭门饭：链接同频灵魂，甚至解决人生大事（高质量单身圈层）

✅ 行业沙龙：聚焦具体赛道，促成实质合作

**筛选标准：**

只欢迎有结果、有边界感、有长期主义心态的创始人/合伙人。

时间宝贵，只留给有价值的人。
