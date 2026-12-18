---
title: "Writing Video in Rust: fframes Is 30x Faster than Remotion, but Speed Is Not the Real Moat"
date: "2026-12-18"
description: "fframes is a framework for rendering video with Rust code, with 7,286 GitHub stars and official measurements showing it is 17 to 30 times faster than Remotion. This article breaks down its SVG tree rendering pipeline, compile-time hash cache, native preview and AI review JSON channel, and also verifies the places where the official benchmark must be taken with a discount (an SVG overdraw stress test with 99,000 overlapping circles, and the GPU row comes from a different machine), plus eight pitfalls and a reproducible getting-started tutorial."
author: "瑞哥观势"
tags:
  - Open Source Project
  - Rust
  - AI Video
  - Video Generation
  - Remotion
  - Cost Reduction and Efficiency Gains
categories:
  - In-Depth AI Tool Analysis
keywords:
  - "fframes"
  - "Rust Video Rendering"
  - "Remotion"
  - "svgr macro"
  - "compile-time-svgtree"
  - "AI review"
  - "real-time preview"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

**Conclusion first:**

On December 16, 2026, a Rust framework called fframes released v1.5.0, and it already has 7,286 stars on GitHub. It does one thing: it renders video with Rust code.

The first line of the official README reads "Video vibe coding framework that is actually fast", and in the authors' own comparative measurements it is **17 to 30 times faster** than Remotion.

But what I actually want to talk to you about is not that multiplier. The genuinely interesting thing about this project is that **by architectural design it is not built for humans to write video, it is built for AI agents to write video**.

Its skill file states explicitly: you are not allowed to use Python, shell, or ffmpeg scripts to cut footage, splice clips, retime, or color-grade, and you are not allowed to use scripts to generate Rust code or data tables. All timelines, animation curves, and audio track positions must be written in Rust code.

In plain terms: **other frameworks treat code as scratch paper; fframes treats a Rust crate as the single source of truth for the video.**

What does this mean for you? It means a video written by an AI agent is not "a piece of playable footage", it is **a program that can be reviewed by a human and sent back to be rewritten**. These are two completely different production materials.

**A counter-intuitive fact**: Remotion lives in the React ecosystem, which is mature and easy to hire for; fframes is Rust, with a much steeper learning curve. But if your current pain point is "the same template video needs 30 different copy versions every week", then what you are missing is not the ecosystem, it is **render speed and iterability**. Remotion can do the former too, but every time you change a single line of copy you have to restart the browser and re-render, which will crush the agent's iteration loop.

---

**1. How It Actually Works**

fframes has only one core abstraction: **every frame returns an SVG tree**.

You implement a `Video` trait, tell the framework the width, the height, and the number of frames, then write a `render_frame` method that returns an SVG tree written with the `svgr!` macro. The macro syntax is nearly identical to JSX, except that the curly braces hold Rust expressions.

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

That's the whole layer. No scene tree, no timeline editor, no properties panel. The `timeline!` macro handles keyframes and easing, and the `Frame` struct tells you which frame you are on and how many seconds in you are.

Below that is an industrial-grade rendering pipeline (this section comes from my reading of the module comments in the source file `fframes/src/lib.rs`, not from guesswork):

1. Video duration, scene division, and audio track positions are **parsed once** at the start of rendering, becoming a frame timeline
2. Each frame is rendered concurrently, so `render_frame` **must be a pure function**: no file reads, no IO, no panics
3. The SVG tree is handed to a rendering backend for rasterization: tiny-skia on the CPU, Skia (Metal or Vulkan) on the GPU
4. Segmented encoding goes through FFmpeg, and finally the pieces are concatenated, mixed, and muxed

A few design details are worth pulling out on their own, because this is the real reason it is fast:

**The SVG tree is generated at compile time.** Once you enable the `compile-time-svgtree` feature, the macro generates the SVG tree at compile time, and **subtrees that contain no `{}` interpolation carry a static hash**, which lets the rendering backend cache rasterization results across frames. Conversely, if you wrap an animation around static decoration, the cache is invalidated. This rule is written straight into the API documentation.

**Scenes use `Overlap::Previous(0.4)` for cross-fades**, which are added on top of `duration()` rather than replacing it. So when you compute scene durations, you have to compute them from the "cue difference" and then add a 0.5-second transition window. This design is more straightforward than Remotion's `TransitionSeries`, and much harder to get wrong.

**A native real-time preview window plus an AI review channel.** This is, in my view, the most underrated part of the entire project. In the preview window you can right-click on the picture to annotate, circle things, or handwrite, then press Enter to submit. After submission, every annotation is emitted to stdout as **a single line of JSON**.

The original text is explicit: `"event":"fframes.review"`, carrying `text`, `frame`, and `timecode`, and if you drew something it also carries `image_path` (the absolute path to a full-resolution PNG of the annotated frame).

**A running AI agent can keep reading that stdout, pick up your annotations, then go change the Rust code, re-render, and show you the next version.** The entire "give feedback → change the code → produce a new cut" loop is a programmatic closed loop, not a human dragging a timeline in an editing application.

---

**2. The Official Speed Benchmarks Need to Be Taken with a Discount**

The repository has a `render-bench/vs-remotion/` directory with an official comparison script. I pulled out the raw data (M5 Max, single run):

| Pipeline | Full MP4 export time | fframes GPU speedup |
| --- | ---: | ---: |
| fframes + Skia GPU | 4.074 s | — |
| fframes CPU (tiny-skia) | 69.740 s | 17.12× |
| Remotion + FFmpeg, 18 tabs | 109.227 s | 26.81× |
| Remotion + MediaBunny | 121.132 s | 29.73× |

Same-machine comparison on an M4 Max: fframes CPU 81.141 seconds, Remotion + FFmpeg 118.680 seconds, Remotion + MediaBunny 131.637 seconds.

**Good news first**: the README headline says "over 30x faster than remotion", and the fastest measured result is 29.73×, which is basically honest, no exaggeration. The author even ran it again specifically with eight tabs, getting 98.759 seconds, which is 24.24×.

**Now the part that must be taken with a discount.** The README of this benchmark states its own disclaimer, in the original wording:

> This is an SVG overdraw stress test, not a claim about all Remotion videos.

The scenario is **99,000 mutually overlapping circles plus 1,000 changing numeric panels**, with a 1000×1000 viewBox stretched to 3840×2160, and 10,000 radii animating between 16 and 28. This is an **extreme SVG overdraw stress test**, not a typical Remotion video.

Where is the difference? Remotion's strength is React component reuse and the ready-made CSS animation ecosystem in the browser; fframes' strength is a pure SVG tree plus native rasterization. **The more DOM elements your video has and the more reuse it makes, the more Remotion's advantage shows and the smaller the gap becomes.** The authors admit it themselves: "equal bitrate targets do not guarantee equal quality".

A few more limitations need to be spelled out:

• The speedup is a **same-machine comparison**, not a universal conclusion that "fframes is 30 times faster"; the ratio changes with different hardware
• The fframes GPU row was measured on an M4 Max (usvgr 0.46.1, fast shapes), so **it is not the same machine as the other three rows**, strictly speaking the GPU row in this table cannot be compared horizontally
• Each pipeline has a 10-minute time limit, and is killed when it times out
• "Fast" means fast export, and **that does not mean your iteration is fast**. Whether your iteration is fast depends on how much you have to re-run after changing a single line of copy

That last point is the critical one, and it is the setup for what comes next.

---

**3. fframes' Real Moat: The Preview**

Remotion also has a preview, and it also has hot reload. But fframes' preview is a **native window**, not a browser tab.

What does it support? Drag the filmstrip to scrub, click a scene marker to stop on its first frame, `[` and `]` to jump between scenes, `,` and `.` to step a single frame, space to play/pause. In fullscreen the timeline is still visible; press `Shift+T` in the window to hide the timeline and `T` to bring it back.

Right-clicking in the video window pauses and lets you write an annotation, holding the right button and dragging lets you handwrite circles, Shift + drag draws a rectangle, Cmd/Ctrl+Z undoes and Cmd/Ctrl+Shift+Z redoes. Annotations and markers fade in and out within five seconds before and after the annotated frame during playback and scrubbing. Annotations made during a cross-fade appear only while the two scenes overlap.

There is one detail I think is a stroke of genius: the JSON field `anchor` stores the original right-click position (in video pixel coordinates), and neither drawing nor undoing will **move that anchor**. In other words, when the agent receives an annotation it knows "at what position in the picture", not "at what position in the window". Resizing the window does not affect it either.

On macOS the preview uses VideoToolbox hardware decoding and falls back to software decoding only when the format is unsupported. The GPU preview draws directly with Skia into the window drawable; by default the buffer caches at most four prepared scene trees, and while dragging the timeline it only prepares the frame under the pointer. The decoder reuses pixel buffers for frames that no scene tree holds any longer.

**Translating this into business language**: if you are doing AI video production, the bottleneck is not "how fast the final export is", it is "how long it takes from an idea to seeing the first version". fframes' native preview plus the JSON annotation channel compresses that loop from "minutes" down to "seconds", on the condition that your video is written in code.

That is the dividend Rust brings. It is not that rendering is fast, it is that **feedback is fast**.

---
**IV. The pitfalls you must know about**

This is the part I most want to save you money on.

**Pitfall one: a project maintained by one person.** The author is Dmitriy Kovalenko alone; the repo was created in November 2021, is MIT-licensed, and has 40 open issues. This isn't criticism, it's clarity: **if you take it to production, you must fork it and back it up yourself** — don't expect an SLA from upstream.

**Pitfall two: the version numbers are in flight.** The latest fframes on crates.io is `1.5.1-rc.0` (2026-12-17); going back we see `1.4.5-rc.9`, `1.4.5-rc.8`, `1.4.5-rc.7`, `1.4.5-rc.4`. **Several rcs shipped within a single week.** That means two things: frequent updates are a good thing, but **breaking API changes come along with them**. Pin the version; don't follow latest.

**Pitfall three: CI caching causes SIGILL.** This one bites hard. The README states explicitly: when the `build-portable` feature is not used, source builds use `-march=native -mtune=native`. If you cache that artifact in CI and restore it on a runner with a different CPU, it will `SIGILL` (illegal instruction) and crash outright. The fix is to add this to Cargo.toml:

```toml
[target.'cfg(not(any(target_arch = "wasm32", windows)))'.dependencies]
fframes = { workspace = true, features = ["build-portable"] }
```

**Pitfall four: fonts must live in the media directory.** When text renders in the wrong font, `inspect` reports `No match for ... font-family`. Put the font files in the project's `media/` folder and use their exact family name. The `include_media_dir!` macro turns every file into a field, and fonts are registered by family name.

**Pitfall five: the multi-scene template only supports 16:9.** For portrait or square output you need `--template single-scene`, otherwise `cargo fframes new` errors out immediately.

**Pitfall six: bindgen errors when building Skia from source.** They only appear when `metal` and `vulkan` are enabled at the same time. On macOS, `export LIBCLANG_PATH=$(xcode-select -p)/Toolchains/XcodeDefault.xctoolchain/usr/lib` does the job.

**Pitfall seven: codec features must be turned off on Windows.** Windows links against BtbN's prebuilt FFmpeg 9.0 shared libraries and cannot build from source, so codec features like `h264` and `h265` must be left off, otherwise the build fails outright.

**Pitfall eight (the one most easily overlooked): your code is your video.** Change the wording of a single sentence and you re-render the whole tree. fframes is fast "relative to Remotion", not "free of re-rendering". In a scene with 3,000 elements, changing the copy still means walking the full rasterization pass again. **If you count on templating to mass-produce videos, first work out which parts are compile-time constants.**

---

**V. Hands-on tutorial: from zero to a finished video**

**Environment setup**

macOS:

```sh
brew install pkg-config ffmpeg x264 x265 opus nasm ninja
```

Debian / Ubuntu:

```sh
sudo apt-get install -y yasm nasm ffmpeg libx264-dev libx265-dev libopus-dev libclang-dev clang ninja-build libvpx-dev libasound2-dev
```

Arch:

```sh
sudo pacman -S ninja yasm nasm ffmpeg x264 x265 opus clang
```

**Option one: go through an AI agent (recommended, and the project's main selling point)**

```sh
npx skills add https://fframes.studio
```

Install the `fframes-video` skill and let your agent get straight to work. There is one iron rule in the official skill that I particularly endorse:

> The video is that Rust crate and the `media/`.

Write all reusable drawing logic in Rust; timed subtitle text and per-word metadata can live in VTT/JSON files loaded through the same media provider. **Drop the source files into `media/` exactly as the user gave them to you** — don't transcode or rename them yourself.

**Option two: scaffold the project by hand**

```sh
cargo install --locked cargo-fframes
cargo fframes new my-video --format landscape --fps 30 --yes
cd my-video && cargo run --release -- preview
```

Flags: `--template single-scene|multi-scene`, `--format landscape|portrait|square|uhd`, `--fps`, `--title`, `--backend`.

**To track the upstream main branch**, add `--git https://github.com/dmtrKovalenko/fframes`.

**Rendering and exporting**

```sh
cargo run --release -- render out.mp4
```

Preview any sample from the repo:

```sh
just preview hello-world
just render beta
```

**To export a single frame for inspection only**, you can run without installing Skia:

```sh
cargo fframes new my-cpu-video --backend cpu --yes
cd my-cpu-video && cargo run --release -- frame 1s
```

**A CPU-backend project has no `preview` command** — that's by design, not a bug.

**Step three: wire the AI agent into the review loop**

This is the key step of the workflow, and it's what the `Follow live preview comments` section of the official skill covers.

The agent starts the preview, then **keeps reading stdout** until the preview exits. Every time it receives a line of `fframes.review` JSON, it goes and edits the corresponding Rust code and re-renders. When a comment carries an `image_path`, the agent can open that PNG directly and see where the note is placed.

The original text spells out one line that shows real craft:

> Submitting a comment does not start a new agent turn.

Submitting a comment does not trigger a new agent turn. In other words, this thing is designed so that **the agent polls stdout actively**, rather than being woken up by events. That avoids the "agent waits for a reply, waits for a reply, waits for a reply" idle loop.

**Step four: delivery**

The delivery order given in the skill is: first pin down the tone of this video and the one single thing it must convey; then choose the sound (the music's rhythm and beat determine the entire timeline); then design the motion; and **only then** write the code.

This order sounds like a platitude, but for an AI agent it is a hard requirement. The mistake agents most often make is to start drawing immediately, then find the rhythm is wrong and throw everything away.

---

**VI. My judgement: who this project suits and who it doesn't**

**Scenarios it suits — three of them:**

• **One template, many variants.** Thirty videos with different copy in a week; the template skeleton uses static subtrees (enjoying hash caching), and only the copy and the colour scheme change. The moment you can change one character without re-rendering the whole film, you'll be grateful for the compile-time hash design.

• **Delivery flows that need human review and rewrites.** The boss leaves comments, the agent picks up the comments and edits the code, then produces a new cut. In Remotion this loop requires a human to turn comments into issues or code review notes and write them back — far more friction.

• **Videos with audio that need beat-matching and frame-level precision.** Subtitles, per-word highlighting, VTT parsing, and audio mixing (summing, ducking, fades, master limiting) all live in the library, so you don't have to assemble your own ffmpeg filter chain.

**Scenarios it doesn't suit, stated plainly:**

• **Nobody on the team writes Rust.** The learning curve is not something you can absorb in a week, and the hiring cost is real. If all you have is frontend and design people, Remotion's hiring advantage is overwhelming.

• **Projects that need heavy reuse of the existing React component ecosystem.** fframes is an SVG tree, not the DOM. Your charting libraries, animation libraries, and interactive component libraries are all unusable here.

• **"I want to make a complex 3D animation."** It does have 3D capabilities (`fframes::three_d`, Three.js integration), plus a GPU shader layer (SkSL backgrounds + a Shadertoy raymarcher cropped into a card), but this is 3D on the Rust side, not 3D on the WebGL side. Compared with Three.js, the ecosystem depth is still an order of magnitude behind.

• **Pure Lottie playback.** It supports Lottie, but for videos of the "every animation is a Lottie file, the music is synthesised in Rust" kind, off-the-shelf tools are faster.

**One line to summarise my position**: if you're already using AI agents to mass-produce video, fframes is worth spending one afternoon on; if you're assembling a traditional video team, Remotion remains the safer choice.

**Three things you can do right now:**

1. Take the simplest 10-second video you've ever made and redo it in fframes, purely to feel the real elapsed time from "change one line" to "video is out". That number will make the decision for you.
2. Pull out on its own **the most labour-intensive step** in the batch-video pipeline you're running today. If that step is "a human eyeballs the video and rejects it", the native preview + JSON comment channel solves it directly; if that step is "finding footage", changing frameworks won't help.
3. If you decide to try it, **the first thing is to fork the repo and pin the version** — don't depend directly on crates.io's latest. For a project maintained by one person, your fork is your insurance.

---

Eric|瑞哥
Shenzhen, Guangdong

✅Former IBM architect | Co-author of the blockchain book "Core Blockchain Technologies and Applications"
Code repo: https://github.com/gyc567
Personal website: www.topdigg.com
💼Former CTO of a Singapore asset management firm
👉Principal of the WeChat public account 「瑞哥观势」
💎Focus: creating wealth and preserving wealth
🎯Focused on owners and executives: using AI to cut costs and boost efficiency
WeChat: 360369487

---

**🏢 Enterprise AI implementation: KumoAI custom enterprise knowledge base development**

I turned my own practice of implementing enterprise AI into a product: **KumoAI, an enterprise-grade AI office middle platform**.

A company's knowledge, business data, and customer data stay on your own premises, deployed privately, with data that never leaves the building. It isn't a chat tool; it's a digital-employee system that keeps evolving and optimising as your business scales: drop documents in and they become searchable and callable; the more you use it, the better the AI understands that company's language and playbook; experience shifts from "sitting in someone's head" to "growing inside the system".

Official site: kumolabsai.com

---

In this fast-paced era, I still believe in the power of face-to-face, small-circle, high-density connections.

I'm dedicated to building a "de-foamed" circle of owners, focused on:

🔹 E-commerce across the board: domestic livestreaming, cross-border e-commerce, and incubation of overseas expansion projects

🔹 Venture capital and industrial investment: connecting financial and banking resources, corporate financing and M&A

🔹 Content ecosystem: MCN agencies, creator matrices, and brand integration

🔹 Organisation building: core team construction and executive search

**【My offline meetups】**

No conferences, only "small meetings".

✅Founders' private board: deep-dive analysis of hard business problems

✅Closed-door dinners for owners: connecting like-minded souls, and even solving big life decisions (a high-quality single circle)

✅Industry salons: focused on specific tracks, producing real collaboration

**Selection criteria:**

Only founders and partners who have results, a sense of boundaries, and a long-termist mindset are welcome.

Time is precious; it is only reserved for people with value.
