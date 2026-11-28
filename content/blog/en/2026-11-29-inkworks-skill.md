---
title: "A 572-Star Open Source Project That Turned \"Explaining a Machine\" Into Reproducible Code"
date: "2026-11-29"
description: "inkworks-skill is a 572-star MIT-licensed open source project that looks like a 3D modeling tool but actually delivers a credibility mechanism for content production. Its output is not a model or a video but a machine-checkable explanation: one driver angle controls everything, every phase states what it is doing, every part carries a numbered balloon, the gauge values update live as you scrub, and a 1/60 speed slow motion lets you watch the piston move. Tools that generate video are everywhere, tools that guarantee the explanation is correct are almost nonexistent. Here is a full breakdown, a path you can run yourself, and the real test results I measured."
author: "瑞哥观势"
tags:
  - open-source-project-analysis
  - ai-tools
  - 3d-visualization
  - technical-explanation
  - content-production
  - interactive-demo
categories:
  - AI Tools
keywords:
  - "inkworks-skill"
  - "open source project"
  - "three.js"
  - "3D engineering diagram"
  - "single driver variable"
  - "phase bounds"
  - "mechanism visualization"
  - "reproducible explanation"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---
# A 572-Star Open Source Project That Turned "Explaining a Machine" Into Reproducible Code

**Verdict first:** this project (`Moh4696/inkworks-skill`, MIT license, 572 stars) looks like a 3D modeling tool on the surface, but what it actually delivers is **a credibility mechanism for content production**.

Its output is not a model and not a video. It is **an explanation that a machine can check**. Ask AI to draw an engine and it hands back not a rendered file but an engineering drawing: one driver angle determines everything, every phase is labeled with what that step is doing, every part has a numbered balloon, the numbers on the gauge change in real time as you interact, and at 1/60 slow motion you can see exactly how the piston travels.

For a boss, that is worth far more than "AI can generate video". Because **tools that generate video are everywhere, while tools that guarantee "the explanation is correct" barely exist.**

Let me take this apart, then give you a path you can run directly, along with the real and fake findings from my own testing.

---

## Part 1: What the project actually delivers

### 1.1 Positioning in one sentence

> A **Skill** (skill package) for AI coding agents that turns "explaining how a machine works" into a 3D engineering drawing page you can pause, step through, drag, and orbit around.

It is not SaaS, not a web application, has no sign-up, and opens as a single web page. Installation:

```bash
npx skills add Moh4696/inkworks-skill
```

Or without Node:

```bash
curl -fsSL https://raw.githubusercontent.com/Moh4696/inkworks-skill/main/install.sh | bash
```

The author (exploraX) puts it very plainly in the README: this command uses the `npx skills` CLI (requires Node 22.20+), and after installing you must **open a new agent session** for it to take effect.

### 1.2 Its core claim: everything is code, no model files

This sentence is the key to understanding the whole project:

> **Everything is code: three.js parts built from primitives, closed-form kinematics, no model files and no generated video.**

Broken down:

- **Parts are assembled in code**, not exported from 3D modeling software. The engine's block, piston, crankshaft, and camshaft are all built from three.js primitives (cylinders, boxes, spheres) assembled in code.
- **Motion is solved in closed form**, not keyframe animation. You give it an angle and the function directly computes where every part should be.
- **No model files and no generated video.** That is why the whole repository is only 3.5 MB.

This single point directly determines its business value: **a 3D explainer page, from code to production, is fully controllable, reproducible, and diffable.** Every "upload a model file and let AI render it" scheme fails at this.

### 1.3 What is in the repository

```text
SKILL.md                 Entry point: workflow + 7 iron rules (all hard rules)
kit/                     A complete web page, no build step, three.js built in
  js/kit.js              Rendering layer: toon material + ink outlines + hidden lines + glass + particle flow
  js/sheet.js            Page layer: DOM, state, main loop, two layouts, controls, gauge, charts, labels
  js/mechanisms/         One file per machine
    starter.js           Smallest complete mechanism (crank slider), every field commented
    engine.js            Inline four-cylinder four-stroke: 4 instances with phase offsets, valve train, spark, fuel, heat
    pump.js              Bicycle floor pump: cup seal, ball check valve, hose, wheel, pressure gauge
  tools/smoke.py         Two layouts x three screen sizes, clicks every control, fails on any page error
  tools/shoot.py         Headless screenshots
  tools/record.py        Frame-exact 60fps explainer clips (virtual clock + drawn cursor)
  tools/engine_sound.py  Synthesizes an engine audio track from the clip's per-frame state
scripts/new_project.py   Scaffolding: one command starts a new project
references/              4 references: mechanism API, visual spec, shooting guide, lessons learned
```

Core code size: **2,699 lines** (1,811 lines JS, 640 lines Python, 248 lines of reference docs), plus a bundled copy of three.js r169.

### 1.4 Three mechanisms, three levels of difficulty

| Mechanism | File | Lines | What it demonstrates |
| --- | --- | --- | --- |
| `starter.js` | Crank slider | 113 | Smallest complete template, every field commented, new projects start from here |
| `engine.js` | Inline four-cylinder four-stroke | 426 | Multiple instances + phase offsets, valve train, spark, fuel that changes color by stroke, exhaust heat, timing belt, P-V cycle chart |
| `pump.js` | Bicycle floor pump | 330 | Phase bounds that move with state, internal mechanism state, custom action button |

**These three form a gradient, they are not filler.** `starter` is there for you to modify, `engine` is there for you to copy the structure from, `pump` is there for you to copy the "dynamic logic" from.

---

## Part 2: The core idea, three design philosophies

### Philosophy one: **one driver variable controls everything**

This is the hardest technical decision in the whole project and the root of how it achieves precision.

The author's rule, verbatim:

> **One driver variable. Everything on screen comes from `state.theta`. Play, step, scrub, the recorder and the sound track only ever move theta. No wall-clock animation inside `pose()`, apart from smoothing that uses `dt`.**

In plain language: **everything on screen that moves traces back to exactly one number, the driver angle `theta`.**

Why is this worth pulling out on its own?

Because it is the **dividing line** between "draggable" and "watch only". Plenty of 3D pages look draggable too, but the moment you drag the timeline backward the picture falls apart, because the animation was written with `setInterval` or frame-by-frame accumulation, and state got welded to playback history.

Inkworks does this instead: **every part's position is a pure function of `theta`**.

```javascript
// Crank slider: slider position = closed-form solution of the angle
const slideX = (a) => R * Math.cos(a * D2R)
                  + Math.sqrt(L * L - (R * Math.sin(a * D2R)) ** 2);
```

That formula means: for any given angle, the position is uniquely determined. So:

- Dragging the timeline = setting `theta` to a value directly
- Slow motion = advancing `theta` by one small step per frame
- Stepping through = jumping `theta` to the next phase bound
- Recording a clip = advancing `theta` precisely with a virtual clock

**Four interactions, one set of mathematics.** This is, to me, the most valuable part of the project.

The author adds one more hard rule in SKILL.md:

> "If you cannot write a part's position as a function of the angle, this page cannot be dragged and cannot be stepped through."

That sentence turns "is it interactive" into a **checkable engineering constraint** rather than a matter of feel.

### Philosophy two: **phases must be honest, never faked**

Many explanatory visualizations take the shortcut: slice a loop into four fixed segments and attach copy to each. It looks convincing but **it is fake**.

Inkworks' rule:

> **Phases are honest. Phase boundaries come from the physics. If they move (the pump's delivery starts later as the tyre fills), compute them in `bounds(state)`; never fake a fixed split.**

The pump example makes it obvious:

```javascript
function openAngle(tyre) {          // When does the check valve open
  const pt = tyre + 1;
  const hOpen = VMAX / pt - DEAD;
  if (hOpen <= 0.002) return 359.5;
  return 360 - Math.acos(...) / D2R;
}
```

The start of the pump's "delivery" phase depends on **when the cylinder pressure exceeds the tyre pressure**. The harder the tyre, the later that phase starts and the longer the phase runs.

So the author turns the phase bounds into a **function computed every frame**:

```javascript
bounds: (s) => [0, 180, openAngle(s.mech.tyre ?? TYRE_START)],
```

What does that buy you? **The chart, the phase panel, and the step button are always consistent with each other.** Because they all read from the same source.

In the lessons-learned file the author writes this, and I think it is the best teaching sentence in the whole piece:

> "Computing `bounds(state)` for every frame keeps the chart, the phase panel, and the step button in agreement, and that moving red band is the best teaching moment on the page."

**In other words: this project turns "correctness" into "visual appeal".** When the user speeds up the pumping, they can watch the "delivery" phase get compressed. That is real physics and also a good demo.

### Philosophy three: **it is a drawing, not a render**

This one is about taste, but the engineering is behind it.

> **Drawing, not render. Light greys, ink outlines, flat toon light, no shadows, no environment maps, no post effects.**

The concrete parameters (I checked them against `references/look.md` and they all match the code):

| Item | Value |
| --- | --- |
| Paper background | `#f8f9fb`, a two-layer light blue-grey grid at 20px / 100px |
| Ink color | `#161b26` |
| Material | `MeshToonMaterial`, three-step ramp `[150, 205, 255]`, nearest-neighbor sampling |
| Lighting | Hemisphere light 1.5 plus one directional light at 2.2, **no shadows, no environment map, no post processing** |
| Outlines | Feature-edge 30 degree threshold plus a constant pixel-width contour line |
| Four phase colors | Blue `#2f7de1` / Ochre `#d98e04` / Red `#e5482f` / Grey `#7b8494` |

There is only one key constraint: **the same hue means the same thing across the entire page.** Fuel in the 3D view, the curve in the chart, the dot in the list, the label background, the gauge reading, all use these four colors and the meaning must stay consistent.

There is one detail I really appreciate:

> "On white paper, anything darker than `#8f98a7` reads as a black blob."

That is not aesthetic fussiness, it is readability engineering. The author recorded the hard evidence in the lessons file: the tyre originally used `#59606e`, which turned into a black mass on the page and visually took over the whole frame.

### Additional philosophy (I think it deserves its own heading): **real behaviour first**

> **Real behaviour. Use the real mechanism: real firing order, real valve timing, real check valve logic. Simplify numbers, never the logic, and say so in the text when you round.**

The firing order for an inline four-cylinder is **1-3-4-2**, hard-coded:

```javascript
const OFFSET = [0, 540, 180, 360];   // Position within the 720 degree cycle -> firing order 1-3-4-2
```

And the firing chart in the screenshots shows the stroke arrangement of the four cylinders fully matching a real four-cylinder engine.

**This is the first gate for judging whether an explainer is trustworthy.** Plenty of AI-generated mechanical explainers have correct animation, wrong structure, and invented firing order. Inkworks states it plainly: **numbers can be simplified, logic cannot be, and if you simplified something you must say so in the text.**

---

## Part 3: Six takeaways you can copy directly

### Takeaway 1: **"one driver variable" is the foundation of every interactive visualization**

Not just 3D. Any animation with a timeline, any draggable chart, any visualization that must be reproduced exactly, follows the same rule:

**Express all state as a pure function of a single variable.** Once you do that, play, pause, step, drag, speed change, recording, and testing all come for free.

Conversely, if you cannot do it, you are forced into patches like "add a timestamp", "record keyframes", or "store a list of state snapshots", and the system ends up untestable and irreproducible.

**What this is worth your company:** if your product has any "demonstration" page or feature, restructure it once along these lines and the debuggability of its interactions will jump a tier immediately.

### Takeaway 2: **replace "phases are constants" with "phase bounds are functions"**

This follows directly from the previous one but is worth separating, because it solves a particularly common class of **content error**.

Many explainers make one mistake: hard-slicing a continuous process into a fixed number of segments and then attaching copy to each. Inkworks does it differently: **make the phase bounds a function computed from state.**

Translated into your business:

- Which step a user onboarding flow is on should not be a hard-coded constant, it should be computed from the user's current state.
- The conclusion of a financial report should not be filled in from a template, it should be computed from that month's data.
- The tiers of a pricing plan should not be guessed, they should be computed from usage.

**As long as the bounds are computed, your explanation can never drift away from reality.**

### Takeaway 3: **"interactive" does not mean adding a slider, it means every interaction changes the same truth**

I tested this project's smoke test (details below). Every item it checks reflects that idea: whether play really advances `theta`, whether the step button really changes phase, whether the slider really changes the rate, whether the phase list jump really lands, whether the layer toggles really change state, whether dragging the chart really moves `theta` to the right position.

**Put the other way: much of the "interaction" in real products is fake.** The slider can be dragged but the data does not change. The step bar can be clicked but the state does not update. The filter can be selected but the result was written in advance.

**This one is expensive, because it is the dividing line between "can be trusted" and "cannot".**

### Takeaway 4: **use scaffolding plus a minimal complete template to lower the barrier to "building something from zero"**

The author provides one command:

```bash
python3 scripts/new_project.py ~/how-a-lock-works --name lock --from starter --layout figure
```

What it does: copies the entire kit, copies `starter.js` into your new mechanism, changes the `id`, changes `data-mechanism` in `index.html`, and moves the other two samples into the `examples/` directory as references.

**This is not a script, it is organizational design that makes "the new colleague's first PR touches exactly one file".**

What it is worth to you: if your team has to build ten similar pages (ten proposals, ten product demo pages, ten customer customization pages), **what you should build is "one kit plus N data files", not "N separate implementations".**

### Takeaway 5: **tests should check whether state actually changed, not whether an element rendered**

This project's smoke test looks like this:

```python
t0 = ev(f"{S}.theta"); pg.wait_for_timeout(500)
check("plays", ev(f"{S}.theta") != t0)          # Did play really advance
...
check("input raises rate", ev(f"{S}.rate") > r0 + 1e-6)   # Did the slider really speed it up
...
check("toggle casing", ev(f"{S}.layers['casing']") != before)  # Did the layer really switch
...
check("chart scrub", 0.6 < frac < 0.95, f"at {frac:.2f} of the cycle")  # Did the drag really land
```

**Look at the last item**: it does not check "does the chart element exist", it checks "after the drag, did `theta` really land in the 60% to 95% range of the cycle". **It asserts behaviour, not pixels.**

I want to stress this one, because it is **why so much company testing is worthless**: testing "there is a button on the page" instead of "clicking the button actually made something happen".

### Takeaway 6: **a lessons-learned file is worth more than documentation**

This repository has 4 files under `references/`, and `lessons.md` is only 33 lines, but every line is a real failure:

| The pitfall | The fix |
| --- | --- |
| Callout boxes pile up on the panel | Reflow every frame: project the anchor, sort by x, split into two columns, push apart with fixed spacing |
| The model is hidden behind the side panel | Use `camera.setViewOffset` to center it into the "free area", with distance computed from the free area, not from the window |
| Parts run off screen at the end of travel | `view.box` must cover the **full travel**, and you must look at screenshots of **both ends** of the travel, not just the start |
| Clicking "previous step" backwards jumps 540 degrees ahead | `jumpTo(target, dir)` must take a direction parameter |
| Particles scramble while paused and flow backwards while dragging | Advance particles by **how much `theta` moved**, not by wall-clock time |
| Dark parts turn into black holes | Never darker than `#8f98a7` on white paper |
| The spark disappears on white paper | Use normal blending instead of additive blending |
| The fountain label cannot be tapped on a phone | Scroll the element into the viewport before interacting |
| rAF freezes under the virtual clock | Polling must use `polling=100` and cannot wait for rAF |

**Each of these 9 items is backed by "built it, found it wrong, came back and fixed it".** That is more useful than any tutorial.

---

## Part 4: A complete tutorial, running one from zero

### 4.1 Installation

**Method one: one line (requires Node 22.20+)**

```bash
npx skills add Moh4696/inkworks-skill
```

After installing, **open a new agent session**.

**Method two: without Node**

```bash
curl -fsSL https://raw.githubusercontent.com/Moh4696/inkworks-skill/main/install.sh | bash
```

It clones the repository into `~/.inkworks-skill`, then symlinks it into every agent it can find. Run it again to update, `--uninstall` to remove.

**Method three: Claude Code / Codex plugin**

```bash
/plugin marketplace add Moh4696/inkworks-skill
/plugin install inkworks-skill@inkworks-skill
```

```bash
codex plugin marketplace add Moh4696/inkworks-skill
codex plugin add inkworks-skill@inkworks-skill
```

### 4.2 Environment setup

**To run the web page itself**: a browser plus Python 3. That is all.

```bash
python3 kit/serve.py 9081
# http://localhost:9081/?m=engine
# http://localhost:9081/?m=pump&layout=sheet
# http://localhost:9081/?m=starter
```

**To run the toolchain** (screenshots, recording, smoke tests):

```bash
pip install -r requirements.txt
python -m playwright install webkit
```

`requirements.txt` holds only three things: `playwright>=1.45`, `numpy>=1.24`, `scipy>=1.10`. Recording clips also needs ffmpeg.

> Note: this Skill **bundles no dependencies beyond `requirements.txt`** and needs no build step. three.js r169 is bundled inside `kit/vendor/three/`.

### 4.3 Start a new project

```bash
python3 scripts/new_project.py ~/how-a-lock-works --name lock --from starter --layout figure
```

Then:

```bash
python3 ~/how-a-lock-works/serve.py 9081
```

**There is only one file you need to change**: `js/mechanisms/lock.js`.

### 4.4 The complete steps for writing a mechanism

What the author gives in SKILL.md is an 8-step workflow, and here it is in order:

**Step 1: nail down the machine first.** Before writing any code, settle six things:

| What to decide | Example (the pump) |
| --- | --- |
| What it is | A bicycle floor pump |
| Who it is for | People who want to understand why the pump stops pumping |
| **What single variable drives it** | Handle travel (`theta` = 0 to 360 degrees) |
| How many repeating units | 1 (the engine has 4 cylinders) |
| How many phases in one cycle | 3 (intake / squeeze / delivery) |
| What the reader can control | Pumping speed |

The author adds one specific line:

> "If the user has reference material, ask what it looks like first, so that the page can be clearly different from it."

**Step 2: write the kinematics.** Only closed-form functions of the angle: position, valve lift, pressure, volume. State with accumulative properties (tyre pressure, heat) goes into `state.mech` and **is advanced only when the angle advances**.

**Step 3: assemble the parts.** Use `kit.part()` for solids, `kit.ghost()` for hidden-line shells, `M.glass` for transparent tubing, `kit.stream()` for fluid. Strictly follow the material table in `references/look.md`.

**Step 4: write the copy.** For each phase: one large heading plus a one-word nickname plus two or three plain sentences explaining what is moving, what it does to the fluid or the load, and why it matters. 8 to 14 labels, 3 to 5 live readings.

The author's copy requirement is very concrete:

> "Write it for a curious 14-year-old."

Plus one prohibition that runs through the whole repository: **no long dash anywhere.** I scanned the whole repository with `grep`, and there genuinely is not one.

**Step 5: compose the frame.** Set `view.target`, `view.dir`, `view.box` (**the bounding box of the full travel**), then tune `radius`, `radiusFigure`, `radiusCompact` until neither end of the travel leaves the frame.

**Step 6: check.**

```bash
python3 kit/tools/smoke.py --url "http://localhost:9081/?m=lock"
```

Only a full pass counts as passing. Then use `shoot.py` to take one screenshot at each of 1440x900, 1280x720, 390x844, in both layouts, and **look at them yourself**. The author stresses:

> "Look at both ends of the travel, not just the start."

**Step 7: record a clip (optional).**

```bash
python3 kit/tools/record.py out.mp4 \
  --plan kit/tools/clips/pump_figure.py \
  --url "http://localhost:9081/?m=pump"
```

**Step 8: add sound (optional).**

```bash
python3 kit/tools/record.py x --plan kit/tools/clips/engine_sheet.py \
  --url "http://localhost:9081/?m=engine" --dry --log out/state.json
python3 kit/tools/engine_sound.py out/state.json out/engine.mp4 out/engine-sound.mp4
```

The principle is elegant: **page state under the virtual clock is deterministic**, so the same dry run yields the exact per-frame state of the video, and the audio track is computed from that state. The engine sound's pitch follows the engine speed (`firing rate = rpm / 30 Hz`), and exhaust resonance sits at 75/155/330/720/1650/2600 Hz.

The author also advises: **after recording, look at the spectrogram with `ffmpeg ... showspectrumpic` before delivering.**

### 4.5 How to choose between the two layouts

| Layout | What is inside | Best for |
| --- | --- | --- |
| `sheet` | Drawing frame + section letters, title, phase panel (with live readings), gauge, input slider, slow-motion button, x-y cycle chart, transport buttons, title bar, draggable cycle chart | Pages the reader explores |
| `figure` | The machine alone on a rounded card, labels on both sides, unit-number labels (with dashed leader lines), a status line, a slimmed-down control bar | Embedding, posting, cutting short clips |

Both are **always available**, and you can switch with `?layout=` in the URL. The author's advice is to show both when presenting to users.

The `figure` layout's status line reads `Shown at 1/60 speed · running`. **It explicitly tells the reader "what you are seeing right now is not the real speed".** This detail is professional, because speed is the thing most often misunderstood in an explainer video.

### 4.6 Keyboard and URL quick reference

| Action | Effect |
| --- | --- |
| Space | Play / pause |
| Left and right arrow keys | Previous / next phase |
| `?m=engine` | Switch mechanism |
| `?layout=figure` | Switch layout |

The console exposes `window.__sheet`, containing `state`, `model`, `mech`, `kit`, `api`, `setFocus`, `jumpTo`, `setPlaying`, `layout`. Scripted screenshots, the recorder, and debugging all go through it.

---

## Part 5: My own test results (this is the part of the article that most deserves to be questioned, so I prove it first)

Everything above comes from reading the docs and the code. **The section below is what I ran myself.**

### 5.1 Environment and the pitfall

On this machine `pip install playwright` hit the PEP 668 externally-managed environment and refused to install. I created a venv to solve it:

```bash
python3 -m venv /tmp/inkvenv
/tmp/inkvenv/bin/pip install playwright
```

The browser version did not line up either (Playwright wanted 1255, the local cache had 1243), so I symlinked it over.

### 5.2 Smoke tests for all three mechanisms, all passed

```bash
python3 kit/tools/smoke.py --browser chromium --url "http://localhost:9081/?m=engine" --sizes 1440x900,390x844
```

Result:

```text
[sheet 1440x900]
  ok  plays
  ok  pause
  ok  next phase 0->1
  ok  prev phase goes back 1->0
  ok  phase list jump -> 3
  ok  play
  ok  input raises rate 1424.3->3525.1
  ok  speed button
  ok  focus
  ok  toggle casing
  ok  toggle flow
  ok  toggle callouts
  ok  toggle orbit
  ok  chart scrub at 0.79 of the cycle
  ok  callouts shown 12 (want 4+)
  ok  no page errors
...
all checks passed
```

The three mechanisms `engine`, `pump`, and `starter`, both layouts, multiple sizes, **all `all checks passed`**. Among them, the pump's `action 'Let air out'` button and the phase jump in the `figure` layout also passed.

### 5.3 Checking the screenshots one by one

I took 4 screenshots (engine and pump, each in both layouts) and verified them one by one with a vision model:

**The sheet layout of the engine**:

- The title "How a **car engine** turns fuel into motion", with the red italic annotation in the right position
- The phase panel on the left shows `01 Intake` / `"suck"`, with the matching four-part copy complete
- Live readings: `Crank angle: 104° of 720°`, `Intake valve: open 100%`, `Exhaust valve: shut`, `Spark: off`, `Cylinder pressure: 0.4 bar`
- Gauge: `1210 RPM`, throttle `15%`, slow motion `1/60 speed`
- All 12 numbered balloons correspond correctly: spark plug, camshaft intake valve, exhaust valve, piston, connecting rod, crankshaft, flywheel, timing belt, throttle, intake manifold, exhaust manifold
- The firing chart at the bottom: the stroke arrangement of the four cylinders **really is 1-3-4-2**

**The figure layout of the pump**:

- Status line `Shown at 1/2 speed · running`, phase chip shows `Squeeze`
- 11 numbered labels: handle, piston rod, cylinder body, cup seal, air inlet, check valve, hose, pressure gauge, French valve, tyre, foot pedal
- The bottom control bar: transport buttons, speed `1/4` `1/2` `1x`, a `Pumping speed` slider, the reading `48/min`, a `Let air out` button, and `Drag to orbit`

### 5.4 Clip recording also ran through

```bash
python3 kit/tools/record.py /tmp/inkclip --plan kit/tools/clips/pump_figure.py \
  --url "http://localhost:9081/?m=pump" --frames-every 30
```

Output:

```text
plan: 44.4s, 2665 frames
   40.0s  2400 frames  (261s real)  rate 82 focus 1 slow 4 playing true
wrote /tmp/inkclip2: 2666 frames, 44.43s
no page errors
```

**Frame-exact, reproducible, no page errors.** The virtual clock design really does work.

### 5.5 The official CI is green, but running check.mjs locally is red, and this needs to be spelled out

The first time I ran `node tests/check.mjs` I got `not ok - 8 problem(s)`, with all 8 JS files reporting ESM parse errors.

**This is not a bug in the repository, it is my local environment.** My `/tmp/package.json` carried `"type": "commonjs"`, which Node's upward lookup rule picked up.

I reran it in a clean directory (`~/inkclean`):

```text
ok - 1 skills load, 5 manifests agree, 16 scripts parse
```

**exit 0, everything passed.** Both runs of the official GitHub Actions workflow are also `success`. So the repository itself is fine.

This episode is actually educational: **the same check script is red in a contaminated directory and green in a clean one.** If your team has CI gates, make sure the gates run in a clean environment.

### 5.6 Two real small flaws I found in my own testing

No praise, no spin:

1. **In the figure layout of the pump, the leader line on the "air inlet" label is very long**, and the point it lands on is on the right side of the frame, a bit far from the pump body, so the reader has to pause to work out which tube it connects to.
2. **Light small text is too faint in some panels** (such as the small `SHOW` heading, or the `48/min` reading at the bottom), which is a bit hard to read on a low-brightness screen.

Neither affects functionality. Both fall into the "usable but could be better" bucket.

---

## Part 6: Judgment for the boss, what to copy and what not to copy

### Three things worth copying

**First, the "one driver variable" idea applies to any AI workflow in your company.**

It does not have to be 3D. Your quoting system, your ad buying system, your customer service agent, your reporting system, as long as there are "multiple data sources describing the same thing", you should ask: **can it converge on a single source of truth, with every other view being a pure function of it?**

What you probably have today is not "AI cannot do it", it is "after AI does it you have no idea whether it actually finished". And this project's answer is: **make state assertable.**

**Second, "phases are functions, not constants" is a general principle on the content side.**

Your product description pages, your sales scripts, your onboarding flow, anywhere a number or a step is hard-coded should be changed to compute from actual state. Hard-coded things always get slapped in the face by reality.

**Third, the section "what I actually tested" is worth more than the technology.**

Notice that I used three things that are not in `README.md`: the one-by-one screenshot check, the episode of green CI but red locally, and the two real flaws. **An article that only restates the README has no value, an article that tells you "I ran it myself, here is the result, here are the pitfalls" does.**

Incidentally, the author publishes how he did it in `PROMPT.md`: Claude Opus 5.5 in Claude Code, built from zero in two days, with the full reproduction prompt released. **This is the most worth-learning working style in AI projects right now: open-source the prompt and the process together so others can reproduce it directly.**

### Three things not to copy

**First, do not copy its scale.** It has only 2,699 lines of code, 3.5 MB, and two commits (one author). That is **tiny**. Do not be intimidated by "572 stars", and do not treat it as a big project. It is small, so you can read it, so you can copy it.

**Second, do not buy it as a "3D modeling tool".** It does not generate models, does not do texture maps, does not do character animation. If what you need is a 3D product showcase, this project will not help. **Its value is in "explaining a mechanism clearly", not in "making pretty 3D".**

**Third, do not expect one-click output.** Clip recording is an optional step, it needs Playwright plus ffmpeg and a plan file, and a 44-second clip took over 4 minutes under software rendering. **It is a tool for "raising the quality of explanatory content", not a tool for "raising throughput".**

### One more warning

This project **has only 2 commits, 0 issues, a single author, and has been live for less than a week** (the repository was created on 2026-11-25 and the last push was the same day).

That is not to say it is bad, **it is to say it has not yet been tested by time.** The 572 stars accumulated in four days (like chaojifeng's 111 stars, this community spreads fast).

**What you should copy is its thinking, not depend on its code.** Thinking does not go out of date, code does.

---

## Part 7: Finally

What impresses me most about this project is not "it can draw an engine with three.js", it is **that it wrote "explaining it correctly" into something checkable**.

One driver angle determines everything, so dragging is precise. Phase bounds are computed, so the chart and the text never argue. The tests assert state changes, so regressions get caught. The lessons learned are in the repository, so the next person does not step on the same rake.

**It does not promise "everything it makes is right", it promises "anything it gets wrong will be caught".** The gap between those two things in business terms is far larger than the gap in technical terms.

Back to the boss's perspective:

> **Whether your product can be explained clearly depends on whether you have a single source of truth.** If you do, it can be dragged, stepped through, tested, and localized to the exact step when something breaks. If you do not, every explainer video, product demo, and sales deck you make is a guess.

There is one more move by the author that you may want to copy: he put two sibling projects by the same author into the repository (`open-3d-skills` at 547 stars, `cinematic-skill` at 1127 stars), forming a product line around "3D explanation". **Going deep on one niche is worth more than doing a bit of everything.**

---

**Project address**: GitHub `Moh4696/inkworks-skill` (MIT license)

**One line for the boss**: do not rush to buy 3D tools. First work out whether your product has a single source of truth. If it does, explaining it is an engineering problem. If it does not, fix that first, then talk about 3D.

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
