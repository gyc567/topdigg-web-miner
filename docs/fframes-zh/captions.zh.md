# 字幕与说明文字

本文适用于字幕、歌词以及任何由语音驱动的排版。其他类型的视频不需要字幕轨道。

## 数据

字幕轨道是一个 WebVTT 文件，或 `media/` 下的一个 JSON 文件。`CaptionTrack::parse`
会根据内容自动判断格式；两者最终都变成同一个拥有所有权的 `CaptionTrack`
（`Subtitles` 是它的别名）。只有短语时用 VTT；有逐词时间或需要逐词设置时用 JSON：

```json
{
  "cues": [
    {
      "start": 0, "end": 2,
      "words": [
        {"text": "Choose", "start": 0, "end": 0.7},
        {"text": "the", "start": 0.7, "end": 0.9},
        {"text": "Moon", "start": 0.9, "end": 1.5,
         "metadata": {"effect": "underline", "color": "#ffd166"}},
        {"text": ".", "start": 1.5, "end": 1.6, "space_before": false}
      ]
    },
    {"start": 2.4, "end": 4, "text": "A phrase without word timing.", "speaker": "B"}
  ]
}
```

- 时间是同一时钟上的秒数；一个 cue 或单词在 `[start, end)` 区间内可见。
- 单词时间是绝对时间，不相对 cue。单词有顺序、互不重叠，且位于所属 cue 之内；
  cue 可以更早开始或更晚结束，以便让短语在屏幕上多停留一会儿。
- 一个 cue 要么有 `text`，要么有 `words`。cue 按开始时间排序，可以相互重叠（两位说话人）。
  cue 上可选有 `id`、`speaker` 和 `metadata`，单词上可选有 `id`、`space_before` 和
  `metadata`。`metadata` 是任意 JSON 对象；解析器会原样保留它。
- 不要靠平均切分短语来伪造逐词时间。使用能输出词级时间戳的转写结果，
  或者整句展示。
- 无效的时间、顺序或重复 id 会在加载时失败，并指出字段路径（`cues[3].words[1].end`），
  而不是等到渲染时才报错。

加载方式与其他任何媒体相同：`include_media_dir!` 把文件嵌入，`MediaDirectory::read_folder`
在运行时读取，编辑器通过 HTTP 加载。顶层对象含有 `cues` 的 JSON 就是字幕轨道。
名为 `subtitles.json`、`captions.json`、`*.subtitles.json` 或 `*.captions.json` 的文件
一定是字幕轨道，缺少 `cues` 时加载失败。其他任何 JSON 都是 Lottie 动画，需要 `lottie`
特性；没有该特性时 `include_media_dir!` 编译失败，`MediaDirectory` 会跳过该文件。
顶层对象、cue 和单词只接受上面展示的键：出现未知键（例如 `cues` 旁边的 `language`）
会导致加载失败。把你自己的数据放进 `metadata`。
`ctx.get_subtitles("speech.json")` 返回 `Option<&CaptionTrack>`（文件缺失时为 `None`）：
`cues()`、`active_cues(seconds)`，以及每个 `CaptionCue` 上的 `phrase()`、`words`、
`metadata`。也可以用代码构建轨道：`CaptionTrack::new([CaptionCue::words(0.0, 2.0,
[CaptionWord::new("Choose", 0.0, 0.7), ..]), CaptionCue::text(2.4, 4.0, "..")])` 返回一个
`Result`，因为它会像解析器一样校验时间。

对于普通短语字幕，`frame.get_subtitle_phrase(track)` 返回当前 cue 的文本；这个较旧的
辅助函数会带上 cue 的结束时间戳，而 `Captions` 和 `active_cues` 不会。瞬时的 VTT cue
在精确时间戳处仍可被旧接口查到；JSON cue 需要正数时长。旧版 `get_cue_stack` 包含
起始时间严格早于 `time + overlap` 的 cue。

## 渲染：`Captions`（特性 `captions`）

`fframes::captions::Captions` 只对轨道排版一次，然后绘制任意一帧中可见的单词。
在视频构造函数中构建它，并把它保存在视频上：

```rust
use fframes::captions::{CaptionClock, CaptionMode, CaptionRect, Captions};

let captions = Captions::from_media("speech.json", CaptionRect::new(120.0, 760.0, 1680.0, 240.0))
    .font("DM Sans", 64)        // family and size, measured from the loaded font
    .font_weight(600)
    .line_height(1.25)
    .mode(CaptionMode::Highlight)
    .active_fill("#ffd166").upcoming_fill("#aeb4c0").spoken_fill("#ffffff")
    .outline("#000000", 3.0)    // stroke behind the glyphs
    .active_background("#1b1f2a", 10.0) // rounded box behind the active word, padding
    .underline("#ffd166", 5.0); // bar under the active word
```

`Captions::new(track, rect)` 接受一个拥有所有权的 `CaptionTrack`（而不是
`CaptionTrack::new` 或 `parse` 的 `Result`），而不是媒体名称。
矩形单位是合成像素。每个短语按其宽度换行，各行居中，整个块锚定在矩形的下边缘；
同时出现的 cue 按顺序堆叠。活跃单词变化时不会有任何位移。

在 `render_frame` 中插入 `{self.captions.render(&mut frame, ctx)}`。`render` 会从媒体
提供方解析轨道，首次使用时排版（如果提供方在该名称下换成了新轨道则重新排版），
并返回该帧的 SVG。缺少字体、单词宽于矩形、或行数放不下，都会作为 `inspect` 错误报告，
该帧中不含字幕；`try_render` 则把它们作为 `CaptionError` 返回。

模式：

- `Highlight`（默认）：整个短语，每个词按状态着色
  （`upcoming_fill`、`active_fill`、`spoken_fill`）。
- `Karaoke`：与 Highlight 类似，活跃词按进度从左到右填充。
- `Reveal`：词在被念出时出现并保留；尚未念到的词隐藏。
- `Word`：只显示活跃词，像其他模式一样在矩形下边缘水平居中；空隙期间什么都不显示。

VTT 短语没有逐词时间：所有模式都用 `spoken_fill` 显示整个短语。

时钟：默认字幕时间是场景内的局部帧时间，与动画一致。使用
`.clock(CaptionClock::Global)` 可在场景内获得整段视频的转写文本，或在你自己映射时间时
使用 `render_at(seconds, &mut frame, ctx)`（例如片段开始得更晚、播放更快或被剪裁）。

## 自定义单词绘制

`highlight_with` 会对每个处于活跃状态且带时间的单词运行回调，`render_with` 则对每个
可见单词运行回调。回调会得到一个借用的 `CaptionWordScope` 和该单词预置的 SVG（拥有
所有权），并返回要绘制的 SVG。坐标相对于该单词：`(0, 0)` 是其前进盒的左上角，
`scope.width()` × `scope.height()`。组件会把结果平移到对应位置，不做任何裁剪，
因此装饰可以延伸到盒子之外。

```rust
#[derive(serde::Deserialize)]
#[serde(tag = "effect", rename_all = "kebab-case")]
enum Highlight {
    Underline { color: String },
    Fill { color: String },
}

let captions = self.captions.highlight_with(&mut frame, ctx, |scope, text| {
    match scope.word.metadata.typed::<Highlight>() {
        Some(Highlight::Underline { color }) => fframes::svgr!(
            <g>{text}
                <rect x="0" y={scope.height() - 4.0} width={scope.width()} height="4"
                    fill={color.as_str()} /></g>
        ),
        Some(Highlight::Fill { color }) => scope.mask_text(fframes::svgr!(
            <rect width={scope.width()} height={scope.height()} fill={color.as_str()} />
        )),
        None => text, // keep the preset drawing
    }
});
```

scope 提供的内容：

- `scope.word`：`text`、`state`（`Upcoming | Active | Spoken`）、`progress`（该词时长的
  0..=1）、`start`/`end`（VTT 短语为 `None`）、`metadata`、`cue_index`、
  `token_index`、`word_index`（VTT 短语为 `None`）。`scope.cue_metadata` 是该 cue 的对象。
  `scope.is_active()`。
- `scope.time`（字幕秒数）、`scope.elapsed()`（`Option<f64>`：自该词开始以来的秒数，
  VTT 短语为 `None`）、
  `scope.frame`（`Frame`，用于 `frame.animate` 或 `Shader::draw`）。
- `scope.composition_rect`：该词在画布上的落点，如果其他元素需要与之对齐。
- `scope.mask_text(svg)`：只透过该词的字形显示 `svg`（渐变或着色器填充）。
  `scope.clip(svg)`：裁剪到前进盒。`scope.id("key")`：一个在每帧内按单词唯一的 SVG id，
  供回调创建的 `<defs>` 使用。
- `render_at_with` 和 `highlight_at_with` 接受显式的秒数；每个变体都有返回错误的
  `try_` 形式。

如果你需要自己的排版，`captions.words_at(seconds, &mut frame, ctx)` 返回一个
`Result`，其中包含已定位的单词（合成像素中的 `rect`、状态、进度、metadata），
由你自己绘制。它不会把错误报告给 `inspect`。

## Metadata

把逐词或逐 cue 的设置描述成一个 Serde 类型，最好是每种效果一个变体、参数放在变体内部的
枚举。默认值写在 Rust 里；JSON 只携带选择项。`metadata.typed::<T>()` 在第一次被请求时
把该对象解码为 `T`，并缓存结果（解码失败也会缓存），该缓存由轨道的每一帧、每个线程
和每个克隆共享。无需预先注册，也不会每帧解析 JSON。当对象为空或不匹配 `T` 时它返回
`None`；如果某项设置是必需的，就在构造函数中检查并报告对应的 cue 和单词。
`metadata.get("key")` 读取原始 JSON 值。

## 保持高效的规则

- 通过媒体提供方只加载一次轨道；绝不要在 `render_frame` 中调用 `CaptionTrack::parse`、
  `serde_json` 或 `metadata.parse::<T>()`（未缓存的解码）。
- 每种处理方式只用一个 `Captions`，且只构建一次。更改字体或排版设置意味着要构建新的一个。
  排版和字体测量在它内部被缓存。
- 一次性构建 `Shader` 和任何字形纹理；每帧只改变 uniform。
- 绘制成本约为每个可见单词一微秒；轨道的大小无关紧要。

## 检查

`F inspect` 会报告字幕排版错误（字体未加载、单词宽于盒子、行数过多、堆叠的 cue 高于盒子）。
然后用眼睛看：`F frame 1.4s,2.3s` 查看单词边界，cue 之间的空隙，以及两个 cue 重叠的帧，
再用 `F strip <cue range> -n 8` 观察高亮移动。检查最下面一行是否避开安全区，
以及活跃颜色在真实背景上是否清晰可读。
