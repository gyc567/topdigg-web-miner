---
title: 'AI Eats the Execution Layer of 3D Modeling; What Is Left Is Validation'
date: "2026-12-23"
description: 'Bob is a 3D modeling and rendering engine built for AI agents: a single 1.16MB static binary, zero dependencies, millisecond modeling, and 3284 stars within 5 days of launch. The valuable part is not the speed — it is that Bob turns "is the geometry right" into a receipt an agent can read. Starting from the source code, the benchmark methodology, and the known limitations, this piece breaks down how AI agents are eating the execution layer of 3D modeling, and which slot a business owner should use it in.'
author: "ERIC"
tags:
  - Bob
  - AI Agent
  - 3D Modeling
  - Open Source
  - Rattle
  - Blender
  - Embodied AI
categories:
  - Deep Dive
  - AI Agent
  - Open Source
  - 3D Modeling
keywords:
  - Bob 3D Engine
  - AI Agent 3D Modeling
  - Rattle Language
  - Sculta
  - Blender Alternative
  - Watertight Mesh
  - Procedural Modeling
  - CPU Path Tracer
---

# AI Eats the Execution Layer of 3D Modeling; What Is Left Is Validation

## The Conclusion First

The execution layer of 3D modeling — the "professional craft" of it — is being taken over by AI. There is already an open-source example at 1.16MB: Bob, a modeling and rendering engine designed specifically for AI agents, picked up 3284 stars in 5 days and models in a matter of milliseconds.

But it is not a Blender replacement: it only runs natively on x86-64 Linux and cannot read .blend files.

The second design decision is the one worth copying for your own stack: turning "is this geometry actually right?" into a receipt an agent can read.

## 1. What It Actually Does

Bob is written in a language called Rattle. Its core is CSG boolean operations (BSP trees) plus vertex welding and T-junction repair — all so that the result is always a closed manifold.

**Measured data (the benchmark that ships with the repo, bob 1.1.1 / sculta 0.4.8-dev / Blender 4.0.2, 2026-12-22, a shared 4-core machine)**

| Metric | Bob | Sculta | Blender |
| --- | --- | --- | --- |
| Full run (startup, modeling, save GLB) | 3.36 ms | 6.16 ms | 644 ms (192x slower) |
| Modeling step only | 1.13 ms | 2.66 ms (2.4x slower) | 30.0 ms (27x slower) |
| Peak memory | 1.93 MB | 5.88 MB | 219 MB (113x) |
| Cold startup | 1.11 ms | 1.86 ms | 424 ms |
| Binary size | 1.16 MB | 4.06 MB | 149 MB, plus 467 MB of dynamic libraries |
| Script size | 70 words | 70 words | 719 words (including the helper code it needs) |
| Closed solids | 32/32 | 32/32 | 32/32 |

**Take these numbers with a discount — the official write-up says so plainly**: the machine is shared, so absolute timings are noisy; these are Bob's own test pieces, small and fast, and Blender's startup time dominates its numbers; across the 31 parts the average is 192x and the best case 403x, but on one part (chess_pawn) Bob's modeling is actually slower than Blender's; volume match rates are Blender 29/32 and Sculta 31/32.

So the accurate way to put it is this: on the same class of small parts, Bob pushes the time cost of "modeling" down to milliseconds and, as a bonus, cuts away the fixed cost of booting a renderer. It does not make Blender faster; it makes "model first, then decide whether to render" cost essentially nothing.

## 2. The Design That's Actually Valuable: A Validation Receipt for Agents

After every part it builds, Bob hands back one line of machine-readable output:

```
- plate: F=196 WT=ok g=1 vol=2.886 bbox=[-2,-1,-0.2]..[2,1,0.2]
```

F is the face count, WT says whether the solid is closed, g is the topological genus (a cup with a handle is 1), vol is the volume, and bbox is the size. If something is missing, it reports the number of boundary edges, the number of non-manifold edges, and the coordinates of the first opening. It also calls out warnings by name, like “these two parts almost touch, the gap is 0.0055, use add() to join them or move them apart.”

Why this matters: AI writing code will catch its own mistakes, but the most common mistakes AI makes in geometry are “off by a hair and not closed” and “two parts sitting against each other without actually being joined.” Neither is visible to the naked eye in a render — a machine can judge both. Bob welds the criteria into the engine, the agent reads the receipt, fixes its own output, runs it again, and the loop closes.

And these criteria weren't written out of thin air. Bob's kernel functions carry **contracts** that the compiler **proves** at build time: the repository's kernel directory contains the full proof. The idea behind the is_closed check is this — sort the edges of each triangle so the keys are strictly increasing with no duplicates, then confirm every edge has a matching reverse edge; once the pairs line up, the solid is closed, and `bazel build //kernel` exits with code 0.

The author also wrote one bluntly honest line in the README: only the kernel part has proofs; the proofs for the rest of the code in src have not been written yet. That sentence is worth more than any marketing, because it tells you exactly where the boundary of trust lies.

## 3. What This Means for Business Owners

**First, the cost structure collapses and the variant business finally makes financial sense.** In the past, “one product, 20 color and size variants” meant scheduling and hiring contractors; now you write 20 scripts and you're done. In MCP batch mode, 20 variants burn roughly 70% fewer tokens than 20 separate calls. E-commerce product images, packaging variants, 3D print prototypes, game prototypes, embodied AI training assets — all of them live in the same slot.

So the question you should ask isn't “should I use 3D AI” but “which link in my business is geometry-dense with lots of variants?”

**Second, the scarce skill shifts from “knowing how to use Blender” to “knowing how to validate.”** Once you hand execution to agents, your team's value moves to setting the standard (what counts as acceptable), reading receipts (what WT, g, and vol actually mean), and making tradeoffs (is this variant worth rendering?). Not being able to write code is fine. Not being able to validate is how you get fooled by an agent.

**Third, this isn't exclusive to the 3D industry.** Bob lays out the structure every piece of professional software shares: a scriptable domain, plus a criteria interface an AI can read. Whoever builds the criteria interface first is the one who hands off the execution layer first. CAD, EDA, legal, and tax all follow the same script.

## 4. Walkthrough: Up and Running in a Day (with Validation)

**Environment**: The smoothest path is Linux x86-64 — a 1,163,344-byte static binary with no dynamic libraries and no data files, averaging about 1.99 MB of peak memory during modeling. On macOS and Windows, run the Linux build through Docker or WSL; on Apple Silicon you must disable Rosetta inside Docker, otherwise bevels compute wrong and cuts hang.

**Install**

```sh
curl -fsSL https://raw.githubusercontent.com/bndrwe/bob/main/tools/install.sh | sh
```

You can also download the release binary directly and verify it:

```sh
curl -LO https://github.com/bndrwe/bob/releases/latest/download/bob-linux-x86_64
curl -LO https://github.com/bndrwe/bob/releases/latest/download/SHA256SUMS
sha256sum -c SHA256SUMS && chmod +x bob-linux-x86_64
```

**Minimal example** (taken from the official spec, save it as table.pipe)

```
_leg = cyl(0.03, 0.72, z0=0)
table = box(1.2, 0.8, 0.04, z0=0.7) | bevel(vertical, 0.05, segs=6)
  | add(_leg, at=[(x,y,0) for x in (-0.5,0.5) for y in (-0.3,0.3)]) | mat("walnut")
light("area", at=(-2,-3,4), look=(0,0,0), power=600, size=1)
camera((2,-2.5,1.8), (0,0,0.4), fov=35)
```

**Validation**: `bob eval table.pipe` returns one line per part with F, WT, g, vol, and bbox, and when something is wrong it names the part at fault.

**Render and export**: `bob eval table.pipe --render table.png --out table.glb`; `--preview` only checks without rendering, and `--scene` exports all the parts instead of just the last one.

**Plug it into Claude Code or Cursor**

```sh
claude mcp add -s user bob -- python3 ~/.local/bin/bob-mcp.py
```

**The gotchas the official FAQ calls out**: the z span of cyl(1,2) is -1 to 1, not 0 to 2; a cutter must pass all the way through or it leaves a skin; two solids that only meet along a single edge don't count as closed, they have to genuinely overlap; a cavity must be cut after the handle is added; a part has only one material, and a b added in loses its material, so split different colors into two parts and export them separately; it can't read .blend, GLB, 3MF, or STEP; and GLB carries no UV, so if you need one run tools/glb_uv.py to add it.

## 5. The Gotchas You Must Know

• It is only 5 days old. The repository was created on 2026-12-18 with 988 commits, and the latest release is v1.1.1. A single author accounts for 663 of those commits; the runner-up is an AI account named claude, with 142.

• It natively supports x86-64 Linux only. The official project labels its own Metal build for Apple Silicon as unverified.

• The benchmark uses the team's own small parts on a shared machine, so Blender's startup time dominates the numbers. The speedup for the modeling step itself is only a bit over 20x.

• The formal proof covers only the kernel; the rest of the source code has none.

• Rendering is CPU path tracing: a 1280×720 still frame takes anywhere from seconds to minutes, and the per-image ceiling is 8192×4096.

## Conclusion

AI has eaten the execution layer of 3D modeling, and there is already a 1.16MB open-source sample sitting in front of you. 3284 stars in 5 days tells you the market is starving for it.

But what is genuinely valuable here is that it turned “is the geometry right?” into something a machine can judge and an agent can read. You can port that trick straight into your own business: before you hand the execution layer to AI, turn your validation criteria into a machine-readable receipt.

Let me ask you one question: if your team starts having agents draft solutions tomorrow, can you write down your validation criteria right now? Only if you can write them down do you dare let go. If you can't, the harder your agent works, the more it gets wrong.

More concretely: which link in your business is “geometry-dense with lots of variants”? You can recompute the cost of that link today.

*This article is compiled from the source code, official benchmark files, and the official FAQ of the Bob open-source repository (2026-12-22 v1.1.1). The Chinese translation of the documentation bundled with the repository has also been published on this site.*
