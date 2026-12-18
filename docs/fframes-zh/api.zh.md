# fframes API 速查表

关于 VTT/JSON 字幕、带类型的词语元数据、可复用高亮与缓存，请参阅
[captions.md](captions.md)。`captions` feature 会增加 SVG 渲染；字幕解析
与媒体加载在没有它的情况下依然可用。

fframes 仓库中值得一读的示例：[beta](https://github.com/dmtrKovalenko/fframes/tree/main/examples/beta)（场景、图片）、[audio-announce](https://github.com/dmtrKovalenko/fframes/tree/main/examples/audio-announce)
（音频可视化、视频源）、[teej-podcast](https://github.com/dmtrKovalenko/fframes/tree/main/examples/teej-podcast)（Skia 后端、运行时加载的立体声
媒体）、[shaders](https://github.com/dmtrKovalenko/fframes/tree/main/examples/shaders) 与 [neon-triangle](https://github.com/dmtrKovalenko/fframes/tree/main/examples/neon-triangle)（GPU
shader）。

## svgr!

在花括号里写 Rust 的 SVG 标记。属性可以接受字符串、数字、`Color`、`Transform`
或图片 `href()`。子节点可以接受 `String` 或 `&str`、另一个 `Svgr`、
`Option<Svgr>` 或 `Vec<Svgr>`（把迭代器收集为 `Vec`）。数字作为子节点无法编译：
请写 `{count.to_string()}`。

```rust
fframes::svgr!(
    <g transform={Transform::translate(x, y)} opacity={opacity}>
        // comments are `//` lines
        <rect x="0" y="0" width={w} height="80" rx="16" fill={ACCENT} />
        <text x="24" y="54" font-family="Inter" font-size="40" font-weight="600" fill="#fff">
            "Label: " {value.to_string()}
        </text>
        {items}   // Vec<Svgr>
    </g>
)
```

- 字面量文本子节点要用带引号的字符串。`Svgr::empty()` 不渲染任何内容。
- 不含 `{}` 的子树会在编译期被哈希并由渲染器缓存：静态装饰就保持静态，
  把动画透明度包在它外面。位于 `transform={..}`` 之下的内容会随之移动且不被缓存，
  即使它来自另一个 `svgr!` 也是如此。
- 渐变、剪切路径、遮罩、滤镜像普通 SVG 一样放进 `<defs>`，并用 `url(#id)` 引用。
  如果重复使用，请为每个组件实例分配唯一的 id 名称。
- 图片：`href={self.media.logo_png.href()}`（字段名与 `media/` 中的文件名对应），或者
  `let Some(logo) = ctx.get_image("logo.png") else { return Svgr::empty() };` 然后
  `href={logo.href()}`。属性不接受 `Option`。

## Video 与 Scene

```rust
impl Video for MyVideo<'_> {
    const FPS: usize = 30;
    const WIDTH: usize = 1920;
    const HEIGHT: usize = 1080;
    const BACKGROUND_COLOR: Color = Color::BLACK;   // painted under every frame
    fn duration(&self) -> Duration<'_>;             // Seconds(f32), Frames(usize), FromAudio("f"), FromVideo("f"), Auto, a + b
    fn audio(&self) -> AudioMap<'_>;                // AudioMap::none() or tracks
    fn define_scenes(&self) -> Scenes<'_>;          // optional
    fn render_frame<'a>(&'a self, frame: Frame, ctx: &FFramesContext<'a, '_>) -> Svgr<'a>;
}

impl Scene for Intro<'_> {
    fn duration(&self) -> Duration<'_>;
    fn render_frame<'a>(&'a self, frame: Frame, ctx: &FFramesContext<'a, '_>) -> Svgr<'a>;
    fn overlap(&self) -> Overlap { Overlap::Previous(0.4) }  // optional cross-fade window
    fn audio(&self) -> AudioMap<'_> { .. }                   // optional, relative to the scene
}
```

- Scene 必须是无大小的，或是 video 的字段（`&self.intro`）。CLI 中的场景名
  就是结构体名（`Intro`、`IntroScene` 都能匹配 `IntroScene`）。重写
  `fn name(&self) -> &'static str` 可以自己命名场景，例如用一个 `Shot { kind }` 结构体
  充当所有场景，同时在 CLI 中仍以 `Smooch@2s` 引用。
- `Overlap` 是在 `duration()` 之上叠加的：使用 `Overlap::Previous(0.5)` 时，场景比
  上一个场景提前 0.5 s 开始，并持续 `duration() + 0.5` s。若要在 0.5 s 转场之后
  让场景 `i` 落在某个提示点（歌词、节拍）上，使用 `duration = cue[i + 1] - cue[i]` 与
  `Overlap::Previous(0.5)`；此时该场景覆盖 `cue[i] - 0.5 .. cue[i + 1]`。用
  `timeline` 检查。
- 在 video 的 `render_frame` 中调用 `ctx.render_scenes(&frame)` 可渲染当前生效的场景。
- 在场景内部，`frame.index` / `frame.seconds()` 是相对场景的；`frame.global_index`
  是 video 的帧号。`ctx.get_scene_info(&self.intro)` 给出某个场景解析后的范围。
- `ctx.current_video_size` 是输出尺寸（按 `--scale` 缩放）；以
  `WIDTH`x`HEIGHT` 绘制的图形会被自动缩放。

## 动画

对于取值固定的动效，把 `frame.animate(fframes::timeline!(...))` 直接放进
`svgr!` 的属性里即可。SVG 宏会把时间线提升为 `lazy_static` 动画，只解析一次
其 easing 运行时。直接在 `timeline!` 块中定义 easing 是可以的；
具名常量是可选的。

```rust
use fframes::{Color, Transform, animation::Easing};

// keyframes: at START [=> END | , duration D], animate FROM => TO, EASING
fframes::svgr!(
    <g opacity={frame.animate(fframes::timeline!(
        at 0.0 => 0.3, animate 0.0 => 1.0, Easing::EaseOut,
    ))}
    transform={frame.animate(fframes::timeline!(
        at 0.0, animate Transform::translate(0, 60) => Transform::translate(0, 0),
            Easing::Spring { mass: 1.0, stiffness: 180.0, damping: 20.0 },
        at 2.5 => 2.8, animate Transform::translate(0, 0) => Transform::translate(0, -40),
            Easing::EaseIn,
    ))}>
        <rect x="160" y="240" width="600" height="120" rx="24"
            fill={frame.animate(fframes::timeline!(
                at 0.0 => 1.0, animate Color::hex("#fff") => Color::hex("#0ea5e9"),
                    Easing::EaseInOut,
            ))}
        />
    </g>
)
```

- 优化器能识别出唯一表达式为
  `frame.animate(timeline!(...))` 的属性块（带 `&timeline!(...)` 也能识别）。动画值请使用
  `f32` 字面量或导入的 `Color` / `Transform` 构造函数；被缓存的时间线
  无法捕获诸如 `self`、循环索引或运行时起始时间这类局部变量。
- 这种缓存属于 `svgr!`，而不是单独的 `timeline!`。宏之外的调用、嵌套在其他
  表达式内部的调用以及 `animate_loop` 都不使用该优化。对于这些情况，请在构造函数中
  一次性初始化 `KeyFramesAnimation` 字段，然后用 `frame.animate(&self.animation)` /
  `frame.animate_loop(&self.animation)` 采样。数据相关的错峰也可以在构造函数中
  为每个条目构建一条时间线。摄像机参数、shader uniform 与自定义投影都可以消费
  这些被缓存的动画。
- 第一个关键帧之前取值为 `from`，最后一个关键帧之后保持为 `to`。
- 存储的时间线也支持 `f64` 以及实现了 `Animatable` 且满足所需边界的其他类型；
  内联优化器支持上面列出的内置形式。
- 如果起始时间在构造之后会变化，使用 `frame.animate_runtime(AnimateRuntimeInput {
  on_second, from, to, animation_runtime: &self.runtime })`，其中 `self.runtime` 用
  `AnimationRuntime::new(duration, &easing)` 初始化一次。已知的条目偏移应放进被缓存的
  `timeline!` 值中，而不是每帧构造运行时。对 spring 而言，显式指定的时长会限制其
  自然的稳定时间；在 `timeline!` 中省略结尾即可让 spring 自行稳定下来。
- 对于预计算的几何、运动模糊的子帧或自定义时钟，
  `runtime.solve(&elapsed_seconds)` 可直接求值同一条 easing。
  必须显式处理开始之前与 `get_duration()` 之后的时间：`Linear`、
  `Spring` 以及对角线形式的 `CubicBezier`（`x1 == y1` 且 `x2 == y2`）不会对它们做钳制；
  其他 bezier easing 会钳制。只有在现有 easing 无法表达所需运动时才使用自定义曲线。
- Easing：`Linear`、`EaseIn`、`EaseOut`、`EaseInOut`、`CubicBezier(x1, y1, x2, y2)`、`Spring {..}`。
  请使用这些具名形式与 `Spring`；`design.md` 中说明了各自适合的场景。
- `Transform { translate_x, translate_y, scale: Scale { x, y }, rotate, .. }`、
  `Transform::translate(x, y)`。围绕某点缩放的方法是按 `p * (1 - s)` 平移。

### 匹配分数帧率参考

`Video::FPS` 目前是整数。以 30 fps 播放 30000/1001 fps 的源，即便保留了每一帧，
时序也不同。请把剪辑边界保持为整数源帧；
对于源时间相关的效果，计算 `source_frame * fps_den / fps_num`，然后采样 easing
运行时或绑定自定义 shader 时钟。普通的 `frame.animate` 遵循该帧的整数
fps；把关键帧放在 `source_frame / Video::FPS` 上可以保持它们的帧位置。

当需要精确的源时序时，对最终导出做变速处理，并确认每一帧都被保留。
针对 30000/1001 这一具体情况，FFmpeg 视频选项
`-vf 'settb=1/30000,setpts=N*1001' -r 30000/1001 -fps_mode cfr -video_track_timescale 30000`
可得到 1001 tick 的帧间隔。不要把输出 `-r` 与 `-fps_mode passthrough` 混用。
该导出步骤不会改变原生预览的时钟。关于在封装（mux）过程中保留原始音轨，
请参阅 `audio.md`。

## 文本

```rust
use fframes::{BreakLinesOpts, FontQuery, TextAlign, TextOverflow};
let font = FontQuery { family: "Inter", size: 48, weight: 500, ..Default::default() };
let w: Option<usize> = frame.text_width(ctx, font, "Title");
// text_fit returns Option<Cow<str>>; svgr! needs a String or &str, so convert it
let fitted: String = frame
    .text_fit(ctx, font, long_title, 900, TextOverflow::Ellipsis)
    .map(|text| text.into_owned())
    .unwrap_or_else(|| long_title.to_owned());
// text_break_lines returns Option<Svgr>: a ready <text> with one <tspan> per line
let paragraph: Svgr = frame
    .text_break_lines(ctx, text, BreakLinesOpts {
        font, width: 900, x: 160, y: 400, align: TextAlign::Left, fill: "#0f172a", ..Default::default()
    })
    .unwrap_or_default();
```

这些辅助函数接收 `&mut frame`，并在字体未加载时返回 `None`；请在 `<text>`
属性中使用相同的字体家族、字号与字重。`text-anchor="middle"` 会以 `x` 为中心居中。

## 媒体

- `include_media_dir!(pub struct MyMedia, "media")` 会嵌入一个文件夹；该路径相对于
  Cargo workspace 根目录，在生成的项目中就是项目文件夹。请在 `main.rs` 中调用
  `MyMedia::prepare()`。字体按家族名注册，音频解码为单声道；
  `include_media_dir!(pub struct MyMedia, "media", stereo)` 会让立体声文件保持立体声。
- 大文件或立体声文件：`let dir = MediaDirectory::read_folder("assets")?; let media = dir.process_media_source()?;`
  并用 `CombinedMediaProvider::from([&static_media as &dyn MediaProvider, &media])` 组合各 provider。
- 视频帧：`frame.get_synced_video_frame(ctx, "clip.mp4", &SyncVideoFrameInput { start_from, looping, speed, editor_fallback_image })`
  （`speed: 2.0` 表示两倍速播放，`..Default::default()` 保持 1.0）
  返回一个 `Option`：`let Some(video_frame) = .. else { return Svgr::empty() };` 然后
  `let image = video_frame.into_image();` 并使用 `<image href={image.href()} .../>`（需要
  `compile-time-svgtree` feature）。视频帧本身没有 `href()`，且其方法
  需要 `use fframes::FFramesSyncedVideoFrame;`。
  `start_from` 是视频在时间线上开始的位置，而不是文件中的位置。
- 实拍素材：`Clip::new("IMG_0926.mov", 19.2..24.7)` 表示文件中第 19.2 到 24.7 秒，
  `Clip::new("cam.mp4", 0.0..)` 表示整个文件（`.at(1.2)` 让它从场景的第 1.2 秒开始，`.speed(1.5)`、`.reverse()`、`.looping()`）。
  在场景中，`fn duration` 返回 `self.face.duration()`，`render_frame` 使用
  `self.face.image(&frame, ctx)`（或用 `image_at_width(&frame, ctx, 440)` 得到小尺寸画中画），
  得到一个 `Option<ImageData>`，可作为 `<image href={image.href()} ...>` 绘制，
  并可施加任意 transform、filter、mask 或 shader。`svgr!` 中的 `{option_of_svgr}`
  在 `None` 时不绘制任何内容。
  请把片段的声音放进场景的 `audio` 中，用 `.offset(...)` 指向音频文件中的位置，
  这样它会随场景一起移动。要剪掉一句话，请把片段拆成两段，而不要剪文件本身。
- 文件中的某一帧：`frame.video_frame_at(ctx, "IMG_0926.mov", 21.0, None)`（文件中的秒数）。
- 字幕：`ctx.get_subtitles("subs.vtt").and_then(|s| frame.get_subtitle_phrase(s))`。
- 音频频谱：`frame.visualize_audio_frame(VisualizeFrameInput { audio, sample_size: SampleSize::S256, smooth_level: 4, window: Some(WindowFunction::Hann) })`。

## Lottie 动画

要播放 Lottie `.json` 文件，请启用 `lottie` feature
（`fframes = { features = ["lottie"] }`），并把文件放进媒体文件夹，与图片相同。

```rust
use fframes::LottieOptions;

let confetti = frame.play_lottie(ctx, "confetti.json", LottieOptions {
    start: 1.5,          // second of the video or scene, nothing is drawn before it
    looping: true,       // without it the last frame stays
    x: 660.0,
    y: 240.0,
    width: Some(600.0),  // the height follows; give both to fit the file into a box
    ..Default::default()
});
fframes::svgr!(<svg ...>{confetti}</svg>)
```

`media.confetti_json.duration()`（`include_media_dir!` 结构体的一个字段）给出长度，
用于 `Video::duration`。文本图层、图像图层、时间重映射、混合模式与特效不会被绘制。

## GPU shader（Skia 后端）

`fframes::Shader` 在绘制帧时于 Skia GPU 表面上运行 SkSL，或粘贴来的 Shadertoy GLSL。
SVG 的 transform、clip、mask 与 opacity 会像作用于普通元素一样作用于该图层。

```rust
use fframes::{Shader, ShaderUniforms};

// once, in the constructor (the renderer compiles and caches it)
let aurora = Shader::sksl(include_str!("shaders/aurora.sksl"));   // half4 main(float2 coord)
let torus = Shader::shadertoy(include_str!("shaders/torus.glsl")); // void mainImage(out vec4, in vec2)

// in render_frame
let layer = self.aurora.draw(&frame, ShaderUniforms::new()
    .float("uSpeed", 0.6)
    .color("uTint", frame.animate(&tint)));
fframes::svgr!(<image href={layer.href()} x="0" y="0" width="1920" height="1080" />)
```

- 声明后即可使用的内置 uniform：`iResolution`（`<image>` 的尺寸）、`iTime`、`iTimeDelta`、
  `iFrame`。通过 `.image("iChannel0", photo)` 传入图片，其中 `photo` 来自
  `ctx.get_image("photo.jpg")`（是一个 `Option`：缺失时返回 `Svgr::empty()`）。
- 内置名称优先于用户 uniform：`.float("iTime", t)` 不会覆盖渲染器的时间。
  请声明别的名称，例如 `uClock`，用于跨切点的连续时钟、源时间或时间重映射。
  `iTime` 使用传给 `draw` 的 `Frame`。
- `coord` 以 shader 图片自身的单位从左上角开始。`iResolution` 是该
  图片的宽与高，而不是整个视频或某个绑定纹理的尺寸。对于裁剪过的
  卡片/窗口图层，在屏幕空间投影时请单独传入其原点与完整的视口尺寸。
  子 shader 通过 `.eval(...)` 采样源图像像素。
- 同步视频帧同样是图片，因此 shader 可以在 GPU 上处理实拍素材，例如
  绿幕抠像（先把 `SyncVideoFrameInput` 绑定到变量，帧会借用它）：

```rust
let input = SyncVideoFrameInput { start_from: 0., looping: false, ..Default::default() };
let Some(clip) = frame.get_synced_video_frame(ctx, "clip.mp4", &input) else { return Svgr::empty() };
let layer = self.chroma.draw(&frame, ShaderUniforms::new()
    .image("uSrc", &clip.into_image())
    .float2("uSrcSize", clip.width() as f32, clip.height() as f32));
```

```glsl
uniform float3 iResolution; uniform shader uSrc; uniform float2 uSrcSize;
half4 main(float2 coord) {
    half4 c = uSrc.eval(coord / iResolution.xy * uSrcSize);   // source pixels
    float a = 1.0 - smoothstep(0.06, 0.2, c.g - max(c.r, c.b)); // green dominance
    return half4(c.rgb * a, a);                                 // premultiplied
}
```
- SkSL 遵循 GLSL ES 2：循环边界必须是常量，不能用 `while`，不能动态索引数组，没有
  预处理器。`Shader::shadertoy` 会展开简单的 `#define`；带参数的宏与
  `texture()` 调用需要重写。
- 编译错误只会记录一次，该图层被跳过。必要时可用
  `fframes_skia_renderer::render::compile_shader(&shader)` 验证编译；不要为此添加测试
  套件或测试模块。
- `inspect` 只检查 SVG 树，不执行 shader。同时请编译特效、查看渲染后的
  帧，并检查 stderr 中 `fframes_skia_renderer` 开头的行（编译错误、未设置的 uniform）；
  仅凭检查通过并不能说明 shader 已正确运行。
- Skia GPU 与 `SkiaCpuCtx` 都能执行运行时 shader。独立的 tiny-skia CPU 后端
  在它们的替代位置什么都不绘制。请使用 GPU 后端进行原生预览与 GPU 验证。

## 从代码渲染

```rust
let options = RenderOptions {
    media: Some(&media),
    frame_range: Some(10 * 30..20 * 30),     // optional: part of the video, audio cut to match
    scale_resolution: 0.5,                    // optional: half size
    audio_mix: AudioMixOptions::default(),    // limiter -1 dBFS, de-click fades
    default_font: "Inter",
    ..Default::default()
};
fframes::render("out.mp4", &video, fframes::cpu::CpuRenderingBackend::default(), &options)?;

// many frames quickly, and checks:
let mut previewer = fframes::Previewer::new(&video, &options)?;
let frame = previewer.timeline().resolve_frame("Intro@1.5s")?;
let (png, report) = previewer.render_inspected(frame, &mut fframes::CpuFrameRenderer::default())?;
png.save_png("intro.png")?;
let svg = previewer.svg(frame)?;
let problems = previewer.inspect(frame)?.diagnostics;
```

Skia：`SkiaFFramesRenderer::new_metal(&SkiaMetalCtx::new(W, H)?, SkiaPipelineConfig::default())`
（`fframes_skia_renderer` feature `metal`），或用 `SkiaVulkanCtx` 搭配 `new_vulkan`（feature
`vulkan`）。`backend.frame_renderer()`
返回一个 `Option`，表示与该后端匹配的单帧渲染器（Skia 后端在 GPU 上用 Skia）；
`None` 表示使用内置的 CPU 渲染器。

Skia 后端会自行选择把帧交给编码器最快的方式：硬件帧
（`new_metal` 配合 `*_videotoolbox` 编码器；`h264_vulkan`/`hevc_vulkan` 配合
`SkiaVulkanCtx::new_shared_with_encoder` 与 `vulkan-video` feature），否则在 GPU 上转换为
编码器的 YUV 格式，再否则在 CPU 上转换。在渲染器上调用
`.frame_export(SkiaFrameExport::CpuConversion)` 可以关闭该行为。

使用 `h264_vulkan` 或 `hevc_vulkan` 硬件帧时，在渲染器上调用 `.gpu_video_frames(true)`
可以让 Skia 直接绘制符合条件的 8 位 NV12 帧而无需下载。
该选项默认关闭，因为居中的色度采样可能改变锐利的
色彩边缘。不支持的格式以及超出预算的帧仍会使用 CPU 转换。

## 项目的命令行

`main.rs` 用 `fframes::cli::new` 构建它；其后的内容都是可选的：

```rust
let args = fframes::cli::parse::<MyArgs>();   // only when the video uses flags of its own
let video = MyVideo::new(&media, &args.app.title);
fframes::cli::new(&video, options)
    .args(args)
    .backend(SkiaFFramesRenderer::new_metal(&gpu, SkiaPipelineConfig::default())?)
    .preview(fframes_native_player::cli_preview)
    .default_output("out.webm")
    .run()
```

## 陷阱

- 宽度/高度为零的矩形以及半径为零的圆不是合法 SVG，会被跳过（inspect
  会报告它们）：请从 `0.5` 开始做动画，而不是 `0`。
- `render_frame` 中的 panic 会中止渲染；错误信息会指出帧、秒与场景。
- `font-weight` 是 1 到 1000 之间的数字（`600`、`{weight}`），或者 `normal`/`bold`；
  超出该范围的数字会被忽略。未知字体家族在渲染器中会静默回退，
  `inspect` 会报告 "No match for ... font-family"。
- `Color::TRANSPARENT` 背景需要支持 alpha 的编码器与像素格式。
- 重量级滤镜（`feGaussianBlur`、`feDropShadow`）作用于动画子树时在 CPU
  后端上很慢：请保持其静态或改用 Skia。
- 来自音频的时长（`Duration::FromAudio`、`Eof`）要求文件存在于 media provider 中；
  文件缺失会提前失败并报 `CanNotProcessAudioDuration`（当
  `RenderOptions::media` 为 `None` 时报 `RequiredAudioNotFound`）。
