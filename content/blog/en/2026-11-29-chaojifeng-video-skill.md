---
title: "Turning Talking-Head Videos into a Pipeline: Three Design Philosophies Hidden in This Open Source Skill"
date: "2026-11-29"
description: "chaojifeng-video-content-creator is a 111-star open source Skill that turns talking-head video production into a gated pipeline: 9 stages, 26 files that must exist, and a dozen machine checks. It generates no video and no cover, but it delivers a gate system for video production. For a boss, that is worth more than 148 motion effects, because effects go out of date while a delivery standard can be copied. Includes the full tutorial, six transferable viewpoints, and what to copy versus what not to."
author: "瑞哥观势"
tags:
  - open-source-project-analysis
  - ai-tools
  - video-production
  - content-production
  - quality-control
  - cost-optimization
categories:
  - AI Tools
keywords:
  - "chaojifeng-video-content-creator"
  - "open source project"
  - "AI video production"
  - "gated pipeline"
  - "stage gate"
  - "ASR timestamps"
  - "word-level timestamps"
  - "content quality control"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---
# Turning Talking-Head Videos into a Pipeline: Three Design Philosophies Hidden in This Open Source Skill

**Verdict first:** this project (`mileson/chaojifeng-video-content-creator`, MIT license, 111 stars) looks like an "AI video production tool", but what it actually delivers is **a gate system for video production**.

It does not generate video, does not generate cover art, and is not even responsible for publishing. What it does is something more counterintuitive: **it breaks "can this talking-head video be delivered" into 9 stages, 26 files that must exist, and a dozen machine checks that must pass.**

For a boss, that is worth far more than 148 motion effects. Effects go out of date; the next version of Remotion, Runway, or CapCut wipes them out. But "on what grounds can a team claim it delivered a video" is something you can copy.

Below I break down its design philosophies, then give you a tutorial you can actually run.

---

## 1. Project description: what it actually is

### 1.1 One-line positioning

> A **Skill** (skill package) for AI coding agents that takes a Chinese talking-head video from topic selection all the way to a publish package, passing through 9 stages, each of which produces a "gate artifact".

Understanding this positioning matters. It is not a SaaS product, not a CLI tool, not a web app. You cannot click twice in a browser and get a finished cut. The way to use it is:

1. Install it into your agent (Claude Code, Codex, Cursor, or any environment that supports Agent Skills);
2. Tell it in natural language what kind of video you want;
3. It generates a pile of files on disk, with each step having an explicit artifact and an explicit check.

### 1.2 What it does and what it does not do

The author did something in the README that I genuinely admire: **actively drew the boundary.**

**The four things it does:**

| Stage | Concrete output |
| --- | --- |
| Planning | Topic sentence, research checklist, BRIEF, spoken script, A/B-Roll storyboard, asset list and audit |
| Cleanup | Cloud or local transcription, filler-word/repetition/long-pause cleanup, word-level cutting, subtitle correction, pre-render spoken-audio QC |
| Effects | 148 HTML/GSAP effects, beat-scheduled against real subtitle timestamps, Hyperframes overlay track and frame-extraction visual inspection |
| Publishing | Final cut, SRT/ASS subtitles, publish copy, throttling and risk-control self-check, screen-recording address masking check |

**The three things it explicitly does not do:**

- No video generation models (no Runway, no Sora interface)
- No cover image generator
- No publishing workbench

And the author wrote a very restrained line: **"Automatic mode does not include external publishing."**

That line weighs more than it looks. The default behavior of most "one-click video generation" tools on the market is "generate it and post it while you are at it". This project hard-codes the human confirmation gate between "generation" and "publishing" into the flow.

### 1.3 Repository structure

```text
SKILL.md                 Entry point: stage map, gates, engineering contract (252 lines, all hard rules)
references/              17 staged operation guides (all in Chinese)
templates/               Templates for artifacts such as BRIEF, SCRIPT, STORYBOARD
data/                    Cleanup rules, hotwords, subtitle styles, ASR config, screen-recording cases
scripts/                 Transcription, editing and rendering, audio-track QC (Python 3, standard library only)
assets/style_library/    Effect library: registry.json + 148 snippets + 148 preview pages
examples/                Complete staged artifacts for one 43-second tutorial video
```

Dependencies are pushed to the minimum: **Python 3 + FFmpeg**, with scripts using only the standard library. Hyperframes (Node 22+) is only needed when building effect overlay tracks. Cloud transcription is optional; without it you can still do planning, cleanup, and subtitles.

---

## 2. Core idea: three design philosophies

This is the part I think is the most valuable in the whole article. The author did not write these as philosophy; he wrote them as executable checks, but the skeleton underneath is philosophy.

## Philosophy 1: **every stage must leave a gate artifact; no artifact means not done**

This is the core mechanism of the entire project, and also the easiest one to miss.

The author specifies the files that must exist for each stage:

| Stage | What happens | Gate artifact |
| --- | --- | --- |
| 0 Topic | One-sentence topic, audience, platform, publishing timing | `topic-brief.md` |
| 1 Research | Arguments, sources, reference videos, asset candidates | `research.md` |
| 2 Strategy | Core message, narrative arc, duration, hook strategy, aspect ratio | `BRIEF.md` |
| 3 Script | Readable spoken script with spoken status marked | `SCRIPT.md` |
| 4 Storyboard | A/B-Roll shots bound to effect modes | `STORYBOARD.md`, `BROLL-STYLE.md` |
| 5 Assets | Screen recordings, screenshots, AI images, effect assets | `ASSET-LIST.md`, `ASSET-AUDIT.md` |
| 6 Cleanup | Transcription, filler removal, cut-point audio QC | `transcript.normalized.json`, `subtitle_plan.json`, `edit_decisions.json` |
| 7 Rough cut | Subtitle-driven effect beats and overlay tracks | `EFFECT-BEATS.md`, `broll-overlay/`, `rough-cut/` |
| 8 Publish | Subtitles, final cut, publish package and verification | `publish/v00N/` |

**Why is this far more important than "there is a function that implements this feature"?**

Because it cuts apart "we talked about it in the conversation" and "it is actually done".

An agent can easily recite a beautiful plan back to you in the chat and then never follow up. When every stage has a file that must land on disk, "was it done" becomes a fact you can check, not a promise you have to trust.

Even harder, the author added a rule: **"Do not enter the next stage before that stage's deliverable exists; rework (such as re-editing) restarts from the stage it belongs to, and downstream stages (effect timeline, publish package) are re-emitted accordingly."**

That rule closes off the most common failure mode: "I changed a subtitle but the effects are still scheduled on the old timeline".

The author also pushed this mechanism down into directory discipline:

- Stage folder **top level** holds only the stage deliverable;
- Intermediate working material goes into that stage's `work/`;
- Acceptance evidence goes into that stage's `checks/`;
- Delivered versions go into `publish/v00N/`.

He even set an expected upper bound on the number of files at the top level of a stage folder, with a very blunt reason:

> "When you open a stage folder, the first thing you see is the deliverable, not dozens of intermediate files."

This is not fastidiousness. This is **letting the next person who takes over (or the agent in the next session) know the project status in 5 seconds.**

## Philosophy 2: **real timestamps are the single source of truth; the AI's intent does not count**

This line is the watershed between this project and the vast majority of AI video tools on the market.

It has an explicit, almost stubborn ordering constraint:

> **Stage 6 cleanup must come before stage 7 effect beats. Do not generate `EFFECT-BEATS.md` from uncleaned filler words, repeated sentences, or failed retakes.**

Translated into plain language: **the first thing you do after recording your talking-head audio is not add effects; it is get the words clean.**

Why? Because the effect beat sheet is scheduled against subtitle timestamps. If you schedule effects first and clean the audio afterwards, every single effect ends up offset by half a second to a second, and it looks exactly like "the motion effect does not match the speech".

And the author is not satisfied with "the order just has to be right". He further specifies: **the beat sheet may only be generated from the cleaned real subtitle timestamps**, not estimated duration, not script word count divided by speech rate.

That is why `STORYBOARD.md` has both an "estimated duration" column and a "real timestamp" column, with the latter filled in after stage 6.

The author also wrote a line I find extremely sober-minded:

> "Real spoken words removed from the subtitles must also be removed from the audio and video using word-level timestamps; only ASR typos, punctuation, capitalization, spacing, and proper-noun corrections may be subtitle-only."

Let me expand on this, because **many AI video tools fail precisely here**: they delete filler words from the subtitle text while the audio keeps playing. The audience hears someone say "um, so, I mean" for three seconds, while the subtitles are perfectly clean.

## Philosophy 3: **truth of delivery is decided by machine checks, not by the agent's self-declaration**

The hardest part of this project is that it separates "I said I finished" from "it is actually finished".

Here are three examples.

**Example 1: spoken audio QC (`spoken_audio_qc.py`)**

Cleaning a talking-head track inevitably means cutting in the middle of a sentence. When the cut lands exactly on the head or tail of a syllable, the result is an audible click that viewers notice immediately. Before rendering, this script:

1. Decodes the audio track and computes the RMS envelope with a 10ms step;
2. Checks the seam between each pair of adjacent kept segments;
3. If speech energy remains on both sides of the seam (the cut may have hit a syllable head or tail), or if residual silence at the seam exceeds the pause budget, the seam is flagged as "needs re-listening";
4. Outputs `audio-qc.json`, a `waveform-report.html` with one envelope image per cut point, and the re-listening sheet `review-template.json`.

**Any entry that still has a `fix` or is left blank blocks rendering at the gate.** Unless you explicitly pass `--allow-unverified-audio-qc` to skip it, in which case the delivery notes must state "audio track QC not completed".

**Example 2: hidden speech gate (`hidden_speech_review.md`)**

Before rendering, compare the "retained word-level ASR text" against the "final subtitle text". Any real speech that has been hidden must be covered by `word_cut_ranges`, otherwise rendering stops and a review report is produced.

**Example 3: two-way acceptance for both missed masks and over-masking**

As long as there is screen recording in the video, an address-masking audit must run. And the acceptance criterion for this audit is two-way:

> For each address candidate, check the frame before the mask interval, the first frame, middle frames, the last frame, the frame after… **for each mask, also verify at least one negative sample that should not be masked**; check whether the mask keeps covering the page after the address has disappeared.

The author also recorded a real failure in the experience log: the top mask covered continuously for about 5 minutes from the opening, mistakenly masking 20 seconds of page content in the middle as a black bar.

> "Over-masking counts as failure too."

There is one more detail I admire: the author requires "sampled inspection lists the intervals checked, and does not pass itself off as a full-film inspection", and that "an automated scan pass cannot replace visual inspection".

---

## 3. Summary: six viewpoints you can copy directly

Beyond the three design philosophies above, I distilled the experience scattered across the 17 documents and `data/` into the six most transferable viewpoints:

## Point 1: **the "three things you must not trust" about ASR timestamps; the waveform is the second evidence source**

In `references/cleanup-and-subtitles.md` the author writes down a piece of extremely practical experience:

> **Three things not to trust about ASR timestamps**:
> 1. **Do not trust the start of a word after a long pause** — mlx-whisper/FunASR swallow the silence before the word into the word span, so start systematically drifts early by 0.3-0.6 seconds.
> 2. **Do not trust word spans near stutters** — stutter repetitions get deduplicated and absorbed at the text layer by ASR ("zuo…zuowan" → a single "zuo"), which neither text comparison nor keyword lists can detect.
> 3. **Do not trust the end of the last word** — the end of the final word drifts too (measured: "bye-bye" drifted 0.33 seconds).

So he requires: when the pre-word ASR gap is greater than 0.3 seconds, the real onset must be found using the RMS envelope.

**This is not fastidiousness, this is quantifiable error compensation.** Anyone doing automatic video editing will eventually hit all three.

## Point 2: **acoustic similarity is unreliable for speech editing; local ASR re-verification is mandatory**

The author's measured data:

> The cosine similarity of a genuine stutter "zuo|zuo" is 0.906, and even two different characters "ran|zuo" reach 0.926.

In other words, **using spectral similarity to judge stutters is equivalent to flipping a coin.** The correct approach is: cut the preceding phonetic cluster ±0.3 seconds and transcribe it separately; only if the last character matches the first character after the silence is it a genuine stutter.

The author also adds a prohibition:

> "Do not substitute acoustic similarity for this step."

And records the measured result: of 2 candidates, 1 genuine and 1 false; without re-verification you will cut the wrong one.

## Point 3: **cleanup rules need three tiers; hard deletion by keyword is wrong**

The author divides filler-word rules into three categories, which I think is the most practical design in the entire documentation set:

| Category | Examples | Criterion |
| --- | --- | --- |
| `safe_to_mark` | um, uh, er, ah | Delete only when it carries no semantics **and** the cut point is natural |
| `discourse_markers_review` | that one, this one, that is, then, so, actually | You must read the 1-2 sentences before and after; **you cannot hard-delete by keyword** |
| `X 的话` | today's thing, that then | Delete only when it is pure verbal habit; "if it is like that" expresses a conditional assumption and **must be kept** |

The companion principle is "keep the later one when deleting": when the speaker says it again, the more complete later version is usually the one to keep.

There are also three cleanup intensities: `conservative` (delete only long waits and exact repetitions), `standard` (additionally delete obvious filler words), and `aggressive` (tight rhythm compression for short video, **must be reviewed when semantics may be lost**).

## Point 4: **besides forward cleanup, run a "reverse audit"**

After one rework review, the author added a rule called "second audit of fragment words":

> A rework review after delivering version v1 of a video. A human reviewer still pointed out 5 places with one- or two-character fragment words (the verbal tic "that one", a failed start "I need to use", the fragments "wo, hao", the whole-group restatement "actually still" / "I wanted to use it well"), **all of which had been swallowed by ASR into long word spans and could not be found by forward cleanup**.

The solution has four steps:

1. **Second ASR pass on the finished cut** — re-transcribe the entire cleaned cut and read it sentence by sentence; fragment words will surface as weird clause breaks such as "wo yao yong, yiding yao" or "wo, hao, wo gangcai";
2. **Dual-signal scan** — scan the source transcript for "adjacent words with normalized identical text" and for "abnormal word spans";
3. **Local-window ASR re-verification** — transcribe each candidate ±1 second on its own;
4. **10ms RMS fine scan to set boundaries** + **cut-point splice pre-check**.

The author gives the payoff for this rule:

> "Measured: all 5 cut points passed the pre-check, and the finished cut had zero rework."

**Forward cleanup relies on rules; reverse audit relies on anomalies.** You have to do both directions to call it complete.

## Point 5: **the content side also has a double gate: author connection + reader value**

This has nothing to do with video technique, but I think it is the most underrated design in the project.

The author requires that newly written and substantially rewritten content be checked **twice, at two separate moments**, and only continue if both pass:

**Before creation**, answer two questions:

1. What does this content have to do with the **author**? (the author's products, skills, projects, practice cases, problems encountered, observations from the people around them, and the material supporting them)
2. What does this content have to do with the **reader**? (who the target reader is, in what situation, what they get out of it)

**After the draft is complete**, check the same two questions against the actual content:

1. If a different author delivered this content, what concrete contribution would be lost?
2. If you remove the product introduction, promotional phrasing, and emotional coloring, what does the reader still take away?

The author explicitly forbids using these as grounds for passing: "the topic is trending", "the author focuses on AI", "it fits the account positioning", "it's helpful", "it resonates", "it improves efficiency".

He also explicitly forbids inference:

> "Do not infer personal experience, product ownership, achievements, or emotions from author bylines, account style, or the existence of project files."

And the hardest line of all:

> "When key evidence is still missing, list the gap, keep the not-passed status, **do not call a draft a finished draft**, and do not keep depending on it for delivery or publishing."

**This maps onto the three most common diseases of Chinese AI content accounts: treating a product introduction as a viewpoint, the pain-point paragraph always being a triple rhetorical question, and the ending always being "what do you think".** The author uses four questions to filter out all three.

## Point 6: **shot language and layout language are two different things**

The author translated a "shot grammar quick reference" out of the HyperFrames storyboard specification, and opened by making the point:

> **A storyboard is a shot, not a layout**
> When writing a visual description, use shot language (push in, pull out, pan, track, focus), not web-layout language like "put a card on the left and text on the right".

He gives six shot sizes (extreme close-up, close-up, medium shot, wide shot, over-the-shoulder, dutch angle) and one very practical ratio recommendation:

> For product demo videos the recommended ratio is: **close-up + extreme close-up 60% / medium shot 20% / wide shot 10% / other 10%**. A wide shot is a scarce establishing shot, not the default.

Plus an easily overlooked lower bound for quantifying motion:

> Displacement ≥30px, zoom change ≥0.05, opacity change ≥0.5.
> **A "breathing" animation of ±1-2px equals stillness in video, and does not count as motion.**

And the practice of declaring rhythm: after finishing the storyboard, write one rhythm string, for example `fast-fast-slow-fast-transition-hold`, and "the hook shot is the most ambitious shot in the film, not the gentlest one".

---

## 4. Full tutorial: running one video from scratch

Below is an operational path you can follow literally.

### 4.1 Installation

**Option 1: one command**

```bash
npx skills add mileson/chaojifeng-video-content-creator
```

**Option 2: manual**

```bash
git clone https://github.com/mileson/chaojifeng-video-content-creator.git
```

Put the directory into your agent's skills directory, and **keep the directory name as `chaojifeng-video-content-creator`** (the skill name and the directory name must match).

**Environment setup:**

```bash
# required
python3 --version      # Python 3
ffmpeg -version        # FFmpeg and ffprobe must be on PATH
ffprobe -version

# optional: only needed for the effects overlay track
node --version         # Node.js 22+
npx hyperframes --help

# optional: cloud transcription
export VOLCENGINE_API_KEY=xxxx
```

> Note: the scripts **do not load `.env` automatically**. Write it out following `.env.example`, then import it with `set -a; source .env; set +a`.
> Cloud transcription has two modes: `vc-url` requires a publicly reachable audio URL, and `bigmodel-flash` can upload local files directly.

### 4.2 The entry point: four common starting positions

This is the most practical design in the skill — **you can enter at any stage, you do not have to start from the beginning.**

| What you have | Where to enter | Main artifacts |
| --- | --- | --- |
| A topic or a vague idea | Stage 0-2 | `topic-brief.md`, `research.md`, `BRIEF.md` |
| A topic plus background material | Stage 2-4 | `BRIEF.md`, `SCRIPT.md`, `STORYBOARD.md` |
| A finished spoken script | Stage 4 | `STORYBOARD.md`, `BROLL-STYLE.md`, `ASSET-LIST.md` |
| A recorded talking-head video | Stage 6 (stage 7 if you want effects) | transcription, `subtitle_plan.json`, `edit_decisions.json` |
| A rough cut or a finished cut | Stage 8 | subtitles, cover, publish package |

Talking to it is also natural:

```text
Use chaojifeng-video-content-creator to make a 3-minute product intro video:
first give me the topic sentence and the research checklist, then write the spoken script and the storyboard.
```

```text
Here is a recorded talking-head take at ~/Videos/raw.mp4. Transcribe it, then remove the filler words and repeated sentences,
then schedule the effect beats against the subtitle timestamps.
```

```text
Run ~/Videos/raw.mp4 through automatic mode.
```

### 4.3 Stages 0-2: the planning trio

**Stage 0** writes `topic-brief.md`, whose core is a one-sentence topic test:

> "A [type] video about [topic] for [audience], of which the viewer remembers one thing afterwards."

If you cannot write it, fill in the audience, the topic, and the one thing to be remembered first.

**Stage 1** writes `research.md`, which must contain: core arguments (each with a source), citable figures (with precise values, units, and dates), benchmark expressions, asset candidates, and **unverified claims**.

The author has one hard rule:

> "When dealing with technical facts outside the project, look at local evidence first; when facts about libraries, frameworks, APIs, or CLIs are insufficient, check official documentation or primary sources, and **do not write version numbers, parameters, or default values from memory**."

**Stage 2** writes `BRIEF.md`, locking down 9 items. 4 are required: core message, narrative arc, audience, video type; the hook strategy is also required. Preference items (style and rhythm, speaking density) may be decided by the AI when absent, but must be marked `决策人: AI`.

After writing the BRIEF you also have to pass a "single-sentence test":

> "What is the difference between this video and someone else's video on the same topic?"

### 4.4 Stages 3-5: script, storyboard, assets

**The rules for the stage 3 spoken script are very specific:**

- One breath per line, usually no more than 20 Chinese characters;
- Camera and editing notes that are not spoken go inside `【】`;
- The first 3-5 seconds must stop the viewer: a contrast, a strong assertion, a concrete result, or a specific number. **Avoid "Hello everyone, today let's talk about"**;
- Within 5-30 seconds after the hook, place the pain-point resonance segment;
- Keep only one primary action in the CTA;
- You must mark the spoken status: `AI初稿` / `口述校准中` / `本人已口述定稿`.

The author gives a four-piece set for the pain-point resonance segment:

1. **Second-person scenario reenactment**: "Have you done this too: you ask the AI in the web page, copy the answer, paste it into the editor, run it, get an error, paste it back and ask again";
2. **Say the detail they did not say out loud** (the highest-intensity resonance move);
3. **Rapid-fire escalating confirmation**: 2-3 questions in a row, from light to heavy;
4. **Quantify the cost**: "2 yuan each time, 30 times a day, that is an iPhone a month".

Two iron rules: **the pain point must be specific enough to verify** ("low efficiency" and "very troublesome" are empty words); **the pain point must be the target audience's, not your own**.

**Stage 4 storyboard** must use shot language, and every shot must answer "in these 3-5 seconds, what should the viewer notice and feel". Required table columns: shot number, segment, dialogue, type (A-ROLL/B-ROLL), shot size + movement, visual description, asset strategy, B-Roll mode, image/video prompt, SFX, asset file, estimated duration, real timestamp, status, **purpose of this shot**.

Hard metrics:

- Target B-Roll coverage of at least 40%;
- The longest continuous A-Roll defaults to no more than 20 seconds;
- Shots showing evidence, data, or product operation **must** use real screen recordings or real screenshots.

**Stage 5 assets** must build `ASSET-LIST.md`, with each asset row mapping back to a storyboard shot number, plus `assets/ASSET-AUDIT.md` for the audit.

### 4.5 Stage 6: cleanup (the hardest segment of the whole pipeline)

**Step 1: transcription and normalization**

```bash
python3 scripts/normalize_asr_result.py \
  --input aroll/transcript.raw.json \
  --output aroll/transcript.normalized.json \
  --provider volcengine
```

The target format is `{duration, segments:[{start, end, text, words}]}`. **Prefer word-level timestamps for cleanup and subtitle rebuilding.**

If your ASR service supports hotwords, export them first:

```bash
python3 scripts/export_hotwords.py --output aroll/hotwords.txt
```

**Step 2: write the cleanup plan**

Copy the template and fill it in:

```bash
cp templates/SUBTITLE-PLAN.template.json aroll/subtitle_plan.json
```

Core fields:

```json
{
  "global_replacements": [{"from": "paisen", "to": "Python", "reason": "ASR phonetic mishearing"}],
  "word_cut_ranges": [{"start": 12.34, "end": 12.72, "text": "um", "reason": "invalid filler word"}],
  "event_overrides": [{"range_start": 30.0, "range_end": 34.2, "parts": [{"text": "first sentence"}, {"text": "second sentence"}]}],
  "review_required": [{"range": "45.20-48.10", "text": "candidate cut", "reason": "may affect meaning"}]
}
```

**Step 3: waveform re-verification (mandatory)**

This is the highest-value part of the author's experience, and its core is the "three things not to trust about ASR":

1. Extract a 16k mono wav and compute the RMS envelope with a 10ms hop;
2. Rebuild the full-film silence map using **waveform-measured gaps** (not ASR gaps);
3. Tighten according to `pause_budget`: only tighten real inter-sentence pauses > 0.5s down to ≈ 0.28s (0.10 before / 0.15 after); **keep natural pauses between 0.3-0.5s**;
4. For silent demo segments, check on-screen motion first as a screen-recording QA;
5. Scan word by word for abnormal spans, run stutter two-phonetic-cluster detection, and **it must pass local ASR re-verification**;
6. Run the cut-point audit before rendering.

There is a counterintuitive point here that the author specifically emphasizes:

> The hand-finished version kept 24 pauses of 0.27-0.63s — **the rule is not "cut every silence"**.

**Step 4: render the cleaned version**

```bash
python3 scripts/render_from_transcript.py \
  --video raw.mp4 \
  --transcript aroll/transcript.normalized.json \
  --subtitle-plan aroll/subtitle_plan.json \
  --work-dir aroll \
  --output aroll/cleaned-aroll.mp4 \
  --window 0:<total duration>:full \
  --mode standard
```

When `--style` is not passed, the orange rounded default style is used automatically. If you already have an SRT and only want to rebuild the styling, use the official entry point:

```bash
python3 scripts/render_from_transcript.py \
  --srt-input aroll/subtitle.srt \
  --ass-output aroll/subtitle.ass
```

**Step 5: spoken audio QC at cut points**

This is called automatically in `standard` and `aggressive` modes. To run it on its own:

```bash
python3 scripts/spoken_audio_qc.py analyze \
  --input raw.mp4 \
  --timeline aroll/edit_decisions.json \
  --transcript aroll/transcript.normalized.json \
  --stage pre-render \
  --output-dir aroll/checks/spoken-audio-qc
```

It outputs `audio-qc.json`, `waveform-report.html`, and `review-template.json`. A human re-listens to each flagged cut point (1 second before and after), records the conclusion in `review-template.json`, then re-runs with `--audio-qc-review`. As long as any entry still has a `fix` or is left blank, the script blocks at the gate.

### 4.6 Stage 7: effects

**Three-layer planning** (not paving the whole film with the same kind of card):

| Layer | Purpose |
| --- | --- |
| Skeleton layer | Persistent title, step progress, chapter HUD, progress bar |
| Beat layer | 3-8 second key emphasis, serving hook / pain point / contrast / math / summary / CTA |
| Container layer | Windows, phone picture-in-picture, dashboards, demo containers |
| Transition beats | Chapter switches, default no more than once every 20 seconds |
| End card / product card | The author's wall of work or a product card; no QR codes, no URLs, no hard-driven traffic |

Beat density defaults to one every 10-20 seconds.

**The order for generating `EFFECT-BEATS.md`:**

1. Determine the final timeline (prefer the user-provided SRT, otherwise the project transcription);
2. Map real subtitle segments back to shot numbers using dialogue text, keywords, and semantics; **when the actual speech and the script differ, the real subtitles win**;
3. An existing `B-Roll 模式` is used directly as the `mode_id`, with no re-selection;
4. For unbound segments, read `narrative-index.md` and choose a mode by narrative intent;
5. Split the beats into fillable slots (title, keyword, number, step, both sides of a contrast, CTA, asset file);
6. **Read the snippet and replace the demo copy with this video's real content** (do not reuse the sample text verbatim);
7. Mark the layer, check density, check for mutual occlusion.

Rendering discipline: **first snapshot each beat and extract 2-3 key moments for visual inspection, and only after everything passes, render and composite the full film.**

### 4.7 Stage 8: publishing

Five publishing modes:

| Mode | Use case | Output |
| --- | --- | --- |
| `subtitle-only` | Subtitles only | Subtitle file, optionally a hard-subtitled MP4 |
| `cover-metadata` | Default | MP4 with attached picture metadata |
| `first-frame` | The first frame is the cover | The cover is burned into the opening frame |
| `intro` | Keep the intro card | MP4 with an intro segment |
| `package-only` | The edit is already confirmed, only re-render the packaging | Reuse the boundaries in `edit_decisions.json` |

`cover-metadata` is the default: the player shows a cover when opened, but actual playback starts from a real video frame.

Publishing directory structure:

```text
<project dir>/video edit details/publish/v001/
├── final.mp4
├── final.srt
├── final.ass
├── edit_decisions.json
├── hidden_speech_review.md / .json
├── checks/screen_review.json
├── review_draft.md
├── transcript.raw.json / transcript.normalized.json
├── check_first_frame.png
├── check_subtitle_frame.png
├── check_cover_attachment.png
└── publish-notes.md
```

The root directory also delivers:

- `【成片】<topic name>.mp4` (**SHA-256 identical** to the finished cut in the version package)
- `【逐字稿】<topic name>.srt` (the complete spoken text corresponding to the final cut's timeline)
- `封面图/<topic name>_3x4.png` / `_4x3.png` / `_16x9.png`
- `【发布文案】<topic name>.md`

### 4.8 Automatic mode (existing video)

Trigger phrases: "fully automatic editing", "run this video through automatic mode". It completes the following in order:

1. **Editing and subtitles**
2. **Title, body text, and per-platform tags**
3. **Cover image**
4. **Collecting the publishing material**

Key rules:

- The AI automatically picks the title, body, tags, and final cover, **keeping the candidates and the reasons for the choice, but not turning the selection into a prerequisite task for the user**;
- Content explicitly locked by the user takes priority; the AI's choice is recorded as `source: ai`, and cover approval is recorded as `ai_checked`, **not written as user-confirmed**;
- The default ratio is a 3:4 master, with 4:3 and 16:9 derivatives;
- Platform copy is prepared by default for Xiaohongshu, Douyin, Kuaishou, WeChat Channels, Bilibili, and YouTube, **but this does not mean publishing is authorized**;
- Tags must be checked for start and end dates, update times, and participation conditions; **do not describe topic popularity as already-obtained traffic or reward eligibility**;
- When capabilities such as cover generation, image generation, or titling are missing, **deliver under the degradation rules and state the gap explicitly**, and do not automatically install substitute plugins.

---

## 5. The built-in effect library

`assets/style_library/` contains **148 locally native effects**, each a self-contained "CSS + HTML structure + GSAP animation" snippet that drops straight into a Hyperframes overlay track:

| Category | Count |
| --- | --- |
| Beats | 70 |
| Utility layer | 23 |
| Containers | 18 |
| Transitions | 13 |
| End cards | 13 |
| Skeleton | 7 |
| Product cards | 4 |

On top of that, it includes a fixed snapshot of video-shotcraft: 152 Remotion recipe cards and 209 styles. The unified selection page `gallery.html` aggregates 300 recipe cards and 357 styles, searchable by category and keyword.

The author's criterion for "usable" is very strict:

> "The upstream videos in the gallery only prove that the recipe has a public preview; **that does not mean it has been rendered on this machine**. Without local implementation and frame-extraction verification, do not mark a Remotion recipe as `local-ready`."

That line separates "has a preview" from "actually works", avoiding a large amount of "looks like it runs, dies the moment you touch it".

After changing effects, rebuild and validate:

```bash
python3 assets/style_library/scripts/build_effects_gallery.py build
python3 assets/style_library/scripts/build_effects_gallery.py refresh
python3 assets/style_library/scripts/build_effects_gallery.py validate
```

---

## 6. Judgment for the boss: what to copy, what not to copy

### Three things worth copying

**First, the "stage + gate artifact" mechanism can be applied to any AI workflow in your company.**

It does not have to be video. Your customer service agent, your sales agent, your content agent can all use this pattern: each stage specifies one artifact that must land on disk, and no stage advances until the artifact exists. Your current pain point is almost certainly not "the AI cannot do it", but "the AI did it and I still cannot tell whether it really finished".

**Second, "real timestamps take priority over all intent" is a general principle.**

In any AI-driven pipeline, as soon as there are two data sources — "plan" and "actual" — they will disagree, and downstream will always use the wrong one. This project hard-codes that fact into the flow with "stage 6 before stage 7".

**Third, the four questions of "author connection + reader value" can be turned straight into your company's content review sheet.**

Especially the second question — "if you remove the product introduction and promotional phrasing, what does the reader still take away?" — that one question can filter out 60% of the drafts in your content account.

### Three things not to copy

**First, do not copy its scale.** 148 effects and 17 documents are an asset for an individual creator and a liability for a company. If you are only making 3-5 videos, get the single backbone — "stage 0 through 8 plus the cleanup gate" — working first, and trim the effect library to what you need.

**Second, do not skip the "three things not to trust about ASR" as a technical detail.** This is the most valuable part of the project and also the part most likely to be skipped. 99% of people doing AI editing write the cleanup rules into the prompt and let the model judge, then find that "the model deleted the wrong thing". This project instead breaks cleanup into: rules propose candidates → waveform sets the boundary → local ASR decides true or false → splice pre-check decides whether to let it through. **Those four steps are where the quality lives.**

**Third, do not expect it to do your cover art and publishing for you.** The author says so himself: those two are not part of this skill and depend on the host environment. So it is a tool for "making the content solid", not a tool for "one-click final cut".

### One more pitfall worth mentioning

The SKILL.md of this project is full of hard phrasing like "do not skip", "must re-verify", "default not permitted"; **this is not AI-hallucinated over-caution, it is something the author bought with real rework**. For example, that line in the experience log:

> A roughly 2-minute talking-head screen-recording video still had 12 places re-cut by hand on the cleaned version, 16.7 seconds in total (from 117.8 seconds down to 100.7 seconds).

And:

> After a fully automatic re-edit, 117.8 seconds down to 101.1 seconds, a difference of **0.4%** from the hand-finished 100.7 seconds; all 17 residual differences are under 0.36 seconds, which are taste-level differences in the pause budget, with no missed cuts and no wrong cuts.

A deviation of 0.4%. Behind that number are dozens of measurements.

---

## 7. Final word

What I admire most in this project is not the technology; it is that **it wrote "honest delivery" down as a mechanism**.

It keeps saying the same thing: the AI saying it finished does not count; there must be a file; a file with matching content counts; the contents of the file must have passed a machine check to count; and for the parts machines cannot check (such as author connection and reader value), do the double gate honestly — and if evidence is missing, mark it "not passed" and **do not call a draft a finished draft**.

The author even specifies in the "final report" that it must include a section:

> **"The parts I did not verify"**, for example the script was not read aloud by me, the duration is still an estimate, the AI video was not generated, the cover attachment was not checked, the final MP4 was not spot-checked by playing it.

That one section is worth copying into your company more than all 148 effects in this skill put together.

---

**Project address**: GitHub `mileson/chaojifeng-video-content-creator` (MIT license)

**One sentence for the boss**: do not rush to buy tools for video; build your own gates first. Tools change, judgment criteria do not.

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

**🏢 Enterprise AI: KumoAI, a custom knowledge base for your company**

I turned enterprise AI rollout into a product of my own: **KumoAI, the enterprise-grade AI work hub**.

Your knowledge, business data and customer data stay on your own hardware, deployed privately, so nothing ever leaves the building. It is not another chat tool, but a system of digital employees that keeps evolving and improving as your business scales: documents become searchable and callable, the more it is used the better it understands your company's own definitions and playbook, and know-how stops sitting in one person's head and starts living in the system.

Website: kumolabsai.com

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
