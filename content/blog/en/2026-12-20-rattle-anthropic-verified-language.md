---
title: "Anthropic Turned Formal Verification Into a Daily Compiler Routine: A Deep Dive Into Rattle"
date: "2026-12-20"
description: "Anthropic open-sourced Rattle, which reached 20,858 stars in three days. It is not a language but three things: the Rattle dependently typed language, the AnTT proof assistant, and a formal model of the x86 instruction set. This article breaks down how requires/ensures contracts change the way you develop, the real performance of a verified zlib and a verified ray tracer, the trust boundary of a five-stage bootstrap, and the six pitfalls the threat model document states outright (silent frontend miscompilation, FFI treated as axioms, stale AnTT caches, and more), plus a reproducible six-step getting-started tutorial and one judgement: the verification layer may be the new moat of the AI era."
author: "瑞哥观势"
tags:
  - Open Source Project
  - Formal Verification
  - Rust
  - AI Safety
  - Systems Programming
  - Cost Reduction and Efficiency Gains
categories:
  - In-Depth AI Tool Analysis
keywords:
  - "Rattle"
  - "AnTT"
  - "Formal Verification"
  - "end-to-end verification"
  - "x86 model"
  - "requires ensures"
  - "self-hosting bootstrap"
  - "Anthropic"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

**Conclusion first:**

On December 17, 2026, Anthropic open-sourced a project called **Rattle** on GitHub. In three days it collected **20,858 stars, 1,460 forks, and 258 open issues**.

But if you only remember one sentence, it should be this one:

**Anthropic turned formal verification from "a mathematician's craft" into "a daily routine of the compiler".**

The weight of this event does not lie in how usable Rattle itself is, it lies in who did it. When the strongest AI company on the planet decided to pour out, in one go, the complete toolchain for "making model-written code machine-provable", including a proof assistant written from scratch and a formal model of the x86 instruction set, that means they have already flattened the engineering difficulty of this problem inside their own walls.

**But I have to get the cold water out first, because it matters more than the good news.**

The first line of the Rattle repository homepage reads: **Research preview. Not maintained and not accepting contributions.**

The second line reads: **Rattle is not security audited**.

So: **right now it is a target you can read, study and try, not a dependency you can put into production.**

Then why should a boss spend time reading it?

Because it reveals the complete shape of a path. **When AI writing code becomes the norm, the cost structure of "code correctness" will be completely rewritten.** This change may not reach you within 12 months, but the direction is certain.

---

**1. It Is Not a Language, It Is Three Things**

Many people mistake it for "a competitor to Rust" at first glance. That is a misreading. The Rattle repository packs in three separate large-scale projects:

| Directory | What it is | Size |
|---|---|---|
| `rattle/` | The Rattle language itself: compiler, program logic, standard library, examples | 8,002 `.rt` files |
| `antt/` | AnTT: the dependently typed theory for contracts and proofs, plus the proof assistant | 41,355 `.antt` files |
| `x86-model/` | A **formal model** of x86 processors and Linux processes, in two implementations, Lean and AnTT | 689 `.lean` files |

Together they take up more than 850 MB on disk.

**Why must it be split into three things?**

Because there is a huge gap between "the program I wrote is correct" and "the bytes my program produced on a real CPU are correct". Rattle's chosen approach is: **model the x86 instruction set itself as a mathematical object**, and then prove that "the machine code emitted by the compiler behaves, under this model, equivalently to the behaviour of the source code".

This is what it calls **end-to-end verification**: proving all the way from source code down to the bytes running on the target processor.

There is one key design trade-off worth calling out here: **Rattle's proofs are about MIR (the compiler's intermediate representation), not about source code.** The frontend that turns source code into MIR is trusted, and the README states this plainly.

**In other words: if you feed the frontend a bug that it miscompiles, the verifier will faithfully prove that "the miscompiled program is correct".** This is not a bug, it is the inevitable position of the trust boundary, but it determines where the credibility ceiling of the whole thing sits.

---

**2. What "requires / ensures" Actually Changes**

The core of Rattle is that every function gets a contract, and the contract is written in AnTT:

```rattle
#[total]
pub fn at(&self, index: usize) -> &T
    requires { index < length self.now }
    ensures { specs.IsAt self.now index result.now }
{
    unsafe { &*self.buffer.as_ptr().add(index) }
}
```

Look closely at this `at` function: **there is no bounds check**, because every caller is required to prove that the index is valid.

In Rust, when you write `v[i]`, the compiler inserts a panic check at runtime. In performance terms that costs one extra branch; in safety terms it adds a path where "out of bounds means crash".

In Rattle, out-of-bounds access is ruled out at **compile time**, not through a runtime check but through a proof. So that `unsafe` block itself is verified too, and a verified program with no foreign code **has no undefined behaviour**.

What does that mean for a boss?

**The same business logic compiled from Rattle gets memory safety as a free layer: you do not need to spend headcount on penetration testing, fuzzing, or code review as a safety net.**

There is one counter-intuitive point worth mentioning separately: **Anthropic admits that the biggest enemy in this field is not "failing to write a proof", it is "a proof that looks right but is not".** So Rattle's threat model document has a dedicated section called "misleading contracts", with an example:

```rattle
Some LIMIT ↦ ..    // this does not mean "match the value LIMIT"
                     // it means "match any Some and bind it to a fresh variable LIMIT"
```

A name inside a pattern binds a new variable. If you write that wrong, the contract still proves successfully, but it proves something else entirely.

So the official advice is very practical: **deliberately break the function body and see whether the build rejects it.** If it rejects it, the verifier really has teeth.

---

**3. Three Examples, and What They Prove**

Rattle did not hand us a "we are very strong" performance report. It gave us three runnable, proven examples. Those three are the project's real persuasive force.

**1. The verified zlib**

The specification is "a naive decoder of roughly 500 lines". Then they wrote **three implementations**, all proved against that same 500-line specification:

• A port of the lean-zip algorithm
• A faster algorithm
• **A version with hand-written inline AVX-512 assembly**

The third one is the most brutal: **the inline assembly is verified too**. Every assembly kernel has a contract, a machine-code blob, and a twin written in Rattle, and the two are proved equal.

Performance: decompressing entire files runs at about **1.5x libdeflate** (official in-house benchmark, AMD EPYC 9R45 / Zen 5, 42 public files that took no part in tuning).

**But here you have to apply a discount**: the official text spells out that this is **preliminary**, it was tuned on a single machine, and it lacks streaming compression and preset dictionaries.

**2. The verified ray tracer**

This one is more interesting, because it touches **floating point**.

The specification is the integral of the rendering equation over the reals, and then they prove that "the specification converges to the rendering equation". The implementation uses f64 and SIMD. **How do you make a floating-point implementation satisfy a real-number specification?** The way is to prove an IEEE 754 rounding-error bound for each operation separately, and then prove that the accumulated error stays within tolerance.

Performance is benchmarked against Intel Embree 4.4: in scenarios with millions of primitives it is **0.9x to 1.0x** (essentially on par), and in small scenarios 1.2x to 1.6x (slower). 12 vCPU Ice Lake Xeon, 1280x720.

There is one by-product I find more interesting than the performance numbers: **during the formalisation process, their own demo scene was found to contain 64 instances of z-fighting and 675 colour anomalies**, so they wrote a checker that only accepts valid scenes.

**This is where the real value of formal verification lies: not "the code runs fast", but "it finds the bugs you did not think of".**

**3. The verified compiler**

It compiles an expression language into an x86 Linux executable, with the specification being "it prints the value computed by the interpreter". The value of this example is that it is **end-to-end**: even ELF loading, instruction decoding, and system calls are inside the x86 model.

**4. As a side note: AnTT also translated and checked 230,852 of the 230,940 theorems in Lean Mathlib**, and checked a general proof of the Riemann hypothesis that involved Claude (a 1.4 GB proof term). That proof **has not been peer reviewed**, and the authors labelled it as such themselves.

---

**4. Bootstrapping: An Engineering Detail You Have to Understand**

The Rattle compiler is written in Rattle. So how does it compile itself?

Anthropic used a five-stage bootstrap scheme (following the rustc approach):

| Stage | Built by | Artifact |
|---|---|---|
| 0 | Cargo | AnTT |
| 1 | AnTT | A slow compiler with no proof checker |
| 2 | Stage 1 | The full compiler |
| 3 | Stage 2 | dev build (fast enough to run O3) |
| 4 | Stage 3 | O3 build |
| 5 | Stage 4 | **Another O3 build, which must be byte-for-byte identical to stage 4** |

**The artifacts of stage 4 and stage 5 must be byte-for-byte identical.** This is the final link of the whole bootstrap loop: if the compiler has nondeterminism or hides a backdoor, the byte comparison blows up.

Interestingly, the official `bootstrap.sh` leaves a comment that translates roughly as: **"That compiler is trusted; no stage has a theorem."**

In other words: **the Rattle compiler itself is not verified**. Its backend source code is verified, but the final `rattle` executable you actually run is not (because it statically links AnTT and musl).

**This is the most honest part of the whole project, and also the part most worth remembering: they did not pretend to have solved the infinite regress of trust.**

---

**5. Design Philosophy: What They Gave Up**

To judge the value of a project, look at what it dropped in its trade-offs. Rattle gave up these things:

**It gave up memory safety by default, but not readability.** The Rust dialect lets you write ordinary `.rs` files with no contracts at all, and Rattle still gives you a memory safety proof, just without any guarantee of logical correctness. This is the entry point for gradual adoption.

**It gave up the naivety of "one contract covers every case".** Contracts can describe syscalls, locks, cancellation, and IO, but **each has its own mechanism**, and they cannot yet be unified into an effect system. The author lists this as an open problem.

**It gave up most target platforms.** Only x86-64 Linux without glibc is supported. Kernel development would require a freestanding target, a hardware model, and assembly stubs that respect the calling convention, and that is not supported yet.

**It gave up the illusion that "proved equals production ready".** Stack overflow is permitted by the theorems at **any call site**, so a program that overflows its stack "immediately satisfies any contract". To confirm that a program really is making progress, you have to run it and watch.

**It gave up many Rust habits beyond generics.** Iterator chains, closures capturing `&mut`, `dyn`, `Cell`, and match guards are all hard to prove. The official recommended substitutes are `for` loops and indexing.

Among the open questions the author lists himself, one stands out to me:

> **Readability of contracts**: how do you make contracts readable by people who do not know AnTT? How do you design a "pit of success" for formal methods?

That is the most pragmatic sentence in the whole README. **The real bottleneck of formal verification has never been mathematics, it is people.**

---

**6. The Pitfalls: The Ones the Threat Model Document States Outright**

For this part I suggest you go read the original text, I will only pick out the most important:

**① The machine model is "tested", not "proved".** The Lean version of the x86 model has gone through extensive red-team testing and fuzzing, but **the fact that real hardware conforms to the model is a test result, not a proof**. The model assumes the processor and the kernel have no bugs, that no debugger is attached, and that nobody changes your memory through `/proc`. These assumptions **are not checked at runtime**.

**② The frontend silently miscompiles.** The official wording is "silently miscompiles some programs". Those programs still pass verification, because the proof describes the MIR produced by the frontend, not the source code you read.

**③ Foreign functions (FFI) are axioms.** The contract of every foreign function directly becomes an axiom, and one false axiom voids all guarantees, including memory safety.

**④ AnTT caches can go stale.** The official text admits that AnTT **has accepted incorrect statements in the past because of stale caches**. To reach a formal conclusion you must use a brand-new cache directory.

**⑤ The attack surface is already there.** The official text says that the audit (excluding AnTT and the machine model) found no miscompilation in the verified backend, but found **dozens of bugs** in the frontend, foreign-code support, and contracts, some of which are still open.

**⑥ The 258 open issues contain a large number of feature requests**, such as the Linux subprocess API, FFI proofs, and kernel development support. This tells you the project has just been born.

---

**7. Hands-on: How to Run It on Your Own Machine**

First the barrier, this one step alone puts off 90% of people:

**Building the Rattle compiler requires: x86-64 Linux with AVX2, 32 GiB of RAM, 12 cores, about 10 GB of disk, network access, gcc, and Bazelisk (installed as a command named `bazel`). On 12 cores it takes 4 to 6 hours.** I put this first because many people give up when they see "4 to 6 hours", but it is the only path to genuinely understanding this project.

AnTT itself is lighter: 15 minutes and 9 GiB of RAM.

**Step one: build AnTT**

```sh
cd antt
cargo build --release -p antt -p antt-core
```

The Rust toolchain is pinned in `rust-toolchain.toml` as `nightly-2026-08-15`, and rustup pulls it automatically.

**Step two: bootstrap Rattle**

```sh
cd rattle
(cd ../antt && rustup target add x86_64-unknown-linux-musl)
./bootstrap.sh
```

The artifact lands in `rattle/build/rattle`. **A healthy run can sit silently for an hour.**

**Step three: run your first proven program**

```sh
echo hello | bazel run //tests/programs/cat
```

This is `cat`, which copies input to output. The build verifies its proof. The first build of the whole crate checks the logic and the standard library, taking about 5 minutes on 12 cores.

**Step four: run the tests**

```sh
bazel test //tests/runner/stack:stack_test
```

The full test suite comes in two flavours on 12 cores, 90 minutes and 45 minutes depending on whether proofs are enabled, and needs 32 GiB of RAM and 100 GB of disk.

**Step five: do not want to wait for proofs? Look at what runs first**

```sh
rattle build --unproved --crate-name bank --output build/bank ...
```

`--unproved` skips all proofs, and it is the fastest iteration mode. **But the official wording is explicit: builds like this carry no guarantee at all, and even safe code can corrupt memory.**

**Step six: play with the x86 model (this is the most fun part)**

```sh
cd x86-model
./env.sh ./build_all.sh
```

Then:

```sh
x86-examples/linux/run.sh shell      # 5 min, boot Linux on the model and attach a shell
x86-examples/nginx/run.sh            # 3 min, TLS web server
x86-examples/doom/run.sh             # 15 min, 320x200, 70 frames
x86-examples/java/run.sh             # 11 min, OpenJDK with JIT
x86-examples/lean/run.sh             # 50 min, run Lean on the model to check the model's own proofs
```

**Booting Linux, running nginx, and running Doom on a formalised x86 processor model.** This is not a demo video, these are executables.

**Common errors:**

• `cargo` complains about the version → do not switch Rust versions by hand, let rustup read `rust-toolchain.toml`
• The bootstrap fails at stage 5 → a byte-for-byte mismatch means the compiler is nondeterministic or the environments differ, so check the logs in `bootstrap/steps.sh`
• `bazel` is not found → install Bazelisk and make sure it is named `bazel` in PATH
• Not enough memory → the build needs 32 GiB, and `bazel test` also needs 100 GB of disk, which basically rules out a laptop

**The official skill for AI agents**: the repository's `skills/rattle/SKILL.md` and `skills/antt/SKILL.md` follow the Agent Skills format, so you can copy them straight into the skills directory of your tools. The quality of these two documents is extremely high, and they include a full table of "Rust habits that will fail".

---

**8. My Judgement: How Should a Boss Look at This?**

I split the conclusion into three layers, each one less flattering than the last.

**Layer one (for everyone): this does not change what code you write next year.** Rattle only supports x86-64 Linux without glibc, its standard library is incomplete, building the compiler takes 6 hours and 32 GiB of RAM, and it is explicitly marked unmaintained and not accepting contributions. **Not a single line of your business code should be migrated today.**

**Layer two (for technical leads): what is really worth studying is the design of AnTT's trust base, not Rattle's syntax.** A "ledger of attacks on the proof checker itself" is published as a document, listing one by one which vulnerabilities have been fixed, which are still open, and which are held back by operational discipline such as "do not trust the cache". **That `soundness-ledger.md` is more replicable than Rattle itself.** Any team doing code auditing, AI code security, or supply-chain verification should go and read it.

**Layer three (for bosses, and this is what I most want to say):**

**What Anthropic really bet on this time is this: "once LLMs write most of the code, formal verification will go from 'a luxury for a few elites' to 'a default step on the CI pipeline'."**

This bet has a brutal corollary: **if it holds, then the moat of "letting models write code" is no longer the model itself, it is "whether you have an infrastructure that can automatically prove that the code the model produced is correct".**

Everyone is currently competing on model capability, but nobody has publicly said they are betting on the verification layer. Anthropic pouring out a complete toolchain is equivalent to announcing, in the open market: **this layer has value on its own, and is worth something by itself.**

**What should you do?**

If your team is currently blocked on "can AI-generated code go into production", **the answer Rattle gives is not "use Rattle", it is "the verification layer will exist, and somebody is building it"**.

A more practical starting move that you can make today:

**Split "AI-generated code" into two layers.** The business logic layer (business rules, amount calculations, permission decisions) goes to the AI to write, and then you require it to ship executable property tests; the infrastructure layer (concurrency, memory, protocol parsing, parsers) **should not be written by the AI**, or, if it is, it has to go through a check with real teeth afterwards.

**Move part of the budget from "a stronger model" to "stronger verification".** That is the signal Anthropic's move gives, and it is the most certain trend I see in AI engineering for 2027.

**One last sentence:**

If someone on your team is already using formal methods for safety-critical components, **this is a good time to widen the front**, because the toolchain finally has someone paving the road for you, and that someone is Anthropic.

If you do not have that capability, it is fine too. **At the very least, starting today you should re-ask the engineers on your team: is our code proven right by tests, or proven right by review?**

The answer to that question decides whether you get "a 10x efficiency gain" in the AI era, or "a 10x efficiency gain followed by a rollback".

---

Eric | Rui Ge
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

A company's knowledge, business data, and customer data stay on your own premises, deployed privately, with data that never leaves the building. It isn't a chat tool; it's a digital-employee system that keeps evolving and optimising as your business scales: drop documents in and they become searchable and callable; the more you use it, the better the AI understands that company's language and playbook; experience shifts from "sitting in someone's head" to "growing inside the system".

Official site: kumolabsai.com

---

In this fast-paced era, I still believe in the power of face-to-face, small-circle, high-density connections.

I'm dedicated to building a "de-foamed" circle of owners, focused on:

🔹 E-commerce across the board: domestic livestreaming, cross-border e-commerce, and incubation of overseas expansion projects

🔹 Venture capital and industrial investment: connecting financial and banking resources, corporate financing and M&A

🔹 Content ecosystem: MCN agencies, creator matrices, and brand integration

🔹 Organisation building: core team construction and executive search

**【My offline meetups】**

No conferences, only "small meetings".

✅Founders' private board: deep-dive analysis of hard business problems

✅Closed-door dinners for owners: connecting like-minded souls, and even solving big life decisions (a high-quality single circle)

✅Industry salons: focused on specific tracks, producing real collaboration

**Selection criteria:**

Only founders and partners who have results, a sense of boundaries, and a long-termist mindset are welcome.

Time is precious; it is only reserved for people with value.
