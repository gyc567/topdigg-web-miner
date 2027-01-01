---
title: "OpenFilm Hands-On: A 6-Second Clip Rendered in 28 Seconds, Plus a 7-Item Pre-Flight Checklist"
date: "2027-01-01"
description: "OpenFilm is not a video generation model but an editor and project format that lets AI and humans edit the same project. I tested pinned version 0.6.1 locally, rendered a 6-second clip, and compiled a 7-item checklist plus a minimal project template."
author: "ERIC"
tags:
  - OpenFilm
  - AI Video Production
  - Code Animation
  - Open Source Tools
categories:
  - AI Tools
  - Video Production
---

![](/images/openfilm-review/cover.jpg)

Results first, no detours. On 2027-01-01 I actually installed OpenFilm on this machine (npm, pinned at 0.6.1, installed in 50 seconds), actually wrote a minimal project, and actually rendered a 6-second, 1920×1080, 30 fps MP4: rendering took 28 seconds, on a machine with no GPU, drawn entirely by the CPU. The local route is free end to end and needs no API key at all.

This post gives you three things you can copy directly: a 7-item pre-flight checklist, the complete file layout of a minimal project, and the pitfalls I hit while testing. Screenshot the checklist first:

**OpenFilm pre-flight checklist (7 items)**

1. Know what it is first: not a video generation model, but "Agent + editor + project format". Frames are drawn by code, not rolled by a model.
2. Pin the version: the official recommendation is to pull the latest via npx; my advice is to pin an exact version and audit before upgrading — don't let the tool update itself.
3. A film is just a folder: film.html is the timeline, each shot is a web page, assets go in assets/. The project can live in Git, be copied, and be backed up.
4. One rule for shot pages: the frame depends only on time t. The same second always draws the same frame — no self-playing animations, no fudging with random numbers.
5. Check before you render: run the format check first, render only after it passes. The check takes 0.8 seconds; re-rendering after a bad frame costs minutes.
6. Leave connectors off for now: it ships a directory of roughly 191 plugins, and fal, ElevenLabs, Doubao and the like all need keys and cost money. The local route doesn't need them, so keep them off.
7. Never overwrite human edits: timeline adjustments made in the editor live in overrides. Before changing files, the agent should read the current version and only touch what it means to change.

## What problem does it actually solve?

Anyone making AI video knows this pain: with an agent-generated clip, moving a subtitle or shifting the pacing by half a second means either regenerating the whole thing (another roll of the dice, with a different result) or rebuilding it from scratch in editing software. Generation and editing are two separate systems, glued together by exported files.

OpenFilm's idea is to tear down that wall. A film is a folder: film.html defines the timeline — which track holds which clip, where it starts, and which segment is used; each shot is a web page whose code has a frame(t) function — pass in a second, and it draws that second's frame. The AI edits code, the human drags the timeline in the Studio editor, and both are editing the same files. Adjustments the human makes in the editor are recorded in overrides and won't be wiped out by the AI's next round of changes.

This doesn't overlap with tools I've tested before. HyperFrames is a motion renderer that solves "code to MP4"; tools like explainer-video are production pipelines that solve "one-click finished video"; OpenFilm solves "humans and AI editing the same project". In owner terms: what it sells is not generation capability, it's revision cost. Revise a film ten times and the tenth version is still the same film — no re-rolling.

![Humans and AI editing the same files](/images/openfilm-review/img1.jpg)

## What I tested — the numbers are all here

Installation: npm pinned at 0.6.1, isolated install with --ignore-scripts, 50 seconds, 293MB on disk. One pitfall up front: the repository says version 0.6.4, but npm's latest published version is only 0.6.1, so installing the version named in the repo fails outright. Before pinning, check what the registry actually has.

One environment-check command told the whole story: Node v24.22.1 and ffmpeg 9.1 are present; the browser is Chromium but there's no GPU, so it falls back to SwiftShader software rendering — it even warned "no graphics chip, viewing and rendering will both be slow". That warning is real, and the render time below is the evidence.

My sample project was just two files. film.html is a dozen-odd lines: it declares a 1920×1080 canvas, puts one shot page on one track, and trims it from 0 to 6 seconds. In the shot page, frame(t) does three things: the title fades in and rises within 1.2 seconds, the subtitle appears after 0.8 seconds, and a fluorescent-green dot orbits an ellipse. Everything is computed from t — no timers, no animation loops.

The format check passed in 0.8 seconds. Rendering 180 frames took 28 seconds, averaging 0.16 seconds per frame. I verified the output with ffprobe: h264, 1920×1080, 30 fps, exactly 6.000 seconds, and spot-checked frames showed the title and dot in the right places. At this speed on a GPU-less machine, a 60-second film renders in about 5 minutes, which is acceptable; a discrete GPU would be much faster (that's an inference — I didn't test it).

I also checked the security surface: scanning the installed copy found no hard-coded secrets and no remote-script piping; subprocess calls are the normal kind that invoke ffmpeg and the browser. On startup it checks npm once for the latest version and fails silently — for sensitive projects, just run it offline. Connectors, publishing, community sharing, and remotely pulling skills all stayed off and unused; I'll confirm costs and data egress item by item before first real use.

![6-second sample rendered in 28 seconds](/images/openfilm-review/img2.jpg)

## The minimal project, copy-ready

To try it yourself, write the files like this. Create a folder, then film.html:

```html
<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1920, height=1080">
</head>
<body>
<section>
<iframe src="title.html#t=0,6"></iframe>
</section>
</body>
</html>
```

The section is a track, the iframe is a clip, and #t=0,6 is the trimmed range in seconds. The skeleton of the shot page, title.html:

```html
<script type="module">
window.film = {
  duration: 6,
  frame(t) {
    // Compute the frame from t only: position, opacity and color are all functions of t
  }
};
</script>
```

Then two commands: first `openfilm film look --check` to validate the format, then `openfilm film render --fps 30` to produce the film — the MP4 lands in the project folder. To see what a given second looks like, `openfilm film look` plus a timestamp outputs that frame directly, no full render needed.

A few lessons from testing: first, one shot per page — don't cram five scenes into one page, because splitting them lets you trim and swap shots individually; second, audio doesn't go in shot pages — voiceover and music are audio clips in film.html, aligned to each shot's start; third, vertical video doesn't mean rebuilding the project — add a 9:16 timeline alongside the landscape one and share the assets.

## Costs and shortcomings, in owner terms

The money math is simple: MIT open source, the local route costs nothing, no key required. The cost is hardware and time: rendering without a GPU is slow, and with complex visuals (3D, particles) the per-frame cost climbs — a 60-second film could go from 5 minutes to half an hour. That's my extrapolation from per-frame timing; I didn't test complex scenes. First run downloads roughly 100MB of Chromium; my machine already had it cached so it didn't trigger — budget that download on a fresh machine.

Shortcomings, stated plainly. First, it doesn't generate assets: frames are either drawn by code or fed in as images and video. AI-generated shots require enabling connectors to fal, Doubao and similar — that's the paid route, which I didn't enable or test this time. Second, I didn't test the Studio editor — this machine has no graphical interface, so human-AI co-editing is verified only at the file level; how the editor feels will have to wait until I run it on my Mac. Third, the version is early, 0.6.x, and repo-versus-npm version mismatches will happen again — pinning versions is a survival habit.

Who it's for: code animation, data-visualization shorts, product demos, and team films that need repeated revisions. Who it's not for: anyone wanting one sentence to generate live-action video — that's a generation model's job; don't force this tool into it.

## One line to get started right now

Drop this line to your agent and it will audit, pin-install, and verify with a sample render on its own:

> Analyze and install https://github.com/openfilm/openfilm

After installing, do two things first: run `openfilm doctor` to see what it reports missing, and render a 6-second sample from the minimal project above, timed. Once both pass, migrate your real shot pages in. Screenshot the 7-item checklist at the top and tick each item before you start.

This is my "AI video tool hands-on" series: the last episode covered code animation, and this one adds human-AI co-editing with OpenFilm. Next episode I plan to open the Studio editor on my Mac and actually revise a film to verify whether overrides really survive, then publish the process.

Originally published on X: https://x.com/i/article/2138768173662978048
