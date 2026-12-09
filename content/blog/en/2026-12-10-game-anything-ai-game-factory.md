---
title: "The barrier to AI-made games is not generation, but proving the game runs by the rules"
date: "2026-12-10"
description: "Game-Anything, open sourced by HKUDS, climbed to 4594 stars and 451 forks in four days, MIT license, 56 commits, 9 contributors. Its most valuable part is an acceptance gate for AI-generated games: six automated checks, and if you remove one rule that decides the outcome, the result must change. The same game is playable by humans and trainable by agents. This article verifies all the measured data: 16 sample games, 13 style packs, 31 genre templates, 6 engine templates, 35 studio skills, 10 published mods, plus the environment acceptance constants MIN_DIFFICULTIES 3, WINDOW_BAND [0.2,0.8], WINDOW_SEEDS 16, TRAIN_SEEDS 12. The training conclusions are even harder: greedy immediate reward gets a 0% win rate over 64 held-out episodes, tabular Q-learning gets 41/64 (64.1%, Wilson 95% interval 51.8 to 74.7%), random gets 2/64. Six pitfalls you must know in advance: environment quality depends on a hand written knowledge.json, mods that cover six commercial games must be evaluated as untrusted code, the project has only four days of history and the interfaces will still change, the package is not on npm or PyPI yet (registry 404), two of the 8 issues are already questions in Chinese, the AGX platform code is not in the repository, and arXiv 2611.29238 is related work from the same group rather than this project."
author: "瑞哥观势"
tags:
  - AI-native tools
  - Open source projects
  - Game development
  - Agent environments
  - Cost reduction and efficiency
categories:
  - Technology trends
keywords:
  - "Game-Anything"
  - "HKUDS Game-Anything"
  - "AI generated games"
  - "game harness"
  - "groundTruth checks"
  - "Agent training environment"
  - "Q-learning baseline"
  - "AGX"
  - "ga CLI"
source:
  original:
    name: "瑞哥观势"
---

**Conclusion first: this is an open source project that hit 4594 stars in 4 days, MIT licensed, 56 commits, 9 contributors, of which the author alone made 40 commits. Its most valuable part is not "AI can make games", it is that it installs an acceptance gate for AI-generated games: six automated checks, and if one rule changes, the result must change. The same game is playable by humans and trainable by agents. For a boss, this "set the rules first, then let AI do the work, then let the machine verify" approach is worth copying more than the 16 sample games themselves.**

**I cloned it, read the README, harness, gamehub, eval and integrations end to end, and actually ran installation, game creation and preview locally. What I found does not fully match the marketing copy. Here it is item by item.**

## 1. What it really is: a factory for making games with AI

Project URL: https://github.com/HKUDS/Game-Anything | Official hall: https://agx.cool/

Game-Anything, open sourced by HKUDS (HKU Data Science Lab), is positioned as a game production harness for AI coding assistants. The repository description says it in one sentence:

> Turn any knowledge into a game. Players and AI agents share the same rules, seeds and rewards.

In plain language: turn anything you want to learn into a playable game, where humans and AI play the same game under the same rules, the same random seed and the same reward function.

Here are some hard numbers, all measured by me today, not copied from the README:

| Item | Measured value | How it was obtained |
|---|---|---|
| Stars / Forks | 4594 / 451 | Live GitHub API query |
| Created | 2026-12-06 | Repository created_at |
| Last push | 2026-12-09 | Repository pushed_at |
| Commit count | 56 | `git rev-list --count HEAD` |
| Contributors | 9 people | contributors API |
| Main author commits | 40 / 56 | `git log` author statistics |
| License | MIT | LICENSE file |
| Sample games | 16 | Measured in the `games/` directory |
| Style packs | 13 | Excluding `_gallery` `_pinned` `_shared` |
| Genre templates | 31 | Excluding `_shared` and build scripts |
| Engine templates | 6 | 3d / browser / realtime / scene / godot / unity |
| Studio skills | 35 | 36 directories, `ga-roles` has only a README, no SKILL.md |
| Published mods | 10 | `mod-releases/index.json` |

Four release milestones, all between December 6 and 9: the first version on December 6 (harness + agent API + 16 games), the first community contribution adding `ga mod` on December 7, start / pause / replay added to every game on December 8, and GameHub supporting mod downloads and "last five scores" on December 9.

**A project open sourced for only four days reaching 4594 stars is itself a data point: what is scarcest right now is not game creativity, it is a process that lets AI reliably produce usable products.**

## 2. The core idea: one rule, two consumers

The real design core of this project is written in the first line of `harness/skills/game-anything/references/product-rules.md`:

> A real game, never a learning game.

Not a teaching mini-game, a real game. The rules explicitly forbid course pages, terminology popups, quiz formats and educational app interfaces. Teaching can only happen through gameplay, coaching hints and adjudication.

This single line determines the whole shape of the project. The second core idea is **one simulation serving two kinds of consumers**:

- Humans: click the mouse, use the keyboard or the touchscreen in the browser, and play.
- Agents: train through the API under the same rules, the same seed and the same reward.

At the code level this is a hard requirement. All 16 games use the same protocol. A game declares its observation space, action space, difficulty and seed split in `ga.json`, then `reset` opens a seeded task and `step` applies one legal action and returns the observation, the reward and whether the episode ended.

One shared simulation means the reward function cannot be fudged for the sake of "fun", nor degraded for the sake of "easy to train".

## 3. Design philosophy: three rules that stop AI from fudging you

After reading the whole harness, I distilled three rules with the most value for a boss.

### Rule one: rules that decide outcomes must carry their source and their boundaries

Every game directory has a `design/knowledge.json`. I read the one under `games/glider`, and every rule looks like this:

- `id`, `statement`: what the rule says
- `boundary` + `boundaryNote`: under which conditions this rule holds, and what is simplified
- `misconception` + `misconceptionSource`: where players are most likely to go wrong, and whether that misconception came from measurement or from assumption
- `source`: the source, with a link and a section, for example the glider rules cite chapter 3 of FAA-H-8083-13B
- `mechanic`: which mechanic in the game this rule corresponds to
- `verification`: **the verification method is written into the file**, for example `rules.js stallSpeed(bank) = 65·√(1/cos bank)`

That last one is the essence. A rule does not count just because it is written in a document. It **must be possible to point at code and say which function implements it and how it is computed**.

### Rule two: change one rule, the result must change

Among the six checks of `ga verify`, the most brutal one is called `groundTruth`, Chinese for "truth". What it does is: **remove one rule that decides the outcome and see whether the result changes**. If the win and loss outcome is the same after removal, then that rule was never implemented at all.

| The six checks | What it looks at |
|---|---|
| Opens and plays | Whether it launches, renders, accepts input and restarts, main loop, language, input feedback |
| A newcomer knows what to do | Onboarding, readable copy, answer on the first screen, blind play, interface layout |
| Looks good in the chosen style | Assets, animation, art, use of the playfield, motion effects and character response |
| Fun and fair | Win/loss distribution, difficulty, blind play, whether a dominant shortcut exists, whether the declared rules are covered |
| The domain's rules decide outcomes | Source of the rules, whether the result changes after removing a decisive rule |
| Replays reliably and agents can train | Repeated episodes with seeds, environment API, improvement over a frozen baseline on held-out tasks |

The first five govern "is it a good game", the sixth governs "can it train an agent". **The fact that both can be covered by the same automated checks is where this project is most brutal.**

The third rule is the acceptance environment parameters, read directly out of `harness/cli/lib/envgate.mjs`:

| Constant | Value | Meaning |
|---|---|---|
| `MIN_DIFFICULTIES` | 3 | At least 3 difficulty levels |
| `WINDOW_BAND` | [0.2, 0.8] | Baseline win rate band inside the training window |
| `WINDOW_SEEDS` | 16 | 16 held-out episodes per policy per difficulty |
| `TRAIN_SEEDS` | 12 | Number of training episodes |
| `WINDOW_POLICIES` | random / greedy / informed | The three baseline policies |

The meaning is: the random policy must not be too weak, the greedy policy must not be too strong, and only landing in between shows that the game **has learning space and is not pure luck**.

## 4. The boss view: three judgments

**Judgment one: what this project should make you copy is "rules first", not "16 games".**

Games go out of fashion, templates go out of fashion, but "a rule that decides an outcome must carry its source, must be identifiable in code, and if you remove it the result must change" can be carried straight over to your digital employee system, your business process and your risk control rules.

When you want to land enterprise AI, the hardest part is not making a model generate a plan that looks right, it is **proving that the plan actually works**. That is the commercial value of `groundTruth`.

**Judgment two: on the training data line, the author has already walked the hardest stretch for you.**

The repository `harness/agent-api/baselines/` ships four ready baselines: legal random, greedy immediate reward, tabular Q-learning and an LLM adapter, plus two PPO implementations. On the `market` training example game, after 768 training tasks and 20473 decisions, the results on the same set of 64 held-out seeds are:

| Frozen policy | Wins | Success rate | 95% interval (Wilson) |
|---|---:|---:|---|
| Legal random | 2/64 | 3.1% | 0.9 to 10.7% |
| Greedy immediate reward | 0/64 | 0.0% | 0.0 to 5.7% |
| Tabular Q-learning | 41/64 | 64.1% | 51.8 to 74.7% |

Look at the second row. **Greedy immediate reward, 0% win rate.** This is not a bug, it is by design. It shows that in this environment "always take the biggest immediate payoff" loses, and you must consider discounted returns across episodes. This conclusion transfers directly to your own business automation: a system that only optimizes the current step will always lose in the long run against a system that makes short-sighted trade-offs.

The learning curve in the README makes the point even better: Q-learning wins 0% of unseen levels after 3 practice rounds, and 89% after training to 1536 times, while the random policy stays stuck at 3%. **From 0% to 89%, the only difference is a strategy that can delay gratification.**

**Judgment three: its two-consumer model exposes an opportunity most teams have not noticed.**

One set of rules both lets humans play and lets agents train. That means in any domain where the rules are deterministic and the results are decidable, you can have both "a sandbox for humans to practice" and "an environment for agents to train".

Is there something like that in your own business? Credit approval, customer support tickets, supply chain scheduling, on-call operations. All of these are scenarios with clear rules. **If you write the rules in the structure of `knowledge.json`, you get an Agent-trainable simulator for free, instead of having to learn from mistakes on real production traffic.**

## 5. Getting started: actually running it

I tested everything locally today, so every command below was really executed.

### Environment requirements

- Node.js 20.10 or above (my test was 24.19.0, PASS)
- Python 3.10 or above (only needed for training and baselines, not for playing)
- An AI coding assistant: 8 options, Codex, Claude Code, WorkBuddy, Gemini CLI, Cursor, OpenCode, GitHub Copilot, nanobot

### Step one: install into your workspace

Run the install script from the source directory. The script installs a skill and a documentation file for each of the 8 tools:

```sh
git clone https://github.com/HKUDS/Game-Anything.git game-anything
cd game-anything
npm install

workspace=$(mktemp -d)
bash scripts/install.sh "$workspace"
cd "$workspace"
```

The installer downloads Chromium by default so that an Agent can screenshot and inspect its own work. If the download fails or you do not want to wait, skip it with an environment variable:

```sh
GA_SKIP_BROWSER=1 bash scripts/install.sh "$workspace"
```

After skipping, the Agent cannot take screenshots for self-inspection. To add it back later:

```sh
npx --no-install playwright install chromium
```

### Step two: confirm the installation

```sh
npx --no-install ga doctor
```

My actual output (excerpt):

```
Node.js: 24.19.0
Headless runtime: PASS
Playwright Chromium: 153.0.8010.12
Repository skills: 35 (/tmp/ga-install-test/node_modules/game-anything/harness/skills)
Installed skills: 35/35 (/tmp/ga-install-test/.agents/skills)
```

The numbers add up: there are 36 skill directories in the repository, `ga-roles` has only a README and no SKILL.md, so there are 35 effective skills. **If `ga doctor` reports 35 then everything is installed. If one directory is missing it will report something like 35/34 with a mismatched denominator.**

### Step three: create your own game

```sh
npx --no-install ga init first-game \
  --id first-game --title "First Game" \
  --template room-management
```

`--template room-management` is the bilingual bakery template, whose source lives in `harness/kits/genre-templates/room-management`.

### Step four: start the preview

```sh
npx --no-install ga serve first-game
```

The address I actually saw printed was `http://127.0.0.1:22708/game/index.html`, HTTP status 200, page size 2461 bytes, and `data-pack="template-default"` visible in the head.

Once it is open in a browser you can add `?lang=en` or `?lang=zh-CN` to switch languages.

### Step five: verify

```sh
npx --no-install ga verify first-game
```

The report is written to `qa/verification.json`, with a result for each of the six checks. Add `--details` to see the details of a single item. Use `--profile portfolio` to see production records and art evidence together.

The other `ga verify` options in the repository are: `--only controls` to check only the control flow, and `--only` to pick items.

### Common errors

| Symptom | Cause | Fix |
|---|---|---|
| `Saved preview port 22708 is in use` | The port is occupied | Use another port, or stop the old process first |
| `No supported provider credentials configured` | Art generation has no provider configured | Does not affect pure code art, the normal path is code-drawn output |
| `codex: not installed; login unknown` | The corresponding CLI is not installed or not logged in | Install the CLI or switch to another host, `ga doctor` gives repair hints per host |
| Skills install as 34/35 | A directory was deleted by hand | Run `install.sh` again |
| `ga init` reports `EPERM` on Windows | Fixed upstream, you need the latest version | The December 8 update in the repository fixed exactly this |

### The training part (optional)

```sh
market=harness/agent-api/examples/market
mkdir -p .ga-tmp
out=$(mktemp -d .ga-tmp/baseline-market.XXXXXX)
model="$out/model.json"
python3 -B harness/agent-api/baselines/train.py "$market" --out "$model" --n 768 \
  --features forecast:2,aged:2,fresh:3,price:3,day:7

GA_BASELINE_MODEL="$model" node harness/cli/ga.mjs arena "$market" --split heldout --n 64 \
  --policies harness/agent-api/baselines/random-policy.py,harness/agent-api/baselines/greedy.py,harness/agent-api/baselines/q-learning.py
```

Browser replay also requires `python3 -m playwright install chromium`.

## 6. Pitfalls you must know about

**Pitfall one: not every game can train an agent, and environment quality varies a lot.**

The `groundTruth` and `mastery` checks exist exactly to filter this. If the rules are not implemented properly, or the difficulty curve is a mess, `ga verify` will fail outright. **Do not assume that installing the tools automatically produces a trainable environment. That step requires a human to write `knowledge.json`.**

**Pitfall two: be especially careful with mods.**

The "continuously applied enhancements" of `ga mod` cover six games: Minecraft Java, Civilization VI, Cities: Skylines, GTA V on FiveM, Stardew Valley, Terraria. The repository's `SECURITY.md` states it clearly: **community submitted games are untrusted code**, so CI scans for secrets with `gitleaks` and runs in a network-isolated docker container (read-only root filesystem, read-only mounts, dropped Linux capabilities, non-root user).

Adding a mod to an existing game yourself means pushing code into a program that is already installed on your own computer. Evaluate that, do not install it on impulse.

**Pitfall three: the project has only four days of history and the interfaces are still moving.**

Of the 56 commits, 40 are the author himself, and of the 9 contributors the second place only made 4 commits. The package version is still at 0.1.1. Four days of open source comes with no promise of no breaking changes and no API stability period. **If you integrate it into production now, you will have to change it eventually.**

**Pitfall four: the package is not on npm or PyPI yet.**

I checked `game-anything` on the npm registry and `ga-env` on PyPI, both return 404. In the repository's `site.json`, the `npm` and `pypi` fields are empty, with a comment saying they will be filled after publishing. So for now you can only install from source, or wait for the release.

**Pitfall five: two of the 8 open issues expose the maturity level.**

- `#21`: [Replay] The coin number in the seed 42 success message looks like the same balance as the coin count in the top bar
- `#11`: Want Gemini / agy added as review and model host (currently Gemini CLI is three dashes in the host table)
- `#10`: Turkish translation, and the support path for a third game language
- `#4`: A question in Chinese

The fourth one is a question in Chinese. I opened it and read it, which shows that **developers in China have already started using it and have hit specific problems**.

**Pitfall six: that AGX platform is the other half of the product, but it lives outside the repository.**

`https://agx.cool/` is the GameHub hall and the Agent battle arena. In the site configuration, the online address of each game is `https://{id}.gameanything.cc/game/index.html`. The README spends a lot of space on AGX, but **that code is not in this repository**, you will not get it by cloning.

The paper has to be told separately. arXiv 2611.29238 "GameAnything: From Any Inspirations to Playable Game Worlds" (Wenyi Wu et al., submitted on November 22, 2026) describes multimodal inspiration driven game development and the GameAnything-Bench benchmark. **It is related work from the same research group as this repository, but the repository contains no arXiv citation and the README never mentions the paper.** Do not treat the two as the same thing, cite them separately.

## 7. Summary: what you should do

The value of this project is not the 16 games. It is that it turns "is the AI output usable" from something judged by human eyes into something judged by a machine.

Here are three actions:

**Action one, copy it today.** Take the single most important business rule you have right now and write it in the structure of `knowledge.json`: what the rule says, under which boundaries it holds, where the player (that is, the Agent) is most likely to be wrong, where the source is, and which function in the code implements it. **This step requires installing nothing and pays off immediately.**

**Action two, give your AI output a `groundTruth`.** Pick the "most critical" business rule in your system and stipulate: if you remove it, the output must change. Writing this self-check into your acceptance script is a hundred times cheaper than manual spot checks.

**Action three, bring in the tooling only when there is a real scenario.** If your domain has deterministic rules, decidable results, and needs humans and Agents to share one environment, then clone it and run `ga doctor` and `ga init`. **If the rules of your domain cannot be clearly stated, then making it a game is pointless too. Write the rules down first.**

Back to the title: the barrier to AI-made games is not whether it can generate, it is **whether you can prove it really runs by the rules you wrote**.

**Which business of yours most needs a gate like this? Can someone right now prove the relationship between your rules and your results?**

---

Eric|瑞哥
Guangdong Shenzhen

✅Former IBM architect | co-author of the blockchain book "Core Blockchain Technologies and Applications"
Tech code repository:https://github.com/gyc567
Personal website:www.topdigg.com
💼Former CTO of a Singapore asset management company
👉Owner of the official account 「瑞哥观势」
💎Focus: creating wealth and protecting wealth
🎯Focused on the boss circle: using AI to cut costs and raise efficiency
WeChat:360369487

---

**🏢 Enterprise AI landing: KumoAI customized enterprise knowledge base development**

I turned enterprise AI adoption into my own product: **KumoAI, an enterprise-grade AI office middle platform**.

Enterprise knowledge, business data and customer data stay on your own premises, deployed privately, and the data never leaves. It is not a chat tool. It is a digital employee system that keeps evolving and optimizing with the size of the business: drop documents in and they become searchable and callable; the more you use it, the better the AI understands this company's vocabulary and playbook; experience moves from "sitting in someone's head" to "growing inside the system".

Official site: kumolabsai.com

---

In this fast-paced era, I still believe in the power of face-to-face, small-scale, high-concentration connection.

I am dedicated to building a "de-bubbled" circle of bosses, with a focus on:

🔹 E-commerce across the board: domestic livestreaming, cross-border e-commerce and overseas project incubation

🔹 Venture and industrial investment: financial and banking resource matching, corporate financing and M&A

🔹 Content ecosystem: MCN agencies, creator matrices and brand integration

🔹 Organization building: core team assembly for enterprises, executive search

**【My offline gatherings】**

No conferences, only "small meetings".

✅ Startup private board: deep analysis of business problems

✅ Closed-door dinner for bosses: connecting with people on the same wavelength, even solving life matters (a high quality single circle)

✅ Industry salons: focused on specific tracks, producing real cooperation

**Screening criteria:**

Only founders and partners who have results, a sense of boundaries and a long-term mindset are welcome.

Time is precious, and it is only for people with value.
