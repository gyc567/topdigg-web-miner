# 设计好看的 fframes 视频

生成的视频通常会以相同的方式出问题：文字太多、所有东西同时在动、线性运动、没有层次感、
边距局促、颜色杂乱。一个没有这些问题的简洁设计，看起来就已经是完成品。

## 对齐已有视频

- 探测参考视频的尺寸、合理帧率和帧数。在编写替换场景之前，先在源帧中映射剪切点和短暂转场；
  仅凭时长并不能确立匹配的剪辑。设计原创作品时，套用下面的节奏默认值。
- 提取快速特效和剪切边界前后的连续帧。稀疏的缩略图拼版可能漏掉不足一秒的显现，或掩盖
  独立于整体的物体运动。在相同的源帧处对比参考与输出，包括全尺寸的文字和 logo 细节。
- 区分哪些运动属于相机，哪些属于单个物体。单靠一个带变换的墙面无法复现卡片在不同深度上
  分离的效果。该效果需要分别设置物体姿态并做透视投影；SVG 斜切是 2D 变换。
- 在近似还原之前，先检查提供的着色器源码和项目中已有的素材。匹配一个特效还需要它的场景参数、
  遮罩、光照、颜色和时间安排。按需复用已有的矢量字标和 logo 动画；放大小尺寸的位图 logo
  或字形图集无法保持清晰度。
- 插入 UI 录屏时，要检查所选区段本身：窗口边界是否稳定、控件是否可见、以及整个过程中是否
  呈现了所要求的交互。在调整窗口大小时制作的录屏可能需要后续裁剪。播放速度要与预期的动作一致。

## 节奏

- 阅读时间：每秒约 3 个词，再加 1 s 用于注意文字。一行 9 个词在入场动画结束后还需要
  在屏幕上停留约 4 s。
- 场景时长：标题 2.5-4 s，正文 4-8 s，结尾 2-3 s。社交短视频：第一帧就必须已经有内容
  （不能从黑场淡入），钩子要在最初 1.5 s 内落地。
- 入场 0.3-0.6 s，退场 0.2-0.3 s。1-3 s 的静止（什么都不动）是好的；保留一点运动，
  让它们看起来不是被冻住。
- 把剪切点和入场与节拍或语音同步（见 audio.md）。

## 版式

- 安全边距：横屏时左右各留宽度的 8-10%；竖屏时内容保持在 x 8-92%、y 12-78%
  （平台 UI 会遮挡顶部和底部）。
- 对齐到网格：选定 2-3 个 x 位置（左边缘、居中、60%）并重复使用。左对齐的文本块
  比居中段落更易读；只有短标题才居中。
- 留白是最有效的"设计"：一个场景放一个元素完全可以。
- 垂直节奏：行高为字号的 1.2-1.35 倍；组之间的间距为行距的 2 倍。

## 字体排印

- 一个字体家族（最多两个：标题用展示字体，正文用正文字体）。把文件放进 `media/`，
  并确认它们包含文字用到的每一个字形。
- 1920x1080 下的字号：主视觉 140-200，标题 96-120，副标题 44-56，正文 44-60，字幕 28-34。
  绝不低于 28 px。竖屏宽度为 1080 时使用大致相同的像素尺寸。
- 字重：标题 600-800，正文 400-500。字间距：大标题用 `-1` 到 `-3`，小型大写标签用
  `+2` 到 `+6`。
- 每行最多约 8 个词，每张卡片最多约 3 行。用 `frame.text_width` 测量，或用
  `frame.text_break_lines` 换行；用循环遍历字号来缩放到合适大小，并在 `OnceLock` 中
  缓存结果。生成的单场景项目中的 `greeting_size` 方法就是这样做的。

## 颜色

- 一个背景色、一个前景色（文字）、一个强调色、一到两个辅助色调。
- 对比度：正文文字与其背景至少达到 4.5:1。以全尺寸检查可疑帧。
- 模糊和投影滤镜在 CPU 后端上开销很高；把它们留在静态子树上（内部不含 `{}`）以便缓存，
  或者使用 Skia 后端。

## 动效

对于固定值的动效，**默认在 `svgr!` 属性中直接使用 `frame.animate(fframes::timeline!(...))`**。
`svgr!` 会把这些内联时间线提升为缓存的静态对象，因此它们的缓动运行时只初始化一次，
而不是每帧重建。把缓动直接写在 `timeline!` 块内部。

使用 fframes 已有的缓动（`use fframes::animation::Easing`）。不要用 `Easing::CubicBezier`
自己写曲线：

- `Easing::EaseOut`：入场、滑入、计数器（先快，然后稳定下来）。
- `Easing::EaseIn`：退场。
- `Easing::EaseInOut`：相机移动、形变、增长的条。
- 当运动应该有一点过冲时使用 `Easing::Spring { mass, stiffness, damping }`。
  好的取值，内联写或作为常量都行：

```rust
const SPRING_SNAPPY: Easing = Easing::Spring { mass: 1.0, stiffness: 300.0, damping: 26.0 }; // UI-like, tiny overshoot
const SPRING_SOFT: Easing = Easing::Spring { mass: 1.0, stiffness: 150.0, damping: 18.0 };   // noticeable, friendly
const SPRING_BOUNCY: Easing = Easing::Spring { mass: 1.0, stiffness: 220.0, damping: 12.0 }; // playful, use rarely
```

这些不是不可更改的规则，但动态动画可以从这里开始：
- 从短距离（40-120 px）以缓出或弹簧入场，同时不透明度 0 -> 1。
  以更快的缓出退场，移到更短距离，或只改不透明度。
- 相关条目错开 60-120 ms（列表、单词；字母为 20-40 ms）。
- 对 transform 和不透明度做动画；动画化字号或布局会引起抖动。
- 缩放从 0.9-0.96 开始，而不是从 0。旋转控制在 ±6° 以内。
- 同一时间只做一处焦点运动；次要元素移动更少、也更晚。
- 循环动效（`frame.animate_loop`）用于环境感运动：时长较长（6-12 s），幅度较小。

### 配方

在 `svgr!` 中用内联时间线和缓动实现错开入场。副标题比标题晚 90 ms；
`svgr!` 会缓存全部四个动画：

```rust
use fframes::{Transform, animation::Easing};

fframes::svgr!(
    <g>
        <g transform={frame.animate(fframes::timeline!(
            at 0.4, animate Transform::translate(0, 60) => Transform::translate(0, 0),
                Easing::Spring { mass: 1.0, stiffness: 150.0, damping: 18.0 },
        ))}
        opacity={frame.animate(fframes::timeline!(
            at 0.4 => 0.7, animate 0.0 => 1.0, Easing::EaseOut,
        ))}>
            <text x="160" y="420" font-family="DM Sans" font-size="120" fill="#fff">
                "Shader mode"
            </text>
        </g>
        <g transform={frame.animate(fframes::timeline!(
            at 0.49, animate Transform::translate(0, 40) => Transform::translate(0, 0),
                Easing::Spring { mass: 1.0, stiffness: 150.0, damping: 18.0 },
        ))}
        opacity={frame.animate(fframes::timeline!(
            at 0.49 => 0.79, animate 0.0 => 1.0, Easing::EaseOut,
        ))}>
            <text x="160" y="510" font-family="DM Sans" font-size="48" fill="#fff">
                "Made with fframes"
            </text>
        </g>
    </g>
)
```

不要指定弹簧的结束时间，让它自然稳定下来。把属性表达式保持为直接对
`frame.animate(timeline!(...))` 的调用，这样优化器才能识别它。
对于依赖条目数据的起始点或取值，或者不符合这一模式的动画（包括 `animate_loop`），
在 `self` 上一次性构建时间线。对于构造之后才会变化的起始点，或使用自定义/子帧时钟的情况，
使用缓存的 `AnimationRuntime` 值。优化器支持的形式和时间边界见 `api.md`。

一些可供参考的例子：

逐词显现标题：拆分成单词，用 `frame.text_width` 逐词排布（或用 `text-anchor="start"`
配合实测偏移），每个单词错开 40-60 ms，并带一个轻微向上的弹簧。

计数器（"0 -> 12,480"）：用 `Easing::EaseOut` 在 1.2-1.8 s 内对 `f32` 做动画，
并用千位分隔符格式化；使用带等宽数字的字体（或等宽字体）以免数字抖动，
并用 `text-anchor="end"` 右对齐。

增长条（图表、高亮）：把 `<rect>` 的宽度从发丝线（`0.5`，绝不用 `0`，SVG 拒绝零尺寸的
rect）用 `Easing::EaseInOut` 动画到目标值。

下划线或描边的绘制：`stroke-dasharray={len}`，并把 `stroke-dashoffset` 从
`len` 动画到 `0`。

场景转场：`fn overlap(&self) -> Overlap { Overlap::Previous(0.4) }` 加上两个场景同时淡出
（旧的 1 -> 0，新的 0 -> 1）是干净的交叉淡化；"推"则是旧的场景移动 -80 px，
同时新的场景从 +80 px 移入。

下三分之一字幕：一条横条从左侧滑入（`Easing::EaseOut`，0.5 s），姓名在 0.15 s 后淡入，
职务再晚 0.1 s，停留，然后所有元素在 0.25 s 内一起退场。

## 审阅清单

对每个场景运行 `strip`，对关键时刻运行 `frame`，然后检查：

- [ ] 外侧 8%（或竖屏 UI 区域）内没有重要内容。
- [ ] 文字能放进它的框和画布内；没有一行超过约 8 个词；没有低于 28 px 的文字。
- [ ] 每处文字在屏幕上停留的时间足够读完（3 词/s + 稳定后 1 s）。
- [ ] 同一时间只有一个东西吸引视线；入场是错开的，而不是同时发生。
- [ ] 各场景的边距、对齐和颜色保持一致。
- [ ] 每种背景上的对比度都足够（包括文字背后的渐变）。
- [ ] 转场没有空白帧或闪烁帧（检查 `Scene@end` 和下一个场景的第一帧，
      以及转场的 `onion`）。
- [ ] 社交格式的第一帧不是空白。
- [ ] `inspect` 结果干净；音频电平合适（见 audio.md）。
