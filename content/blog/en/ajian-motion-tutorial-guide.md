---
title: "Beginner Tutorial: Install a Human Motion Generation Skill for Free — 200 Presets + a 6-Step BVH Checklist"
date: "2027-01-02"
description: "No motion capture, no video model: Ajian Motion generates editable human skeleton animation with code controllers — 200 presets, key-pose reconstruction, JSON/BVH export. A 6-step checklist, three workflows, and licensing pitfalls. Repo read first-hand and tested locally: stair descent, 379 frames / 6.30s / 51 joints, JSON + BVH exported."
author: "ERIC"
tags:
  - Ajian Motion
  - Character Animation
  - BVH
  - AI Skill
  - Procedural Animation
categories:
  - AI Tools
  - Tutorial
---

Conclusion first: I have **installed and tested it locally** — Skill and engine in isolated folders, one stair-descent motion generated and exported as JSON and BVH. Numbers below are labelled as local test, repo read, or author claim. Save this checklist:

![Ajian Motion cover](/images/ajian-motion-tutorial-guide/cover.jpg)

**Ajian Motion 6-step checklist**
1. Browse first: 48 featured examples in the offline viewer — 08 coordinated run, 12 turn and wave, 35 seven wrist chops.
2. Pick a preset: 200 full-body motions, including 36 stairs, 37 sprint turn, 38 vault, 65 continuous parkour, each with JSON and BVH.
3. Regenerate with parameters: change seed, speed, or turn angle for a fresh take.
4. Order in one sentence: duration, which hand, how many waves, feet planted or not.
5. Reconstruct from key poses: supply 7, 13, or 21 poses and get planted-foot motion.
6. Export and check: JSON into the viewer first, BVH into your animation tool, then run the built-in checker.

## What it is

Ajian Motion is an open-source procedural human animation engine, created 2026-12-24; at read time it had 1,252 stars, 137 forks, MIT license, version 6.5. Code controllers compute skeleton motion and export 51 joints as JSON or BVH for any compatible humanoid rig. My take: video models output pixels — change one frame, regenerate everything. This outputs skeleton data you can retune and keep editing in Blender or Unity.

![Key poses to full motion](/images/ajian-motion-tutorial-guide/workflow.jpg)

## Three workflows

Use presets as-is; generate parametrically (walk/run/sprint along a curve, timed gesture events); or reconstruct from key poses with a model trained on synthetic trajectories. On-demand actions include suitcase, bucket, crate, and shovel, with weight and fill controls.

## Environment and licensing

Python 3.10 or 3.11 with NumPy and SciPy; pose reconstruction also needs Node.js. The engine and generated motion data are MIT. But the demo character Ajian AC02 carries separate non-commercial terms — for commercial work, retarget onto a character you can license. Limits, per the author (the flat-ground checker caveat I hit in my own test, below): motion data only, no lip sync or facial performance, object contact may need manual fixes, VRM transfer is experimental.

## I ran one for real: stair descent, 379 frames

Install scope: Skill in the local Skill folder, engine isolated at about 92MB; the bulky preset asset pack and the demo character were not installed. Pre-install scan found no hardcoded secrets, data exfiltration, or dangerous script patterns. Test: stairFlow preset, arms relaxed, fresh seed 731 — step 3 of the checklist in practice. Result: 379 frames, 6.30 seconds, 60fps, 51 joints; JSON 709KB and BVH 573KB both exported. I rendered the skeleton to a 720x720 preview and checked frame by frame: gait and weight shift are coherent, no twitching or joint flips.

![Stair-descent skeleton preview frames: 379 frames, 51 joints](/images/ajian-motion-tutorial-guide/test-contact.png)

The built-in checker was not all green: pop, fingers, fall, load, and grip passed; two warnings. At 3.77s the right heel slides 23.4cm — a real issue to fix with foot locking near that frame. The feet sitting 112.2cm below y=0 is a flat-ground assumption false alarm on stairs, as the author documents. My take: generate, check, locate the problem frame, retune, re-export — the loop closes, and that is what makes it production-usable.

![Export skeleton data](/images/ajian-motion-tutorial-guide/export.jpg)

## Try it now

Analyse and install https://github.com/Ajian-Motion/ajian-motion

Source: https://github.com/Ajian-Motion/ajian-motion (read first-hand; local test data above).
