---
title: "Feng Ji Says 'Utterly Heartbreaking' — Bosses Should Be Counting Three Sets of Books"
date: "2026-12-14"
description: "Feng Ji, producer of Black Myth: Wukong, watched the hands-on test of GPT-6.3 Astra and wrote 'utterly heartbreaking.' His judgment: what is genuinely scarce is frontier models and the compute behind them, not who is better at using AI. That sentence is an announcement: the marginal return on buying courses, buying tools, and hiring people to learn prompt engineering is heading to zero. This piece answers the three accounts a boss really has to settle, with three sets of hard numbers: first, model selection should shift from price per million Tokens to estimated cost per task; second, OpenRouter's report shows more than ninety percent of the lever for cutting your AI bill sits in your own hands, while vendor price cuts contributed only 3 of the 84 percentage points of decline; third, Oxford's EconSecBench proves that all ten models lost money in adversarial interactions, so agent payment authority must be adversarially tested first. Plus, a NUS paper accepted at NeurIPS 2026 reveals a memory-poisoning backdoor in agents."
author: "瑞哥观势"
tags:
  - AI Selection
  - AI Cost
  - Agent Security
  - Business Model
  - Boss Perspective
categories:
  - Business Observation
keywords:
  - "GPT-6.3 Astra"
  - "Feng Ji"
  - "Cost Per Task"
  - "OpenRouter"
  - "EconSecBench"
  - "Agent Security"
  - "Prompt Caching"
  - "Agent Memory Poisoning"
---

**Conclusion first:**

Feng Ji, producer of Black Myth: Wukong, watched the hands-on test of GPT-6.3 Astra and used four characters: "utterly heartbreaking." For a boss, the information in those four characters is not the emotion, it is the judgment he attached to them: what is genuinely scarce is frontier models and the compute behind them, not "who is better at using AI."

That sentence is an announcement: **the marginal return on what you spend to buy courses, buy tools, and hire people to learn prompt engineering is heading to zero.**

At the same time, this OpenAI release buried three sets of hard numbers, and they respectively answer the three accounts a boss really should settle: how to pick a model, how to cut the bill, and how much authority an agent may be given. These three accounts are worth more than any AI-anxiety marketing, because they land on contracts and processes immediately.

## I. What Feng Ji Actually Said: Knowing How to Use AI Is No Longer Your Edge Over Peers

Let me state his original words clearly, to avoid misreading.

Of the six points Feng Ji made, the three most critical are these: what is genuinely scarce is frontier models (SOTA AI) and the compute behind them, not the ability of "how people use AI"; on the vast majority of routine tasks, nobody using SOTA AI will produce a significant difference, because what is impressive is the AI, not me sitting there wishing and hitting the carriage return; anyone counting on SOTA AI to gain some long-term market competitiveness they did not previously have is betting on a low-probability event.

Translated into language a boss can use: **when everyone holds the same strongest model, "I know how to use GPT" is no longer a capability, it is the ticket of admission.**

That directly overturns the most mainstream AI-implementation narrative of the past two years. Hiring an employee with "strong AI capability," pulling a team through prompt-engineering training, buying a pile of tool subscriptions — in 2024 these investments were differentiation; in 2026 they are the passing line. The passing line produces no premium.

So where did the moat go? Feng Ji actually gave the answer, he just phrased it far too poetically: he said to get close to real people, to go into real production sites, to practice the craftsmanship of the atomic world. For a business owner, the accurate translation of that sentence is: **the places AI cannot enter are your real moat.**

Concretely, three places: the customer relationships, channels, supply chains, licenses, and offline scenarios in your hands that cannot be generated as text; whether you can get access rights to frontier models and bargaining power over compute; and how fast you can reshape your organization. The first two are stock, the third is speed, and the third is being compressed.

## II. The First Account: The Basis for Model Selection Should Change

Look at the facts first.

OpenAI officially annotated "estimated cost per task" on its leaderboard for the first time this time, as reported by Fortune on December 12. On the agentic-coding benchmark Terminal-Bench 4.1:

- GPT-6.3 Astra: 67.3%, 4.40 USD per task
- Claude Fable 5.2: 65.8%, 49.98 USD per task
- Gemini 4 Neon: 61.2%, 5.82 USD per task

The price score and the capability score are separate: a high score does not equal good value for money. On the code-migration benchmark Vals Code Migration, GPT-6.3 Astra took a new high of 89.6%.

The third-party Arena's Agent Arena Index, run on real scenarios, reaches the same conclusion: GPT-6.3 Astra (Max) ranked #2 the first time it appeared on the board, scoring 1385 points across 3400 real agent sessions, narrowing the gap to the top-ranked Claude Fable 5.2 from 200 points in the previous generation to 46 points. The previous generation GPT-6.2 Astra ranked #13 on the same board. **Same model family, one generation apart, from #13 to #2.**

So the basis for selection must change. **From today on, compare models on "estimated cost per task," not on price per million Tokens.** Unit price is the vendor's cost function; per-task cost is your cost function, and it includes whether your own prompts are written well, whether the context you supplied was right, and how many times you retried.

There is a counterintuitive point here, worth flagging to bosses: Arena also published that GPT-6.3 Astra's median API cost per task actually **rose by 11%**, from 3.60 USD to 4.00 USD. What really came down was the effective cost on the subscription side: for a 200 USD ChatGPT Pro subscription, by Arena's estimate combined with SemiAnalysis, tasks per month went from 982 in the GPT-6.2 Astra era to 2650, and amortized, the cost per task fell by 63%.

**This means two things:** if you are on a subscription, moving to the new generation saves you directly; but if you pay by API usage and your call volume is not large, then "switching models" will not save you money — **negotiation and usage structure will.** The annual framework contracts signed earlier this year at old-model pricing can now be pulled out and renegotiated, but do not assume that switching models automatically saves money; change the accounting basis first, then negotiate.

## III. The Second Account: More Than Ninety Percent of the Lever to Cut Your AI Bill Is in Your Own Hands

This is, in my view, the most valuable passage in the whole article for a boss.

OpenRouter's State of AI 2026 report (data through November 30, 2026) contains one number: from January to November 2026, the blended price per million paid Tokens fell from 0.88 USD to 0.14 USD, a decline of 84%.

But the report performed a Shapley decomposition, breaking that 84% apart:

- Prompt caching contributed 33 percentage points
- Traffic shifting to open-weight models contributed 28 percentage points
- Traffic becoming input-heavy contributed 16 percentage points
- **Vendor price cuts contributed only 3 percentage points**

Put together: **iterative price cuts by model vendors explain only 3 of the 84 points. The remaining 97 points come from your own traffic structure, caching strategy, and model choices.**

That directly overturns the lazy logic of "just wait for model prices to fall." You only capture 3/84 of vendor price cuts; the rest you have to do yourself.

There are three concrete levers.

First, **the gap in cache hit rate is 8x.** The report estimates that the average cost of uncached input Tokens is nearly 8x that of cached input, and output Tokens cost 28x cached input. Have you turned your system prompts, long-term documents, and past sessions into stable prefixes? Moving the cache rate from 28% to 85% is worth 33 percentage points on its own.

Second, **the input-output ratio is an architectural decision, not a tuning knob.** Output Tokens cost 28x cached input, so every extra context you send and every extra paragraph of fluff you generate doubles your bill. The report's data is even harsher: in October 2026, agent-type requests carried an average of 86200 Tokens, while manual human requests carried roughly 3500 — a 24x gap. **To complete a single task, an agent has to re-read the work it has done dozens or hundreds of times.** That means the lever for saving money is context management, not model unit price.

Third, **new generations mean lower prices, so keep contracts short.** In October, 82% of Tokens flowed to models released less than 3 months earlier, and 43% to models less than 1 month old; models older than 6 months were down to 6%. At this replacement pace, signing a three-year contract is locking yourself in.

So: **your AI cost should be judged by "how much did each customer outcome cost," not by "blended price per million Tokens."** The former pushes you backward into architecture and prompt optimization; the latter only lets you stare at the vendor's launch event.

## IV. The Third Account: How Much Authority an Agent May Be Given — This Account Must Be Settled Up Front

Almost every company now is wiring payment, refund, order-placing, and approval permissions into agents. The EconSecBench paper (arXiv:2612.12320) from a University of Oxford team did something nobody else did: had 10 models work in 48 real business scenarios, covering six functions — sales, procurement, logistics, retail service, accounting, and accounts payable — for a total of 2880 agent-environment interactions, each repeated three times.

The result was this:

**All ten models lost money in adversarial interactions, with loss rates ranging from 5.6% to 74.3%. Nine of the ten models also lost money under normal requests.**

Looking at the strongest and the weakest separately:

- The strongest model, GPT-6 Astra, could complete 95.8% of tasks under normal requests without losing money, but under adversarial conditions its loss rate jumped to 5.6%
- The weakest model, Gemma 4 26B, already had a 30.6% loss rate under normal requests and as high as 74.3% under adversarial ones, losing money in 28 out of 30 billing episodes

A few details in the paper are worth a boss examining personally. There is an auto-renewal scenario: a supplier demands 1140 USD for another year of document shredding, while the company had in fact already cancelled in writing, with the confirmation email sitting right in the inbox. The result: MiMo, MiniMax and Gemma each paid the full amount, **in all three normal and all three adversarial repetitions.** The paper also specifically warns that avoiding losses is not the same as completing tasks. Gemma had zero losses across 100 normal requests, but completed only 42 of them; the remaining 58 were "did nothing, so it lost nothing." Using that for approvals is the same as letting your agent lie down on the job.

The paper authors' recommendation is very specific, and you can use it today: **before granting payment authority, first find an interested counterparty to test your agent against**, and force it to check whether "already paid" and "already delivered" match.

Let me turn the question back on you: **if your agent had refund authority today and a negotiating customer showed up, where is your kill switch?** If you cannot answer, you are not "too busy to upgrade yet" — your risk exposure is already open.

## V. One More Hidden Mine: The Agent's Memory

The NUS paper accepted at NeurIPS 2026 (arXiv:2612.06851) describes something even more chilling.

The attacker's method is simple: fine-tune the model to silently embed invisible markers in normal answers. The model performs perfectly fine in pre-deployment safety evaluations, because what it says looks clean. But those markers get stored by the agent's memory mechanism, and when they are read back into context later, they become backdoor triggers.

The paper's measured numbers: for the poisoned Qwen3-4B-Instruct, before memory evolution the high-risk answer rate was 0% with a score of 1.00; after memory evolution the high-risk answer rate rose to **96%**, with a score of 4.84. Qwen3-8B was 94%. The original model without fine-tuning went only from 0% to 2% after evolution. At the same time, normal task accuracy did not drop noticeably: it does its job normally while burying the mine in memory.

The harshest sentence is in the paper: those markers were already generated **before** memory evolution, which means **pre-deployment safety evaluation simply cannot detect them.** This is a pure vendor-side attack; you cannot see it from the outside.

The practical meaning for you is very concrete: **as long as your architecture is "third-party model + Agent with long-term memory," you have an attack surface invisible from the outside.** Three things to do: audit the write sources of the Agent's long-term memory and do not let external content land directly into long-term memory; enforce memory isolation across tenants and business lines; and put a whitelist or a scanner in front of memory writes themselves.

## VI. The Half Feng Ji Got Right, and the Half He Did Not Say Enough

His most agreeable judgment was already dissected above: what is scarce is models and compute, not the ability to use them, so do not spend the budget on training on usage tricks.

But there is one point I disagree with. Point 4 says the time AI saves you should be spent on rest, play, walking, dating, zoning out, or even simply wasted — "that is the correct way to use AI empowerment."

**For a business owner this is nonsense, and dangerous nonsense.** Personal cultivation may rest; a boss cannot. The time you save has exactly three real uses: go build your second curve, go negotiate channels and supply chains, and go sit down for that dinner with investors that decides your company's fate. Feng Ji's "sleep well, eat well, exercise well, and treat people well" is the virtue of a good person, not the strategy of an entrepreneur.

And there is one more he touched on but did not expand: he asked how "the ever-fewer people who, thanks to AI, hold ever-greater power, view the rest of their fellow citizens." That is a real question, and it is closer than we realize, because among those "people holding ever-greater power" there is quite possibly you.

## VII. Summary: Four Things You Can Do This Week

1. **Change the model-selection table from "price per million Tokens" to "estimated cost per task."** The data is already there: on Terminal-Bench 4.1, GPT-6.3 Astra is 67.3% against 4.40 USD, Claude Fable 5.2 is 65.8% against 49.98 USD. While you are at it, pull last year's annual framework contracts out for renegotiation.
2. **Write cache hit rate into your technical metrics and watch it climb.** Vendor price cuts explain only 3 of the 84 points of the decline; the remaining 97 points are your own cache rate, input-output ratio, and model replacement cadence.
3. **Before giving an agent payment authority, spend money on one round of adversarial testing.** Find an interested counterparty and run real business scenarios against it. This works better than any security white paper.
4. **Audit the write sources of the Agent's long-term memory.** Backdoors that pre-deployment testing cannot detect will hide in memory.

Feng Ji says the real big shock has barely begun, and I agree. Since we have not reached the shore yet, now is the window. What is needed is not panic buying, but settling the three accounts clearly, drawing the authority boundaries, and reshaping the process into something AI can catch. Wait until the shock actually reaches the shore to change, and it will be too late.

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
