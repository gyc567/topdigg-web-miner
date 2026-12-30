---
title: "Code keeps getting fatter, and agents pay more to read it: NVIDIA open-sources nanolize to shrink repositories again"
date: "2026-12-30"
description: "NVIDIA Research open-sourced nanolize under the slogan Start nano. Stay nano. From an AI Builder’s perspective, this article explains how it separates rewriting from verification, how nano-coding keeps the first pass lean, how Nano Code2Video turns a written brief into a film, and checks the reduction ratios, frozen checks, and film-cost definitions in the paper and README."
author: "瑞哥观势"
tags:
  - nanolize
  - NVIDIA
  - coding agent
  - token efficiency
  - Code2Video
  - code simplification
  - harness engineering
categories:
  - Open Source
keywords:
  - "nanolize"
  - "NVlabs nanolize"
  - "Start nano Stay nano"
  - "nano-coding"
  - "Nano Code2Video"
  - "code token reduction"
  - "behavior-preserving rewrite"
source:
  original:
    name: "NVlabs/nanolize (GitHub)"
    url: "https://github.com/NVlabs/nanolize"
---

AI writes code faster and faster, and the side effect is getting harder to ignore: repositories keep getting fatter.

Optional features, compatibility layers, and abstractions built in advance “just in case” pile up. People find that tiring to read. Agents find it more expensive. Every time an agent understands, edits, or runs the code, it has to swallow that structural noise back into context.

[NVlabs/nanolize](https://github.com/NVlabs/nanolize), open-sourced by NVIDIA Research, has a short slogan: **Start nano. Stay nano.** Write small from the first line, and stay small afterwards.

As of 2026-12-30 23:20 (Beijing time), the repository had about 4,602 stars and 375 forks, under Apache-2.0. GitHub records its creation at 2026-12-05 00:03 (Beijing time), and the latest commit at 2026-12-30 12:00 (Beijing time). It is not another tool that merely compresses line counts. It is an evidence-backed code-simplification workflow for coding agents.

## 1. Background and project overview

The repository description reads: Start nano. Stay nano. Nano code2video. The project page is the [nanolize project page](https://nvlabs.github.io/nanolize/). The technical report is [Nanolize Code with Agents](https://arxiv.org/abs/2612.10354) on arXiv, published on 2026-12-07. The paper’s authors include Yukang Chen and Song Han, among others.

The README splits the repository into four parts:

| Location | Role |
| --- | --- |
| `nano-skill/SKILL.md` | General coding rules that help an agent write lean code on the first pass |
| `nanolize/` | Python core engine, CLI, MCP server, and plugin workflows for simplifying an existing repository |
| `nano-code2video/skill/` | Rendering guides and capture tools that help a single agent write code to build 3D scenes, move cameras, and sync sound |
| `nano-code2video/harness/` | Coordinates multiple agents, builds Blender scenes on a GPU cluster, and checks the resulting film |

One sentence captures the project: **the next reader of code is increasingly an agent, and a repository’s structural bloat becomes token cost on every later read, edit, and run.**

## 2. Double-check note

The key numbers and mechanisms in this article were checked against three primary sources:

- A local clone of the main branch of [NVlabs/nanolize](https://github.com/NVlabs/nanolize), commit `8e7d3a8` (2026-12-30 12:00, Beijing time), including the README, `nano-skill/SKILL.md`, the Chinese manual `docs/manual.zh-CN.md`, the product-mode documentation, and the harness limitations note.
- Repository metadata returned by the GitHub API: stars, forks, license, creation time, and latest push time.
- The arXiv abstract of [Nanolize Code with Agents](https://arxiv.org/abs/2612.10354).

The paper abstract and the README totals can be checked against each other: 715 checks on 9 repositories, plus 603 checks on 14 repositories, equals the 1,318/1,318 reported in the README. Ratios, amounts, and definitions below follow those sources. Estimated costs are not treated as actual bills.

## 3. What is fat is structure, not line count

The technical report states the problem directly: modern open-source libraries accumulate years of optional features, compatibility layers, and scattered abstractions, and agent-written code accelerates this growth.

This bloat raises cognitive load and turns directly into higher token costs for coding agents to understand, modify, and run code. **Simply compressing line counts does not remove this structural clutter.**

So nanolize does not measure physical lines. The Chinese manual says code size is counted with one fixed tokenizer over the total tokens of source plus configuration, and physical line counts are only a reference. These tokens are the static size of the repository, not the input and output tokens of a model call. The fixed vocabulary ships with the repository and is checked by SHA-256 before use. If the vocabulary is missing or changed, the tool reports an error instead of switching counting rules.

For AI Builders, the distinction matters. Asking an agent to write fewer lines does not mean the next agent that inherits the repository will spend fewer tokens. What is expensive is scattered abstraction, wrappers with a single caller, and compatibility code nobody dares to delete.

## 4. One repository, three jobs

The repository itself splits the path into three.

- **nano-skill**: the general nano-coding skill, which helps agents write lean code from the first pass. Copy it into a skills directory. It needs no daemon.
- **nanolize**: rewrites an existing repository and verifies the behaviors you choose to preserve.
- **Nano Code2Video**: turns a written brief into a film. A single agent uses the nano-code2video skill to write 3D scenes, camera moves, and sound. The multi-agent harness coordinates building, compares shots, and renders with Blender on a Slurm cluster.

The first two match the two halves of the slogan. Start nano means new code should not get fat at the beginning. Stay nano means an old repository can be rewritten back into a lean form, and the behavior has to be shown to remain. The third is the showcase: generating video from code. The README puts it as going from `apollo_11.md` to `apollo_11.mp4`.

## 5. Start nano: do not write fat on the first pass

nano-coding describes itself as an always-on lean engineering mode for everyday coding, greenfield repositories, feature edits, and refactoring. It says code size and clarity are decided before the first line: solve the task with the smallest complete design, flat module topology, and minimal data structures, then stop once verified.

A few rules are worth taking directly:

- Map the blast radius, and do not tour unrelated directories. On edits in an existing repository, keep its layers, interfaces, and conventions.
- Build only the requested scope. A vague ask gets the smallest working core.
- The reuse order is: omit unrequested scope, reuse existing repository code, then the standard library or platform built-ins, then packages already installed, and only then minimal direct code.
- Until a second caller appears, do not introduce single-caller classes, wrappers, factories, string registries, or DTO adapters.
- Keep new projects flat, with depth at most 1. Start with 1 to 3 cohesive files, split only at real state, storage or hardware, or optional CLI/UI boundaries.
- One pass, one check, then stop. Add one small test or assertion only for new non-trivial logic.

The nano-code2video skill applies the same principle to procedural video: aim for the smallest `cl100k_base` code token count that renders the exact declared video, reached in few agent turns, without lowering visual or audio quality, cutting brief specs, or using token-inflating fake line golf.

It also makes a claim about cost structure: **in multi-turn trajectories, 95%+ of total tokens come from turns times context size, not from the code output itself.** Writing a bit less code helps. Taking fewer laps helps more.

## 6. Stay nano: rewriting and verification must be separate

The design most worth learning from nanolize is the split between rewriting and verification.

The shared workflow is: choose the capability scope, then rewrite independently from the capability contract. Keeping every feature and dropping some features use the same execution flow.

The implementation agent starts from a fresh context and an empty implementation workspace. It receives the selected capability contract and a private knowledge package, not the original tests or Git history. From the first call, though, it may read, read-only, the production source of the capabilities it owns, the capabilities they depend on, and their parent capabilities. The manual is explicit: passing the checks shows that behavior was preserved, not that the agent got it right without seeing the original. The delivery report also records how many files each call borrowed and opened, and how much of the delivered code overlaps the original line by line.

Verification sits on the other side. Tests and baseline outputs on the original repository are strengthened and frozen as behavior checks before any new code is tested. An independent verifier keeps those original checks.

There is also a hard rule: **features come before code size.** The initial soft target is 50% of the original source-plus-configuration tokens, but a confirmed regression may be repaired with a local increase in code. After full behavior acceptance passes, the run does not keep cutting features just to get back under 50%. After submission, every selected capability is a requirement. Features are not removed because a size target was missed.

The default flow selects the core plus required dependencies. “Core / all capabilities” is only a shortcut; the user can still add or remove non-core capabilities one by one. The rewrite happens in an isolated worktree, and your original checkout and branch stay unchanged. By default, run state lives in `nanolize-runs/` beside the checkout.

The manual also draws a boundary: passing a finite set of tests does not prove that all behavior is equivalent.

## 7. Read the denominator with the number

The README total says nanolize rewrote 23 repositories across Python, C++, C, Rust, Go, JavaScript, and TypeScript.

| Scope | Result |
| --- | --- |
| 9 full-repository Python benchmarks | 45.3% fewer tokens on average |
| 14 multi-language repositories | 58.8% fewer source tokens on average |
| Frozen behavior checks | 1,318/1,318 passing |

The paper abstract splits those two groups: across nine open-source repositories, including Detectron2, code size measured in tokens falls by 45.3% on average, with all 715 frozen behavior checks passing; across 14 additional repositories spanning seven languages, including C, C++, Rust, and Go, code size falls by 58.8% on average, with all 603 frozen checks passing.

Closer to daily use is the downstream number: on separate Detectron2 understanding tasks, agents use **36.5%** fewer tokens with the rewrite than with the original.

On the Code2Video side, 23 side-by-side procedural video comparisons, without versus with nano-code2video, average **51.4%** smaller code, **68.7%** fewer session tokens, and **53.2%** lower cost.

These numbers show that simplification can coexist with frozen checks. They do not show that any repository can safely be cut in half. The final report lists the full original, the estimated size of the selected scope in the original, and the measured size after the rewrite separately. Scope reduction and rewrite reduction are reported separately, and the two percentages cannot be added.

## 8. Making films with code is not a nano bill

The Nano Code2Video film table is a useful cooling-off. The figures are taken from the README table.

| Film | Length | Agents | Tokens (M) | Model cost (API) | GPU hours |
| --- | --- | --- | --- | --- | --- |
| Apollo 11 Extended | 422s | 14,458 | 25,501 | $15,585.39 | 715.43 |
| Apollo 11 | 232s | 14,271 | 23,381 | $14,660.39 | 500.43 |
| Concorde Chases the Sun | 199s | 9,799 | 18,566 | $12,890.68 | 494.32 |
| The Rooftop Pear Tree | 30s | 4,681 | 13,913 | $8,534.10 | 590.60 |
| Robot Badminton | 30s | 3,261 | 8,176 | $5,169.18 | 588.38 |
| Rally in the Rain | 40s | 515 | 6,281 | $4,518.60 | 731.30 |
| Flight over the Pyramids | 29s | 821 | 3,214 | $2,013.30 | 379.53 |
| Space Elevator | 28s | 1,103 | 1,833 | $1,211.43 | 39.44 |
| Nano Interstellar | 30s | 761 | 1,039 | $703.72 | 25.40 |
| The Last Bowl | 30s | 364 | 1,088 | $691.30 | 41.18 |
| Relay Station | 15s | 172 | 598 | $376.60 | 22.81 |
| The Watchmaker | 15s | 181 | 548 | $358.44 | 25.08 |

The README explains the definitions: the figures cover each production as a whole, including supporting sessions. A production may span multiple runs and manual edits. Agents counts sessions with recorded usage. Model cost is an estimate at historical rates and excludes GPU charges. GPU hours count allocated capacity, including time between renders. The published edits can require external assets and human input beyond a single run.

So do not read the table as the sticker price of generating one video. It shows something else: when many agents make a long film, cost and coordination cost grow quickly. Leaner code and fewer turns are what make the method meaningful.

The harness flow is: a brief becomes shot requirements, then editable Python code, Blender scene files, and rendered frames. The scheduler tracks which version of each shot was reviewed and which one goes to the render farm. Fresh reviewers compare candidate images without seeing the authors or their code.

It is currently a v0.1.0 research preview. The full example requires one node with four CUDA GPUs and paid model sessions. You can test the pipeline first on CPU without spending model credits, but the CPU smoke test still needs a Slurm allocation. The limitations note says results can vary with identical settings, and photorealism is not guaranteed. End-to-end verification with real sessions is still pending for the exact public preview.

## 9. A practical guide: how to start

**Path 1: install only the skills, and write small from the first pass.** From the repository root, copy the skills you want into your agent’s skills directory. Neither requires a daemon.

```bash
mkdir -p ~/.claude/skills/nano-coding
cp nano-skill/SKILL.md ~/.claude/skills/nano-coding/

mkdir -p ~/.claude/skills/nano-code2video
cp -R nano-code2video/skill/. ~/.claude/skills/nano-code2video/
```

Codex uses `~/.codex/skills/`. Gemini / Antigravity uses `~/.gemini/antigravity/skills/` or `~/.gemini/skills/`. Cursor uses `~/.cursor/skills/`.

**Path 2: use nanolize to simplify an existing repository.** You need Python 3.11+ and Git. On Linux, Claude Code and Antigravity runners use bubblewrap by default.

```bash
uv tool install --python 3.12 git+https://github.com/NVlabs/nanolize.git
claude plugin marketplace add https://github.com/NVlabs/nanolize.git && claude plugin install nanolize@nanolize
nanolize doctor path/to/repo
```

Then point the agent at a clean Git checkout:

```text
/nanolize:nanolize path/to/repo
/nanolize:nanolize path/to/repo scope=all unattended=on
/nanolize:nanolize path/to/repo product=video
```

The first opens the interactive capability selector. The second runs a full-repository unattended rewrite. The third is for a Code2Video repository and checks the rendered video and audio.

**Path 3: video product mode.** The default `accept=visual` requires the picture to stay within a fixed limit compared with the original, and requires audio, stream structure, and timing to be bit-identical. The default `sizes=one` verifies a single delivery size. `accept=exact` requires frame-identical output. `sizes=all` declares every size named in the documentation. Product mode does not select a capability scope and has no submit confirmation step. The scope is the files the render reads. Help text, errors for bad arguments, undeclared sizes, and other platforms are outside the guarantee.

**Path 4: cluster production.** The harness needs Linux, Slurm, shared storage, and Blender. Run the CPU smoke test first and wait for `SMOKE PASS` in the log. The minimal example, The Marble, is a four-second shot in which a glass marble rolls across a desk and stops against a book, output at 960 × 540. Running the printed `supply` command requests the four-GPU node and starts paid model sessions.

Codex plugins, the Antigravity CLI, and any MCP client (`nanolize serve`) also have entry points. Without uv, you can install with pipx or a venv.

## 10. Design philosophy

I take four points from this design for people who already write code with agents.

1. **Small is downstream cost, not taste.** Short code that is hard to change is not useful. What is worth chasing is how many fewer tokens the next agent needs to understand it, change it correctly, and run it.
2. **Do not give generation and acceptance to the same role.** The rewriting agent may see production source, but tests and baselines are frozen by an independent verifier. Passing means the behavior is still there.
3. **Features before ratios.** 50% is only a soft target. Tokens saved do not matter if the behavior was not kept.
4. **Turns cost more than output.** In multi-turn trajectories, most tokens are spent carrying context back and forth, not on the few lines finally written.

## 11. A few independent views

1. **The default tendency of agent-written code is to add layers, not remove them.** It is good at adding an adapter, a config option, or a compatibility branch. Without “stop once it works” and “do not build ceremony for a single caller,” a repository gets fatter while looking busy.
2. **A simplification tool that cannot show behavior is only compression.** nanolize freezes checks before the new code exists. That order is more trustworthy than rewriting first and adding tests later.
3. **The value of Code2Video is not only that the film looks good.** It turns “did the code finish the task” into an artifact that can be rendered and compared frame by frame. For a Builder, that is a harder definition of done than a verbal check.
4. **Do not treat a research preview as a production pipeline.** The harness lists known problems in picture, judging, and scheduling, and says results can vary with identical settings. Its division of labor and evidence chain are worth learning. The film table is not a promise of delivery cost or image quality.

## 12. Overall assessment and who it is for

The value is that “make the code smaller” moves from a style preference to an engineering flow with a selectable scope, frozen acceptance, and reported definitions. The limits are also clear: frozen checks are not proof of full behavioral equivalence; product mode does not guarantee behavior outside the rendered film; the harness depends on a cluster, paid models, and GPUs, and it is still a research preview.

It fits these people better:

- Developers already using Claude Code, Codex, Cursor, or Antigravity, whose repositories are being edited repeatedly by agents.
- AI Builders who want to stop agents from over-designing on the first pass.
- People who generate procedural video from code and care about code size, session tokens, and render acceptance.
- Teams that need to judge whether an old repository can be rewritten smaller while keeping specified behavior.

It is not a reason to treat “45.3% fewer on average” as the expectation for your own repository. It is also not an out-of-the-box video generator if you do not have Slurm and GPUs.

## Closing: small, so the next agent can move

nanolize does not promise that shorter code is always better. It promises something else: within the behavior you choose to keep, remove structural bloat, and use frozen checks to show that the behavior remains.

In the agent era, more and more readers of code are the next agent. Every bit of extra fat is paid again on the next read, edit, and run. Start nano means do not bury that bill on day one. Stay nano means a bill already buried can still be rewritten away, under evidence.

In your repository right now, how much of the code is the feature itself, and how much only makes the next agent take extra laps? Which kind would you simplify first?

References: [NVlabs/nanolize](https://github.com/NVlabs/nanolize); technical report [Nanolize Code with Agents](https://arxiv.org/abs/2612.10354); [nanolize project page](https://nvlabs.github.io/nanolize/); [documentation](https://nvlabs.github.io/nanolize/doc).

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
