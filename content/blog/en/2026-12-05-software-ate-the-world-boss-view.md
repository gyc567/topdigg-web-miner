---
title: "Software Is Becoming Aluminum Foil: What a Boss Should Actually Defend"
date: "2026-12-05"
description: "Tiny co-founder Andrew Wilkinson argued on November 30, 2026 that software as a category is essentially over. This article independently verifies his numbers: Stack Overflow monthly questions fell from 153,815 to 791 (-99.5%), Chegg lost 99.6% of its market value, and one engineer rebuilt seven Adobe applications with Claude in ten days. It then breaks down the three moves a boss should make: stop treating features as a moat, price the fragility of per-seat revenue, and move budget from buying tools to keeping customers."
author: "瑞哥观势"
tags:
  - AI business
  - SaaS
  - moat
  - business model
  - cost reduction
categories:
  - Industry Trends
keywords:
  - "Andrew Wilkinson software ate the world"
  - "Software Ate the World Now Starving to Death"
  - "Stack Overflow questions down 99%"
  - "Chegg market value down 99%"
  - "Claude rebuilds Adobe Photoshop"
  - "PhotoCraft Rust"
  - "per-seat SaaS pricing collapse"
  - "AI agent friendly API"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

# Software Is Becoming Aluminum Foil: What a Boss Should Actually Defend

**Conclusion first. Tiny co-founder Andrew Wilkinson published a long essay on November 30, 2026, titled "Software Ate the World. Now It Is Starving to Death." His argument is that software as a category is essentially over. We are all portrait painters, and the camera has just been invented.**

**I agree with that argument, but I want to state it completely: what is dying is not software, it is gross margin, moats, and the wealth of the people who build software. Over the next ten years software will be a billion times larger than it is today, only it will have turned into aluminum foil.**

**So what a boss should defend was never the code.**

Here is the reason for the conclusion first, and then the details. While I am at it, I have translated the core passages of the original essay.

## I. What the Original Essay Actually Says

**The opening sentence tells you what kind of essay this is.**

The original says: "Just the act of writing these words makes me a little sad, because for the past twenty years I have been making, buying, and holding internet and software companies."

He says he loves software, that his entire career has been spent buying what he calls the "dry cleaners and car washes of the internet", meaning software companies that were profitable, unexciting, and had sticky repeat revenue, which he then left alone to compound on their own. For twenty years SaaS was the best business model on earth, with high gross margin, locked-in customers, and predictable cash flow, and Vista, Thoma Bravo, and Constellation Software built hundreds of billions of dollars of wealth on it.

Then he says the sharp thing: **"I now believe that software as a category is essentially over. We are all portrait painters, and the camera has just been invented."**

Fifteen years ago Marc Andreessen wrote that "software is eating the world". His judgment was: soon OpenAI, Anthropic, and Google will come to eat the software.

Investor Brad Gerstner offered the simplest test of all: **"The company you want to own is the one that gets better as the model gets better."**

The original says that when he heard that sentence he stopped in his tracks, then looked around at 95% of the software industry and found it very hard to name a few companies that genuinely qualify.

He also used an analogy every boss knows. At every startup founder gathering someone always says: "Relax, streaming did not kill vinyl, there are still record stores." The original response cuts deep: **But the difference is that the owner of a chain of record stores in 1995 flew around on a private jet. Today he drives a beat-up Ford Taurus.**

Software is not going away. The original says immediately afterward that there will be far more software in the future than there is today. **What is dying is gross margin, moats, and the wealth of the people who build software.**

---

## II. I Went Through Every Number in the Original Essay

**The original cites a lot of data. Some of it I can verify independently, some I cannot. Here is the honest result.**

**Stack Overflow questions collapsed by 99%.** The original says monthly questions fell from above 200,000 to roughly 1,400. I pulled the monthly question totals myself from the official Stack Exchange API: 153,815 in January 2018, and 791 in November 2026. **That is a 99.5% decline. The direction and the order of magnitude both hold.**

**Chegg's market value evaporated by 99%.** The original says it fell from $14 billion to about 1% of that, with the share price near $1. I checked the price: the all-time high close was $96.53, in February 2021; today it is $0.52. SEC filings show about 111 million shares outstanding, so the market value is now about $58 million. **Measured from the peak, that is more than 99% gone. The original numbers hold.**

**This is the hardest piece of evidence in the whole piece: one engineer rebuilt seven Adobe applications with Claude in ten days.** I went through the repositories one by one. The `storytold` organization on GitHub has 92 repositories, among them PhotoCraft with 82,984 stars, Apache-2.0 licensed, written in pure Rust, created on September 30, 2026. All seven Adobe counterparts are there: PhotoCraft for Photoshop, FilmCraft for Premiere, EffectCraft for After Effects, VectorCraft for Illustrator, LightCraft for Lightroom, DesignCraft for InDesign, and PdfCraft for Acrobat. **The creation dates cluster between September 30 and October 1.** A few days later, clones of Word, Excel, and PowerPoint also appeared on October 7. The original said "a few days later", and the timeline matches exactly.

**Adobe's "two hundred billion dollar empire" is a historical number, and it is now more than halved.** Using SEC share data and the share price, the peak in August 2021 was about $310 billion, and today it is about $85 billion.

**Character.ai filed for bankruptcy**, and that is verifiable. In October 2026 the bankruptcy filings became public, and what they disclose at the core is that the economics of AI-native products do not work. In November there were reports of an auction of private conversations from 21 million users.

**Jasper's $1.5 billion valuation** is verifiable, from its Series A in October 2022.

**"Claude Cowork wiped out $285 billion in 48 hours"** is the one I need to be explicit about: Claude Cowork itself is verifiable, launched in January 2026, and it shipped with 11 open-source plugins covering sales, finance, legal, and data. But for the specific $285 billion figure, **I did not verify it independently, so I am quoting the original's number and leaving the judgment to you.**

**The history of aluminum.** In 1886 the Hall-Héroult process turned aluminum into something that could be mass produced, and in 1954 aluminum became the most produced non-ferrous metal. The original analogy is: two hundred years ago kings served state banquets on aluminum plates, and today we tear a sheet of aluminum foil around a sandwich and throw it away. **The global aluminum industry is far larger than it was back then, but every craftsman who made aluminum plates for kings is gone. Today nobody can make money just from knowing how to make aluminum. Only people with cheap electricity and enormous scale can.**

One rhetorical question, which the original asks for me: **If your customer stays because of your code, then on the day the code becomes aluminum foil, what do you use to keep them?**

---

## III. What a Boss Should Do: Three Moves, Starting This Week

**First move: immediately stop treating "features" as a moat.**

The original tells a fact that every boss who has done software M&A in the past twenty years should know, but that nobody has ever said out loud: **the moat of SaaS was never the code. It was switching costs, messy data migrations, and lock-in.**

None of those three things actually do the user much good. They exist only because users are lazy.

The moment AI can rebuild your product inside a chat box and migrate your customers' databases automatically, that wall is gone. The more serious problem is the line in the original: **AI labs own that input box, and they take your customer before the customer has even started looking for you.**

That already happened. The list the original names, Stack Overflow, Chegg, Character.ai, Tome, Jasper, and Notion Mail, is a set of real examples from the past two years.

**So the first action is to pull out your product manual and ask, line by line: on which line does the customer stay because of it?** If the answer contains "because we have more features", that line no longer counts.

**Second move: run the numbers on the "revenue per seat" pillar.**

The original is blunt about it: for twenty years B2B software printed money at $100 per pair of eyes per month. What happens when one manager brings five AI agents and does the work of a team of 30?

**Even if that company keeps its contract, it has just canceled 29 seats.**

What a boss has to do in advance is split revenue into three piles: seat revenue exposed to AI substitution, usage revenue that scales with the business, and service revenue that competes with you for people. **The part where you bill per head is now the most fragile block in the whole business.**

**Third move: move the budget from "buying better tools" to "keeping customers".**

This is the sentence in the original I think is most underestimated. The original says that "build AI-agent-friendly APIs so that AI agents will buy your tools" is Silicon Valley's favorite new comfort blanket. The original runs the thought through for five minutes: a cold, rational, emotionless AI agent, over the long run, will pay whom?

**The lowest-price commoditized vendor. Or worse, if the model is smart enough, the agent will bypass you entirely and write the code itself.**

So what a boss should really spend money on is the things AI cannot take: customer relationships, private data, offline delivery capability, supply chains, licenses, and trust. **If it can be generated by a line of code, never cover it with headcount. Only what cannot be replaced is worth big money.**

There is one more rhetorical question: **Your most profitable line of business today, if someone offers it with AI for free tomorrow, what will be left of you in the customer's eyes?**

---

## IV. Summary

Andrew Wilkinson closed with a better formulation. He said software will not disappear, that the amount of software in ten years will be a billion times larger than today, but that it is turning into e-commerce and aluminum foil: **a brutal, near-zero-gross-margin street fight, except for the giants with cheap compute and enormous scale, and for the very few businesses that own real-world assets, proprietary networks, and distribution channels independent of the AI gatekeepers.**

The last sentence in English is "They drink your milkshake", they will drink your milkshake.

For a boss, the correct use of this essay is neither panic nor indifference, but three sentences:

**First, software will multiply, it will get cheaper, and it will stop being worth money. This is not your opponent, this is the ground sinking under everyone.**

**Second, for anything AI can generate, do not try to compete on cost advantage. You cannot beat the ones with compute, and you cannot beat the ones with electricity.**

**Third, and it is the most expensive one: if your moat is built on code, features, seat count, and migration cost, then it is not a moat. It is a piece of paper.**

The real question is: **If the model gets twice as strong, does your business get better, or get better at being replaced?**

If the answer is not the first one, then what you should be doing right now is not learning a new tool. It is thinking clearly about what exactly you are holding for your customer. If you can say that thing out loud, you have a moat. If you cannot, then no matter how strong the model gets, it will only amplify your vagueness into a longer piece of waste.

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
