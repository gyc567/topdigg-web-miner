---
title: "¥118 per Card per Hour: Domestic Compute Passes the Math for the First Time, and the Three Bills Your Business Should Recalculate"
date: "2026-12-02"
description: "DeepSeek's open-sourced DeepInfer on Ascend shows ¥117.9 revenue per card-hour versus ¥318.1 for NVIDIA SM100. Here are the three bills a boss should recalculate."
author: "瑞哥观势"
tags:
  - AI Inference
  - Ascend
  - NVIDIA
  - DeepSeek
  - Domestic Compute
  - Cost Optimization
  - Open Source
categories:
  - Analysis
keywords:
  - "Ascend 950DT inference economics"
  - "DeepSeek DeepInfer open source"
  - "AI inference cost per million tokens"
  - "input cache hit rate"
  - "peak off-peak pricing arbitrage"
  - "domestic AI compute"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

# ¥118 per Card per Hour: Domestic Compute Passes the Math for the First Time, and the Three Bills Your Business Should Recalculate

**Conclusion first:** on December 1, DeepSeek open-sourced DeepInfer, the production-grade inference code for the Huawei Ascend platform, and along the way published a table of real production data. That table is worth more than the code itself, because it is the first time verifiable numbers answer the question a business owner cares about most: **can AI inference actually make money on domestic compute?**

The answer is yes, and the numbers look better than many people expected.

In the same comparison, Ascend 950DT generates ¥117.9 per card per hour, while the NVIDIA SM100 generates ¥318.1. Ascend's decode throughput is only about 41.5% of NVIDIA's, or 58.5% lower,, yet what each yuan buys is actually more.

But among these three pieces of news, the most valuable thing is not "domestic cards are running." It is the three truths the table happened to expose: **the cost structure has already changed, the peak-to-off-peak arbitrage space is absurdly large, and DeepSeek's real, non-replicable moat has never been the chip.**

Let me make one thing clear first: **Ascend does not win on performance. It wins on cost-performance.** That distinction decides what it means for you.

---

## 1. Pin down the numbers first, never make decisions on fuzzy definitions

Below is the table DeepSeek officially published. The observation window is **Beijing time December 1, 2026, from 16:00 to 18:00**, in other words the user peak of a working afternoon.

| Metric | Ascend 950DT-PC16 UBL128 | Competing product in the same test (SM100) |
|------|------|------|
| Prefill full-load throughput per card (excluding cache hits) | 26.03K tps | 77.74K tps |
| Prefill full-load throughput per card (including cache hits) | 929.6K tps | 2.776M tps |
| Average input cache hit rate | 97.20% | Not disclosed |
| Time to first token TTFT P50 | 277 ms | 205 ms |
| Time to first token TTFT P90 | 459 ms | 380 ms |
| Average input length | 98.44K tokens | Not disclosed |
| Decode throughput per card | 7.409K tps | 17.84K tps |
| Decode output speed | 137.9 tps | 238.9 tps |
| Revenue per card per hour (off-peak price, prefill counted at 80% load) | ¥117.9 ($17.6) | ¥318.1 ($47.5) |

The official footnote gives three key definitions, and **these three are what actually decide the conclusion. The table numbers themselves matter less**:

1. **Observation window:** Beijing time 2026/12/01 16:00-18:00.
2. **P:D card ratio:** Ascend 1.24:1, competing product 1:1. In other words, Ascend was configured with 24% more prefill cards.
3. **Off-peak pricing:** cache hit 0.02 yuan/M, cache miss 1 yuan/M, output 4.02 yuan/M, exchange rate 1 USD = 6.7 yuan.

Two more official definitions are worth writing down separately:

- In the official DeepSeek deployment Q&A, it states that **the service throughput of a single cluster is 155 trillion tokens per day**, and the overall revenue, averaged at valley pricing, is **$38 per card per hour**.
- The same Q&A states clearly: **at off-peak prices, 950DT-PC16 UBL128 is 17.6 dollars per accelerator-hour, and SM100 is 47.5 dollars.** This matches the 47.5 dollars in the "competing product" column above exactly, so the competing column in that table is indeed the NVIDIA SM100.

One more thing worth saying: **a table that puts its own cards and a competitor's cards side by side, and gives the numbers that hurt itself** (higher latency, lower throughput for Ascend), is a disclosure style worth trusting on its own.

---

## 2. Three truths that were buried in that table

### Truth one: the cost structure has changed, and output is where the money is

I back-solved the 117.9 yuan myself using the prices in the official footnote:

- Decode outputs 7.409K tps per card per hour, multiplied by 3600 seconds, about 26.67 million output tokens (2667 wan), calculated at the official off-peak price of 4.02 yuan/M, about **107.2 yuan**.
- Prefill, converted at 80% load and a 97.2% cache hit rate, about **3.6 yuan**.

The two add up to about 111 yuan, which is 6% less than the official 117.9 yuan, meaning there is one more term in the footnote that I did not fully reconstruct (most likely the conversion convention for the P:D card ratio).

But the conclusion is unaffected: **about nine tenths of that 117.9 yuan comes from output tokens, and input contributes only about 3%.**

This conclusion matters enormously for a business owner, because it directly overturns a popular belief: **everyone assumes the bulk of AI cost is in "reading," that is, feeding company documents, knowledge bases, and long conversations into the model. The reality is the reverse. Almost all the money is spent on "writing."**

So your ledger should record it this way: **your AI bill equals the number of tokens you produce output with, multiplied by the unit price.** Customer service replies, generated reports, writing code, writing copy, running Agent tasks, these "generation" actions are where the money goes. Summarizing, classifying, retrieving, these "reading" actions are nearly free when the cache hits.

A question in return: **if your AI cost is mostly consumed by "generation," is the effort you spend tuning model parameters aimed at the wrong thing?**

### Truth two: the 97.20% cache hit rate is the real moat

Look at this line: an average input cache hit rate of **97.20%**, and the result is that prefill throughput including cache hits jumps from 26.03K tps to 929.6K tps, **a 35x increase**.

What does that mean? It means that in DeepSeek's system, the vast majority of requests simply do not need the source text reprocessed.

And at the official pricing, a cache-hit input costs 0.02 yuan/M while a cache miss costs 1 yuan/M, **a 50x difference**. Multiply those two prices by the 97.2% hit rate and you get the external quote that makes competitors wince.

**In other words: DeepSeek can sell cheap not because the chips are cheap, but because it got the hit rate to 97.2% and nobody else can.**

The essence of this is a data flywheel. Whatever a user has talked about in a session, the system stores and reuses next time; the more users, the higher the hit rate, the lower the price, the lower the price, the more users. **Once this loop starts turning, latecomers do not need tens of millions in hardware. They need years of accumulated user behavior data.**

**This is the most valuable sentence in the whole story: the real value of domestic compute is that it qualifies to plug into this flywheel, not whether it can fly on its own.**

### Truth three: the money is computed at off-peak prices, but that window is exactly the peak

The official footnote is explicit: revenue is calculated at **off-peak prices**.

And the official DeepSeek pricing page states: **peak pricing is twice the off-peak price**, and the peak windows are 01:00 to 04:00 and 06:00 to 10:00 UTC, Monday to Friday. Converted to Beijing time that is **09:00 to 12:00 and 14:00 to 18:00 on working days**.

December 1 was a Tuesday. The observation window from 16:00 to 18:00 **falls entirely inside the peak window**.

So the conclusion is the reverse of what it looks like: **the 117.9 yuan in that table was computed at half price during a real peak window.** At the actual executed peak price, the value these cards produce in that hour is close to double.

Now, what does this information do for a business owner? A lot:

**The peak-to-off-peak price gap is a full 2x, and what you pay is an all-day average, not the price of the window you actually use.** If your business has obvious tides (busy by day, idle at night), moving non-real-time work into the off-peak window alone can save you close to half of your inference cost.

**This is a deterministic gain that requires no model change, no supplier change, and no contract negotiation.** In an era where everyone is talking about cost reduction, a free scheduling lever is worth more than an architecture rewrite.

---

## 3. Where domestic compute wins and where it loses

Put the gap on the table first, no self-deception:

- **Decode throughput:** Ascend 7.409K tps, NVIDIA 17.84K tps, a 2.4x gap.
- **Single-stream output speed:** Ascend 137.9 tps, NVIDIA 238.9 tps, 42% slower.
- **Time to first token:** Ascend P50 277ms and P90 459ms, NVIDIA P50 205ms and P90 380ms, P50 slower by 72ms and P90 slower by 79ms.

**But on money it is the other way around:**

- Each card produces 26.67 million output tokens (2667 wan) per hour at a cost of 117.9 yuan, **equivalent to 4.42 yuan per million tokens**.
- The competing product produces 64.22 million output tokens (6422 wan) per card per hour at a cost of 318.1 yuan, **equivalent to 4.95 yuan per million tokens**.

**The same money buys the same quality of tokens about 11% cheaper on Ascend.** This is also the true meaning of the line in DeepSeek's announcement: "The ability of a new generation of domestic compute, represented by Ascend, to provide AI inference services at the highest standard has been validated in our real business."

**Note the subject here is "the highest standard." It does not say Ascend is the fastest. It says Ascend holds up in real business at the highest standard.**

So what does the gap mean for a business owner? Look at two categories of workload:

- **Real-time, high-concurrency, latency-sensitive scenarios** (live customer service, real-time dialogue, customer-facing interaction), **do not rush to switch.** A 72ms P50 gap gets amplified under peak pressure, and the gaps in toolchain maturity, operations experience, and incident playbooks are more troublesome still.
- **Batch, asynchronous, offline, Agent background tasks** (nightly batch jobs, report generation, knowledge base construction, customer service post-processing, bulk content production), **this is where domestic compute should enter now.** These scenarios are insensitive to tens of milliseconds of latency but extremely sensitive to cost, and they usually account for the bulk of your AI bill.

**A question in return: in your AI bill, how much is "the customer waiting for your reply," and how much is "the server working for you"? The latter is where you can act immediately.**

---

## 4. What was open-sourced, and what was not

DeepInfer was open-sourced on December 1 under the Apache 2.0 license on GitHub (`deepseek-ai/DeepInfer`). What was released is production-grade inference code for the Huawei Ascend platform, with systematic optimization of core operators, communication and memory management, and the inference flow and task scheduling. Also open-sourced is `deepseek-recipe`, a Token encoding and decoding component whose behavior is fully aligned with the official API.

What the official README states about support: the model supported is DeepSeek-V4.1-Flash, the supported hardware is NVIDIA SM100 and Huawei Ascend 950 NPU (aarch64 hosts), the environment requires Python 3.12 and GCC 13 or above, and Ascend requires CANN 9.3.

But do not let the word "open-sourced" carry you away. **The official announcement explicitly names three things that were not open-sourced this time**: the KV cache system, Vision Encoder / Prefill / Decode disaggregated deployment, and load balancing between prefill and decode. These three are the parts most deeply coupled to DeepSeek's internal infrastructure.

So the right way to understand it: **DeepSeek is giving you a high-performance inference engine and a complete architecture blueprint, not a "plug-and-play DeepSeek API replacement."**

**That distinction decides who can benefit.** Companies with an inference operations team that can handle KV cache storage clusters and PD disaggregated deployment can use this code to push costs down on domestic cards. Companies without such a team should use the open-source vendor's commercial service instead of building it themselves.

One easily overlooked piece of background: the model weights of DeepSeek-V4.1-Flash-1017 themselves were released under the MIT license, with a 552B-parameter trunk (8B activated per token, 16B in the decode stage), plus a 196B Engram conditional memory module, 1M context, and an officially recommended max_tokens of no less than 256K. **Open code plus a permissive weight license plus real production validation data, all three at once, has never happened in the domestic model ecosystem in the past few years.**

---

## 5. The three bills a boss should recalculate

### Bill one: replace "how much per call" with "how much per million output tokens"

Since almost all the money is in output, your cost dashboard should change its metric.

**Action:** take your AI bills from the past three months and recompute them with input tokens and output tokens split apart, then split again by business scenario: how much goes to training-type work, interactive work, and background batch work. **You will immediately see that the expensive part is not model selection, but that you threw work that should have run off-peak into peak hours.**

**Next step:** do peak-to-off-peak scheduling first, and move every non-real-time task to nights and weekends. **This action costs nothing, usually shows a change in the bill within a week or two, and has a bigger effect than changing models.**

### Bill two: treat domestic compute as negotiation leverage, not an immediate switch

Ascend's real position right now: **performance is more than 20% behind, cost is about 10% ahead, ecosystem maturity is still climbing.** That combination means it is not the universal best choice today, but it is **a genuinely valid alternative**.

**Action:** put this official data table on the table in your negotiations with your current cloud vendor or model supplier. Ask three questions: what is the price at peak hours, how many multiples is the peak-to-off-peak gap, and is there a managed option on domestic cards. **Every extra switchable option you hold pushes their quote closer to your true floor.** This does not require you to do technical selection first. The leverage itself is an asset.

**Next step:** pick one internal batch-type, latency-insensitive AI scenario and run a small-scale real test on domestic cards. **Not to save money, but to get real comparison data and a real technical card to play.**

### Bill three: put the "compute advantage" window into the numbers, and re-examine your moat

This is the most unsettling part of the data.

Before this, "can I get compute" was itself a threshold, and a barrier. **Now that threshold is getting lower, and lower than most people expect.** What DeepSeek open-sourced is not just code, but also a cost structure the whole industry can copy, plus a flywheel that is spinning faster and faster.

**This means: over the next two or three years, "I can get AI compute" will become increasingly worthless on its own.** Two other things become valuable:

- **You understand your own industry's business data and metrics better than anyone else**, and this part survives the model being swapped three times.
- **You turn compute into revenue instead of cost.** More and more companies know how to use compute; the few who can turn it into differentiation are still rare.

**A question in return: if every competitor can use the same cheap models two years from now, what do you still have?**

If the answer is "my customers are still with me," your position is stable. If the answer is "I adopted AI first," then you actually defended nothing.

---

## 6. Summary

Back to the table at the top.

At four in the afternoon on that working day, December 1, DeepSeek V4.1 Flash on Ascend 950DT held time to first token at 277 milliseconds with an average input length of 98.44K, ran at an output speed of 137.9 tokens per second, and brought in 117.9 yuan of revenue per card per hour.

The real meaning of these numbers is not "domestic chips have caught up." It is three things:

1. **AI inference pricing has entered a phase where competition runs at a few cents per million tokens.** Margins built on compute scarcity will be squeezed out fast.
2. **The cost structure has flipped: the money is in output, not input.** What a boss should watch is how many tokens they produce, not how long their documents are.
3. **The 2x peak-to-off-peak price gap is the easiest deterministic gain available right now.** No supplier change, no architecture change, no contract negotiation, just move the task to a different hour.

**So my advice is one sentence: go recalculate your AI bill now, and turn the bill from a "technical bill" into a "business bill."** You will find that what really determines next year's AI cost is not which model you pick, but where you spend compute, at what time, and whether anyone actually makes money with your product.

The earlier you start, the cheaper it is.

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
