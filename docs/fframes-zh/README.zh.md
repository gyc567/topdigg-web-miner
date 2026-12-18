<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="landing/brand/fframes-wordmark-dark.svg" />
    <img alt="fframes" src="landing/brand/fframes-wordmark.svg" width="290" align="bottom" />
  </picture>&emsp;&emsp;<a href="https://trendshift.io/repositories/266160?utm_source=repository-badge&amp;utm_medium=badge&amp;utm_campaign=badge-repository-266160" target="_blank" rel="noopener noreferrer"><img src="https://trendshift.io/api/badge/repositories/266160" alt="fframes on Trendshift" width="180" align="bottom" /></a>
</p>

<p align="center">
  <b>真正快速的视频氛围编程框架。</b>
</p>

<p align="center">
  <a href="https://crates.io/crates/fframes"><img alt="crates.io" src="https://img.shields.io/crates/v/fframes.svg" /></a>
  <a href="https://docs.rs/fframes"><img alt="docs.rs" src="https://img.shields.io/docsrs/fframes" /></a>
  <a href="https://x.com/fframes_rust"><img alt="@fframes_rust on X" src="https://img.shields.io/badge/X-@fframes__rust-black.svg" /></a>
</p>

https://github.com/user-attachments/assets/9fdfd7b6-121b-4b49-bbf4-6f34d240f3a5

---

## 它用来做什么

fframes 是一个用代码渲染视频的框架。考虑到你不会亲手为视频写下成千上万行代码，我们的目标是让你的 AI agent 拥有**快速高效的迭代速度**、让你获得**出色且实用的实时预览**，并实现**业界最快的渲染速度**（我们比 Remotion 快 30 多倍）。

## 快速上手

从一个 skill 开始，让你最喜欢的 AI agent 做出你想要的东西。然后不断迭代。

```sh
npx skills add https://fframes.studio
```

## 你的视频在代码中是如何组织的

每一帧都是由一个 Rust 函数返回的 SVG 树，使用 `svgr!` 宏编写。来自
[examples/hello-world](examples/hello-world/src/hello_world.rs)，已做精简：一个正方形沿时间轴移动，
并有一行文字打印出当前帧号。

<details>
<summary><b>查看代码</b></summary>

```rust
impl Video for HelloWorldVideo<'_> {
    const FPS: usize = 30;
    const WIDTH: usize = 1920;
    const HEIGHT: usize = 1080;

    fn duration(&self) -> fframes::Duration<'_> {
        fframes::Duration::Seconds(30.)
    }

    fn audio(&self) -> AudioMap<'_> {
        AudioMap::none()
    }

    fn render_frame(&self, frame: Frame, ctx: &FFramesContext) -> fframes::Svgr<'_> {
        fframes::svgr!(
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 1920 1080"
                width={ctx.current_video_size.width}
                height={ctx.current_video_size.height}
            >
                <rect
                    x="400"
                    y="400"
                    width="200"
                    height="200"
                    fill="blue"
                    transform={frame.animate(fframes::timeline!(
                        at 0., animate Transform::translate(0, 0) => Transform::translate(200, 480), Easing::Linear,
                        at 2. => 6.0, animate Transform::translate(200, 480) => Transform::translate(750, -400), Easing::Linear,
                        at 6.0 => 10.0, animate Transform::translate(750, -400) => Transform::translate(1310, 480), Easing::Linear,
                    ))}
                />

                <text
                    x="100"
                    y="440"
                    font-family="JetBrains Mono"
                    font-size="74"
                    font-weight="500"
                    fill="#3b5563"
                >
                    {format!("This frame index: {}, second: {:.2}", frame.index, frame.seconds())}
                </text>
            </svg>
        )
    }
}
```

</details>

## 示例灵感

下面是仓库中保存的部分示例列表。欢迎随意~~借鉴~~抄走它们用于你的视频。点击示例名称可浏览其源码，点击海报可预览。

#### [fframes-intro](examples/fframes-intro)

128 秒的[发布视频](https://x.com/0xfflock/status/2104432561200279774)，所有元素都贴合其配乐节拍网格排列。

<a href="https://github.com/user-attachments/assets/9fdfd7b6-121b-4b49-bbf4-6f34d240f3a5">
  <img alt="Watch fframes-intro" src="examples/_previews/fframes-intro.jpg" width="640" />
</a>

#### [made-of-motion](examples/made-of-motion)

一段 20 秒的宣传片，包含像素物体、透视轮播、热成像着色器以及逐曝光矢量墨水效果，是对一部参考影片的改编。

<a href="https://github.com/user-attachments/assets/3c51ccae-3541-4c79-817c-f544cf83e415">
  <img alt="Watch made-of-motion" src="examples/_previews/made-of-motion.jpg" width="480" />
</a>

#### [hello-world](examples/hello-world)

一个简单的「hello world」视频。如果你想真正读懂代码，这是很好的起点。

<a href="https://github.com/user-attachments/assets/4731c533-c120-44d0-8022-e09600d0c52f">
  <img alt="Watch hello-world" src="examples/_previews/hello-world.jpg" width="640" />
</a>

#### [arm](examples/arm)

一个使用 3D 能力制作的动画机械臂运动视频。

<a href="https://github.com/user-attachments/assets/f752ebc6-6d7c-4304-abb6-27becc64801c">
  <img alt="Watch arm" src="examples/_previews/arm.jpg" width="640" />
</a>

#### [signal-lab](examples/signal-lab)

一段 24 秒的动态研究：产品 UI、数据叙事与技术讲解。

<a href="https://github.com/user-attachments/assets/d03e5fe7-4782-4a67-9571-e435ed367477">
  <img alt="Watch signal-lab" src="examples/_previews/signal-lab.jpg" width="640" />
</a>


#### [beta](examples/beta)

一个复杂的多场景示例（我们的 beta 发布视频）。

<a href="https://github.com/user-attachments/assets/fee736cc-e6e4-4ad6-b2a8-ca2ad287ab53">
  <img alt="Watch beta" src="examples/_previews/beta.jpg" width="640" />
</a>

#### [marketing](examples/marketing)

我们 2021 年的公告视频。带有音频可视化。

<a href="https://github.com/user-attachments/assets/963e7f80-e13a-44a2-95de-63684e175006">
  <img alt="Watch marketing" src="examples/_previews/marketing.jpg" width="640" />
</a>

#### [shaders](examples/shaders)

与 SVG 合成的 GPU 着色器图层：一段 SkSL 背景，以及一个被裁剪进卡片中的 Shadertoy 光线步进器。

<a href="https://github.com/user-attachments/assets/2a97f8d0-abb9-4b24-9149-cde560b1efcb">
  <img alt="Watch shaders" src="examples/_previews/shaders.jpg" width="640" />
</a>

#### [shader-mode](examples/shader-mode)

一段 31 秒的着色器宣传片，包含参考音频、移动的面板墙、原生预览素材以及 18 个 GPU 着色器程序，使用 Skia 在 Metal 或 Vulkan 上渲染。

预览为静音版本：其配乐不在仓库中。

<a href="https://github.com/user-attachments/assets/53bed61f-6478-471b-81c1-125a3054ee18">
  <img alt="Watch shader-mode" src="examples/_previews/shader-mode.jpg" width="640" />
</a>

#### [neon-triangle](examples/neon-triangle)

一段极简的着色器短片，旨在让色带和运动伪影易于被发现。

<a href="https://github.com/user-attachments/assets/8f15791f-0dc4-4589-bec4-c63e4ec0f912">
  <img alt="Watch neon-triangle" src="examples/_previews/neon-triangle.jpg" width="640" />
</a>


#### [svg-in-3d](examples/svg-in-3d)

一个旋转 3D 显示器屏幕上的 svgr UI，展示一个带 svgr 标志的 3D 立方体：四层嵌套的 SVG 与 3D 全程不离开 GPU。

<a href="https://github.com/user-attachments/assets/09432a37-4bd9-42ac-b068-ce92f59695af">
  <img alt="Watch svg-in-3d" src="examples/_previews/svg-in-3d.jpg" width="640" />
</a>

#### [captions](examples/captions)

展示 fframes 中 `Captions` 模块可用的不同效果。

<a href="examples/_previews/captions.png">
  <img alt="Caption presets and custom word highlights" src="examples/_previews/captions.png" width="640" />
</a>

#### [audio-announce](examples/audio-announce)

漂亮的声波音频可视化 + 为你的视频配上字幕。

<a href="https://github.com/user-attachments/assets/2b6706b8-562d-41fe-97aa-cc8198980001">
  <img alt="Watch audio-announce" src="examples/_previews/audio-announce.jpg" width="640" />
</a>

#### [podcast](examples/podcast)

为播客占位视频制作的音频可视化。

<a href="https://github.com/user-attachments/assets/602f32c6-4c4c-4d07-b5e9-da5e9dfe80ad">
  <img alt="Watch podcast" src="examples/_previews/podcast.jpg" width="640" />
</a>

#### [teej-podcast](examples/teej-podcast)

Teej 的播客，含双说话人视频与章节可视化。

<a href="https://github.com/user-attachments/assets/fb57ae04-f908-4787-9ef0-bd440d36b1a4">
  <img alt="Watch teej-podcast" src="examples/_previews/teej-podcast.jpg" width="640" />
</a>


#### [tiktok](examples/tiktok)

一个类似 TikTok 的竖屏视频，带音频可视化。

<a href="https://github.com/user-attachments/assets/20dda3c9-8c44-4ea9-9663-860527d635be">
  <img alt="Watch tiktok" src="examples/_previews/tiktok.jpg" width="240" />
</a>

#### [lottie](examples/lottie)

一段 18 秒的竖屏发布视频，用于展示 Lottie 支持：每个动画都是一个 Lottie 文件，音乐则由 Rust 合成。

<a href="https://github.com/user-attachments/assets/3736d334-624b-42b5-870d-0afd39cfe3ff">
  <img alt="Watch lottie" src="examples/_previews/lottie.jpg" width="240" />
</a>

#### [conference-splash-screen](examples/conference-splash-screen)

每个会议演讲一张启动画面，批量渲染。

<a href="https://github.com/user-attachments/assets/066d349e-aad6-4d03-b76b-25ad8ccdf8eb">
  <img alt="Watch conference-splash-screen" src="examples/_previews/conference-splash-screen.jpg" width="640" />
</a>

#### [low-poly-art](examples/low-poly-art)

渲染器压力测试：包含大量多边形的动物艺术。

<a href="https://github.com/user-attachments/assets/71f0b506-e37b-4e56-8064-b9bbc57cdfad">
  <img alt="Watch low-poly-art" src="examples/_previews/low-poly-art.jpg" width="640" />
</a>

#### [ripple](examples/ripple)

两条蝴蝶鲤在池塘里绕圈游动。飘落的花瓣显露出塑造鱼身的贝塞尔控制柄，第二片花瓣又让色彩回归。

<a href="examples/ripple">
  <img alt="Red and gold koi swimming among water lilies" src="e2e/snapshots/ripple/0.png" width="320" />
</a>

#### [pixel-memory](examples/pixel-memory)

我为我那只狗做的纪念视频生成器（完全随机）。

<a href="https://github.com/user-attachments/assets/fdddfc5e-72f2-4e5f-8ebe-892b9025ee1f">
  <img alt="Watch pixel-memory" src="examples/_previews/pixel-memory.jpg" width="640" />
</a>

## 不使用 agent

```sh
cargo install --locked cargo-fframes
cargo fframes new my-video
cd my-video && cargo run --release -- preview
```

在本仓库中，可以用 `just preview <example>` 预览任意示例：

```sh
just preview hello-world
just preview teej-podcast --software-decode
```

预览时间轴位于横屏和方形视频的下方，竖屏视频的左侧。
底部时间轴会向下扩展出额外的垂直空间。将鼠标悬停在它的上边缘可显示
调整大小的手柄。拖动可调整胶片条和波形的大小，或双击边缘以恢复自动尺寸。
拖动胶片条可进行定位，或点击场景标记以暂停在其首帧。使用 `[` 和 `]`
在场景之间跳转，使用 `,` 和 `.` 逐帧步进。按 `Space` 播放或暂停。
全屏模式下时间轴仍然可见。在窗口中，按 `Shift+T` 隐藏时间轴，
按 `T` 再次显示。

右键点击画面可暂停并添加评论，或按住右键拖动以
自由绘制。松开后可在起始点输入文字。按住任一按键拖动可添加
更多笔迹。拖动时按住 Shift 可绘制矩形。输入前点击输入框
以外的位置可丢弃草稿及其标记。
使用 `Cmd/Ctrl+Z` 依次撤销文字编辑和标记，使用 `Cmd/Ctrl+Shift+Z` 重做。
在 macOS 上，使用 Option 加方向键可按词或按段落移动，使用 Command
可移到行尾或草稿末尾。移动时按住 Shift 可进行选择。
`Option+Delete` 和 `Ctrl+W` 删除前一个词。`Cmd+Delete` 删除到
所显示行的开头，`Ctrl+U` 删除到上一个换行处。
使用 `Shift+Enter` 或 `Option+Enter` 换行。按 `Enter`
或点击箭头即可发送。画面会保持暂停。按 `Esc` 丢弃草稿。

JSON 字段 `anchor` 以 `[x, y]` 的形式保存原始右键位置，单位为视频像素。
绘制和撤销标记时，anchor 会保持原位。

在播放和定位过程中，评论及其标记会在所标注帧的前后五秒内淡入淡出。
窗口在场景边界处结束。
在交叉淡化期间添加的评论仅在两个场景重叠时出现。点击评论卡片或橙色时间轴标记
可打开完整备注并跳转到对应帧。
左右方向键可浏览已发送的评论，包括同一帧上的多条评论。按 `Space` 恢复播放。

在终端中，每次发送会先显示备注和帧号，随后是视频、场景、时间码、标记
以及任何标注过的 PNG。设置 `NO_COLOR=1` 可获得纯文本输出。管道输出 stdout 或使用
`preview --json` 可在每次提交时收到一行已 flush 的 JSON，即使窗口仍然打开。
该事件以 `"event":"fframes.review"`、`text` 和 `frame` 开始。
如果存在 `image_path`，紧随其后，便于 agent 立即打开绘图。

首次提交之后，点击时间轴上方的 **Copy all** 或使用
`Cmd/Ctrl+Shift+C` 可复制所有已提交的评论供 agent 使用。剪贴板
始终包含按提交顺序排列的 JSON 行，包括其他场景中的标记和评论。
未发送的草稿不会进入导出内容。
评论保存在内存中，直到窗口关闭。运行 [live review](skills/fframes-video/SKILL.md#follow-live-preview-comments)
的 agent 应持续读取 stdout 直到预览进程退出，并在退出时处理最后几行。
提交评论不会开启新的 agent 轮次。
每个事件包含视频标题、从零开始的帧号、
FPS、秒数、时间码、重叠场景及其局部帧号、文字和标注。
锚点、矩形和自由笔迹的 `bounds` 使用以左上角为原点的视频像素，
与窗口大小无关。Bounds 给出被采样笔迹的 `x`、`y`、`width`
和 `height`。请查看 PNG 以了解绘图的形状和方向。

提交绘图或选区会保存该帧的全分辨率 PNG，并附带该评论的标记。
stdout 和 **Copy all** 都包含绝对的 `image_path`，例如
Unix 上的 `/tmp/fframes-review/1797216000123456789.png`。其他平台使用系统
临时目录。预览关闭后该图片仍保留在本地。位于
另一台机器上的 agent 需要自行复制该文件。纯文字评论不包含 `image_path`。
自由绘制的点在播放期间保留在内存中。渲染出的视频保持不变。

在 macOS 上，studio 会尝试对受支持的源视频使用 VideoToolbox，对不支持的格式回退到软件解码。
`preview --software-decode` 使用 CPU 解码，同时保留所选的绘图后端。
播放与胶片条工作线程会释放空闲的源解码器。
GPU 预览通过 Skia 将每个场景直接绘制到窗口的 drawable 或 swapchain。
默认缓冲区最多容纳四棵已准备好的场景树，拖动时间轴时只会准备指针所在的那一帧。
解码器会复用场景树不再持有的帧的像素缓冲区。
原生播放器也可以通过 Skia 在 CPU 上直接绘制到窗口缓冲区。这与
`cargo fframes new --backend cpu` 所选的 tiny-skia 项目后端无关。

`cargo fframes new` 支持 `--template single-scene|multi-scene`、`--format landscape|portrait|square|uhd`、`--fps`、
`--title` 和 `--backend`。在 macOS 和 Linux（arm64、x86_64）上，首次构建会下载预编译的 Skia 和 ffmpeg
库，在高速机器上耗时不到一分钟；其他目标平台和特性组合则从源码编译（最长约 20 分钟）。
之后的构建只需数秒。要跟踪 `main`，请使用
`--git https://github.com/dmtrKovalenko/fframes` 安装。

使用 `--backend cpu` 生成的项目会跳过 Skia，且不包含 `preview` 命令。
若要在没有预览窗口的情况下检查某一帧，运行：

```sh
cargo fframes new my-cpu-video --backend cpu --yes
cd my-cpu-video && cargo run --release -- frame 1s
```

## 环境要求

[Rust](https://www.rust-lang.org/learn/get-started)，以及在开发编辑器时所需的 [NodeJS](https://nodejs.org/en/download/)。
fframes 静态链接 ffmpeg 的 libav 库。macOS 和 Linux（arm64 与 x86_64）会下载预编译版本，
其他目标平台或设置 `FFMPEG_FORCE_BUILD=1` 时则从源码编译；无论哪种方式，都必须安装它们所链接的系统编码器。

示例在原生非 Windows 目标上启用了 `fframes/build-portable`。CI 会构建
整个工作区，组合示例的 x264、x265、VPX 和 Opus 特性；目前没有已发布的
FFmpeg 归档版本匹配该组合，因此会回退到源码构建。
不使用 `build-portable` 时，该构建使用 `-march=native -mtune=native`。缓存它并在
CPU 不同的 runner 上还原可能导致 `SIGILL`（非法指令）。
该特性在源码构建时会省略这些参数，同时保持匹配的预编译下载可用，
并且同样作用于编译期媒体宏所使用的 FFmpeg。

在此工作区中，对于会被缓存或在其他机器上运行的原生构建，请使用相同的设置：

```toml
[target.'cfg(not(any(target_arch = "wasm32", windows)))'.dependencies]
fframes = { workspace = true, features = ["build-portable"] }
```

`build-portable` 还会启用 FFmpeg 的源码构建支持，因此示例会排除 Windows
（它链接的是共享的 FFmpeg 安装）以及浏览器目标。设置 `FFMPEG_MARCH` 或
`FFMPEG_MTUNE`（即使是空字符串）会绕过预编译下载；当你想要可移植的源码回退和预编译下载时，
优先使用该特性。

<details>
<summary><b>macOS</b></summary>

```sh
brew install pkg-config ffmpeg x264 x265 opus nasm ninja
```

</details>

<details>
<summary><b>Linux</b></summary>

对于基于 debian 的发行版：
```sh
sudo apt-get install -y yasm nasm ffmpeg libx264-dev libx265-dev libopus-dev libclang-dev clang ninja-build libvpx-dev libasound2-dev
```

对于基于 arch 的发行版：
```sh
sudo pacman -S ninja yasm nasm ffmpeg x264 x265 opus clang
```

对于 nix 用户：
```sh
nix-shell
```

</details>

<details>
<summary><b>Windows</b></summary>

在 Windows 上 ffmpeg 不从源码编译。相反，fframes 链接一个预编译的 **FFmpeg 9.0** 共享版
（例如 [`ffmpeg-n9.0.2-39-g7adfbe40dc-win64-gpl-shared-9.0.zip`](https://github.com/BtbN/FFmpeg-Builds/releases/download/autobuild-2026-10-31-12-59/ffmpeg-n9.0.2-39-g7adfbe40dc-win64-gpl-shared-9.0.zip)
来自月末的 [BtbN/FFmpeg-Builds `autobuild-2026-10-31-12-59` 版本](https://github.com/BtbN/FFmpeg-Builds/releases/tag/autobuild-2026-10-31-12-59)，与 Windows CI 使用的归档相同；`latest` 版本不再提供 FFmpeg 9.0 构建）
并且需要 LLVM 以支持 bindgen：

```powershell
winget install LLVM.LLVM
# 将 ffmpeg 构建解压到某个位置，然后把构建指向它：
$env:FFMPEG_DIR = "C:\ffmpeg-n9.0.2-39-g7adfbe40dc-win64-gpl-shared-9.0"
$env:LIBCLANG_PATH = "C:\Program Files\LLVM\bin"
# 构建时（proc 宏会加载它们）和运行时都必须能找到 ffmpeg DLL
$env:PATH = "$env:FFMPEG_DIR\bin;$env:PATH"
```

也可以用 `vcpkg install ffmpeg` 代替 `FFMPEG_DIR`。编解码器来自预编译版本，因此请保持
编解码器特性（`h264`、`h265` 等）关闭：它们会请求从源码构建 ffmpeg，而这在 Windows 上不受支持。

</details>

<details>
<summary><b>编解码器</b></summary>

`fframes` crate 的 Cargo 特性决定链接哪些编解码器和硬件加速库：

```toml
[dependencies]
# 这会在构建期间启用并尝试链接 libx264
fframes = { version = "1", features = ["h264", "libav-agree-gpl"] }
```

所有编解码器及其他系统库的构建与链接都借助 ffmpeg 构建系统完成，因此
排查问题时请参考 [ffmpeg 编译指南](https://trac.ffmpeg.org/wiki/CompilationGuide)。

</details>

<details>
<summary><b>故障排除</b></summary>

- **在 `ffmpeg-sys-fframes` 中构建失败：** 上面的列表中缺少某个系统库（`nasm`、`pkg-config` 或各编解码器包）。
- **Skia 绑定在 bindgen 或 libclang 处报错**（仅当 Skia 从源码编译时发生，例如同时启用
  `metal` 和 `vulkan`）：把 `LIBCLANG_PATH` 指向可用的 libclang，
  在 macOS 上即 Xcode 的：`export LIBCLANG_PATH=$(xcode-select -p)/Toolchains/XcodeDefault.xctoolchain/usr/lib`。
- **文字以错误的字体渲染：** `inspect` 报告 `No match for ... font-family`；把字体文件放到项目的
  `media/` 目录中，并使用其精确的字体族名称。

</details>

## 开发 fframes

在 fframes 本身工作的 agent 应从 [AGENTS.md](AGENTS.md) 开始。对于人类开发者，请安装
[just](https://github.com/casey/just) 命令运行器并初始化仓库：

```bash
npm install --global pnpm # 用于基于 nodejs 的编辑器的包管理器
cargo install --locked just cargo-watch wasm-bindgen-cli wasm-pack
just init-repo
just watch-editor # 在单独的终端中运行，用于开发编辑器
```

## License

fframes is released under the [MIT License](./LICENSE.txt).
