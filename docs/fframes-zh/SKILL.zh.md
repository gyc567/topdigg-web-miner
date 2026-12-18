---
name: fframes-video
description: >-
  使用 fframes 在 Rust 中创建、编辑、预览、调试并导出程序化视频。
  适用于动态图形、讲解视频、宣传片、3D 动画、实拍素材、字幕、
  混音，以及对 fframes 视频的实时审阅。
---

# 使用 fframes 制作视频

[fframes](https://github.com/dmtrKovalenko/fframes) 是一个用代码渲染视频的 Rust 库。
一个视频就是一个 Rust 结构体，它带有一个 `render_frame(frame) -> Svgr` 方法：对每一帧，它
返回一个 SVG 树，使用 `svgr!` 宏构建（SVG 标记加上 `{rust 表达式}`）。
场景划分时间线，`timeline!` 和弹簧动画驱动数值变化，音频映射负责摆放声音，
最终由 ffmpeg 完成编码。

每个项目都会获得一个命令行工具（来自 `fframes::cli`）。所有事都用它来做：渲染视频、
打开实时预览窗口，以及把帧、缩略图墙和响度数值作为可读文件来查看。
设计前阅读 `references/design.md`，写代码时阅读 `references/api.md`，
声音相关参考 `references/audio.md`，3D 镜头参考 `references/3d.md`
（`fframes::three_d`）。

在匹配用户提供的视频时，先遵循 `references/design.md` 中的参考分析指南。
其中的剪切、节奏和运动方式优先于设计默认值。
保留有意为之的快速剪辑和黑场画面。

## 重要：先做规划，再写代码

不要一打开模板就开始做动画。先做这些：

1. 明确需求：谁会看、在哪里看（平台决定格式和时长）、观众必须记住的那一件事、
   整体调性，以及已有的素材（logo、产品图、实拍素材、音乐、配音）。缺失且重要的部分要向用户询问。
2. 当视频要卡音乐或配音时，先选声音。它的节奏、节拍和乐句决定了其他一切的时序。
3. 先规划动态设计，把动态设计与音频的节拍和走向同步，做出单一而独特的动线：
   元素从哪里出现、如何变换，并让它与节奏对齐。
   为每个场景设计独特的动态效果，让整体看起来独特、细致且有趣。
   视频不应看起来像幻灯片或演示稿，除非用户要求做成幻灯片。
4. 试着去体会最终观看者需要获得的感受，并据此调整你做的每一处设计和运动：
   动线、节奏、节拍、运动和配色。

### 不要糊弄

糊弄就是一部由各种默认选项拼成的视频：它可以关于任何产品，只是把文字换了换，
观众一秒钟就能认出来。除非用户要求，否则不要交付以下内容：

- 模板残留：起始布局、颜色、字体或装饰、占位文字、假 logo、编造的数字。
- 节拍轰炸：整个画面在每个节拍上缩放、抖动或闪烁。把小元素与节拍同步
  （一笔划、一个词、一簇火花），只在少数几次剪切时才改变整个画面。
- 万物一动了之：每个元素都以相同的缓动和时长上浮 40 px。
- 静止场景：一个东西出现、停留、淡出，而其他一切都不动。
- 大量文字：人无法记住屏幕上的大量文字，尽量把文字压缩到表达想法所必需的最低限度
- 底部显示当前场景 / 视频进度的进度条
- 角落显示当前场景编号或名称的文字

### 视频就是那个 Rust crate 和 `media/`

Rust crate 及其媒体数据决定了文件中的哪一部分播放、何时播放、以什么速度播放、
人声如何与画面同步，以及字幕、音乐、调色和导出设置。
把可复用的绘制行为留在 Rust 里；带时间的字幕文本和逐词的枚举元数据
可以放在 VTT/JSON 中，通过同一个媒体提供方加载。把源文件按用户给的样子放进 `media/`。

- 不要编写 Python、shell 或 ffmpeg 脚本去剪切、拼接、变速或调色处理媒体，
  不要用它们生成 Rust 代码或数据表，也不要在 `F render` 之后改动文件
  （重新封装、重新打标签、替换音频）。读取文件来测量它们（`ffprobe`、同步偏移）是可以的。
- 实拍素材：为每一段说话内容做一个场景。`Clip::new("IMG_0926.mov", 19.2..24.7)`
  播放该文件的第 19.2 秒到第 24.7 秒。场景的 `fn audio` 负责摆放与之一起录下的声音，
  因此当前面的场景发生改变时，画面与声音会一起移动。插入镜头和画中画是同一场景的
  另一个片段（`.at(1.2)`）。`clip.image(&frame, ctx)` 给出图像：用你自己的尺寸、裁剪、
  变换、滤镜、蒙版或着色器来绘制它。要去掉某句话，就把片段拆成两个片段。参见 `references/api.md`。
- 把实测得到的数值（相机文件与录音设备之间的偏移）写成带名称的常量，
  并附注释说明测量的是什么以及方向如何。
- 如果 fframes 无法表达用户要求的某件事，停下来告诉用户：要求的是什么、
  fframes 做不到哪一部分、以及最接近且可行的结果。不要用外部工具绕过去。

## 1. 安装

先从 <https://rustup.rs> 安装 Rust，然后安装 ffmpeg 构建所需的系统库：

```bash
# macOS
brew install pkg-config ffmpeg x264 x265 opus nasm ninja
# Debian / Ubuntu
sudo apt-get install -y yasm nasm ffmpeg libx264-dev libx265-dev libopus-dev libclang-dev clang ninja-build libvpx-dev libasound2-dev
# Arch
sudo pacman -S ninja yasm nasm ffmpeg x264 x265 opus clang
```

Windows 则改为链接预编译的 FFmpeg 9 共享版（把 `FFMPEG_DIR` 指向解压后的
`ffmpeg-n9.0.2-39-g7adfbe40dc-win64-gpl-shared-9.0` 构建，来自 BtbN/FFmpeg-Builds，把它的 `bin` 加入 `PATH`，
用 `winget install LLVM.LLVM` 安装 LLVM 并设置 `LIBCLANG_PATH`）。细节见
fframes README。

## 2. 创建项目

新建项目时，安装或更新 `cargo-fframes` 以获取最新模板。已有项目跳过这一步。

```bash
curl -fsSL https://raw.githubusercontent.com/dmtrKovalenko/fframes/main/scripts/new-video.sh | FFRAMES_REINSTALL=1 bash -s -- my-video --yes
```

或者直接用 Cargo。

```bash
cargo install --locked cargo-fframes &&
  cargo fframes new my-video --format landscape --fps 30 --yes
```

选项：`--template single-scene|multi-scene`、`--format landscape|portrait|square|uhd`、
`--fps`、`--title`、`--backend`、`--dir`。项目依赖与已安装的 `cargo-fframes` 匹配的
fframes 发布版本；`--git` 则改用仓库的 `main` 分支。始终带上 `--yes`，这样不会有任何步骤等待输入。

模板：
- `single-scene`（默认）：一个场景。它适配所有格式；单镜头短片、标题卡和竖屏视频从这里开始。
- `multi-scene`：两个场景。任何包含多个场景的内容都从这里开始；它只接受
  `landscape` 和 `uhd`。

模板内容是展示 API 的占位代码。请把其中的布局、颜色、
字体和装饰替换成专为用户所要求的视频而做的设计。

默认的 Skia 后端支持在 Metal（macOS）和 Vulkan
（Linux 与 Windows）上的原生预览。使用 `--backend cpu` 可以在没有 Skia 的情况下做无头项目。
尽早启动 `cargo build --release`，让依赖在你工作时先行编译完成。

CPU 和 GPU 的工作都用 `cargo run --release -- <command>`，包括帧检查。
生成的项目已经配置了快速的 release 增量重建。对于重复执行的命令，使用
shell 函数 `F`（fframes 的简写）。

```bash
F() { cargo run --release -- "$@"; }
```

以 `F frame 2s` 这样的方式调用该函数。在 workspace 中，用 `-p <package>` 选择视频；
如果有多个二进制文件，再加上 `--bin <name>`。编辑并构建之后，复用 `target/release/` 中的
二进制文件做进一步检查或运行时参数调整。改动源码或内嵌媒体后要再次运行 Cargo。
对于窄范围的文字/布局改动，只运行所需的检查；
当时间轴、场景或音频发生变化时，要扩大复查范围。

要在生成的项目中试用标题文字，运行 `./target/release/my-video frame 2s --title "Take two"`，
其中使用项目自己的二进制文件名。选定标题后，把 `src/main.rs` 中把它保存为默认值。

## 3. 审阅视频

用 CLI 和渲染出的帧来校验视频内容。创意性修改不要写测试脚手架。

### 跟进实时预览的批注

除非用户选择退出，否则用 `F preview --json` 打开第一版。修订时把预览起点放在
改动之前，例如 `F preview 8.5s --json`。如果窗口打不开，就展示一条缩略图墙。
在播放器里，右键点击可添加批注，右键拖动可绘制标记，按 Enter 提交。

持续读取 stdout 直到窗口关闭，包括退出时的最后几行，
除非用户只想启动预览。每一条 `fframes.review` 行都是一条独立的
批注，即使在同一帧上也是如此。使用它的从零开始的帧号，并在存在时检查 `image_path`。
坐标是从左上角起算的视频像素。**全部复制**可以在窗口打开期间、
当数据流不可用时恢复批注。

明确的修改要求一到就立刻处理。审阅期间保持当前预览可用，
然后验证并重新打开修改后的版本。

### 检查修改结果

让检查方式与改动相匹配。检查生成的 PNG。

- 用 `F strip Intro -n 12` 检查节奏和布局。用 `--width` 设置单元格尺寸。
- 用 `F frame Intro@end` 以全尺寸查看细节。用 `--crop x,y,w,h` 做特写，
  用 `--ids` 识别元素。用 `F onion "Intro@0..Intro@1s" -n 6` 检查运动。
- 运行 `F inspect` 检查布局和媒体错误。交付之前，用 `F inspect --pops`
  找出突兀的变化。把标记出的区域与预期的剪切和入场做对照。
- 检查 stderr 中 shader 错误、解码失败和 `inspect` 可能漏掉的后端回退。
  用 `-v` 查看编码器细节，或用 `-vv` 查看 libav 日志。使用 `fframes::log` 记录日志，
  以保持 stdout 可用于 `--json`。
- 对于已编码的样片，`F render Intro --draft` 以半分辨率渲染一个场景。

### 指定时间

`120`（帧）、`3.2s`、`500ms`、`1:05.5`、`50%`、`start`、`end`；也可以按结构体名称指定场景，`Intro`
（同时匹配 `IntroScene`，不区分大小写）、`#3`（场景索引）、`Intro[1]`（该类型的第二个场景）；
在场景内部则用 `Intro@1.2s`、`Intro@12`、`Intro@50%`、`Intro@end`。范围：`a..b`
（不含右端）、`a..`、`..b`、`all`，或用场景名表示整个场景。多个时间之间用逗号分隔。

### 全部命令

| 命令 | 用途 |
| --- | --- |
| `timeline` | 查看场景、时长、音频轨道及其混音设置 |
| `inspect [RANGE] [--every 0.1s \| --all-frames] [--fail-on warning] [--pops]` | 不渲染像素就找出问题；`--pops` 还能找出突然出现或消失的元素 |
| `strip [RANGE \| TIMES] -n N [--columns 4] [--width 480] [--crop x,y,w,h]` | 在一张图里复查动线与运动 |
| `frame TIMES [-o dir] [--svg] [--crop x,y,w,h] [--zoom N] [--ids]` | 选定帧的全尺寸 PNG（以及排版后的 SVG）、锐利裁剪、带标注的元素 |
| `onion RANGE -n N` | 看清一段运动的轨迹和缓动 |
| `svg TIME` | 以文本形式读取某一帧最终的 SVG（位置、文字、颜色） |
| `preview [TIME] [--paused] [--mute] [--json]` | 带声音的实时窗口，并产生实时审阅事件 |
| `render [RANGE] [-o out.mp4] [--draft]` | 编码视频或其中一部分（音频裁切对齐） |
| `audio analyze [RANGE] [--waveform w.png]` | 响度（LUFS）、真峰值、削波、静音、逐场景数据 |
| `audio at TIMES` | 某个时刻播放的是哪些声音、位于其文件的哪个位置、音量多大 |
| `audio render [RANGE] -o a.wav` | 导出混音为 WAV 文件 |

### 浏览器编辑器

fframes 还提供了一个带时间线和拖动定位的网页编辑器，
当有人想交互式微调视频时很有用。它运行编译到 WebAssembly 的视频，需要 Node.js 以及
`wasm-pack`；相关设置在 fframes 仓库中 hello-world 示例的 `editor/` 目录下
（<https://github.com/dmtrKovalenko/fframes/tree/main/examples/hello-world>）。
当用户询问 GUI 编辑器时向他提及它。观看用 `preview`，你自己审阅用 CLI。

## 4. 编写视频

```rust
impl Video for MyVideo<'_> {
    const FPS: usize = 30; const WIDTH: usize = 1920; const HEIGHT: usize = 1080;
    fn duration(&self) -> Duration<'_> { Duration::Auto }            // sum of the scenes
    fn audio(&self) -> AudioMap<'_> { AudioMap::none() }              // see references/audio.md
    fn define_scenes(&self) -> Scenes<'_> { Scenes::from(vec![&self.intro as &dyn Scene, &self.main]) }
    fn render_frame<'a>(&'a self, frame: Frame, ctx: &FFramesContext<'a, '_>) -> Svgr<'a> {
        fframes::svgr!(<svg xmlns="http://www.w3.org/2000/svg" width={Self::WIDTH} height={Self::HEIGHT}>
            <rect width={Self::WIDTH} height={Self::HEIGHT} fill={BACKGROUND} />
            {ctx.render_scenes(&frame)}
        </svg>)
    }
}
```

- 在场景内部，`frame.seconds()` 从场景起点开始计数。
- 对于数值固定的运动，直接在 `svgr!` 属性里使用
  `frame.animate(fframes::timeline!(...))`。`svgr!` 会把这些动画提升为缓存的静态量。
  在 timeline 中内联定义缓动，包括 `Easing::Spring { mass: 1.0, stiffness: 180.0, damping: 20.0 }`；
  具名缓动常量是可选的。弹簧不要设置结束时间，让它自行稳定下来。
- 对于动态数值，或超出上述优化模式的调用（包括 `animate_loop`），
  在 `self` 上构造一次 timeline，然后按引用采样。构造之后会变化的起始值，或自定义/子帧
  时钟，请使用缓存的 `AnimationRuntime` 值。相机参数和 shader uniform 也可以使用这些 API；
  不要重复实现弹簧或补间插值。参见 `references/design.md` 和 `references/api.md`。
- 不含 `{}` 的标记会跨帧缓存。保持装饰为字面量，并在包裹用的 `<g opacity={..}>` 上设置动画
  opacity。`transform={..}` 下的所有内容都会在每一帧重新绘制；把永不改变的
  transform 写成字面量，以保住缓存。
- `render_frame` 会在多个线程上为每一帧运行：其中不要有 panic、文件读取或重活。
  在构造函数或 `OnceLock` 中准备好数据。媒体查找返回 `Option`；请回退到
  `Svgr::empty()`，而不是 `expect`。
- 把所有字体文件放进 `media/`，并按字族名称引用，同时指定数值型
  `font-weight`。
- 要测量文字而不是靠猜：`frame.text_width`、`frame.text_fit(.., TextOverflow::Ellipsis)`、
  段落用 `frame.text_break_lines`。`inspect` 能发现文字超出画布，但发现不了文字
  超出它自己的框，所以要在 `frame` 的 PNG 里检查各框。
- 字幕或带时间轴的歌词，参考 `references/captions.md`：在 `media/` 中放一条 VTT 或 JSON 轨道，
  在视频上保留一个 `Captions` 组件，逐词效果用 `metadata.typed::<T>()`。
  绝不要逐帧解析 JSON 或重建轨道。
- 相机或手机实拍素材在场景内通过 `fframes::Clip` 播放（见顶部的规则）。
  `frame.video_frame_at(ctx, file, seconds, None)` 给出文件中的某一帧（一个定格帧）。
- GPU shader（SkSL 或 Shadertoy GLSL）通过 `fframes::Shader` 在 Skia 后端上运行；
  它们以图像和同步好的视频帧作为输入（绿幕抠像、调色）。参见
  `references/api.md`。
- 3D 镜头（产品、设备、材质中的 logo、穿过场景的运镜）来自
  `fframes::three_d`（特性 `3d`），一个 three.js 风格的场景图，渲染进一个 `<image>`，SVG 在它
  的下方和上方。只构建一次场景，逐帧为其摆姿势。参见 `references/3d.md`。

## 5. 声音

把音频文件放进 `media/`（编译进二进制，除非用 `include_media_dir!(.., "media", stereo)` 则为单声道），
或用 `MediaDirectory` 在运行时加载一个文件夹，然后摆放它们：

```rust
AudioMap::from([
    AudioTrack::new("music.mp3", Second(0.)..Eof).gain_db(-18.).fade_in(1.).fade_out(2.).duck_under_voice(),
    AudioTrack::new("vo.wav", Second(0.6)..Eof).voice(),
    AudioTrack::new("whoosh.wav", Second(3.1)..Eof).gain_db(-8.),
])
```

音效的时间要与驱动动画的同一批常量对齐。用
`F audio analyze --waveform w.png` 检查电平（网络视频的综合响度大约 -14 LUFS，真峰值低于
-1 dBTP，且没有意外的静音），并用 `F audio at 3.1s` 检查某个事件上播放了什么。然后让
用户在 `F preview` 中试听。

## 6. 交付

最终导出时，运行 `F render -o out.mp4`，并用
`ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration out.mp4` 验证流和时长。
报告输出路径和时长。

## 故障排查

- 如果某一帧触发 panic，用 `RUST_BACKTRACE=1` 重新运行失败的命令，并查看栈上
  视频源码中的第一个函数。

- 在 `ffmpeg-sys-fframes` 中构建失败：缺少第 1 步中的某个系统库（`nasm`、
  `pkg-config`、编解码器的 `-dev` 包）。
- 在 Skia 绑定（`skia-bindings`）中构建失败，出现 bindgen 或 libclang 错误（只有当没有匹配的
  预编译版本时才会从源码编译 Skia，例如同时启用 `metal` 和 `vulkan`）：把 `LIBCLANG_PATH` 指向一个
  可用的 libclang（在 macOS 上是 Xcode 的：
  `export LIBCLANG_PATH=$(xcode-select -p)/Toolchains/XcodeDefault.xctoolchain/usr/lib`）。
- 在 macOS 27 / Xcode 27 上 Skia 绑定编译失败，报 ``cannot find type `_Traits` ``
  且出现在 `std___hash_table___node_allocator` 中：这只发生在从源码编译 Skia 时（预编译二进制
  自带它们的绑定）。`skia-bindings` 0.153.3 缺少该 bindgen 规则
  （rust-skia [#1335](https://github.com/rust-skia/rust-skia/pull/1335)）；只使用一个 GPU 后端，
  让预编译下载能匹配上，或者通过 `[patch.crates-io]` 给 `skia-bindings-0.153.3` 打一个
  补丁（在 `build_support/skia_bindgen.rs` 的 `OPAQUE_TYPES` 中，
  于 `"std::__tree.*",` 之后加上 `"std::__hash_table.*",`）。
- 在 macOS 27 上文件明明存在，却报 ``can't find crate for `fframes_media_dir_macro` ``：
  该过程宏是由一个更旧的 Rust 链接的，其产物被 macOS 27 的加载器拒绝（一个 "LINKEDIT
  string pool" 错误）。更新 Rust（`rustup update`；1.98 可用）并重新构建。
- 文字用错误的字体渲染或根本不渲染：`inspect` 会显示 "No match for ... font-family"；
  把字体文件加入 `media/`，并使用它精确的字族名称。
