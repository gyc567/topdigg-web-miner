---
title: "Beginner-Friendly Guide | Install an X Skill for Free: Snail Fengmian's 5 Modes and 154 Styles"
date: "2027-01-01"
description: "Snail Fengmian (snail-fengmian) is a cover-design skill for AI assistants: 5 modes control structure, 154 styles control the look. This guide gives a copy-ready 5-step checklist, the Mode 4 concept-poster workflow, and my local adaptations."
author: "ERIC"
tags:
  - snail-fengmian
  - Snail Fengmian
  - Cover Design
  - AI Skill
  - Concept Poster
categories:
  - AI Tools
  - Skill Tutorials
---

Bottom line first: a bad cover is usually not a taste problem — it is a missing workflow. I recently upgraded my article header images from "big text plus a bullet list" to designed posters, and the tool behind it is a skill I just installed: snail-fengmian (Snail Fengmian). It sums up its own positioning in one line: video covers grow out of the video itself, article covers grow out of the core metaphor, and photo covers turn your photo into a magazine.

![Snail Fengmian cover image](/images/snail-fengmian-skill-guide/cover.jpg)

Here is the save-worthy part up front: a "Snail Fengmian 5-step starter checklist" you can copy and use as-is. The reasoning comes after.

## Copy This First: The 5-Step Starter Checklist

1. Pick the mode first: on-camera explainers use Mode 1, On-Camera · Real Object; science collages use Mode 2, No Person · Collage; a physical metaphor you can act out uses Mode 3, No Person · Real Object; articles and long-form posts use Mode 4, No Person · Concept Poster; turning a photo into a magazine uses Mode 5, Photo · Magazine Album.
2. Then pick a style: you do not need to browse all 154 styles — the skill only recommends 3 for you to choose from. That is 24 quick-pick video styles, 31 concept-poster sets, and 99 numbered photo-magazine styles. Pick one; do not mix and match.
3. Distill a single metaphor: one article, one visual subject, one core metaphor. For example, "19 tools merged into one program" becomes a 19→1 visual — the topic reads at first glance, the metaphor at second glance.
4. Split the title into three layers: Layer A is a short, punchy main title, Layer B carries the full meaning, and Layer C is an optional minimal subtitle. Even a long title will not blow up the frame.
5. Verify before delivering: check every character of the title visually, then shrink it to 25% and look at the thumbnail. It passes only if the title and metaphor are recognizable at a glance on a phone.

Installing it takes one sentence. Send this to your AI assistant: Analyze and install https://github.com/snailzsh/snail-fengmian

![Experiment comparison: the old text-only header versus the new Snail Fengmian method](/images/snail-fengmian-skill-guide/experiment-compare.jpg)

The image above is my hands-on comparison from 2026-12-31: on the left, the old text-only checklist header; on the right, the "19→1" black-and-red silhouette version made with its Mode 4 methodology. The point is visible at a glance, and the whitespace breathes. One disclosure on scope: I have installed this skill in isolation and run methodology experiments with it, but I have not yet actually run its image-generation route (the reason is below), and the feature numbers come from the repository and the skill files themselves.

## What It Actually Is: 5 Modes Control Structure

A quick glossary for beginners: a skill is a fixed workflow you install into an AI assistant. Once installed, you say one sentence and it works through the process — no re-teaching it every time.

Snail Fengmian splits covers into 5 modes: modes control structure, styles control the look. Mode 1, On-Camera · Real Object, is for talking-head and on-camera explainer videos, pulling real frames from the video itself. Mode 2, No Person · Collage, is for science explainers and news breakdowns with lots of material that need feed-stopping impact. Mode 3, No Person · Real Object, is for when you have a physical metaphor you can stage. Mode 4, No Person · Concept Poster, covers WeChat articles, X long-form posts, and Xiaohongshu how-to posts — it is my current workhorse. Mode 5, Photo · Magazine Album, turns photos of people, landscapes, pets, or products into magazine covers while preserving the subject's features instead of swapping the subject out.

The style library totals 154: 24 quick-pick video styles, 31 concept-poster sets, and 99 numbered photo-magazine styles. The key design choice is "always recommend only 3" — too many options is the same as no choice. It filters down to 3 based on your video type and platform, and only proceeds after you nod. I strongly agree with this: half a tool's value is subtracting choices for you.

![Repository example: the concept-poster style wall](/images/snail-fengmian-skill-guide/editorial-wall.jpg)

Above is the concept-poster style wall that ships with the repository — all 31 sets at a glance.

## Mode 4 Concept Poster: The Right Way to Do Article Covers

If you write articles, Mode 4 is the one to study. Its workflow starts by distilling derived fields from the full text: the original title, a 1–2 sentence topic summary, a single visual subject, the core visual metaphor, audience and emotion, and banned elements. Pasting the article body straight into an image prompt is forbidden, and the cover's small text must not be stuffed with body copy either.

The three-layer title is its most practical trick. A long title placed directly on a cover inevitably turns into a cramped blob; split it and everything loosens up. Layer A is a few words of punchy main title, Layer B completes the full meaning, and Layer C is an optional minimal subtitle. In this very article, "Snail Fengmian, 154 styles" on the header image is Layer A, and "5 modes explained in one go" at the bottom is Layer C.

A few hard rules read like scar tissue from real failures: glyphs must stay complete, and people or subjects must not cover key strokes of the title; decorative elements are capped at 5, avoiding that PowerPoint feel and clickbait-account flavor; every platform aspect ratio gets its own independent layout — never crop, stretch, or pad one image to fit another. And factual claims must not overreach: anything unverified gets a question mark.

## My Local Adaptations: 16:9 Locked In, Image Generation Kept Off

This part is my own addition, kept separate from the original repository. The upstream repo maps X long-form header images to an ultra-wide 21:9, but my rule is 16:9, so I hard-coded the local adaptation at install time: X long-form headers are always composed independently at 16:9, never cropped to fit.

The second adaptation matters more: the image-generation route stays off for now (gated). It has two ways to produce images — the host's built-in image tool, or a script calling the Codex CLI — and both involve spending quota and sending material out, so the first real use needs separate confirmation. My default play right now is therefore: use its Mode 4 methodology to pick the style, fix the metaphor, and split the title into three layers, then render the artwork with local code. Chinese text stays character-perfect, free, and never garbled. When I need real texture — paper-cut or photographic styles — I will switch the image-generation route on then.

This article's header image is a product of that new play: generate the artwork first, overlay the title and subtitle locally for character-level accuracy, then pass the 25% thumbnail check.

## My Take

My judgment, stated plainly. First, what makes this skill valuable is not the 154 styles — it is the workflow: pick a mode, get only 3 style recommendations, one metaphor, a three-layer title, and dual verification by character check plus thumbnail. Styles go out of fashion; workflows do not. Second, it is friendlier to article writers than to video creators: Mode 4's derived fields and three-layer title drop straight into any long-form piece. Third, keep the boundaries clear: it does not publish for you, and the cover and the published copy must stay on the same version; on-camera mode sends your portrait out, and image generation spends quota — all of that should be said out loud before you start. The repository is still new, and its MIT license makes it safe to use, but do not expect it to pick your topics for you — whether the metaphor is any good is still the author's own craft.

## Final Action

Screenshot the 5-step starter checklist at the top and save it. If you want to install it, send your AI assistant this one sentence: Analyze and install https://github.com/snailzsh/snail-fengmian . Once installed, try Mode 4 on your most recent article first: distill one metaphor, split the title into three layers, shrink it to 25%, and see if you can still recognize it.

---

Originally published on X: https://x.com/i/article/2138768241564504064
