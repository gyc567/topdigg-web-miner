---
title: "One Character Illustration to a Movable 3D Character: Run This 7-Point Checklist Before Modeling"
date: "2027-01-01"
description: "After actually installing the character-3d skill and verifying Blender with a real render, here is the 7-point pre-modeling checklist: lock the front reference, add three views, proportions before detail, per-part comparison, clipping checks, and no rigging until the static model passes."
author: "ERIC"
tags:
  - character-3d
  - Blender
  - 3D modeling
  - illustration to 3D
  - AI tools
  - rigging
categories:
  - AI Tools
  - 3D Modeling
---

![One character illustration to a movable 3D character: the 7-point pre-modeling checklist](/images/character-3d-checklist/cover.jpg)

First, let me be clear about how far my hands-on test actually went, so there is no misunderstanding. On 2027-01-01 I really installed the character-3d skill on my machine, really installed Blender, and really rendered an image to verify the environment. But the character illustration has not reached me yet, so **the model has not been modeled, let alone rigged**. This is a tutorial plus a test breakdown: I verified the toolchain for you and straightened out the workflow, so you can start work with the checklist in hand. Save this copy-ready checklist first:

**7-point checklist before turning an illustration into 3D**

1. Lock a single front reference: one front image is the highest standard. Face, hairstyle, and outfit follow it; when other angles conflict with it, fix the other images, never the reference.
2. Add three views and multi-angle head references: anything the original art does not show on the side or back is an inference. List each item in an "inferred details table" and label it — never pretend the original art had it.
3. Proportions and big shapes before detail: head-to-body ratio, shoulder width, and leg length must match the original silhouette first. If the big shape is wrong, no amount of fine detail saves it.
4. Render and compare every part from multiple angles: face, hair strands, outfit, and shoes each get front/side/back renders. Overlay the original art's curves and compare silhouettes; fix deviations on the spot.
5. Check clipping and the plastic look: do clothes intersect the body, or hair intersect the shoulders? Does the material look like cheap plastic? Roughness and lighting layers are the fix.
6. No rigging until the static model passes: only after the standing pose is approved do you build bones and facial rigging. Reverse the order and rework costs double.
7. After rigging, pass a small demo first: blink, smile, and wave must all work before you talk about walking, dancing, or FBX/GLB/VRM delivery.

## The test so far: how far this machine got

No fluff, just numbers. The character-3d repository's 122 files are installed locally, hashes aligned one by one with upstream, and the security scan is clean: no hardcoded keys, no data exfiltration, no remote scripts. The tiers are also clear: the modeling, rework, and rigging methods plus scripts can be used directly; the HairMesh hair-strand tool needs Blender 5.1 or above, and the VRM plugin, Hunyuan3D, and licensed base models need separate confirmation. I have marked those as pending — I am not pretending they are already enabled.

Blender tripped me up once, and it is worth avoiding: this machine had no Blender installed, and the official download source returned 403 directly. In the end I installed version 5.3.1 from an official mirror, with the file hash matching the official checksum, in an isolated install that does not modify the system. The first thing after installing is not modeling — it is a smoke test: build a scene in headless mode and render with Cycles on CPU at low samples, 640×480, 16 samples, image out in 13.08 seconds. If the image renders, the environment works.

One deviation to state up front: EEVEE real-time rendering does not run on this machine — a graphics library is missing and the process exits immediately. So my preview route is Cycles CPU at low samples. The machine has 4 cores, 7GB of RAM, and no GPU, so rendering is expected to be slow. That means part-comparison renders later must be size-controlled and batched, not one image you wait half an hour for. If your machine has a discrete GPU, skip this part.

## What problem this method actually solves

Many people think illustration-to-3D means "one-click generation." After reading this skill's manual, my judgment is the opposite: it solves "how to review and fix after generation." There are plenty of one-click image-to-3D tools, and their models look right from the front, collapse from the side, invent the back, melt hair into a blob, and clip clothes through the body — rig them and they break the moment they move. character-3d positions itself as a modeling guidebook plus scripts for an agent, building an **editable** anime-style character in Blender. Editable is the key word: parts separated, proportions adjustable, materials changeable, and at the end it can be rigged for bones and expressions and exported as FBX, GLB, or VRM for other engines.

I sum up its methodology in four sentences. First, a single front reference. When the original art has only one front view, defend that one image; the side and back you fill in are inferences, clearly labeled, and during review you must not use inferred images as the standard to "correct" the front. Second, overlay the original curves on the grey model. Model the grey blockout first, overlay the original silhouette curves on the render, and see exactly where it bulges or caves in — no guessing by feel. Third, no rigging until the static model passes. A model that looks bad standing still only looks worse moving on bones. Fourth, show key images promptly. Render multi-angle views as each part is finished, instead of discovering the face is wrong only after everything is done.

This is the same rule I use for video: key poses get still-frame review first; if a still frame does not read, motion will not save it. Modeling is no different.

![From illustration to grey model to rigging: three stages, rigging only after the static model passes](/images/character-3d-checklist/workflow.jpg)

## Do it step by step: the full workflow

Step 1: prepare the illustration. A full-body front view is best; include side and back views if you have them. If not, add the three views per checklist item 2 and tabulate the inferred details: how the hair is gathered at the back, whether the outfit has a pattern on the back, how high the heels are. Anything the original art does not say must be written down as an inference and confirmed by the character's owner — do not decide it yourself.

Step 2: set up the environment. Blender 5.1 or above, Python 3.10 or above. Run a smoke render right after installing; do not discover the renderer will not start halfway through modeling. If the official source will not download, use an official mirror and verify the hash — I already stepped on that rake for you.

Step 3: proportions, big shapes, and the grey model. Align head-to-body ratio, shoulder width, waistline, and leg length with the original art; at the grey-model stage look only at silhouette, not materials. Overlay the original curves and fix however much the silhouette is off.

Step 4: model and review part by part. Suggested order: face, hairstyle and hair strands, outfit, accessories and shoes. As each part finishes, render front, side, and back, compare the silhouette against the original, and check three things: are the proportions right, is there any clipping, and does the material look plastic? Hair strands are the easiest place to fail — helmet blob or distinct strands comes down to patience at this step.

![Per-part review: hairstyle, face, outfit, and shoes checked separately for proportions and clipping](/images/character-3d-checklist/parts-check.jpg)

Step 5: static review. Render the full standing figure from multiple angles and place it side by side with the original. Only when face, hairstyle, outfit, and character features all match do you move on. If they do not, go back and fix parts — do not expect rigging and animation to hide flaws.

Step 6: bone and facial rigging. Once rigged, run the small demo first: blink, smile, wave. The three motions test eyelids, mouth corners, and shoulder/arm joints respectively; only after they pass do you attempt complex motion. Finally export FBX, GLB, or VRM and deliver the complete Blender project file, with parts and materials editable — not a dead lump of mesh.

## Costs and limits, stated like an owner

The cost of this route is not money, it is time. The skill itself is open source under MPL-2.0, Blender is free, and running locally costs zero compute money. But per-part render comparison is slow work: on a machine without a GPU, every preview image takes waiting, and more parts and angles mean more waiting. A discrete GPU makes it an order of magnitude faster. If you want fully automatic one-click models, this is not for you; if you want a character that stays usable long-term — editable, riggable, engine-ready — this review discipline is exactly where the value is.

Two honest reminders. First, the information ceiling of a single illustration: the back is always an inference. However reasonable, it is not the original art; label it on delivery and have the rights holder confirm before commercial use. Second, the gated parts are not enabled on my side yet: HairMesh, the VRM plugin, Hunyuan3D and the like will be verified one by one when real modeling actually needs them. No blowing smoke in advance.

## One line to get started right now

If you want to try it, give your agent this one line and it will audit, install, and configure the environment itself:

```
Analyze and install https://github.com/CheshireMew/character-3d
```

After installing, verify two things: run a Blender smoke render to confirm the environment works, and send it your illustration — have it lock the front reference, add the three views, and list the inferred-details table for your confirmation before any modeling starts. Save the 7-point checklist at the top and tick each item before modeling; it will save you many rework detours.

This is the first part of my "illustration to 3D, hands-on" series: the toolchain is verified. In the next part, once the illustration arrives, I will model for real and publish each part's comparison renders, the rework process, and the hours it takes.

Originally published on X: https://x.com/i/article/2138767673924239361
