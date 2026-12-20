---
title: "Has JEPA Really Been Solved? What Bosses Should Really Look At Is Cost"
date: "2026-12-20"
description: "Zhejiang University first-year PhD student Sun Junhan posted on X on December 13 claiming to have completely solved JEPA, and LeCun left an eye emoji, and the Chinese community mocked him for a week. This article checks the real data in two papers, INTACT (arXiv:2607.26056) and SADL (arXiv:2611.21596): collapse rate from 50% down to 0%, planning latency from 1.48 seconds down to 4.8 milliseconds, 95.61% success rate without search, and it also explains why the claim of having completely solved it does not hold up (the paper code and weights are still not public, JEPA is a technical direction rather than a single problem, and LLMs and world models are simply division of labour). The real conclusion is that the cost of teaching machines the physical world may have dropped by an order of magnitude, and what bosses should do is break down their own AI cost structure and build an independent evaluation set."
author: "瑞哥观势"
tags:
  - Embodied AI
  - World Models
  - JEPA
  - Robotics
  - AI Cost Reduction and Efficiency
  - Industry Observation
categories:
  - In-Depth AI Industry Analysis
keywords:
  - "JEPA"
  - "INTACT"
  - "SADL"
  - "world models"
  - "representation collapse"
  - "Yann LeCun"
  - "embodied AI"
  - "robotics data cost"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

**Conclusion first:**

On the evening of December 13, Sun Junhan, a first-year PhD student at Zhejiang University, posted three lines on X saying that he had "completely solved JEPA" and that "LLMs really did go down the wrong path". LeCun left a single approving eye emoji. The Chinese community spent a full week mocking it.

**My judgement is this: the person who was mocked and the person who was praised both skipped the single most important thing.**

What is genuinely worth a boss's attention is not "whether a first-year PhD student solved JEPA", but the **shift in cost structure** this story exposes: the way machines acquire physical skills may be moving from "piling up data" to "piling up mechanism".

And **don't rush to take sides, because as of today (December 20), that paper, that code, and those weights are still not public.**

Let me put the most important fact first: **without a paper, there is no reproduction; without a reproduction, "completely solved" is just an adjective.** This is not pouring cold water, this is the rule of science.

---

**I. What did he actually do? There is real substance in it**

Let me first lay out the existing, verifiable results. These two blocks are genuine capability, not trending keywords.

**Block one: letting the robot do less "trial and error in its head"**

The way traditional world models give decisions to a robot is like this: the model first simulates 9000 candidate action sequences in its head, predicts the consequence of each one, then picks the best.

**Sun Junhan's INTACT moved this into the training stage.** While learning "how the world changes", the model also learns "which action corresponds to the goal", so at inference time it just gives the answer directly, with no search.

The numbers (arXiv:2607.26056, first author Sun Junhan, v2 updated on December 3):

• Four visual control tasks (PushT, Cube, Reacher, TwoRoom), end-to-end training with just 1 Epoch
• Direct control without search, macro-average success rate **95.61%**
• Single planning time down from about 1.48 seconds for CEM to **3.9 to 4.8 milliseconds**, about **300x** faster
• With local verification added (using only 384 candidates instead of 9000), the success rate rises to **96.58%**
• Ablations show: training only with local supervision or only with goal supervision cannot match the shared construction

**There is a detail here that must be mentioned, because it is the most valuable line in the whole piece: what INTACT trains is not just "a robot that can move", but also a better encoder.** The paper's ablation study found that even if you remove the action readout module of INTACT entirely and fall back to pure CEM blind search, **the jointly trained encoder is still far stronger than an encoder trained by pure forward prediction.**

Translated into plain language: **it does not only make the robot run faster, it also makes the machine "see more clearly".**

**Block two: stopping the model from "taking it easy" during training**

JEPA has an old problem called **representation collapse**. The model discovers a lazy way to get by: whatever it sees, it encodes into roughly the same thing, so the prediction is always accurate but nothing has been learned. Like filling in C for every answer on two papers, scoring high, and having learned nothing.

**SADL (arXiv:2611.21596, submitted November 16, 49 pages) handles this cleverly.** It translates the problem into supply and demand:

• **Demand**: how rich the features need to be for the model's downstream processing
• **Supply**: how rich the features the encoder can actually provide right now
• **Only when supply cannot keep up with demand is an extra constraint added to the encoder**, and once supply catches up the penalty goes to zero

The results:

• Across 10 random seeds, the collapse rate drops from **50% to 0%**
• After training for 1 Epoch, the effective rank of the encoder is **3.4 to 6.4x** the baseline
• Latent-space prediction error drops to **1/20 to 1/303** of the baseline
• **With no additional auxiliary networks, no trainable parameters and no architectural changes**, the loss weight is robust across orders of magnitude
• Used together with INTACT (four tasks, 1 Epoch, 3 seeds), the average direct control success rate goes from **28.2% to 95.6%**
• Consistent gains in accuracy and cross-seed stability on datasets such as ImageNet-100, ImageNet-LT, Galaxy10 and Imagenette

**But here is a number that pours cold water, and many people have not mentioned it: in the paper's appendix, in the CIFAR-10 classification experiment, after adding SADL the accuracy at Epoch 1 is about 1.83 percentage points higher, but by Epoch 100 the gap shrinks to 0.026 percentage points.**

That means, **SADL's advantage shows up mainly as "learning faster", not as "learning more in the end".** Those are not the same thing.

---

**II. Why the claim of having "completely solved JEPA" does not hold up**

Three reasons, ordered by weight.

**Reason one: JEPA is not a single problem, it is a whole field of problems.**

JEPA (Joint Embedding Predictive Architecture) is an architectural direction proposed by LeCun in 2022. It covers representation learning, training stability, multimodal fusion, cross-task transfer, long-horizon planning, scaling capability...

**By analogy: saying "completely solved autonomous driving" and saying "completely solved JEPA" are the same kind of rhetoric.** Everyone has worked on it, but nobody dares to say "completely".

And on this track, LeCun's own people have already turned in a lot of work: LeJEPA (SIGReg regularisation), LeWM (about 15 million parameters, a few hours on a single GPU, loss hyperparameters cut from 6 to 1, planning up to 48x faster), Drive vs Decay (NeurIPS 2026, a theory of training dynamics), Platonic Reasoning (a 109 million parameter text JEPA that beat Llama-3-70B and Qwen2.5-72B on image-text alignment tests, with only about 1/42 of their training data).

**Sun Junhan's INTACT and SADL continue on this line, they did not start from zero.** Saying they "solved two of the hardest problems in the JEPA family" is accurate; saying "JEPA is solved" treats a technical direction as a question with a standard answer.

**Reason two: one link in the evidence chain is broken.**

I went through the public channels: as of December 16, the new paper, the official code repository and the model weights corresponding to the claim of having "completely solved" it are **all still not public**. The most recent update on the author's GitHub is still the CLEAR-LeWM evaluation suite from December 4, and on Hugging Face there are only the earlier SADL weights.

The existing verifiable results are the two papers INTACT and SADL, **which were already public before this**.

**They prove the two specific problems of "solving JEPA's representation collapse" and "solving JEPA's planning efficiency", but they do not prove that "the multimodal era has arrived".** Three gates stand in between and not one of them has been tested: model scaling, cross-modal fusion, and generalisation to complex environments.

**Reason three: the claim that "LLMs went down the wrong path" does not hold up in its very direction.**

What Sun Junhan said was: "a real AI revolution is coming, and large language models really did go down the wrong path".

But the reality of the industry is: **these two tracks were never in conflict.** When you tell a robot "bring me the milk I bought yesterday from the fridge", the large language model is responsible for understanding the instruction and decomposing the task, the world model is responsible for figuring out where the milk is and predicting the consequences of the action, and the control system is responsible for execution. This is already the standard industry architecture.

More convincing is a phenomenon found in the **V-JEPA-LM** paper (November 13): **the visual model already contains information about object velocity, direction and change over time, but the language model attached after it answers such questions at close to random-guess level.**

The information is already inside the model, it is simply not being used. **This is not "LLMs went down the wrong path", this is "the division of labour was not done well".**

And LeCun himself left Meta at the end of 2025 to found AMI Labs to work on world models. **A person who has already put money on it with action, being moved by someone else's high-profile declaration, and then saying "we will see" is itself the most neutral possible assessment.**

---

**III. So what does this actually mean for a boss?**

Let me give you three levels, each more practical than the last.

**Level one (everyone): this news does not affect a single purchasing decision you will make this year.**

Without open-source code, without model weights, without a reproducible paper, there is no technology you can evaluate. **Anyone adjusting their AI purchasing or technical roadmap right now because "JEPA has been solved" is making decisions based on a trending topic.**

**Level two (technical leads): the homework actually worth copying is "trading data for mechanism".**

In my view this is the most commercially valuable thing in this whole episode, and it is worth far more than JEPA itself.

Look at these two sets of numbers:

• **Old model**: robot training requires 16000 simulation rollouts plus manually collected real manipulation video. Meta's V-JEPA 2 used 1 million hours of internet video, but robot manipulation data still has to come from datasets like DROID, and collecting one batch of that data is extremely expensive: moving robot arms, setting up cameras, calibration, teleoperation, and strictly aligning frames with actions.

• **New model**: INTACT uses **16000 simulation rollouts** and moves "trial and error" into the training stage; the rumoured new work is said to be **18 million parameters and a dozen simulation trajectories**.

**Note that I am saying "rumoured", because these numbers come from group chat screenshots and third-party retellings, and they will be corrected or overturned as soon as the paper is public. But the direction is clear.**

**What this means for bosses is: the cost structure of the robotics industry may shift from "data cost" to "mechanism cost".**

If you are working in robotics, automation or smart manufacturing today, this change decides where your investment should go over the next three years: **the value of continuing to burn money on collecting data falls, while the return on putting money into "learning from a small amount of data" rises.**

Here is a question worth asking yourself tonight: **in the business you are running now, how much are you paying for "acquiring data", and how much for "acquiring judgement"?** The former is depreciating.

**Level three (bosses, the part I most want to say): this is the biggest undercurrent in the AI industry over the next two years.**

Over the past three years, the AI industry had only one growth logic: **more data, bigger models, more expensive GPUs, longer inference, more Tokens.** This logic was enormously successful, and so successful that it created a cognitive inertia that made people stop looking at the second variable.

Now the second variable is starting to show itself: **the way intelligence is acquired can itself be designed to be cheap.**

If you do not believe it, look at one number from LeCun's track: **a 109 million parameter text JEPA beat Llama-3-70B and Qwen2.5-72B on image-text alignment tests with only about 1/42 of their training data.** This was published by LeCun's own group.

**This is not a negation of large models. It is saying: when the "learning mechanism" itself can be optimised, the marginal return of model scale has to be recomputed.**

**What this really means for bosses is that your bargaining power over AI changes.** Today when you buy AI capability, you are essentially renting someone else's data and compute. **If the mechanism layer starts to be valuable, it means "smarter small models + less data" will begin to erode the premium of "big models + massive data".**

**What should you do? Three concrete things:**

**One, break down your AI cost structure.** How much of your money goes into "feeding data", how much into "buying inference", how much into "waiting for results". **Over the next two years, the first category is what gets compressed.**

**Two, is there any part of your business that can only be learned from massive samples?** Customer service intent recognition, content moderation, anomaly detection, personalised recommendation. **These are exactly the parts with the highest data cost, and they are also the parts most exposed to the shock from new mechanisms.** It is worth running a small-scale experiment on your own data: can a smaller model plus a small set of carefully selected samples reach today's performance?

**Three, start building your own "evaluation set".** The most jarring point of this episode is: **an industry without an independent evaluation set can only judge what is real by trending topics.** If any AI capability inside your company matters, it should have its own evaluation set that does not depend on a vendor and that can be quantified. **With it, you can judge whether anyone's claims are true within 24 hours.**

**That is the real meaning of "an AI revolution is coming" for bosses: it is not that there is one more new model, it is that judgement itself has become an asset.**

---

**IV. Three final reminders**

**First, do not mistake "daring to announce" for "being able to do it".** The most worth-learning part of this episode is not the technology but the **publication strategy**: three lines of text, zero evidence, zero risk, maximum spread. **The cost-performance ratio of this playbook is uncomfortably high. As a boss, you need to separate the people on your team who love doing this from the people who actually build things.** (Incidentally, the "Jiahao" meme the Chinese community used to mock him is itself recycled from an old meme about another Zhejiang University undergraduate from this September, and has nothing to do with him.)

**Second, wait for the paper.** Once the paper comes out, you only need to look at three numbers: **is there independently reproduced code, can the scale be pushed up, does it generalise in real environments.** Only after passing all three gates is it worth talking about "the multimodal era". **Discussing it now amounts to discussing something that does not yet have a shape.**

**Third, do not use "the LLM is dead" as a basis for investment and hiring decisions.** "Large language models went down the wrong path" and "world models went down the right path" can both be true at the same time. **The future is division of labour, not replacement.** When you hire, what you lack is people who can connect the two systems together, not people betting on one side.

**Summary:**

The Chinese community mocked it hard this week, LeCun watched in silence, and the change that should actually have happened is sitting in the numbers of two papers, not in the trending topics.

**A 15 million parameter world model can drive the collapse rate from 50% to 0 after 1 Epoch; an action planning interface can compress 1.48 seconds down to 4.8 milliseconds.**

**What these two things show is not that "JEPA has been solved", but that "the cost of teaching machines the physical world may be an order of magnitude lower than yesterday".**

**For you, the real variable in 2027 is not how strong the model is, but how much the same capability costs to obtain. And the power to price that variable is moving away from model vendors and toward "teams that understand mechanism".**

**Is your team now waiting for the next stronger model, or is it researching how to achieve the same thing with a smaller model?**

**The gap between those two things is your company's efficiency gap over the coming year.**

---

Eric|瑞哥
Shenzhen, Guangdong

✅Former IBM architect | Co-author of the blockchain book "Core Blockchain Technologies and Applications"
Code repo: https://github.com/gyc567
Personal website: www.topdigg.com
💼Former CTO of a Singapore asset management firm
👉Principal of the WeChat public account 「瑞哥观势」
💎Focus: creating wealth and preserving wealth
🎯Focused on owners and executives: using AI to cut costs and boost efficiency
WeChat: 360369487

---

**🏢 Enterprise AI implementation: KumoAI custom enterprise knowledge base development**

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
