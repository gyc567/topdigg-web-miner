# fframes 视频的声音

你无法听到结果。按时间轴摆放声音，用下面的数字检查，并请用户在 `cargo run --release -- preview` 中试听。

## 文件

- 短音效和音乐可以放在 `media/` 中（内嵌，编译时解码；mp3、wav、flac、
  aac、ogg、m4a）。除非宏带有 `stereo` 选项，内嵌音频是单声道：
  `include_media_dir!(pub struct Media, "media", stereo)` 保留两个声道（体积翻倍）。
- 立体声音乐、配音和任何大文件：使用运行时加载的文件夹可保留立体声：

```rust
let audio_dir = fframes::MediaDirectory::read_folder("audio")?;
let audio = audio_dir.process_media_source()?;
let media = fframes::CombinedMediaProvider::from([&static_media as &dyn fframes::MediaProvider, &audio]);
// RenderOptions { media: Some(&media), .. }
```

- 在没有素材的情况下生成占位声音：`sox`（`sox -n pop.wav synth 0.08 sine 880 fade 0 0.08 0.07`）
  或 `ffmpeg -f lavfi -i "sine=frequency=440:duration=0.2" tick.wav`。要告诉用户这些是占位声音。

## 摆放音轨

```rust
use fframes::{AudioMap, AudioTrack, AudioTimestamp::*, Ducking, FadeCurve};

fn audio(&self) -> AudioMap<'_> {
    AudioMap::from([
        AudioTrack::new("music.mp3", Second(0.)..Eof).gain_db(-18.).fade_in(1.5).fade_out(2.5)
            .fade_curve(FadeCurve::EqualPower).duck_under_voice(),
        AudioTrack::new("vo_01.wav", Second(0.6)..Eof).voice(),
        AudioTrack::new("vo_02.wav", Second(6.2)..Eof).voice(),
        AudioTrack::new("whoosh.wav", Second(TRANSITION_AT - 0.15)..Eof).gain_db(-10.),
        AudioTrack::new("pop.wav", Second(ITEM_AT + 0.05)..Eof).gain_db(-12.).pan(0.3),
        AudioTrack::new("take.wav", Second(20.)..Second(24.)).offset(3.2),  // file 3.2s..7.2s
    ])
}
```

- 时间戳：`Second(f32)`（采样精确）、`Frame(n)`、`Time { minutes, seconds }`、
  `Eof` 表示结束（= 播放到文件末尾）、`DurationOfAudio("f")`，以及 `+`/`-`。
- 场景可以有各自的 `fn audio`，其时间相对于场景起点：当时长变化时，声音会随场景移动。
- 从驱动动画的同一批常量推导音效时间。呼嗖声在运动峰值前约 150 毫秒开始；
  弹出/点击声落在元素出现的那一帧（+0-50 毫秒）。
- 相对于 0 dB 归一化人声的增益建议：人声下的音乐 -16 到 -22 dB
  （另加闪避），纯音乐 -8 到 -12 dB，UI 音效 -8 到 -14 dB，呼嗖声 -8 到 -12 dB。
- `duck_under_voice()` = -12 dB，人声前 0.2 秒的淡入、0.3 秒的保持、0.8 秒的释放，
  短于 0.8 秒的人声间隙会被合并。用 `.duck(Ducking { depth_db: -15., ..Default::default() })` 来微调。
- 主总线线性求和，并在 -1 dBFS 处限制峰值（`RenderOptions::audio_mix`），
  因此响亮的重叠不会失真，但用力工作的限制器会压扁混音：应修正增益，而不是依赖它。

## 不听声音也能检查

```bash
F timeline                         # every track with its seconds, gain, fades, voice/ducked
F audio at 3.1s,6.2s               # what plays at an event, position in the file, level, ducking
F audio analyze                    # loudness report, per scene
F audio analyze --waveform w.png   # read the image: waveform, loudness curve, scene lines, cue ticks
F audio render Intro -o intro.wav  # the mix of one scene, if the user wants to listen
```

报告的目标：
- 整体响度：网络/社交内容约 -14 LUFS（播客 -16，广播 -23）。
  偏差超过 2 LU：调整增益（所有音轨）或 `audio_mix.master_gain_db`。
- 真峰值不高于 -1 dBTP；`clipped_samples` 为 0。
- 响度范围：音乐视频和讲解视频为 4-10 LU；远高于此说明安静和响亮部分需要平衡。
- `silent_ranges` 只应出现在有意为之的静音处（出现意料之外的静音意味着某个音轨提前结束
  或文件缺失：检查 `missing_files` 和 `timeline`）。
- 按场景：有配音的场景之间应相差约 2 LU 以内。

波形图会显示提示标记（黄色），位于场景线（紫色）下方：每个声音都应落在其视觉事件的位置上。
要精确检查，请在事件时间使用 `audio at`，并对同一时间取一帧 `frame`。
