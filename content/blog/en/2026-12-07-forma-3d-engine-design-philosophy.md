---
title: "3D Modeling Just Got Rewritten: A 2.6 MB Pure-Rust Engine With 11,112 Stars in 11 Days"
date: "2026-12-07"
description: "wrong-nebula/forma replaces a 953 MB headless Blender stack with a 2.6 MB pure-Rust static binary and hit 11,112 GitHub stars in eleven days. This article runs the engine end to end and fact-checks three numbers the README gets wrong: the real binary is 2,671,464 bytes, not 1.7 MB; the measured MCP schema is 2,755 characters, not 900 tokens; and the forma inspect subcommand the README advertises does not exist in the current release. Then it breaks down four design decisions: semantic selectors, watertightness as a default invariant, transactional rollback, and ~100-token structured observations."
author: "瑞哥观势"
tags:
  - AI-native tooling
  - 3D modeling
  - CAD
  - Rust
  - cost reduction
categories:
  - Tech Trends
keywords:
  - "wrong-nebula forma"
  - "Forma-Pipe modeling language"
  - "pure Rust 3D engine"
  - "headless Blender alternative"
  - "MCP tool schema budget"
  - "semantic selectors"
  - "watertight manifold CSG"
  - "building tools for AI agents"
source:
  original:
    name: "瑞哥观势"
---

**Conclusion first: this is a pure Rust 3D modeling engine that open sourced just 5 days ago. A 2.6 MB static binary replaced a 953 MB headless Blender, and it hit 11112 stars in 11 days. For a business owner, the important part is not that it can do 3D. The important part is that it proves one thing: desktop software is being replaced by "one declarative instruction + an AI driving it directly", and that replacement will start spreading outward from domains like geometry where the result can be programmatically verified.**

**I actually ran it, and I also checked the README line by line, and I found three numbers that do not add up.** So this is not a translation job. It is a judgment that lets a business owner read and decide "what does this mean for me".

## I. What it is: one sentence, one script, one file

Let me be clear about what this thing can do, so the discussion later does not drift.

Forma is a headless 3D polyhedral modeling engine. Give it a text description, it computes the solid geometry, exports it as `.glb` / `.step` / `.3mf` / `.stl` / `.obj`, and renders a 4-view PNG preview plus an SVG engineering drawing with dimension annotations.

What it replaces is the path of "letting AI drive Blender with `bpy` scripts". The old approach was: install 953 MB of desktop software, let AI write a long-winded Python script, switch object mode, call the modifier stack, handle bmesh updates, and any boolean operation that fails along the way reports no error, so you only discover the mesh is already ruined when the slicer opens the file.

Forma's approach is to write one line:

```
flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))
```

Here is my actual measured run (native static binary, v0.4.5):

```
OK [25.17ms] parts=1
- flange: V=330 F=676 WT=ok NM=0 B=0 g=5 vol=2.576
  bbox=[-2.00,-1.00,-0.20]..[2.00,1.00,0.20] size=[4.00,2.00,0.40]
```

25 milliseconds, and it exported GLB, PNG and SVG at the same time. `WT=ok` means watertight, `NM=0` means zero non-manifold edges.

### Three verifiable hard facts

I downloaded the official release's Linux static binary, the npm package, and the MCP server, and tested each one item by item:

**① The binary really is small, but bigger than the README says.** The README says "~1.7–1.8 MB native / ~0.8 MB WASM". I `stat`ed the static executable unpacked from the official v0.4.5 release artifact `forma-linux-x86_64-musl.tar.gz`: **2,671,464 bytes (2.55 MiB)**. The npm package `forma-3d` unpacks to 1,313,210 bytes, of which `forma.wasm` is 1,053,118 bytes (1.00 MiB). And the GitHub repository description still says "A 1.2 MB pure-Rust rewrite". Three different numbers.

**Conclusion: the order of magnitude is real (a few hundred KB to 2.7 MB), the specific numbers are not.** Against 953 MB of Blender, a 500x-scale gap holds; but if you take "1.7 MB" into a technology-selection PPT, you will get embarrassed.

**② The speed is real, but the two environments differ by an order of magnitude.** The same script, native static binary, three runs at 25.17 ms / 29.58 ms / 29.30 ms; via WASM (`npx forma-3d`) it is 120.92 ms. The 15.3 ms in the README is the native benchmark. If your agent goes through the MCP + WASM route, the real feel is the hundred-millisecond range, not the teens.

**③ The MCP context budget is overestimated by the README.** I measured the 4 tools returned by `tools/list` (`eval` / `inspect` / `tx` / `export`), and after serialization they are **2755 characters**, roughly 690 tokens under `o200k`. And this repository's own documentation is not self-consistent: the README says 900, architecture.md says 723, llms.txt says 721, AGENTS.md says "~1,000". The measured value is closest to 721.

**Why do all three of these numbers skew "on the high side"? This is the standard disease of open source projects writing READMEs, and readers have to weigh it themselves.**

### A pitfall the README does not mention

The README repeatedly mentions the `forma inspect <mesh>` subcommand. **I ran it with the binary from the official v0.4.5 release, and it reports `ERR: unknown subcommand 'inspect'`.** The reason is clear: this feature was added in the commit of December 7 (`#150`), while v0.4.5 was released on December 4. The docs track the main branch, and the release lags three commits behind.

**This is the most common cause of "the thing I installed following the docs does not run": the docs describe the trunk, and you installed the release.** To use `inspect` right now you have to `cargo build` it yourself, or wait for the next release.

There is also a silent trap: **when exporting a multi-part assembly you must add `--scene`**, otherwise only the last modified part is exported. I hit this the first time I ran `.3mf`. stderr gave one line of `NOTE:`, but that line is in English, and the artifact file was generated as usual. **A tool that silently produces wrong results and gives you only one line of English hint will get ignored in production.**

## II. Design philosophy: this section is the part that is actually worth money

I look at this project as a sample of "how to build tools for AI". It has four decisions, and each one trades features for AI usability.

### Decision one: replace fragile integer indices with semantic selectors

The old approach was `faces[14]`. Any upstream boolean or subdivision reorders all the indices, so "change one line" becomes "silent geometric corruption".

Forma tags every face with a semantic label (`top` / `bottom` / `front` / `hole` / `bevel` / `side`), and the edge selectors are `vertical` / `top_rim` / `outer_rim` / `sharp`, resolved dynamically against the current geometry at runtime.

**The implication: AI can "chamfer all the vertical edges" without knowing how many vertices the boolean operations produced.** This is not a geometry engine feature. This is interface design for an executor that has no hands, no eyes and no feedback loop.

### Decision two: watertightness is a default invariant, not a post-hoc check

After every evaluation it runs a half-edge sort plus Union-Find and verifies: closed and watertight (`boundary_edges == 0`), zero non-manifold edges, consistent winding, finite vertex coordinates, non-degenerate volume.

**If any one of them fails, the engine refuses to export and rolls back, with exit code 3.** I deliberately built a bad boolean (`cut(cyl(5,1))` hollowing out the whole cube), and it errored out explicitly with the reason:

```
ERR: invariant violation on 'bad': empty result: no geometry is left
(for cut/intersect the tool contains the part, the operands do not overlap,
or what remains is thinner than the boolean tolerance) (auto-rolled back)
```

**Blocking the failure at generation time is an order of magnitude cheaper than letting people find it downstream.** This logic holds across every domain where AI generates content.

### Decision three: copy-on-write plus transactional rollback

Each named part lives behind an `Arc<PolyMesh>`; a model snapshot only clones the pointer, O(1). When the script errors out or strict validation fails, geometry and units roll back together.

**The implication: AI can safely try and fail.** Exploratory modeling inevitably produces failed booleans and over-aggressive chamfers, and without transactions there is no such thing as "let AI try a few more times".

### Decision four: return ~100 token structured observations instead of making people look at pictures

The default output is `WT=ok NM=0 B=0 g=5 vol=2.576 bbox=...` plus the semantic label distribution, plus a diff against the previous state. Not silent success, and not forcing the agent to render and decode an image on every step.

It even turns "engineering taste checks" into zero token cost: the built-in `forma lint` detects floating shells, paper-thin walls, near-miss clearances and parts interpenetrating each other, and outputs 0 extra tokens when clean. I measured it on a clean flange: `{"clean":true,"findings":[],"contacts":[]}`.

### And there is one meta rule hidden in CONTRIBUTING

It writes four constraints as **non-negotiable architectural invariants**, not performance targets:

1. The core binary stays in the MB range (no C++ geometry kernel, no GPU driver stack, zero runtime dependencies in the npm package)
2. The MCP schema stays below 800 tokens (4 tools, rare operators loaded on demand via `inspect(topic)`)
3. Watertightness is on by default, and exiting watertight must be explicitly opted into
4. Large domain pipelines (3D printing DFM, UE5) live in separate opt-in crates, contributing **zero bytes and zero tokens to the core**

**These four items are a "how to build tools for AI" checklist you can copy directly.** Especially the second one: the MCP tool schema is context you burn on every single turn of the conversation, not a one-time cost. Most people attach 20 tools to their agent and then complain about not having enough context.

## III. Detailed tutorial: from zero to your first watertight part

This is the path I actually got working, and it needs no Rust toolchain, no GPU and no Blender installation.

### Environment requirements

Node.js 18 or above. Mine is v24.19.0, verified working.

### Method A: zero install (npm + WASM)

```bash
mkdir forma-demo && cd forma-demo
npm init -y
npm install forma-3d
```

### Method B: official static binary (no Node dependency)

Take `forma-linux-x86_64-musl.tar.gz` from the release (the archive I downloaded is 1,275,097 bytes), unpack it and you get one static executable named `forma`:

```bash
tar xzf forma-linux-x86_64-musl.tar.gz
./forma --version
# forma 0.4.5
```

This binary is `static-pie linked, stripped`, does not depend on a glibc version, and can run directly in CI containers, Lambda and edge nodes.

### Minimal runnable example

Write a `flange.forma`:

```
flange = box(4, 2, 0.4)
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
section(flange, 0.0)
```

Four lines do three things: define a plate, drill a center hole and four mounting holes, and measure the area and perimeter of the z=0 section.

Run it:

```bash
./forma eval --strict --out flange.glb --render flange.png --draw flange.svg flange.forma
```

**Actual output**:

```
OK [25.17ms] parts=1
- flange: V=330 F=676 WT=ok NM=0 B=0 g=5 vol=2.576
  tags: back(2) bottom(174) front(2) left(2) right(2) side(320) top(174)
diff: +flange (vol=2.576)
query: section(flange, z=0.000): loops=6 area=6.4393 perim=21.4096
```

Three fields you have to be able to read: `g=5` is the Euler genus, the 5 through-holes correspond to a genus of 5; `loops=6` is 1 outer contour plus 5 hole boundaries; `WT=ok NM=0 B=0` proves the booleans and chamfers produced a clean solid.

### How to verify

**Do not just look at whether it says OK, look at how it says OK.** Three layers of verification:

```bash
# ① Geometric invariants (WT/NM/B)
./forma eval --strict flange.forma | head -2

# ② Craftsmanship + assembly contact relationships
./forma lint --json flange.forma
# {"clean":true,"findings":[],"contacts":[]}

# ③ Files actually landed on disk and are non-empty
ls -lh flange.glb flange.png flange.svg
```

Exit codes exist for automation: `0` success, `1` script or IO error, `2` usage error, `3` strict invariant validation failure. **`3` is designed, not a crash**, and in CI you can use it directly as a gate.

### Common errors (the ones I actually hit)

**① Multi-part export is missing things.** When the scene has two named parts:

```bash
./forma eval --strict --out assembly.glb assembly.forma
# NOTE: scene has 2 objects, but exported/rendered only the last part ('base')
# because --scene was not set. Pass --scene to export/render all 2 objects together.
```

The correct form adds `--scene`. This NOTE is in English and does not block the exit code, so **automation scripts must explicitly add `--scene`; you cannot rely on a human watching stderr.**

**② The units trap.** The default unit is meters. For solid parts you must declare units first, otherwise the slicer opens with all the dimensions wrong:

```
units("mm")
bracket = box(80, 40, 8) | cut(cyl(10, 20))
```

`.3mf` and `.step` carry units, `.glb` is uniformly scaled to meters, and `.stl` / `.obj` keep the model units.

**③ `forma inspect` does not exist in the current release.** If you want CAD facts such as "read back the planes, holes and wall thickness of a mesh", you have to wait for a new release, or compile it yourself.

**④ The boolean hollowed out the part.** Strict mode catches it and rolls back, with exit code 3, and the error message tells you whether the tool contains the part, the operands do not overlap, or the remaining wall is thinner than the boolean tolerance. **The quality of this error message is an order of magnitude better than Blender's, because it was written specifically for "a model that cannot understand its own failure".**

## IV. My own conclusions: what this means for a business owner

### Judgment one: what is really being replaced is not software, it is the ability "to use software"

From the author's own positioning, Forma makes it very clear: the constraints of desktop 3D suites and of AI coding agents are **opposite**. The former assumes a person sitting in front of a GPU viewport clicking with a mouse; the latter runs headless, and every round pays for the context window.

**So every business built on "professional software + human proficiency" has to be recalculated.** This round is not "AI helps you write code", it is "AI operates the tool directly and humans only provide intent". What replaces Blender is not one feature, it is the entire 953 MB runtime.

### Judgment two: it will spread first from domains where results can be programmatically verified

Why did something like Forma surface in 3D first, instead of in Photoshop? Because geometry has a natural acceptance criterion: closed, zero non-manifold, non-degenerate volume, correct Euler genus. **These are things a program can decide, and once decided it can still roll back.**

**This rule is extremely useful for a business owner choosing "where do we use AI first": prioritize domains where the result can be automatically accepted by a program.** Let AI write a marketing blurb and you can only rely on a human reading it; let AI generate a 3D mesh and you know within seconds whether it is garbage. In verifiable domains, the speed of AI replacement is an order of magnitude faster.

### Judgment three: for people making physical products, this is a cost collapse; for people selling design services, this is a moat collapse

The same technology means completely opposite things for two groups of people.

**If you make physical products** (industrial design outsourcing, 3D printing, small-batch manufacturing, e-commerce product images, toy figures), the marginal cost of design is collapsing. A form that used to need a modeler for a full day now takes 25 milliseconds per part, and can output `.3mf` straight to the slicer. **If your competitors have not hooked up this line yet, you have a one-quarter window.**

**If you sell design services or teach design software**, then the "knows how to use Blender" you are selling is depreciating. Clients no longer need a person to do the modeling, they need a person who can describe intent.

### Judgment four: this is the first sample of "tools born for AI", and the methodology is worth more than the tool

Forma's four design decisions (semantic selectors, default invariants, transactional rollback, ~100 token structured observations) plus the four non-negotiable architectural budgets **are a template you can carry straight onto your own toolchain.**

I compress it into four points you can use directly:

• **Use semantics, not indices, in interfaces meant for AI.** If your tool still has things like `element[42]`, AI breaks it the moment it edits.

• **Success should return verifiable observations, not a silent OK.** Error messages must be detailed enough that "AI can correct itself based on them". Forma's line "the tool contains the part / the operands do not overlap / the remaining wall is thinner than the tolerance" is the standard.

• **Failure must be rollback-able, and rollback must be the default.** Without transactions, AI does not dare try and fail, and its capability ceiling drops a tier immediately.

• **The MCP tool schema is money you spend every round.** Cut it to under 4 tools first, and load rare capabilities through on-demand topics.

### Judgment five: the traps you have to know

**① Extremely concentrated maintainership.** Out of 167 commits, the top author has 60, the second has 50 (the two identities are probably the same person), and the rest are scattered outside contributions. **11112 stars and 894 forks in 5 days but the core is a one-person project, and you have to stay clear-headed about that combination.**

**② It is too new.** The repository was created on December 2, v0.4.5 was released on December 4, and 125 issues are still open. The pretty benchmarks in the README (12 models, 9 labs, 67 paired trials, Pass@1 from 68.8% to 81.2%, 5.6x fewer tokens) are all **the project's own self-testing**, with no third-party reproduction. Numbers like "~3.49× fewer tokens" and "~77×–89× faster" in the README are fine as a direction, but not as acceptance criteria.

**③ The capability boundary has to be stated clearly.** It is a **polyhedral** modeling engine, not NURBS parametric CAD, so it cannot produce truly free-surface mechanical parts; rendering is a pure software rasterization studio preview, not product-grade PBR/EEVEE rendering; rigging, animation and texture baking are not in the core, they are covered by a few other repositories of the same author (jolteon for rendering, bonedry for rigging, hullyeah for mesh processing). The author himself classifies these as "companion apps, out of core scope".

**④ The license is GPL-3.0-or-later.** Personal use is fine, but **if you want to integrate Forma into a closed-source commercial product, or statically link its code, that is a line that needs a lawyer to review.** Commercial licensing has to be negotiated separately.

**⑤ And one business-level observation.** The author's repository matrix (forma for geometry, jolteon for rendering, bonedry for rigging, hullyeah for mesh processing, hypbr for materials) plus an `examples/goal-planner` is really doing "letting agents orchestrate across engines": an MCP tool `achieve` declares what artifacts it wants, the planner works backward to derive dependency order, and shared prerequisites run only once. **This is a bigger ambition than Forma itself: if this route works, what gets directly orchestrated by agents is not software, it is workflows.**

## V. Three things a business owner can do next week

**First: pick one step in your business where "the result can be programmatically accepted", and hand it to AI to run a closed loop.** You do not have to start with 3D. Find the most annoying, most repetitive step in your business where the output has a clear right-or-wrong standard. Design a judgment script, let AI generate, judge and roll back on failure, and one successful round is enough. **This is one level above "let AI write code", and the payoff is one level higher too.**

**Second: audit the "professional software subscriptions" you are paying for.** Ask each one: which parts of this software already have a few-hundred-KB engine that AI can drive directly? Forma's example shows that replacement happens faster than you imagine. 953 MB becomes 2.6 MB, 5 days, 11 thousand stars.

**Third: check whether your own toolchain has interfaces where "AI can only use indices, not intent".** This one is the cheapest, and also the easiest to miss.

**One last question, and it is a question I want to ask my peers:** if 3D modeling goes from "a professional skill of one person" to "one description plus 25 milliseconds", then in which industry will the next professional software rewritten this way appear? **My guess is not design. It will be those steps where "the result can be judged right or wrong by a program, and today people are still queuing up for delivery". Do you have such a step in your industry? If you do, we should talk.**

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
