---
title: "The Blade Is Still Sharp, But the Era No Longer Uses Blades: A DeepSeek Kernel Engineer's 2026 Lesson for Every AI Builder"
date: "2026-12-30"
description: "DeepSeek kernel engineer Liu Shengyu's 2026 year-end review went viral: in the first half he pushed Huawei-platform Attention kernel utilization past 98%; in the second half he began teaching AI to write kernels himself. Based on MadōFish🐟 (@Felixfisher20)'s six-point summary, this piece unpacks 'self-revolution', why the 'Big Sleep Theory' breaks down for model builders, intelligence and energy outscaling, 2027 predictions, and 4 independent takeaways for AI builders."
author: "瑞哥观势"
tags:
  - DeepSeek
  - AI Infra
  - Kernel Optimization
  - Big Sleep Theory
  - Recursive Self-Improvement
  - AI Builder
  - AI and Careers
categories:
  - AI Insights
keywords:
  - "DeepSeek kernel engineer"
  - "Liu Shengyu 2026 year-end review"
  - "AI Infra"
  - "Big Sleep Theory"
  - "Recursive Self-Improvement"
  - "Huawei Ascend Attention kernel"
source:
  original:
    name: "MadōFish🐟 (@Felixfisher20, X)"
    url: "https://x.com/Felixfisher20/status/2137785201833234442"
---

In the final days of 2026, a year-end review swept through the Chinese AI community.

It was written by Liu Shengyu, a low-level kernel engineer at DeepSeek, titled *On This Vast Field, Amid the Waves of This Era*. There was no model launch and no benchmark screenshot, yet it left many programmers quiet after reading.

The reason is simple: here is someone who pushed a craft close to its physical limit, describing in plain terms how he now teaches AI that exact craft day by day, watching it replace him.

MadōFish🐟 (@Felixfisher20) distilled the essay into six points. Reading the original alongside those six points, it becomes clear this is not just the story of one kernel engineer. It is the same question facing everyone who makes a living from specialized skill at the end of 2026, including those of us building with AI.

## 1. The Summer at the Peak

Start with the first half of the year.

Liu wrote that in the first half of 2026, his kernel-writing skill was close to its peak. While maintaining Core Attention kernels on NVIDIA hardware, he pushed Attention kernel tensor-unit utilization on Huawei hardware above 98%.

Anyone who has done low-level optimization knows what 98% means: the chip is doing real work on almost every cycle, with barely any slack left to squeeze out.

He described himself back then as standing in a wooden cabin looking out over a vast field of ripe golden wheat, stretching to the horizon, ready to harvest at will.

Later, the company brought in a large batch of Huawei cards, and the team hand-tuned kernels on them to over 95% MFU. Whenever someone called out a new performance number, the whole room paused and cheered together.

He called it the best summer of his working life. AI agents were still weak and handled only peripheral tasks. Time moved more slowly: a kernel could be designed in a day, written in a day, debugged in half a day, and tuned over two or three more.

**That was the last golden age of hand-written low-level kernels, and the people living through it already sensed how it would end.**

## 2. The Tide Takes the Periphery First, Then the Core

In the second half of the year, the picture shifted.

AI first took over peripheral work around kernel development, then steadily moved into the core of kernel design and implementation.

That point deserves a pause. Kernel optimization used to be treated as one of the hardest jobs to automate: it demands simultaneous mastery of model architecture, hardware instructions, compilers, and memory hierarchies, backed by heavy manual experimentation and intuition.

Once AI can step into that layer, the assumption that "my work is low-level and hardcore enough to stay safe" no longer holds up well.

Liu's imagery is stark: the calm field is swallowed by a bottomless tide; the cabin still barely stands, yet it already sits beneath the surface, burying his pre-AI hand-tuning craft and memories in seabed silt.

Then comes the line that was quoted everywhere: **"My blade may not be old, yet people in this era no longer use blades."**

What cuts about that sentence is that it does not say you got weaker. It says the entire game you mastered is being swapped out.

## 3. Teaching AI to Replace Yourself

Here is the sharpest contradiction.

Liu wrote that even though he knows this accelerates his own obsolescence, he still works to close the gap between domestic models and frontier models by teaching DeepSeek how to write kernels: inspecting trajectories, creating data, refining skills, and giving feedback.

He poured a lifetime of craft into DeepSeek's models, sharply raising their AI Infra capability. Then he added: "The day DeepSeek truly masters kernel writing is about the day I am ready to be buried."

He framed that choice as self-revolution:

> Of course I hope I won't be revolutionized, but if I have to be revolutionized, I want the one revolutionizing me to be myself.

Reading this, it is hard not to think of an AI Builder's daily routine.

What we do every day is essentially the same motion: breaking our judgment, workflows, and experience into prompts, skills, evaluation suites, and feedback data so an agent can run them. Every time you hand a task to AI, you remove yourself from that loop.

The only difference is whether you are pushed out passively or move yourself up a layer on purpose.

**Rather than guarding a craft that can be learned, become the person who defines what "good" looks like.**

## 4. Why the "Big Sleep Theory" Fails for Model Builders

Late in the year, a half-joking phrase circulated in AI circles: the "Big Sleep Theory."

The idea is straightforward: models jump a generation every few weeks, so the code you stay up late writing and tuning today will be redone better in ten minutes by next month's model. Why grind when you can sleep, stay healthy, and wait for stronger models?

For many application-layer developers, that sounds tempting. Liu explained why he cannot sleep through it.

Much of his current work—routine kernel library maintenance, teaching AI to write kernels—will lose direct meaning within months once upcoming models solve it easily. **What makes that work different is that if nobody does it now, that "upcoming model" never arrives.**

He pointed to this recursive effect as what forces him to stay awake, calling the Big Sleep a form of slow suicide for someone in his seat.

That draws a clean dividing line:

- If your work only **consumes** model capability, waiting can genuinely save you from throwaway effort.
- If your work **produces** the next generation's capability—building data, evaluations, feedback loops, and infrastructure—stopping today leaves tomorrow's model missing a piece.

For AI Builders, figuring out which side of that line you stand on matters more than debating whether to relax.

My own rule of thumb: you can "sleep" on pure manual repetition that compounds into nothing; you cannot stop on work that turns into durable assets—domain understanding, real data and feedback, and user trust.

## 5. Outscaled in Both Intelligence and Energy

Liu grouped AI's advantages over humans into two dimensions: intelligence and energy.

On intelligence, AI combines strong reasoning with fast information comprehension. He singled out prefill speed as crucial for multi-agent collaboration and physical-world interaction. Better yet, whenever a frontier lab chooses to train for a specific task, it can—making him feel that the underlying logic of many future jobs is simply data creation.

On energy, AI outputs commands at 300 tokens per second, spawns hundreds or thousands of sub-agents in parallel, works without rest, and commands kilowatt- to megawatt-scale power.

He summed up the pace in one phrase: **"One day for an agent, one year on Earth."**

He also noted how easy it is to forget that DeepSeek-V3.2 was only a year ago.

For product builders, the takeaway is direct: when execution speed and parallelism are no longer the bottleneck, human value concentrates in a smaller set of moments—asking the right question, setting acceptance criteria, judging whether output can be trusted, and owning the outcome.

## 6. Looking to 2027: Heavy Trucks, Embodied AI, and the RSI Flywheel

For 2027, Liu offered three expectations.

First, AI will keep rolling over industries like a heavy truck, reshaping them into something new.

Second, as embodied intelligence advances, AI will step progressively into the physical world.

Third, the RSI (recursive self-improvement) flywheel will keep spinning, gradually removing humans from the chain of AI evolution. As he put it, wherever a human remains in the loop, that spot becomes the speed bottleneck.

He concluded that by the end of 2027, AI will be powerful to a degree that is hard for us to imagine.

To be clear, this is one frontline engineer's personal forecast, not a published company roadmap. Still, the reasoning is coherent: once AI can help improve the very infrastructure it runs on—such as kernels and systems—the pace of self-improvement has every reason to accelerate.

## 7. Disordered Landscape, Uncertain Future

The original essay also included a sober look at the broader industry landscape.

Liu wrote that world order is growing more chaotic under rapid AI progress: Anthropic expanded its knowledge restrictions from China to all of humanity, Google returned to the top tier after a quiet stretch, OpenAI appears neutral while still pushing capability higher, and domestic Chinese models keep pushing hard to hold a gap of a few months to half a year.

Beneath the disorder run undercurrents: industries already hit or frozen in anticipation of impact, a widening US-China rift, a sharper compute gap, and frontier labs each aiming for the top seat.

As for future social models—whether some form of centralized control, communism, or universal basic income—he saw both plausibility and reachability problems in every proposal.

His own stance stayed modest: he admitted he knows too little of politics, economics, and social science to judge which system is right. He held onto one plain wish: **that rising model capability genuinely translates into better living standards for ordinary people.** That, he said, is why he chose to stay at DeepSeek.

## 8. Four Independent Takeaways

Reading the essay alongside @Felixfisher20's distillation, four thoughts stand out to me.

1. **"Low-level" is no longer a moat; "closed loop" is.** When work as technical as kernel writing opens up to AI, depth in a single skill is a fragile shield. A stronger position is owning the loop from problem framing to data, evaluation, and feedback.
2. **Turn experience into reusable assets.** Inspecting trajectories, building data, refining skills, and giving feedback are all ways of making tacit knowledge explicit. For builders, experience that stays only in your head depreciates with the role; experience captured as data, skills, and evals keeps paying off.
3. **Separate what can wait from what cannot pause.** Run your task list through the "Big Sleep" filter: which items get cheaper if you wait for a stronger model, and which items block the future if you do not do them today? Shift your hours toward the second group.
4. **Keep human judgment and accountability.** At "one agent day, one human year," mistakes scale just as fast as progress. Who sets the goal, who signs off on quality, and who bears the consequences will not disappear as models get stronger.

## Closing: Moving Forward Is Certain

Near the end of his essay, Liu admitted things are moving so fast that he cannot see clearly even six months ahead. Yet he believes technological progress will not stop, so even without a clear view, he keeps running forward in the dark.

His closing line stuck with me: "Moving forward is certain; whether the future turns out as bright as a dream depends on myself, and on all of you reading this."

The blade is still sharp, but the era no longer uses blades. That is not a counsel of despair—it is a reminder that what is worth sharpening now may not be the blade in your hand, but the judgment to choose the tool, pick the problem, and decide who benefits.

What about you? Which parts of your work have you already started teaching AI to do, and which parts do you think are still worth holding onto? Share your thoughts in the comments.

Inspired by: MadōFish🐟 (@Felixfisher20)'s summary of DeepSeek kernel engineer Liu Shengyu's 2026 year-end review (https://x.com/Felixfisher20/status/2137785201833234442); Liu Shengyu, *My 2026 Year-End Summary — On This Vast Field, Amid the Waves of This Era* (Zhihu, 2026-12-27).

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
