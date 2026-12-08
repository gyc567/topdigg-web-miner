---
title: "The Moat in AI Video Is Not the Model, It Is Wiring 13 Jobs Into One Pipeline"
date: "2026-12-08"
description: "HKUDS's open-source ViMax breaks video production into 13 specialist agents handing off to each other: 13k stars, 2009 forks, MIT license, with the paper on arXiv 2606.07649. It generates not a single frame itself, and everything goes through the paid APIs you configure. This article verifies the key numbers from the paper and the repo: cross-scene consistency GC 0.5571 beats HoloCine 0.5272 and AniMaker 0.5167, the dependency-graph hybrid parallel run reaches the best consistency in 405 seconds (full parallel takes 310 seconds but consistency drops to 0.5085, full serial takes 835 seconds), and novel-to-video narrative planning Avg. 4.107 against AniMaker 3.827. Three traps to know upfront: it does not generate video so all cost lands on you, generation is fragile (a character running on a treadmill runs out of the treadmill) with cascading errors, and audio, dialogue rhythm, and interactive revision are all missing. Three design decisions worth copying: the workflow must be explicitly confirmed, planning confirmation is not render confirmation, and no claiming something happened without a tool result."
author: "瑞哥观势"
tags:
  - AI-native tooling
  - video generation
  - multi-agent
  - open source projects
  - cost reduction
categories:
  - Tech Trends
keywords:
  - "ViMax"
  - "HKUDS ViMax"
  - "agentic video generation"
  - "multi-shot consistency"
  - "shot dependency graph"
  - "RAG narrative planning"
  - "VLM best-of-k selection"
  - "AI short drama pipeline"
  - "Veo Seedance H3 Max"
source:
  original:
    name: "瑞哥观势"
---

**Conclusion first: this is a project that breaks "making a video" into 13 jobs wired into one pipeline, 13k stars, 2009 forks, MIT licensed, fully open source. For a boss, the point is not that it can generate video, but that it proves something more important: once Veo, Seedance, and H3 Max all become APIs, the battlefield in AI video moves from "the model" to "the workflow". Whoever can wire the director, screenwriter, script supervisor, and shot selector roles into a pipeline that runs repeatably wins the right to turn content output from "lucky" into "scheduled".**

**I also went through its README and the paper line by line and found three places where they do not line up, plus one hard constraint you need to know upfront: it does not generate any video itself, not a single frame.**

This is not a translation. It is an analysis that lets a boss decide "is this worth committing to".

## 1. What It Actually Is: 13 Roles, One Pipeline

ViMax is an agentic video generation framework open sourced by the HKU Data Science Lab (HKUDS), with the companion paper on arXiv (2606.07649, first version June 2, 2026, v2 on July 21, 20 pages, 13 figures).

Project: https://github.com/HKUDS/ViMax | Paper: https://arxiv.org/abs/2606.07649

Let me clear up the most misunderstood point first: **ViMax is not a video generation model, it is a "director dispatch system".**

It does not generate a single pixel of its own. Every frame comes from external models you configure:

- Image: GPT Image 2 / Gemini Flash Image / Doubao Seedream
- Video: H3 Max / Seedance 2.0 Fast / Veo 3.1 Lite / Veo 3.1 Fast / Omni
- Text planning: any OpenAI-compatible chat model (the paper used GPT-5.4, Gemini-3-Flash, Claude-Sonnet-4.6)

What it does is turn "a one-line idea" into "a multi-shot video", with 13 specialist agents handing off in the middle (I counted 13 Python modules under `agents/`, 2695 lines in total):

• **Screenwriter / ScriptPlanner / ScriptEnhancer**: screenwriting and script enhancement
• **EventExtractor / SceneExtractor / GlobalInformationPlanner**: split the script into events and scenes, then fuse characters across scenes
• **StoryboardArtist**: storyboard design
• **CharacterExtractor / CharacterPortraitsGenerator**: character extraction and reference portraits
• **CameraImageGenerator / ReferenceImageSelector / BestImageSelector**: keyframe generation and shot selection
• **NovelCompressor**: novel compression (for novel2video)

Three workflows, with the entry point determined by the user's material:

| Workflow | Input | Output |
|---|---|---|
| `idea2video` | a one-line idea | a complete multi-shot video |
| `script2video` | an existing script | storyboard + video |
| `novel2video` | the novel source text | compressed draft + events + scenes + storyboard |

The core mechanism in the paper has three layers, in plain terms:

**Layer one, hierarchical narrative planning.** A long video has hundreds or thousands of shots, and asking an LLM to plan it all in one pass will inevitably break. ViMax decomposes recursively: full script → major events → scenes → shots. Each layer only handles its own granularity.

**Layer two, RAG holds the global picture.** Decomposition inevitably loses information: character motivations, foreshadowing, and themes all get dropped along the way. So ViMax indexes the original script, and every time it generates a node description it goes back and retrieves the source text, restoring the relevant global information into the local plan. The paper's own wording is "hierarchical story decomposition paired with retrieval-augmented generation", and in code it corresponds to `novel_compressor.py` plus FAISS (the `faiss-cpu` dependency) and `reranker_bge_silicon_api.py`, the bge reranker.

**Layer three, the shot dependency graph.** Shots at different camera positions in the same scene have visual dependencies (the same actor must look the same, the same table must be set the same way). ViMax groups shots by camera, builds a dependency graph, and generates in topological order: cameras whose dependencies are satisfied can run in parallel, and cameras whose dependencies are unsatisfied inherit the visual anchors propagated down from upstream.

This graph also happens to solve the efficiency problem. The ablation data in §3.5 of the paper is very concrete:

| Execution mode | End-to-end time | Consistency GC |
|---|---|---|
| Fully parallel | 310 seconds | 0.5085 |
| Fully serial | 835 seconds | 0.5511 |
| Dependency-graph hybrid parallel (what ViMax actually does) | 405 seconds | 0.5571 |

Parallel is faster but consistency drops, serial is consistent but slow. The dependency graph lets you take a bit of both. **This trade-off of "spending 12% more time to buy consistency" is the part of this project that is genuinely valuable**, more valuable than any single model score.

## 2. The Scoreboard, Checked Line by Line

The paper built its own benchmark: ViMax-Bench, 35 stories, 438 shots, 2 to 4 scenes each, 8 to 16 shots per scene, covering three categories of consistency stress tests (character persistence, background geometric stability, multi-person interaction distinctiveness).

**Automatic metrics** (Table 1), cross-scene consistency GC:

• ViMax: **0.5571**
• HoloCine (unified multi-shot generation): 0.5272
• AniMaker (agentic): 0.5167
• MovieAgent (agentic): 0.4716

**Human evaluation** (Table 2): 15 judges with AI backgrounds, 525 pairwise judgments, comparing 5 baselines across cross-scene consistency, semantic adherence, and visual aesthetics, with ViMax leading on every dimension.

**Narrative planning for novel-to-video** (Table 3): Avg. rises from 3.827 against AniMaker to **4.107**, and "fidelity to the original work" NF goes from 3.08 to **3.52**.

**The effect of the underlying LLM** (Table 4) is the most informative section: GPT-5.4 has the best visual consistency and the highest overall narrative planning score; Claude-Sonnet-4.6 leads on several narrative quality dimensions, but its **consistency score is lower**.

The authors' own conclusion is restrained, and I think it is the most valuable sentence in the whole paper: **"local storyboard quality alone does not guarantee stable cross-shot visual state"** (good local storyboard quality does not mean the cross-shot visual state is stable).

Translated into a judgment a boss can use: **if someone on your team habitually "writes the storyboard with Claude", do not assume a good storyboard means the video will be coherent. Visual consistency is a separate problem, and it has to be covered by engineering means (reference image anchoring + dependency graph + shot selection), not by switching to a more expensive chat model.**

### Three traps you need to know upfront

**Trap one: it does not generate video, and it is not free.** Every frame and every second of video goes through the paid APIs you configure. The line "Costs include API usage only" in §3.5 of the paper means: the costs reported in the paper **count API fees only**, nothing else. When you do the math, use your own unit prices and recompute.

**Trap two: it admits the generation stage is still fragile.** The original wording in the paper's limitation section: in crowded scenes the keyframe generator fails, and the video generator does not always respect keyframe semantics. The example given is "the character is running on a treadmill, and ends up running outside the treadmill", and **errors cascade down the pipeline and amplify**.

**Trap three: audio is completely missing.** The limitation section says it outright: "our workflow does not yet address audio, dialogue synchronization, shot-level pacing, or interactive revision". No voiceover, no lip sync, no pacing control, no interactive editing of a single shot.

**That raises the real question**: the most valuable part of an AI short drama is **the dialogue and the pacing**, not the visuals. And that is exactly where ViMax is empty.

If you are making product-selling short videos (voiceover driven), it will not help you much. If you are making **narrative series with high visual consistency demands**, it is the right tool. **Using a tool in the wrong scenario is the most expensive lesson you can learn.**

## 3. Three Design Decisions, and What the Authors Gave Up

This is the section I most want a boss to read. A project's design philosophy is worth far more than its feature list.

**Decision one: the workflow must be explicitly confirmed, no guessing.**

`prompts/workflow.md` hardcodes it: before calling any planning tool, the user must explicitly say whether it is `idea2video`, `script2video`, or `novel2video`. A vague idea, "make me a short clip", "plan me a script", **does not count as confirmation**. If the user has not been clear, ask one question first, do not just start working.

And there is a second gate: **planning confirmation ≠ render confirmation**. Rendering costs money, so it must ask separately: "do you want to render?". The MCP integration doc writes this as a hard constraint, and the `create-video` skill follows the same rule.

**The value of this design for a boss is controllability.** With an AI system that runs ahead on its own, you cannot set a cost ceiling for it. Two confirmation gates amount to a mechanism where "someone has to press the button before money is spent".

**Decision two: no bragging allowed.**

`prompts/agent.md` is only two lines in total, and both are sharp:

```
- Do not claim that planning, rendering, or file edits happened unless a tool result or `.working_dir` state proves it.
- Do not claim render has started unless `vimax_render_video` reports that it started or completed.
```

In plain terms: without a tool result or `.working_dir` state as proof, **you are not allowed to claim that planning, rendering, or file edits happened**.

This writes the most common flaw of agent systems like OpenClaw straight into the system prompt. I have hit the same trap in my own system: the agent says "published", and all it actually did was write a file. Every project doing AI workflow should copy this line.

**Decision three: the artifact directory is the single source of truth, the session index is only an index.**

`prompts/workflow.md` states it plainly: `.working_dir/<session_id>/` is the authority for artifacts, `.vimax/sessions.json` is only a session index, and `.vimax/memory.md` stores only user preferences. And all workflow artifact directories **must** live under the current session directory; reading and writing the root-level `.working_dir/idea2video/` is **forbidden**.

Only someone who has been burned by this writes a rule like that. When multiple people run multiple sessions in parallel, a root-level directory lets session B overwrite session A's artifacts.

### One More Design Hidden in the Code: Two Candidate Images by Default, a VLM Picks One

`utils/image_selection.py` has `DEFAULT_IMAGE_CANDIDATES = 2`, with the config key `image_selection.num_candidates`. By default every keyframe generates 2 candidates in parallel, and then a VLM picks the one that better fits character consistency, spatial consistency, and description accuracy. Set it to 1 and the selection step is skipped.

§2.1.2 of the paper formalizes this as best-of-k selection: sample k candidates, have the VLM score them, take the highest score.

**Translated into cost language: leave this on by default, image API cost doubles, in exchange for a better consistency score.** This is a trade with a posted price, not a hidden cost. You can set it to 1 to save money, but know what you are trading away.

I also noticed that `validate_image_candidate_count` in `utils/image_selection.py` is very strict about types: it must be a positive integer, a string gets converted first, and passing 0 or a negative number throws a `ValueError` right away. Details like that tell you the author has been burned by invalid configuration.

## 4. Three Judgments from a Boss Perspective

**Judgment one: the moat in AI video is in the orchestration layer, not the model layer.**

Veo 3.1, Seedance 2.0, H3 Max, who is stronger and who is weaker changes every month. But "how do you organize 16 shots into a piece with a beginning, a rise, a turn, and an ending" is methodologically stable. ViMax open sourced that methodology, which means **you do not need to run your own algorithm team, and you do not need to bet on the right model**. You only need to plug this orchestration logic into your own cost structure and content positioning.

**Judgment two: right now it is better as "the skeleton of a production line" than as "the content itself".**

The reason is the flaws it admits itself: no audio, no pacing control, no interactive editing of a single shot. And by default idea2video only does 1 scene of 3 to 5 shots (`prompts/workflow.md` explicitly requires that "unless the user explicitly asks for longer, do not expand a vague idea into many scenes and many shots").

**This conservative default is actually good design**, because it shows the author knows that long pieces fail far more often than short ones.

So the right positioning is: **use it to standardize and make repeatable the process from "idea to usable footage", and put human effort into topic selection and the script.** Not to expect an end-to-end deliverable that is ready to run.

**Judgment three: the real opportunity is in "multi-shot consistency", not in "generation".**

Single-shot generation is already crowded, anyone can call an API. The hard part is making the person in scene 3 still be the same person as in scene 1. ViMax solves this with three layers: dependency graph + visual anchors + VLM shot selection, and the paper data supports that the approach works.

**Whoever solves consistency can turn "AI short drama" from a toy into a product.** This is what I like most about the project.

## 5. Getting Started: Actually Running It

Below is the flow I tested against the repository documentation. Commands are given verbatim.

### Requirements

• Python **3.12 or higher** (`requires-python = ">=3.12"` in `pyproject.toml`)
• Linux or Windows
• [uv](https://docs.astral.sh/uv/) recommended for dependency management
• The Web UI additionally needs Node.js 18+; same for the TUI

### Install and Initialize

```bash
uv tool install vimax
mkdir my-vimax-project
cd my-vimax-project
vimax init
```

`vimax init` generates `configs/agent.local.yaml` in the current directory. **Put your keys in this file and do not commit it to git** (both the repo's `.gitignore` and the hatch exclude list in `pyproject.toml` exclude `configs/*.local.yaml`).

### Configure the Models

The minimal configuration looks like this:

```yaml
llm:
  model_provider: openai
  model: gpt-5.5
  base_url: https://yunwu.ai/v1

image:
  model: gemini-3.1-flash-image-preview
  base_url: https://yunwu.ai

video:
  model: minimax/hailuo-3-max
  base_url: https://openrouter.ai/api/v1

image_selection:
  num_candidates: 2
```

Pass keys via environment variables, do not write them into YAML:

```bash
export VIMAX_LLM_API_KEY=...
export VIMAX_IMAGE_API_KEY=...
export VIMAX_VIDEO_API_KEY=...
```

**There is a trap here that the docs specifically warn about**: environment variables take priority over `api_key` in YAML. If you mix providers, **all three keys must be set explicitly**, otherwise media requests will wrongly reuse another provider's key and you will get a pile of confusing authentication errors.

To swap models temporarily, overriding with environment variables is the least trouble:

```bash
export VIMAX_IMAGE_MODEL=openai/gpt-image-2
export VIMAX_IMAGE_BASE_URL=https://openrouter.ai/api/v1
export VIMAX_VIDEO_MODEL=bytedance/seedance-2.0-fast
export VIMAX_VIDEO_BASE_URL=https://openrouter.ai/api/v1
```

### Control the Video Spec

H3 Max accepts pure text, a first frame, or first and last frames, and outputs **silent** clips. ViMax defaults to 8 seconds at 768p, and optionally supports whole seconds from 5 to 15, and 480p or 768p:

```bash
export VIMAX_OPENROUTER_VIDEO_DURATION=5
export VIMAX_OPENROUTER_VIDEO_RESOLUTION=480p
```

**Remember to unset these two variables after switching models**, otherwise the old model's defaults will carry over to the new model.

### Run It

```bash
vimax agent
```

Then state clearly in the interaction which workflow you want. **Note that it does not accept vague language**, you have to be explicit about idea, script, or novel.

There are two interfaces, sharing the same configuration and sessions:

```bash
vimax ui-install tui
vimax tui
```

```bash
vimax ui-install web
vimax web
```

The Web UI listens on `127.0.0.1:4173` by default. For remote access use SSH port forwarding:

```bash
ssh -N -L 4173:127.0.0.1:4173 <user>@<server>
```

### Plug It Into Your Own Agent

After installing the MCP extra:

```bash
uv tool install ".[mcp]"
```

```bash
codex mcp add vimax -- vimax mcp --workspace /path/to/workspace
claude mcp add --transport stdio vimax -- vimax mcp --workspace /path/to/workspace
```

Four tools:

• `vimax_plan`: generates a storyboard for a new project from a confirmed idea/script/novel, returns a job ID
• `vimax_render`: renders an existing session, **requires separate confirmation**
• `vimax_status`: checks task progress, session ID, results, and artifact paths
• `vimax_agent`: delegates one round of conversation to ViMax, to discuss ideas and draft scripts

Background tasks keep running after the client disconnects. Only one MCP task runs per workspace at a time.

### Common Errors

**"No render mode matched current session"**: the render dependencies are not in place. Check what `_missing_render_dependencies` reports as missing, then re-run planning.

**"Dependency missing: ..."**: the planning artifacts are incomplete and rendering was called directly. Finish planning first.

**Authentication errors even though the key is clearly configured**: most likely an environment variable priority issue, set all three keys explicitly.

**To save money on images**: set `image_selection.num_candidates` to 1, or `export VIMAX_IMAGE_NUM_CANDIDATES=1`. The cost is a lower consistency score.

**Run from source**:

```bash
git clone https://github.com/HKUDS/ViMax.git
cd ViMax
uv sync
cp -n configs/agent.example.yaml configs/agent.local.yaml
uv run python main_agent.py
```

If you do not want to go through the agent, run a single pipeline directly:

```bash
uv run python main_idea2video.py
uv run python main_script2video.py
```

In the entry scripts, change the three variables `idea`, `user_requirement`, `style`, and the configuration is read from `configs/idea2video.yaml` / `configs/script2video.yaml`.

## 6. The Traps You Must Know: Maturity and Maintenance Risk

This section is for boss-level decision making, and it is the part most easily hidden by the README.

**Maintenance is extremely concentrated.** The repo has 13k stars and 2009 forks, but `git shortlog` shows only one person: `Xavier Huang <83233211+xvrrr@users@github.com>`. The paper lists seven authors, and the first author and corresponding author are both him.

**What does that mean?** If this person moves on to something else, the repo will most likely go unmaintained. Think about that risk before you treat it as infrastructure you depend on. For comparison, a personal project like Forma is fine to depend on, because even if the author drops it you can read the code and patch it yourself. ViMax has 13 agents, 5 pipelines, and 7 video backend adapters; forking it and maintaining it yourself is not cheap.

**The release cadence is slow.** The latest PyPI release v1.2.0 shipped on **July 20, 2026**, exactly five months ago as of today. In that period the repo has 30 commits, including the PyPI packaging on November 27 and Claude Code / Codex plugin support.

**But there is a contradiction to watch**: the documentation explicitly says H3 Max requires "a version of ViMax that includes its adapter, if you installed PyPI v1.2.0 use the GitHub checkout". That means **the docs already assume the PyPI version lags behind the GitHub trunk**, so PyPI users cannot use H3 Max (which was only added on December 6, 2026). When installing, go straight to the GitHub source, not PyPI.

**The open issues contain real demand.** Among the 54 unclosed issues I found one in Chinese: `【Feature Request】关于跨 Camera 的 Shot 场景状态连续性问题`. This maps directly to the limitation that "the video generator does not always respect keyframe semantics". Somebody filed it because they really hit the problem.

There are also issues mentioning it being picked up by OpenMicroDrama, and a few Chinese requests of the "I want to use it for product-selling short dramas" and "how do I connect a commercial API" kind. **That says it is no longer just an academic toy, but the commercialization path is not there yet.**

**The paper's own positioning is "a step toward fully agentic filmmaking"**, not "a production ready system". The authors honestly list four limitations: dependence on closed-source foundation models, automatic evaluation using representational similarity metrics that are insensitive to fine-grained narrative intent, a fragile generation stage, and no audio, dialogue sync, pacing, or interactive revision.

**And it misses one limitation the paper does not mention: closed-source dependencies.** The paper used Gemini-3-Pro-Image, Veo 3.1, Wan2.2, GPT-5.4, all closed commercial models. That means two things: your costs move with upstream pricing, and **your output quality is not fully under your control**. The authors wrote it in the first line of the limitations: "making performance sensitive to model updates".

## 7. Summary: What You Should Do

**If you are making narrative continuous content (short dramas, series animation, brand story films)**: worth trying. Its multi-shot consistency and dependency-graph parallelism are a complete implementation that is rare among open source solutions. Before you use it, factor in the audio and post-production gaps, ViMax does not handle those.

**If you are making voiceover-led product-selling videos**: hold off. Its strength is multi-shot narrative, not the cost efficiency of single-person voiceover.

**If your team has no engineering capability**: hold off. This is not a "download and go" product. You need three sets of API keys, you need to tune YAML, you need to understand how the 13 agents chain together, and when something breaks you have to debug the code yourself.

**If you just want to try the water**: start with `idea2video` + `num_candidates: 1` + 480p 5 seconds, push the cost to the floor, get one full run through the pipeline, and only then talk about production.

**One general judgment to take away**: what this project really teaches us is not "AI can shoot video now", but that **once the underlying models all become APIs, the moat of an AI application moves to "how well you organize the process"**.

The model belongs to the vendor, you can swap it. The process is yours, and nobody can swap it away.

**How many processes does your company have right now that nobody else can take away or replace?** If the answer makes you uncomfortable, that may be worth more thinking about than whether to adopt ViMax.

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
