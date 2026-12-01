---
title: "Compute Hegemony Is Taking Shape: Three Fates for China, the US and Europe, and the Bill Your Boss Should Run"
date: "2026-12-02"
description: "The US holds close to three-quarters of global AI compute, China just over 14%. What it means for inference cost and the next 24-36 months."
author: "瑞哥观势"
tags:
  - AI Compute
  - Sovereign AI
  - Semiconductors
  - NVIDIA
  - China Tech
  - Strategy
categories:
  - Analysis
keywords:
  - "AI compute share"
  - "sovereign AI"
  - "NVIDIA H100 H200 B200"
  - "AI inference cost"
  - "data center power"
  - "AI strategy for business owners"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

# Compute Hegemony Is Taking Shape: Three Fates for China, the US and Europe, and the Bill Your Boss Should Run

**Conclusion first:** let me correct one number first. You've heard the claim that "the US added about 7 times as much AI compute as China and 14 times as much as the EU over the past few years." I could not find any primary-source methodology that reconciles with it. The numbers that can actually be verified look like this: the US accounts for close to three-quarters of global AI compute, China has just passed 14% (Epoch AI figures, cross-confirmed by multiple sources including Stanford's "2026 AI Index"). In other words, **the US share alone is five to six times more than China, the EU, Japan, South Korea and the Middle East combined.**

That is the precise meaning of hegemony. It is not "our chips are a bit stronger," but that the allocation of new compute, the pricing of compute, and the setting of the rules are all in American hands.

But for a boss, three judgments are worth more than that sentence:

**First, compute hegemony is not free. It is being constrained by America's power grid, electricity prices and ballots, and the window is at most two to three years.**
**Second, China's problem is not a lack of demand, but an inability to obtain compute, and paying too much for it. Translated to you, that is the gap in unit compute cost.**
**Third, other countries are "able to buy but not yet in need," so the people who help them actually use compute will make money earlier than the people who sell compute.**

Let me break these three down.

---

## I. Nail Down the Numbers First, Don't Make Decisions on Vague Methodology

| Metric | Data | Source |
|------|------|------|
| Share of global AI compute | US close to three-quarters, China just over 14% | Epoch AI (widely cited as of September 2026) |
| Share of AI chip design | NVIDIA over 60%, Huawei's share small but growing | Stanford "2026 AI Index" |
| Number of data centers | Over 5,400 in the US, roughly 10 times any other country | Stanford "2026 AI Index" |
| AI-dedicated data centers | 84 in the US, more than the next 8 countries combined | Stanford "2026 AI Index" |
| 2026 hyperscaler capex | About $764 billion in the US, about $102 billion in China | Goldman Sachs estimate |
| 2026 capex growth rate | Over 80% for China's big four, about 76% for the US | TrendForce |
| Global semiconductor sales | $120.6 billion in May 2026, doubling year over year | SIA (Semiconductor Industry Association) |

Two points that must be explained.

**First, the claim that the US has "more than twice the rest of the world's economies combined" holds up.** Using the first row above, the US is about 74%, China about 14%, and the rest of the world sums to roughly 11% to 12%. The US is five to six times the rest of the world combined, so of course it is more than twice. This part is safe to use.

**Second, I cannot trace the "7 times and 14 times more new compute" claim to any primary source.** The two closest numbers I can find online are: China's growth in power generation has already reached 7 times that of the US (this is electricity, not compute), and China's AI GPU self-sufficiency rate is projected to reach 82% by 2027. Passing off power generation growth as compute growth is lazy work that a lot of self-media accounts are doing. I won't write that number; I use the ones that can be verified.

**Why do I insist on correcting this?** Because next you are going to make procurement decisions and run cost models. The difference between 7 times and 5 times is not large, but the difference between "who said it, what methodology, can I re-check it" is very large. **Numbers can be approximate; sources cannot be vague.**

---

## II. How the US Turned Compute Into Hegemony: Not Chips, but a Five-Layer Cake

Jensen Huang himself, in a public interview last December, broke AI down into five layers: energy, chips, infrastructure, models, applications. This framework works well because it tells you that "missing any single layer will jam you up."

**America's real strength is not in the first layer.** He admits this himself: China's energy reserves are twice America's; in the US it takes roughly three years from breaking ground on a data center to finishing an AI supercomputer, while in China "a hospital can be built over a single weekend." On manufacturing cost, an American chip plant's energy cost may be four to eight times that in China.

**America's strengths are the second and third layers: advanced chips, the CUDA ecosystem, capital and cloud.** On chips he claims a lead of "several generations," and about six months on closed-source frontier models. But in that same interview he also conceded that China is far ahead in open-source models, that nine of the world's top ten technology universities are in China, that half of the world's AI researchers are Chinese, and that half of AI patents granted last year came from China.

**The chip shortage is not rhetoric, it is financial statements.** SIA data shows global semiconductor sales of $120.6 billion in May 2026, doubling year over year; memory contract prices rose 13% to 18% in a single quarter; power semiconductors raised prices a second time this year. **This shows the upstream really is tight, not just people shouting orders.**

**Export controls cut off half of China's compute supply.** Jensen Huang himself said NVIDIA's share of the China AI chip market has already fallen from 95% to 0. In fiscal year 2025, China still contributed roughly 13% of NVIDIA's revenue, about $17 billion. This is not a commercial choice; it is a policy choice.

**But the real variable is the fifth layer: politics.** A statistic from this November shows that of 41 local ballot measures in the US, 40 opposed new data centers, the sole exception being a small town in North Dakota. In some states residential electricity prices rose 15% within a year. In the 2026 midterms that just concluded, Democrats took key seats in Texas, Ohio, Georgia and other AI infrastructure strongholds.

**Translated for bosses: the fuel of US compute hegemony is electricity, and electricity is now constrained by two switches at once — grid capacity, and ballots.**

One more note on people: on November 12, 2026 Jensen Huang suddenly resigned as CEO, with CFO Kress temporarily taking over, and 11 days later returned with the White House's endorsement. This shows that compute hegemony is now deeply bound to individual political influence — **a chip company CEO's tenure requires White House approval, which is itself proof of power.** Since his departure, NVIDIA's first earnings report posted single-quarter revenue that broke 1,000 billion dollars (115.8 billion) for the first time, with the next fiscal year projected to grow another 75%. The demand is real.

---

## III. China: Not a Lack of Demand, but Inability to Obtain It, and Paying Too Much

**China is actually not behind on the power side.** In industry media estimates, China's growth in power generation has already reached 7 times that of the US. "East Data, West Computing" turns the wind and sunlight of the northwest into compute in the east; places like Ulanqab have become token factories. This is the infrastructure base.

**The chip side is being forced to change tactics.** Since a single card can't be caught up, use clusters and supernode architectures to compensate. Huawei Ascend is already the representative of this route, domestic compute orders are landing in batches, and institutional forecasts put China's AI GPU self-sufficiency rate at 82% by 2027.

**The model side is closing the gap.** Stanford's "2026 AI Index" puts the performance gap between top Chinese and US models at just 2.7 percentage points. On real invocation volume, the top three models by token throughput on OpenRouter are all from Chinese companies. Chinese models are also cheaper, and open source.

**Three judgments for bosses:**

**First, the unit cost of AI is being pushed down in China.** You are constrained on training, unconstrained on applications. For inference-heavy businesses — customer service, documents, content, ad creative — China's cost advantage will keep expanding.

**Second, don't use the "model gap" to decide whether to use AI.** What you should judge is "how much does a model error cost to review manually in my scenario." A 2.7 point gap is not a reason not to proceed in a business that has a review process.

**Third, what has always been scarce is not demand, but access channels.** When Chinese companies go overseas with AI products, they face three barriers — compliance, cross-border data, and local deployment — not a model capability problem.

---

## IV. Why Other Countries Are "Able to Buy but Not Yet in Need," and What Sovereign AI Actually Is

First, the origin of the concept of sovereign AI. **At the Dubai World Economic Forum in February 2024, Jensen Huang systematically proposed "sovereign artificial intelligence,"** arguing that each country should produce AI using its own infrastructure, data, labor and commercial networks, and that its own language and culture should be woven into large models. France, India, Brazil, Kenya, Thailand and Indonesia have all since announced their own sovereign AI plans.

But there is an unavoidable fact here. Fudan University's Institute for Development Research put it bluntly in "The Rise of 'Sovereign AI' in the Global South and China's Cooperative Response": **the sovereign AI pushed by NVIDIA is essentially the provision of advanced compute chips such as the A100, H200 and B200 to sovereign states, serving the commercial purpose of helping tech companies further expand their international markets and open up chip sales channels.**

This is not an insult; it is commercial reality. **NVIDIA wants global incremental growth, and China wants technological autonomy. Both are valid.**

So how serious is the "demand has not yet been cultivated" problem? Look at three sets of numbers:

- Middle- and lower-income countries together own less than 6% of the world's compute centers
- As of June 2025, only 32 countries worldwide had built dedicated AI data centers, and most of them are in the "Global North"
- The African continent's data center capacity is less than 1% of the global total

So what does "sovereign AI" really mean? **These countries are starting to build their own AI budgets for the first time.** The EU's InvestAI plan calls for seven AI superfactories, with the European Commission providing 10 billion euros. South Korea is pushing trillion-scale sovereign AI investment. Saudi Arabia is spending 667 million dollars first on power grids for AI. The Middle East is converting petrodollars into compute dollars.

**This is where the window of opportunity sits for bosses.** Sovereign AI countries don't want cards; they want "the capability to actually run AI using their own data, language and organizational structure." That requires local deployment, model adaptation, compliance integration, system integration and operations capability.

**If you build software, systems or services, this is a track that hasn't yet been crowded — and it is a natural position for Chinese companies** — open-source models, local delivery, deployment on the customer's own premises, which is easier to clear than selling a closed American stack.

---

## V. What Bosses Should Do: Three Moves, With Time Windows

### 1. Don't Write "Compute Scarcity" Into Your Three-Year Plan as a Moat

The 40-to-41 opposition rate on ballot measures, electricity price increases, and the midterm results all stack up to show that US domestic compute expansion will keep decelerating over the next 24 to 36 months, with both rental prices and availability fluctuating.

**Action**: on procurement, go hybrid cloud and multi-supplier; don't put your critical dependency on one cloud or one region. In cost modeling, leave room for a 20% upward scenario in compute prices, then check whether your gross margin can take it.

### 2. In China, Price the Application Layer First, Not the Training Layer

A 2.7 point model gap, cheaper and open-source Chinese models, add together to mean: **costs in the application and inference layers will keep falling, while the hardware cost of training you cannot change in the short term.**

**Action**: split your current AI usage into three buckets for accounting — training, inference, and application. Don't optimize the training part for now; start pushing down the cost of inference and applications next quarter. **What you should watch is the share of manual review in each business loop, not model benchmark scores.**

### 3. Don't Sell Compute, Sell "Making It Work"

The money in sovereign AI is not in cards, it is in capability. This class of customers has a specific profile: they have money, they're in a hurry, they lack local delivery capability, and they most likely have data compliance requirements.

**Action**: if you build B2B software or services, evaluate a new line — helping overseas government and enterprise clients or local large groups implement localized AI. The window for this judgment runs to before 2027, in other words the two years in which sovereign AI budgets move from project approval to money disbursement.

---

## VI. Summary: Three Judgments of My Own

**One, compute hegemony is real, but it was bought with electricity bills and ballots, and it is not eternal.** America holds more than 70% of AI compute, but its marginal expansion is now colliding with the grid and the ballots. This is not America about to collapse; it is the first time the assumption that "money can buy anything" has hit the wall of physics and democracy. **Bosses' opportunity is precisely in the crack: compute will go from "can't afford it" to "can afford it but can't use it," and that middle stretch is the service providers' work.**

**Two, China's problem is on the access side, not the demand side.** Power is not behind, open source is not behind, models are only 2.7 points behind. So China's opportunity is in the application layer and the going-global layer, not in the grand narrative of compute self-sufficiency. **If you're a boss using AI to cut costs and raise efficiency, what you should be doing now is driving down inference cost, not researching how to train your own large model.**

**Three, sovereign AI is NVIDIA's sales channel, and also the window in which emerging markets build their own budgets for the first time.** For twenty years these countries' IT budgets were basically "buy other people's software"; AI has given them a reason to redefine those budgets. Whoever can deliver a solution where "data stays local, models land, and someone can deliver" gets in.

**If you only remember three sentences:**

- Compute is hegemony, but hegemony is getting expensive, and the expensive part is your opportunity
- China doesn't lack demand, it lacks channels to obtain compute; your cost advantage is in the application layer
- Over the next two years, go do business with customers who "have money, are in a hurry, and lack localized capability"

---

Eric|瑞哥
Shenzhen, Guangdong

✅Former IBM architect｜Co-author of the blockchain book *Blockchain Core Technologies and Applications* (《区块链核心技术与应用》)
Tech code repository:https://github.com/gyc567
Personal website:www.topdigg.com
💼Former CTO of a Singapore asset management firm
👉Principal of the WeChat public account "瑞哥观势"
💎Focus: creating wealth and preserving wealth
🎯Focused on business owners: using AI to cut costs and raise efficiency
WeChat:360369487

---

**🏢 Enterprise AI Deployment: KumoAI Enterprise Knowledge Base Custom Development**

I turned enterprise AI deployment into my own product: **KumoAI Enterprise AI Office Mid-Platform**.

A company's knowledge, business data and customer data stay on its own premises, deployed privately, with data that never leaves the building. It is not a chat tool, but a digital employee system that keeps evolving and optimizing as the business scales: documents go in and can be retrieved and invoked; the more you use it, the more AI understands that company's vocabulary and playbook; expertise shifts from "sitting in someone's head" to "growing inside the system."

Official site: kumolabsai.com

---

In this fast-paced era, I still believe in the power of face-to-face, small-scale, high-density connections.

I am dedicated to building a "de-bubbled" circle of business owners, focusing on:

🔹 E-commerce across the full domain: domestic livestreaming, cross-border e-commerce and incubation of going-global projects

🔹 Venture capital and industrial investment: resource matching for financial and banking institutions, corporate financing and M&A

🔹 Content ecosystem: MCN agencies, influencer matrices and brand integration

🔹 Organization building: core team construction for enterprises, executive search

**【My Offline Gathering】**

No conferences, only "small meetings."

✅ Founder private board: deep analysis of hard business problems

✅ Closed-door dinner for bosses: connecting like-minded souls, and even solving life-defining matters (a high-quality singles circle)

✅ Industry salons: focused on specific tracks, facilitating substantive cooperation

**Screening criteria:**

Only founders and partners who have results, a sense of boundaries, and a long-termist mindset are welcome.

Time is precious; reserve it only for people of value.
