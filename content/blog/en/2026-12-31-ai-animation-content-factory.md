---
title: "A 4-minute episode, two human approvals: the hard part of AI animation is not generation, it is keeping the film from drifting"
date: "2026-12-31"
description: "A public Claude Artifact, The AI Animation Content Factory, turns AI animation into a reusable production line: Claude Opus 5.6 directs, Kling 4.5 animates, and a person keeps only two approvals. From an AI Builder’s view, this article unpacks the style bible, locked character sentences, shot tables, 480p drafts, segment fixes, credit guardrails and overnight batches, and checks the production log of the example series RONIN."
author: "瑞哥观势"
tags:
  - AI animation
  - Kling 4.5
  - Higgsfield
  - Claude
  - anime-pipeline
  - content factory
  - AI Builder
categories:
  - AI Tools
keywords:
  - "AI animation content factory"
  - "Kling 4.5"
  - "Higgsfield MCP"
  - "style bible"
  - "locked character sentence"
  - "anime-pipeline"
  - "480p draft"
source:
  original:
    name: "The AI Animation Content Factory (Claude Artifact)"
    url: "https://claude.ai/artifact/LdZXU5MYi9AZzCdQZDivrR"
---

Many people making AI animation get stuck in the same place: one clip can look good, but a whole episode falls apart.

The first clip still looks like animation. By the third, a character has a different face. By the fifth, dusk has jumped to daylight. You think you are making content. You are actually quality-checking the model, rerolling one clip after another.

A public Claude Artifact titled [The AI Animation Content Factory](https://claude.ai/artifact/LdZXU5MYi9AZzCdQZDivrR) turns this into a reusable production line. The subtitle names the stack: Claude Opus 5.6, Kling 4.5 through Higgsfield, Higgsfield MCP 3.0, and Nano Banana 3. The author presents it as a complete setup guide, from zero to a finished episode of about 4 minutes.

Its most useful move is not recommending another set of models. It separates the director from the artist: **Claude decides, writes and checks. It never draws and never animates. All motion goes to Kling. A person keeps only two approvals.**

## 1. Background and source note

This source is not a GitHub repository. It is a user-published Claude Artifact. The page itself is a front-end shell; the body was retrieved by a reader. This article follows the full retrieved text, sections 0 through 29, including the method in the first half and the paste-ready working kit in the second.

Checked facts:

- The target is one finished episode of about 4 minutes. A chapter is one Kling generation, 15 to 45 seconds. An episode is about 5 to 8 chapters.
- First-time setup is estimated at 2 to 3 hours. After that, a new episode takes about 3 hours of human attention, and generation runs overnight.
- A person makes only two approvals per episode: one on the beats, one on the takes that passed QC.
- The example series is called RONIN. Section 28 gives the production log for S01E03. The credits row is redacted by the author as a placeholder.
- Unit rates in the budget sheet are also placeholders. The author says rates change and the shape does not. This article does not treat those placeholders as real prices.

## 2. The method in one sentence

The tools write and draw. You still direct. Lock style, characters and shot rhythm into files, iterate on cheap 480p drafts, repair only the bad seconds, and let the pipeline run overnight, but only after a credit limit is set.

## 3. Who decides, who executes, who accepts

| Role | What it does in the pipeline | What it does not do |
| --- | --- | --- |
| Claude Opus 5.6 | Writes the story, shot tables and video prompts, QCs contact sheets, writes fix prompts, assembles the rough cut, applies sound rules | Does not draw or animate |
| Kling 4.5 on Higgsfield | Generates every second of motion; can take a start frame and an end frame; 3 to 45 seconds per generation | Does not own the series rules |
| Higgsfield MCP 3.0 | Lets Claude launch jobs, wait, download, run ffmpeg in a sandbox, and upload frames back | Does not replace the two human approvals |
| Nano Banana 3 | Draws each character model sheet once | Is not on the Higgsfield MCP; the step runs in Gemini, then the PNG is uploaded |
| ffmpeg | Frame extraction, contact sheets, trims, splices, loudness | Run by Claude; the person does not type the commands |

Claude’s effort is split too: high for story and prompts, medium for QC and assembly, because those later steps are mechanical.

A few Kling constraints affect both cost and consistency. Aspect ratio comes from the start frame, so sheets must already be 16:9. A 480p draft is cheap. A 1080p final is a re-render of the same job, not a simple upscale, so the final can differ slightly from the draft. Sound is generated with the picture; hits, ambience and voices are kept. Through the MCP, the model id is `kling_4_5_preview`.

Higgsfield is connected by adding a custom connector in Claude, at [Higgsfield MCP](https://mcp.higgsfield.ai/mcp). After that, asking Claude to check the Higgsfield balance confirms the link. A generation Claude launches costs the same credits as clicking it in the web app.

**The stronger the models, the more important it is to separate who decides, who executes, and who accepts. Mix them, and you are back to rerolling clip by clip.**

## 4. Consistency comes from three locked files

The author is blunt about the first film’s failure: 30 clips looked like 30 films. The fix is not more adjectives. It is a style bible of at most 120 words.

Start with 6 anime reference frames that share a mood: the same kind of light, the same density of line. Do not mix a sunny slice-of-life frame with a night battle. Then ask Claude, as an anime art director, to use only words that can be drawn: line weight, how many tones, background, the one location, time of day, every color named, light sources, weather, film grain. Also list 5 things that must never appear.

RONIN’s bible describes a snowbound mountain village at dusk, violet-blue snow and sky, a thin red-orange band on the horizon, and fire and lava as the only warm colors. Snow falls in every shot. The never-list includes daylight, green grass, 3D shading, soft airbrush gradients and motion blur.

The test is strict: **“thick clean black line art” passes; “epic atmosphere” does not.** The bible never changes inside a series. A different time of day means a new series. Mixing two bibles in one episode is the fastest way to make it look like AI.

For each character, decide the one thing that identifies them in silhouette, and be able to say it in five words. In RONIN:

- Grandpa has 12 arrows sticking out of his back
- The fox woman wears a white kitsune mask and bandaged arms
- The boy turns into black lava rock with glowing cracks
- The wolf is a bone skull with icicles

If you cannot name the hook, the character will drift between shots. Model sheets are made with Nano Banana 3: generate 4 variants, pick 1, and never regenerate it.

What actually holds a character between clips is one locked sentence. Physical facts only, in drawing order: size, hair, face, clothes from top to bottom, feet, the hook. The hook’s permanence is capitalized. The sentence goes into every prompt where the character appears. Skip it once, and the face changes.

If a character is wounded or loses a sleeve mid-episode, add a second sentence versioned by chapter, and name what is no longer there. If you do not say it is gone, it comes back.

Chapter 1 has no previous frame, so its start frame is a reference sheet: every character and location on one 16:9 image, with panel numbers only. Kling holds on that sheet, then cuts into the film. Assembly trims about the first 0.5 seconds. From chapter 2 on, the start frame is the last frame of the previous keeper, exported from the video with ffmpeg, never a screenshot.

## 5. Story before anything moves

RONIN has about 8 spoken lines in 4 minutes, and each one sits on a turning point. This is not a style preference. Dialogue is Kling’s weakest part, so fewer lines make a better film.

The beat table splits an episode of about 4 minutes into at most 6 chapters of up to 45 seconds. Each chapter has 5 beats, shaped as setup, attack, loss, turn and release. Rules include: at most 8 spoken lines in the episode, each changing something; a quiet beat before the biggest hit; every beat drawable as one image; each chapter ending on a frame the next chapter can start from.

Before approving, check three things:

1. Can every beat be drawn in one frame? “They fight for a while” fails. “He blocks the blade with his forearm, the arrows on his back shake” passes.
2. Does every line change something? If it can be cut without changing the story, cut it.
3. Is there a quiet moment before every peak?

**This is the first of the two human approvals.** No video prompt is written until the beats pass.

The shot table is where pacing lives. Fights use 0.8 to 1.5 seconds per shot. Emotional moments hold for 3 to 5 seconds. Never use the same shot size twice in a row. Jump from extreme wide to extreme close-up and skip medium shots. Every attack is aimed at the body and lands. The first row of every chapter is 0 to 0.5 seconds, the same frame as the start image. The last row must be a readable frame the next chapter can start from. A 45-second chapter has about 20 shots; the full rules say never more than 25. Dialogue and music do not cross a chapter boundary.

The author records the failure: the first fight prompt produced 63 cuts in 45 seconds and looked like a trailer for a seizure. The cap was written into the rules afterward.

Every chapter prompt has the same four blocks, in a fixed order: the header, the locked sentences of the characters in the chapter, fixed rules that must hold for the whole chapter, and the shot list as timed lines. The header asks for sound effects only: no music, no subtitles, no text.

## 6. Drafts, QC and segment fixes

A 480p draft is cheap, for looking and rejecting. A 1080p final is made by re-rendering the approved draft job, not by upscaling, so it can differ slightly: a hand, a fold, a frame of expression. Faces are re-checked after finalize, not before.

If you need the exact draft at higher resolution, use Higgsfield’s video upscale instead. It is cheaper and pixel-faithful, but softer.

**Never finalize before the draft is approved.**

Generation is chained. Chapter 1 starts from the reference sheet. After each chapter, the last frame is exported, uploaded, and used as the next chapter’s start frame. Six chapters mean six waits of about 2 to 4 minutes. Only chapters with no frame dependency, such as a flashback with its own sheet, can run in one batch.

QC does not mean watching every take from start to finish. Each take becomes a contact sheet at 2 frames per second, with timestamps, 30 frames per sheet. A 45-second take needs about 3 sheets. Claude can look at up to 4 images at once, so the sheets are kept small.

A take fails if a locked hook is missing, a face or design changes between frames, characters swap sides, a frame is empty or fully white or black, a face is smeared, there are black bars, a fighter strikes at air, the first frame does not match the start image, or text or logos appear. The report is one line per fail: chapter, time range, and what broke. Only passed takes go to keepers.

Claude reads frames. It does not hear. A missing line, or music the model added on its own, has to be caught by a person watching the keepers with sound, then added to the fix list.

The repair rule is one sentence: **do not regenerate 45 seconds for 3 bad ones.** Take a clean frame just before and just after the bad span, use them as start and end frames, regenerate only that gap, at most 3 tries, and splice it back. Kling’s minimum duration is 3 seconds, so the smallest fix is a 3-second gap. Both ends come from the take itself, which is why the joins are hard to see.

The cheaper order is:

1. Cut the bad shot in assembly.
2. Trim about 18 frames off a start that does not follow the previous chapter.
3. Cover a small jump with a dissolve.
4. Only then reshoot a 3 to 9 second segment.
5. A whole-chapter reshoot is the last resort, and needs a new quote.

Reshoot a whole chapter only when more than 40% of its duration fails QC. Below that, fix segments.

## 7. Rough cut, sound, and three delivery versions

In the rough cut, chapter 1 loses about the first 0.5 seconds of the reference sheet. Every later chapter loses its first 0.5 seconds, because that half second repeats the last frame of the previous chapter. Loudness is matched per clip, then the clips are joined at 1080p and 24 fps. Claude lists every join with its timecode. A person opens free DaVinci Resolve, usually only to nudge 2 or 3 joins.

Sound rules are fixed too. Keep Kling’s original audio. Use at most 3 music tracks, one per act, with 1 to 3 seconds of silence between them. Each track’s drop lands on the biggest hit of its act. Music is ducked under dialogue and on hits. The line right before the climax plays in silence. The master is -14 LUFS, true peak -1 dB. The author says the first mix was a playlist: a new song per scene, unrelated to the picture. The same rules every time are why every episode sounds like the same series.

Delivery makes three versions: 16:9 4K for X and YouTube; 9:16 for TikTok and Reels, with faces kept in frame; and a 15-second teaser ending on the best close-up. Subtitles are burned in only for spoken lines. The 4K upscale uses 30 fps, not 60, because anime is drawn at 12 to 24 frames and the extra frames warp the motion. The author estimates about 20 minutes to make the three versions from one finished film.

## 8. Turn the rules into a skill, and make it smarter every week

The biggest time saver is turning the workflow into a skill called `anime-pipeline`. After that, the rules do not have to be re-explained every session. A new episode starts with one line: use the skill, new episode, plus a one-line idea. Claude reads the skill, writes the beats, and stops for approval number one.

The skill should hold the style bible, character bible, shot rules, prompt template, naming rules and credit rules, plus the order of operations: beats, shot table, prompt, quote, 480p drafts, contact-sheet QC, segment fixes, second approval, 1080p finalize, assembly, sound, 4K and three versions. Do not skip or reorder.

Every Sunday, look at the week’s QC reports. If the same mistake appeared more than twice, write a new fixed rule and add it to the skill. The author says the skill had 12 rules in week 1. A repeated mistake should happen only once.

Naming is a rule too. Drafts, segment fixes, finals, rough cuts, 4K, vertical and teaser files share one pattern of series, season, episode, chapter and take. Lost files are a silent time killer. With the naming rule, any episode can be rebuilt from its folder in minutes.

## 9. Credit guardrails and the overnight batch

Overnight batches burn credits fastest. The guardrails live in the skill.

- Set a credit limit on every Higgsfield project. The example sets 5000 for RONIN. When the limit is hit, generation stops and Claude says so.
- Never finalize at 1080p before the draft is approved.
- At most 3 regenerations per segment, then stop and ask.
- At most 4 takes per chapter at 480p, then stop and ask.

The author says this kind of cap saves the most. A looping retry at 2 a.m. is how a $40 episode becomes $400. Those dollar amounts are the author’s illustration of a runaway job, not a quote.

The budget shape is: drafts counted by seconds and number of takes, one final, fixes counted by segment, and the 4K upscale counted per episode. Unit rates are redacted as placeholders. Real rates come from one 15-second smoke test: one character, one location. The author says it costs under 100 credits. Quote first, then generate, and record the actual spend. Then finalize once, to learn the 1080p rate.

The overnight job has a paired condition. A scheduled task without auto-approve stops at the first paid call, and you wake up to nothing. Auto-approve without a credit limit can empty the account. **You need both: auto-approve on, and the limit set.**

The morning rhythm the author gives: 09:00 review QC and approve fixes; 11:00 approve keepers and finalize at 1080p; 13:00 automatic assembly and sound; 15:00 polish joins in DaVinci; 17:00 make 4K and the three platform versions, and schedule posts. Generation happens while you sleep. Those hours are approvals and finishing.

## 10. The example episode’s real log

RONIN S01E03:

| Item | Record |
| --- | --- |
| Chapters | 6 chapters, 15, 30, 15, 45, 45 and 25 seconds; 175 seconds raw, 170 after trims |
| Drafts | 13 takes, 2 per chapter for most, 3 on chapter 4 |
| Segment fixes | 4: mask marks twice, a topknot, and a strike at air |
| Whole-chapter reshoots | 0 |
| Finals | 6 |
| 4K upscale | 1 |
| Credits | Redacted by the author as a placeholder |
| Wall time, generation | 1 hour 50 minutes, overnight |
| Hands-on time | 3 hours 10 minutes |
| Approvals | 2 |

Each of those 4 fixes became a rule in the skill the following Sunday. Episode 4 had one.

Broken down by hour, the first episode takes about 4 hours of hands-on time: about 90 minutes the evening before to write beats, approve them, compose the reference sheet, confirm shot tables and quotes; about 60 minutes the next morning to read QC, fix segments, watch keepers with sound and approve finalize; about 90 minutes in the afternoon to assemble, mix, upscale, make three versions and post. By episode 3, hands-on time falls to about 3 hours.

## 11. Failure modes that are easy to miss

Longer prompts are not better. Kling accepts long prompts, but past about 1,800 characters the tail gets ignored. The style bible, 3 characters, the rules and about 20 shot rows fit. If a chapter needs 5 characters, cut the shot rows to 15, or shorten the bible for that chapter.

Content checks stop generations with graphic blood and some weapon-on-body contact. The bible’s “fire and lava as the only warm colors” is partly for this: red on skin reads as blood. Fight headers can say dust and broken stone, no blood. If a job is stopped, rewrite the shown action. Do not rename a character to get around it.

If the reference sheet stays on screen for more than about 1 second, the opening rule is buried. Move it to just after the header, before the character blocks. The sheet should have no text besides panel numbers.

A chapter started from an exported frame renders slightly darker and softer, and its first half second is louder. Assembly trims that half second, and loudness normalization handles the audio. For picture, lift exposure 3% to 5% on that clip, or export the start frame from 0.3 seconds earlier, where the light is brighter.

About one finalize in ten does not match the draft. That is why approval number two is on the keepers, and faces are checked again after finalize.

Use an end frame only when the next chapter must start on a composition already generated. Otherwise it constrains Kling and lowers the hit rate. The default is 2 drafts per chapter. A third only if both fail QC on the same thing, and the prompt should be fixed first. A fourth never without asking.

## 12. Design philosophy: move the human up

In section 19, the author maps each rule back to a failure: the style bible, because 30 clips looked like 30 films; the locked sentence, because a character changed faces in chapter 4; the reference sheet as frame one, because Kling had no other way to see the cast; the shot table, because a prompt produced 63 cuts in 45 seconds; segment fixes, because whole chapters were regenerated for 3-second bugs; the skill, because the rules were retyped every session; the credit rules, because one bad batch cost more than the whole film.

The philosophy fits in three sentences.

Write constraints into files, not into the current chat. Let the cheap layer explore, and let the expensive layer serve only results that already passed. Automation must carry a stop condition.

## 13. A practical path: the smallest working setup

1. Connect Higgsfield and confirm with a balance check.
2. Create a Claude project named after the series, and add the style bible, character bible and shot rules.
3. Create a Higgsfield project with four folders: sheets, takes, keepers and final, and set a credit limit.
4. Extract a style bible of at most 120 words from 6 reference frames.
5. Give each character one silhouette hook, generate the model sheet, and write the locked sentence.
6. Run a 15-second smoke test first, and record the real 480p and 1080p credit costs.
7. Then make the first episode: approve beats, compose the reference sheet, confirm shot tables, and generate drafts overnight.
8. In the morning, read the QC report, fix segments only, and finalize only after keepers are approved.
9. Assemble, mix sound, and export 4K plus the three versions.
10. Every Sunday, write repeated mistakes back into the skill.

If you only do five things: write the style bible and never change it inside a series; lock every character in a sentence and paste it every time; run the 15-second smoke test before any episode; fix seconds, not chapters; set the credit limit before you turn on auto-approve.

## 14. A few independent views

**Consistency comes from locked constraints, not from longer prompts.** Style, characters and shot rhythm should become files.

**Cheap drafts are for exploration. Expensive finals should serve only results that already passed.** This is the same idea as code review and ad testing.

**The grain of the fix decides the cost.** If a few seconds are broken, repair those seconds. Redoing the whole segment turns a small error into a budget accident.

**The human should move up.** Not watching every generation, but judging at two points: whether the story holds, and whether the film can ship.

**A pipeline that can run by itself needs a stop condition first.** Auto-approve without a limit is not efficiency. It is risk.

The limits should be stated. The guide is tied to specific model and connector versions. Rates change, and the credit figures are hidden by the author. It is a production discipline, not an independent review of finished picture quality. Dialogue is still a weak point, which is why the method deliberately reduces lines. Content checks also limit which actions can be shown.

Who it is for: creators and AI Builders who want series animation, short drama or brand films, and who are willing to write the rules into files. It is a poor fit if you only want one clip from one generation, and do not want to maintain a bible and approval gates.

## Closing

For a 4-minute episode, the scarce thing is not the ability to generate once more. It is making 30 clips look like one film, without burning through the budget overnight.

The tools write and draw. You still direct. Two approvals a day, and the rest runs overnight.

When you make series content, what slips most often: character consistency, shot rhythm, or credit spend with nobody watching overnight?

Reference: [The AI Animation Content Factory (Claude Artifact)](https://claude.ai/artifact/LdZXU5MYi9AZzCdQZDivrR).

---

I turned my own practice of implementing enterprise AI into a product: **KumoAI, an enterprise-grade AI office middle platform**.

A company's knowledge, business data and customer data stay on your own premises, deployed privately, with data that never leaves the building. It isn't another chat tool; it is a digital-employee system that keeps evolving and optimising as your business scales: drop documents in and they become searchable and callable; the more employees use it, the better the AI understands that company's language and playbook; experience shifts from "sitting in someone's head" to "growing inside the system".

Official site: kumolabsai.com

---

In this fast-paced era, I still believe in the power of face-to-face, small-circle, high-density connections.

I'm dedicated to building a "de-foamed" circle of owners, focused on:

🔹 E-commerce across the board: domestic livestreaming, cross-border e-commerce and incubation of overseas expansion projects

🔹 Venture capital and industrial investment: connecting financial and banking resources, corporate financing and M&A

🔹 Content ecosystem: MCN agencies, creator matrices and brand integration

🔹 Organisation building: core team construction and executive search

**【My offline meetups】**

No conferences, only "small meetings".

✅Founders' private board: deep-dive analysis of hard business problems

✅Closed-door dinners for owners: connecting like-minded souls, and even solving big life decisions (a high-quality single circle)

✅Industry salons: focused on specific tracks, producing real collaboration

**Selection criteria:**

Only founders and partners who have results, a sense of boundaries and a long-termist mindset are welcome.

Time is precious; it is only reserved for people with value.
