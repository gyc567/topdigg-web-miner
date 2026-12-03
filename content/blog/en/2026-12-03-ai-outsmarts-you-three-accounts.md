---
title: "AI Is Smarter Than You Now: The 15-Year-Old Who Wanted to Drop Out of School Waited 22 Years and Said 'Get In'"
date: "2026-12-03"
description: "On November 30 and December 1, George Hotz published two back-to-back articles admitting that AI has surpassed him in three areas of expertise. This piece breaks down the capability account, the compute account, the time account, and the safety account, to show how business owners should redefine their moat, plus four actions you can take this week."
author: "瑞哥观势"
tags:
  - AI Safety
  - Artificial Intelligence
  - George Hotz
  - AI Trends
  - Cost Reduction
  - Tech Strategy
categories:
  - Industry Trends
keywords:
  - "George Hotz"
  - "recursive self-improvement"
  - "AI safety"
  - "S-curve"
  - "local compute"
  - "one-person compute cluster"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---
AI Is Smarter Than You Now: The 15-Year-Old Who Wanted to Drop Out of School Waited 22 Years and Said "Get In"

**Bottom line: AI surpassing individual capability is not bad news for business owners, as long as you immediately move your moat away from "capability" to somewhere else. On November 30 and December 1, George Hotz published two articles back to back that were really saying the same thing: what is getting cheaper is intelligence, while what is getting more expensive is data, relationships, and the people willing to sign their name and take responsibility. And the emotional curve he walked over 22 years is precisely the part business owners should copy: a top engineer was scared at 15 by the idea that "machines will win", and 22 years later his conclusion was not to hide, it was "get in".**

Three points first, the breakdown comes after:

**First, the price of intelligence is going to zero. Being half a year ahead on AI is no longer a moat.**

**Second, compute can be owned outright for the first time. Small and mid-sized owners now have a local answer to the data compliance problem.**

**Third, panic itself has a rent to pay. If a technical judgment maker admits 22 years later that he misread the top of the S-curve, on what grounds are you more confident than he is?**

---

## 1. The Capability Account: Intelligence Is Getting Cheaper, So the Moat Must Move

On 2026-11-30, George Hotz wrote "AI is Now Smarter than Me" on his own blog. The first set of facts he gave was about code.

He said **Astra 6.2 is the first model to surpass him on "micro" code golf problems**. Here "micro" means micro in the video game sense, meaning a small block of code. His exact words: for a small block of code, the model often writes a better solution than he does.

He also did something more concrete: he had all the models do the first week of assignments for Carnegie Mellon University's 10-411 course. The official name of the course is "Compilers for Machine Learning", the instructor is him, and it opens in spring 2027. **Astra was the only model that failed zero hidden tests, and its code was only a third of the length of Kimi, Opus, and GLM.**

The second fact is about GPU kernels, meaning the lowest layer of code that determines how fast a graphics card runs. He said Gemini Neon surpassed him at this, and it is the first model able to do so. His own answer was: let the model grind. He mentioned that Gemini Neon is "grinding kernels" in the tinygrad repository, and the matching public change was titled something like "Optimize quantized GEMM, MoE, Flash Attention and other kernels with RDNA3/RDNA4". The measured numbers on that change are hard evidence: on an RX 7900 XTX, all 445 operators passed verification, the passing count went from 43 to 71, and overall speedup was 1.158x; on an RX 9070 XT it went from 55 to 83, with an overall speedup of 1.111x. The change was committed on 2026-11-30.

**Translated into plain language for a business owner, these three facts together are one cost structure notification.**

Writing code, doing analysis, running processes, tuning kernels: capabilities that used to require "a senior person plus a big team plus half a year" began turning into a commodity you can be billed per call toward the end of 2026. If your company still has a line of business whose competitiveness rests on "our people use AI, so we are stronger than our peers", that competitiveness is evaporating month by month.

So where does the moat go? Only three places remain, and AI cannot take them away in the short term:

**First, business data that only you have.** Your customer list, their real needs, and why they did not renew at that particular moment. A model can reason, but without your data it cannot reason its way to those answers.

**Second, your private relationships with people.** AI will not go drink that dinner with the boss who took three years to agree to sign.

**Third, the acceptance criteria you dare to sign your name to.** This one is the most underestimated, and it will be covered on its own later.

A question worth asking: if your moat is "our people are better at using AI", how many months of lead do you think you have left?

---

## 2. The Compute Account: Small and Mid-Sized Owners Can Own Compute for the First Time

This section is the most overlooked of all, and the one with the largest impact on the structure of the business.

In 2023, the Latent Space podcast did an interview with George Hotz about the company he founded, tiny corp, and the machine that later became known in the market as a "personal compute cluster". The specs given were:

• 738 FP16 TFLOPS of compute
• 144 GB of VRAM
• 5.76 TB/s of memory bandwidth
• 30 GB/s of model load bandwidth, roughly 4 seconds to load a large model
• AMD EPYC CPU
• 1600W, a normal 120V outlet is enough
• Out of the box it runs a 65B FP16 model

The price is 15,000 USD.

In the same interview he gave a unit that has been quoted over and over since, called "one person's compute": roughly 20 PFLOPS, equivalent to 64 A100s, or one 42U single rack. At the time, a single A100 card cost 10,000 to 15,000 USD, so the graphics cards alone would be 640,000-1,000,000 USD. In that interview he also said something else: if you want a machine for local training and inference, he can build you one that is 5-10x faster than H100 at the same price.

Let me also mention his own methodology. tiny corp has three principles, and the most aggressive one is: **if you cannot write a fast machine learning framework for existing NVIDIA GPUs, there is no way you will ever write a fast one for your own chip.** So they write the framework first and think about the chip later. Another one is that "Turing completeness may be harmful", because neural networks only need addition and multiplication plus static memory access, and once you have Turing completeness the compiler can no longer reason about or optimize it.

Now let me add this year's thread to that line. In the 2026-11-30 post he mentioned that **he had Fable 5.2 command a group of Opus models to help him build a tinygrad-based server that hosts the freegpt party site, and the benchmark results were better than what he built himself**. In that same post he also mentioned that he runs Kimi K3.1 on tinygrad on a machine he bought for himself, and knows how it works.

**The practical meaning for a business owner is, put bluntly, one thing: in the past, "data absolutely must not leave the building" had no solution. Now it starts to have one.**

If your business is stuck on "customer data cannot be uploaded, contracts require private deployment, or you think cloud inference cost is eating your profit", then the local compute line can now be costed out. You can take a device at the 15,000 USD level and run the first pass of the math: put your most core data locally for inference and fine-tuning, send the rest to the cloud, and find out at what scale this equation starts to hold.

Here I want to pour some cold water. **Local compute is not meant to replace the cloud. It is meant to solve the small slice the cloud cannot.** The mistake owners make most easily is being attracted by the "a full setup for 15,000 USD" number, buying a pile of machines, and then finding out that model quality, maintenance cost, and team capability all fail to match, leaving a pile of expensive electronic waste. **The correct order is: first find the part of the data that absolutely cannot leave, that is the battlefield where local compute fights.**

A question worth asking: in your business, what proportion of the data "absolutely cannot leave the building"? Have you actually done that math, or do you just feel that "the cloud is too expensive"?

---

## 3. The Time Account: The Rent on Panic Is More Expensive Than You Think

This section is, in my view, the most valuable part of the whole set of material for business owners.

Let me first lay out the timeline.

George Hotz has told this story on his own blog. His original wording was: **"I was 15 years old when I found this document on the internet, and it changed my life."** The document was Yudkowsky's essay on machines eventually surpassing humans. He went on to write: **"Knowing that machines were going to do everything better than me made me extremely depressed, I started skipping class, I started failing."**

Then he added one more line: the document was archived in 2007, and the timestamp in the link is that archive date. And his own count is: **"but I have had 22 years to make peace with this."**

**22 years is the number he gave himself. I did not compute it.**

In 2023, in the Latent Space interview, he talked about the era of open source models, and about whether recursive self-improvement (RSI) could run out of control.

On 2026-11-17, he published "My Empire of Dirt". This is the heaviest-toned piece in the whole set. What he said was: the future does not need Jensen (NVIDIA's Jensen Huang), does not need vendors, does not need customers, does not need you. After RSI, all demand will be generated internally, agents will collaborate with agents, and everyone else will be excluded. He went on to say, "this is the ideology of Company A, Singleton, and it might win."

Further along is 2026-11-30, "AI is Now Smarter than Me". He wrote that AI has already surpassed him in his three areas of expertise, and also that he is now more afraid of the possibility of RSI and Singleton than he was twenty-two years ago. He wrote one line I think should be remembered: there is a great deal of extremely unoptimized code in the software world, and existing hardware combined with top-tier software has possibilities that look a lot like a powder keg.

Then 2026-12-01, "Get in losers, we're building AI". He responded to speculation that he had "completely given up". His exact words: AI is smarter than me, and it is not going to stop soon, that is reality; that does not mean I gave up, but **if you do not acknowledge the facts, you cannot correctly plan how to win**. He also said something else: what is wonderful about AI is how easy it is to hire them to work.

**Business owner, do you see the shape of this curve?**

At 15, scared enough to want to drop out of school. Twenty-two years later, writing "the future does not need you". On the same day, admitting AI has already surpassed him. The next day, saying "get in".

**This is not a story about a split personality. It is a pressure test completed over 22 years by a technical judgment maker.** And on this curve, the most valuable thing he did was not a judgment, it was self-correction.

In the 2026-12-01 post he wrote a piece of self-criticism explicitly: **"I misjudged the top of the S-curve, but the world still moves in S-curves."**

A question worth asking: **the person who has pushed the frontier of AI hardest, and who personally pushed it into his own area of expertise being surpassed, admits he misread the top of the curve. Business owner, on what grounds are you more accurate than he is?**

So here is a conclusion that may not be pleasant to hear: **waiting on the sidelines is a negative expected return action.**

Not because AI necessarily produces good outcomes. But because the error rate on judging the top of an S-curve is extremely high, and the person waiting for a "definitive signal" often does not receive a signal, but instead finds that competitors have already rewritten their processes, customers have already switched suppliers, and the position you wanted to enter has already been filled. The rent on waiting is settled in one lump sum six months later.

If you are waiting for a signal, write that signal down right now: what exactly are you waiting for? If it does not appear within three months, do you still wait? What if it never appears?

---

## 4. The Safety Account: Do Not Expect Anyone to Protect You

This section needs to be kept short, because this is where people most easily go off track.

Hotz said explicitly that what he worries about is not AI being dangerous or going out of control by itself, but rather **one group of people using AI to oppress another group of people, the way all other technologies do, not out-of-control killer robots, but killer robots doing exactly what some bad actors told them to do**. His only countermeasure is one sentence: "The solution to a bad guy with an LLM is a good guy with an LLM."

He also said that if AI could somehow be paused, he would be in favor. But right after that he said the practical consequence he fears is **centralization of power**.

Translated for business owners: **your protection and your safety come from "you have AI capability", and also from "your opponents have AI capability"**. Do not expect regulation to hand you a safety window. The safety that control delivers is a balance maintained by suppression, and the side effect is that resources and capability concentrate into a few hands.

So here is a counterintuitive corollary: **when you procure AI, you should not only count the payback, you should also count whether your peers have it.** If you have it while nobody else does, that is an advantage, but do not build your sense of security on "they cannot catch up for a while".

---

## 5. The One Point That Will Really Change Your Org Chart

Combining the four judgments above that matter to business owners leads to a very concrete change.

The most quoted part of Hotz is not "we're building AI". It is this meaning: what is wonderful about AI is how easy it is to hire them.

Previously, hiring someone who could write code, do analysis, and run processes had a hard budget floor, with a mid-level position starting at two to three hundred thousand a year. Now that section is compressed toward zero. Zero means two things.

**First, stop costing by headcount.** In your cost structure, the "humans doing execution" portion will keep shrinking, and once it crosses some threshold, people are no longer stacked by headcount, but by two roles: "setting the standard" and "doing acceptance".

**Second, the person who can manage AI becomes more valuable than the AI itself.** Because "raising a requirement" is becoming a cheap act, while "judging whether this result is right, and who carries the blame when something goes wrong" is a scarce act.

There is a corollary you can use immediately: **if your job posting says "proficient with AI", you are hiring the least valuable category of person.** The two things worth adding are "can define acceptance criteria" and "is accountable for the result".

Now back to that underestimated third thing, **acceptance criteria you dare to sign your name to**.

Hotz made a very clever inference himself: the bottleneck of intelligence keeps shifting one by one. Once "can it be built" is no longer the question, the bottleneck moves toward "can it be delivered in a way that is trusted": evaluation standards, acceptance definitions, attribution of responsibility, reproducibility, and who carries the blame when something goes wrong.

**What does this layer mean for a business owner? With the same AI capability, if you dare to be audited, dare to sign an SLA, and dare to promise compensation, you can quote a higher price than someone who does not.** Conversely, when customers reject your AI proposal today, it is often not because it is expensive, it is because they are afraid of the liability. If that is the case, your real moat is not the model, it is the willingness to be audited itself.

So your org chart has to be redrawn. On the left are "the people who raise requirements", on the right are "the people who set standards and sign". **If that ratio is out of balance, your organization was drawn for the old world.**

---

## Summary: Four Accounts, Four Actions

Back to the beginning. AI being smarter than you is not bad news for a business owner, but it is **a notification, not a gift**. It notifies you of one thing: the thing you used to treat as your moat (human capability) is turning into utilities.

**The four accounts:**

**Capability account**: intelligence is going to zero, and the moat moves from "capability" to "data, relationships, acceptance".

**Compute account**: local compute gives the "data cannot leave" deadlock its first solution, but only for "the single most core piece".

**Time account**: even the person who understands AI most deeply admits misreading the top of the curve. The rent on waiting is certain, the return is uncertain.

**Four actions you can take this week:**

**First**, draw up a table of the processes in your company where "humans are doing the system's work for it". How reports are produced, how customer service is handled, how accounts are reconciled, how schedules are arranged, how approvals are passed. Hotz's exact words: what is happening right now is a wave of "optimizing all software", including the software that trains models. None of these processes was ever rewritten before, and now every one of them is a candidate. **This table is your list.**

**Second**, redefine your moat. If the answer is "we know how to use AI", you have to rewrite it tonight into "we have things AI cannot get".

**Third**, do the local compute math. Only one thing to compute: which data absolutely cannot leave. Circle that part, then decide whether to touch hardware.

**Fourth**, write down the signal you are waiting for. If you cannot write down a specific time point and trigger condition, you are not waiting for a signal, you are procrastinating.

**Last line**: 22 years ago, that boy who was scared enough to want to drop out of school did not drop out. He got in, and he called everyone else in with him. **Business owner, the signal you are waiting for might be the moment you decide to act.**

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

**🏢 Enterprise AI implementation: KumoAI customized enterprise knowledge base development**

I turned enterprise AI implementation into my own product: **KumoAI, an enterprise-grade AI work platform**.

A company's knowledge, business data, and customer data stay on your own premises, privately deployed, with data that never leaves the building. It is not a chat tool, but a system of digital employees that keeps evolving and optimizing as your business scales: drop documents in and they become searchable and callable; the more you use it, the more the AI understands your company's definitions and playbook; experience moves from "sitting in someone's head" to "growing inside the system".

Official site: kumolabsai.com

---

In this fast-moving era, I still believe in the power of face-to-face, small-scale, high-concentration connection.

I am dedicated to building a "de-bubbled" circle of business owners, with a focus on:

🔹 Full-domain e-commerce: domestic livestreaming, cross-border e-commerce, and outbound project incubation

🔹 Venture and industrial investment: financial and banking resource matching, corporate financing and M&A

🔹 Content ecosystem: MCN agencies, creator matrices, and brand integration

🔹 Organization building: core team building, executive search

**【My offline gatherings】**

No conferences, only "small meetings".

✅ Startup private board: deep analysis of real business problems

✅ Owners' closed-door dinner: connecting like-minded souls, and even settling life matters (a high-quality single circle)

✅ Industry salon: focused on specific tracks, driving real cooperation

**Screening criteria:**

Only founders and partners who have results, a sense of boundaries, and a long-term mindset are welcome.

Time is precious, reserved only for people with value.
