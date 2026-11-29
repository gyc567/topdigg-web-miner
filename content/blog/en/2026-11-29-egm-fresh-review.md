---
title: "Google Open-Sourced Its Internal AI Review Method: Put an AI That Never Heard Your Explanation to Work Tearing Your Plan Apart"
date: "2026-11-29"
description: "Google open-sourced the AI coding assistant methodology it uses internally, and the method is simple: have an AI that never heard your conversation review your plan. This post gives measured repository data (23,664 stars, 1,740 forks, 223 commits, 39 contributors, Apache-2.0, 8 skills, 10 reviewer personas, 5 review stages), the core mechanism (the elephant keeps the context, the goldfish deliberately forgets), what each of the five stages reviews, three things an owner can copy directly, and four traps you must know: the README states plainly that it is not an official Google product, context isolation has an unfixed #237, maintainer concentration is extreme, and several clients still have not been verified end to end."
author: "瑞哥观势"
tags:
  - Open Source Analysis
  - AI Tools
  - Team Collaboration
  - Cost Efficiency
  - Methodology
categories:
  - AI Tools
keywords:
  - "Elephant-Goldfish Model"
  - "EGM"
  - "google/elephant-goldfish-model"
  - "AI Review"
  - "Context Isolation"
  - "egm-review"
  - "egm-drift-report"
  - "Apache-2.0"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---
# Google Open-Sourced Its Internal AI Review Method: Put an AI That Never Heard Your Explanation to Work Tearing Your Plan Apart

**Conclusion first:** Google has an internal methodology for AI coding assistants, and it just open-sourced it as `google/elephant-goldfish-model` (official site egm.dev). It does not solve "AI writes code not fast enough". It solves something a business owner should care about more: **your current AI assistant is too agreeable.**

You treat it as a consultant and it truly acts like one. You say go east and it says the east side is beautiful. You say this plan looks solid and it hands you a polished feasibility analysis. It will not tell you that the three sentences you just said hide a premise, and that premise can add two months to the whole project.

This methodology does exactly one thing: **have an AI that heard nothing review you.** It only sees the document you wrote down, not the conversation between you and the AI. So the assumptions you thought you had already explained but actually never wrote down float up on their own.

From the owner's view, its value is not in the code (this project has almost no product code). It lies in **turning "let the AI review me" from mysticism into a process with fixed steps.** With fixed steps it can enter your company process and become a gate that does not depend on the boss's mood.

But let me put it bluntly: **this is a project open-sourced barely more than a month ago, still on v0.1.x, driven by one person, and it explicitly states that it is not an official Google product.** You can copy the methodology directly, but test the toolchain on a small scope first.

Now let me lay out the conclusions, the facts and the traps.

---

## 1. What It Actually Delivered

Pin down the facts first. Every number below comes from my own measurement of the repository, the releases and the official test records, not from hearsay.

| Item | Fact |
|---|---|
| Repository / official site | `google/elephant-goldfish-model` / egm.dev (official site returns HTTP 200) |
| License | Apache-2.0 |
| Star / Fork / Watch | 23,664 / 1,740 / 81 (measured on the morning of 2026-11-29; the site homepage itself says "24k", rounded) |
| Open items | 166 (in a sample of 100: 44 issues, 56 PRs) |
| Repo creation / first commit | Repo created on 2026-09-13, first commit only on 2026-10-21, 37 empty days in between |
| Days since open sourcing | 39 days (counted from the first commit on 2026-10-21) |
| Commits / contributors | 223 commits, 39 contributors (API figure, includes machine accounts) |
| Commit concentration | Lead author 132 commits, runner-up 8 (the `dependabot` bot has 12) |
| Released versions | v0.1.0 (10-27), v0.1.1 (11-06), still no third one |
| Number of skills | 8 (brainstorm / draft / resolve / review / review-loop / bootstrap / lite / drift-report) |
| Reviewer personas | 10 (measured from the agents directory) |
| Review stages | 5 (Stage 5 to Stage 9, see below) |
| Code composition | About 31,000 lines in the whole repo: Markdown 12,000, JSON 8,500, YAML 1,600, Python 7,500 |
| What Python is really for | Of the 7,521 lines, 1,806 are the automatic PR triage script in CI; most of the rest is tests; the plugin itself is almost entirely Markdown |
| Origin | Dave Rensin's long Medium post from April 2026; an update inside it states Google allowed the team to open-source its internal plugin |

One thing must be spelled out, so that the "google/" prefix does not fool you. The last line of the README reads: **"This is not an officially supported Google product."** It is hosted under Google's organization account, and the profile of the lead author `n3wth` shows he is Google's head of AI products, but **the project itself carries no Google product endorsement and no SLA**. I will come back to this in the traps of section 4 below.

One more detail worth an owner's attention: **the repo was created on September 13, yet the first commit only landed on October 21, leaving 37 empty days in between.** Combined with the author's own words that this is "a plugin we use internally", it shows the team ran it smoothly inside Google first and released it later, rather than bolting a README on after going viral. That kind of restraint is usually a good sign.

---

## 2. The Part That Is Actually Valuable

### 1. Elephant and Goldfish: One Remembers, One Forgets

The name of this project is the entire methodology.

**The Elephant** is the AI that writes the plan with you. It remembers your project background, your requirements and every decision you have made before. It is the remembering one, responsible for exploring the problem and drafting the document.

**The Goldfish** are the AIs that come to review the plan. Every goldfish is a **brand-new session**. They can only see the document you wrote down and the source code it references. **They cannot see the conversation between you and the Elephant at all.**

Why deliberately make it forget?

Because agreeing with you is what AI is best at, and also what AI is least useful for. You and the Elephant talked for three hours, and the plan already contains your assumptions. The goldfish never saw those three hours, it only looks at what is on paper. Anything not on paper, it treats as nonexistent.

So everything you thought you had already said turns into a gap.

### 2. Five Gates, Each Harder Than the Last

The official `/egm-review` skill splits the review into 5 stages, each stage producing its own report file:

| Stage | What it does | Who reviews |
|---|---|---|
| Stage 5 First Contact Pull-Back | Look from the highest level whether the architecture is over-designed and whether existing code can be reused | Skeptical architect + inventive catalyst (in parallel) |
| Stage 6 Comprehension Test | Read the document from the zero-background "novice" point of view and see whether it can be understood | Naive reader persona (**it is given no context**) |
| Stage 7 Critical Review | Hostile design critique + structural layout check + copy editing | Three reviewers in parallel |
| Stage 8 Mid-Way Pull-Back | Re-review the conclusions of the first half and check whether anything drifted | Skeptical architect (carrying the Stage 5 report) |
| Stage 9 Ready to Land | Check whether the implementation plan is genuinely executable and whether it pushes decisions back to the implementer | Tech lead + codebase detail audit + copy editor |

Stage 6 is the harshest gate by design, and also the one most worth copying: **it explicitly gives the reviewer no context at all**, hands over only the document itself, and checks whether someone who knows nothing about your company can read it. Whatever the document fails to make clear is a defect.

Stage 9 is equally practical: **if the implementation plan still contains design decisions the implementer has to make alone, it fails.** This one strikes straight at the old disease of "AI-generated plans look complete but leave the hardest work to humans".

After all 5 stages finish, the results are aggregated into a single list with priorities (blocking / important / minor), plus a traceability matrix that maps every original finding to the merged action items.

### 3. It Also Fixes the Gap Between Docs and Code

What the `/egm-drift-report` skill does is simple: it compares the design documents in the directory with the current source code one by one, and reports **the places where the docs have already gone stale**. The doc says A, the code is B, and you decide which one to change.

For an owner this may be worth more than the review itself. Documentation rot inside a company is inevitable, because changing code costs far less than changing docs, and doc rot hits new hires and cross-team collaboration directly.

---

## 3. Three Things an Owner Should Copy

### 1. Change "let the AI help me" into "let the AI review me"

The author makes an analogy in the original post: an ordinary person buying a car will let the AI research and write a nice car-buying report, then buy according to it. The author says this is wrong, and badly wrong.

The correct posture he offers is a different prompt: **"I will tell you what I have in mind, but my task is definitely incomplete. Your task is to keep asking me questions until I say stop."**

In plain terms an owner can use: **right now you are treating the AI as a researcher; the posture you actually want is to treat it as an interrogator.**

The change costs zero and the effect is visible immediately. The next time you discuss a plan with an AI, do not open with "help me analyze this". Open with "list your objections first".

### 2. Get a Second Party Who Has Never Seen Your Context to Re-review

This is the most valuable and least used step in the whole methodology.

Most teams use AI serially: one person talks to the AI until the end, the AI goes along, and a document comes out at the end. **Every compromise and assumption made in that conversation sinks into the part of the document nobody can see.**

What you need to add is **a party with no context**. It can be another AI session (that is what EGM does), a colleague who did not join your discussion, or a product manager who does not understand technology.

The test is simple: **has this person seen your conversation with the AI? If they have, the forgetting has failed; only if they have not seen it does it count.**

### 3. Write Down Who Makes Each Decision

The Stage 9 criterion deserves to be pulled out on its own: **a plan that still leaves decisions for the implementer to make is a failing plan.**

When a boss tells a subordinate "go make me a plan", the worst outcome is not a plan but a document that looks complete while pushing key decisions back to the executor. This criterion can go straight into your acceptance standard: **when a plan comes in, first grep it for words like "to be decided" and "suggested". If they are there, send it back.**

---

## 4. Four Traps You Must Know

### 1. It Is Not an Official Google Product

Say it once more, because the "google/" path really does make people relax too early. The README is clear: this is just their internal plugin put out in the open, with no Google support commitment, no SLA and no compatibility guarantee.

**What it means for you**: borrow the methodology freely, but do not write it into your project proposal or external marketing as "an industrial-grade plan endorsed by Google".

### 2. Context Isolation Has a Known Flaw, Still Unfixed

This is the one an owner most needs to know. The repository has 4 issues labeled `isolation`, and #237 "Exclude host instructions from Codex and Antigravity reviewers" is still **open with zero comments**.

What it says: the Codex and Antigravity reviewers **read the `AGENTS.md` and `GEMINI.md` instruction files in the project along with everything else**. The official test records admit the same thing, with the line "instruction-file exclusion was not tested".

**What does this mean?** If your project has project-level instruction files written for AI, those instructions leak into the reviewer's context. The reviewer is no longer a pure novice, and its judgment can be steered by the project instructions.

Fortunately `#237` at least shows that the official project knows the issue exists, it is just not solved yet. The isolation records for the Claude Code and Codex paths are relatively more complete.

### 3. Maintenance Is Extremely Concentrated

Of the 223 commits, the lead author has 132 alone and the runner-up has only 8. Of the 39 contributors, most are small contributors with three to five commits.

This structure is common early in an open source project, but the risk is real: **the critical path is basically one person's judgment.** The author's profile says he is Google's head of AI products, based in San Francisco, focused on making AI assistants "remember, adapt and earn trust". In other words, his day job is at Google, this project is the output of his methodology, not production code he writes inside the company every day.

What it means for an owner: **this is a methodology project, not infrastructure with an enterprise-grade maintenance commitment.** Do not bet your core company process on it.

### 4. Maturity Is Genuinely Low

The official test records are honest, here are the key ones copied straight:

- The Claude Cowork run **was cut off by a usage limit at Stage 8**; the actual output of Stage 9 and of the isolated subprocesses has not been verified
- The ChatGPT Work run **had the freshness probe return UNKNOWN**; whether isolation actually took effect was not measured
- The omp path **only had community installation verification; the end-to-end fixture was not run**
- On Muse the **named agents cannot spawn**, so every review went through the generic fallback path

On top of that, the standalone Antigravity IDE is **explicitly not supported**, because it does not expose the new context tool `invoke_subagent`. The author is blunt in the docs: **if your tool has no subagent capability, the review skill stops outright instead of pretending to run inside the same context.**

This design choice is a plus (better to do nothing than to fake it), but it also means **it has prerequisites for your toolchain**. Before installing, confirm whether your client can open independent sub-sessions.

---

## 5. How an Owner Should Actually Use It

Do not roll it out company-wide on day one. Take these three steps in order.

**Step one: doable this week, zero cost.**

Set one rule in your AI tooling: **for any planning task, make the AI list its objections before it writes the plan.** A one-line prompt change, nothing to install. Enjoy what it feels like to be questioned by your own AI.

**Step two: within a week, run an isolated re-review on one project that is really in flight.**

Send the plan document to an AI session that **took no part in the discussion at all**, and let it do exactly three things: find flaws, find assumptions that were never written down, and point out which decisions were pushed to the executor. A colleague who was not involved can play this "goldfish" too. You will immediately see which parts of the plan were only held together by the conversation.

**Step three: if the first two steps paid off, then consider the toolchain.**

Before that, confirm three things: **your client supports independent sub-sessions** (if not, the skill stops outright); **you can live with how instruction files like `AGENTS.md` in the project affect isolation** (#237 is unfixed); **you accept this level of maturity, v0.1.x**.

If you do adopt it, start with a non-core project, and make `/egm-drift-report` the first thing you use: **let the docs catch up with the code first**, that is the most direct benefit and the lowest risk.

---

## Summary

The real contribution of this project is not the code, it is one reminder: **your AI assistant remembers too much, and that is why it never dares to contradict you.**

To get reviewed, you must first arrange for someone who does not remember.

Three lines an owner can take away:

1. **Let the AI review you, do not let the AI do the work for you.** Change the prompt from "help me analyze" to "question me first".
2. **Add a party with no context.** When the same person talks to the same AI until the end, the document it produces will necessarily carry the assumptions that were never written down.
3. **No "to be decided" allowed in the document.** A plan that pushes decisions to the implementer is not a plan.

As for the EGM project itself: Apache-2.0 license, copy the methodology freely, test the toolchain on a small scope. **It is the person who writes the memo, not the person who gets the job done for you.**

And if you want to move this from the prompt level to the process level, there is another thing I would rather talk about: **in your company today, which quality gate genuinely does not depend on the boss's mood?**

---

Eric|瑞哥
广东 深圳

✅Former IBM architect｜co-author of the blockchain book "Core Blockchain Technologies and Applications"
Tech code repo:https://github.com/gyc567
Personal site:www.topdigg.com
💼Former CTO of a Singapore asset management firm
👉Principal of the WeChat public account "瑞哥观势"
💎Focus: creating wealth and preserving it
🎯Focused on business owners: cutting cost and boosting efficiency with AI
微信:360369487

---

**🏢 Enterprise AI implementation: KumoAI enterprise knowledge base custom development**

I turned enterprise AI implementation into my own product: **KumoAI, the enterprise-grade AI work platform for companies.**

Your knowledge, business data and client data stay local, deployed privately, and the data never leaves. It is not a chat tool. It is a digital employee system that keeps evolving and improving as your business scales: drop documents in and they become searchable and callable; the more you use it, the better the AI understands this company's language and playbook; experience stops "lying in somebody's head" and starts "growing inside the system".

Website：kumolabsai.com

---

In this fast-paced era, I still believe in the power of face-to-face, small-scale, high-density connections.

I am dedicated to building a "de-bubbled" circle of founders, focused on:

🔹 Full-spectrum e-commerce: domestic livestreaming, cross-border e-commerce and overseas project incubation

🔹 Venture and industrial investment: financial and bank resource matching, corporate financing and M&A

🔹 Content ecosystem: MCN agencies, creator matrices and brand integration

🔹 Organization building: core company team assembly and executive search

**【My offline gatherings】**

No big conferences, only "small meetings".

✅ Founder private board: deep dissection of real business problems

✅ Founders' closed-door dinner: meeting people on the same wavelength, and even solving life matters (a high-quality single circle)

✅ Industry salon: zeroing in on a specific track and turning it into real collaboration

**Screening criteria:**

Only founders and partners who have results, a sense of boundaries and a long-term mindset are welcome.

Time is precious, and it is only spent on people worth it.
