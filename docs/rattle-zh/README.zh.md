# Rattle

研究预览版本。不再维护，也不接受贡献。

> [!WARNING]
> Rattle 未经安全审计，因此不应用于部署，也不应用于验证不可信或恶意代码。

Rattle 是一门类 Rust 的依赖类型语言，具有以下目标：

- **正确性**：Rattle 支持对通用程序进行端到端验证，一直深入到其可执行文件的字节在目标处理器上运行。它默认包含内存安全，并可扩展到大型系统的功能正确性证明，同时会明确陈述它对运行环境的假设。
- **快速编译**：Rattle 力求调试构建比 Rust 快 10 倍，并支持快速增量构建，在增量模式下从一次编辑到得到二进制文件不超过 100 毫秒。
- **快速二进制**：Rattle 与 Rust 一样富有表达力，适合从操作系统内核、驱动到语言运行时、分布式系统等底层系统编程。它拥有一个完全验证的自举 O3 后端，性能可与 LLVM O3 竞争。

我们构建 Rattle，是为了开发具有强正确性保证、且受信代码基较小的高性能通用程序。Rattle 的设计旨在扩展到大型代码库，并适应模型智能的不断提升：更聪明的模型可以协助把日益复杂的实现的证明机械化。我们相信，当大语言模型编写了大部分代码时，程序的形式化验证是实现软件正确且安全开发的关键技术。

本仓库包含若干主要成果：

| 目录 | 内容 |
|---|---|
| [`rattle/`](rattle/README.md) | Rattle 语言：其编译器、程序逻辑、标准库和示例 |
| [`antt/`](antt/README.md) | AnTT，编写契约和证明所用的依赖类型理论与证明助手 |
| [`x86-model/`](x86-model/README.md) | x86 处理器与 Linux 进程的形式化模型，同时有 Lean 和 AnTT 两个版本 |

## 概览

Rattle 函数用 `requires` 和 `ensures` 契约进行标注，这些契约以 AnTT 表达。例如，[一个 `Vec`](rattle/tests/programs/vec/vec/src/lib.rt) 的这个访问器没有边界检查，因为每个调用者都证明了索引在界内。

```rattle
#[total]
pub fn at(&self, index: usize) -> &T
    requires { index < length self.now }
    ensures { specs.IsAt self.now index result.now }
{
    unsafe { &*self.buffer.as_ptr().add(index) }
}
```

Rattle 在其 MIR（编译器的中间表示）上完全定义了形式语义，函数的契约会被提升为关于其 MIR 的证明义务。随后编译器通过经过验证的后端把 MIR 降级为 x86 Linux 可执行文件，每个后端都必须证明它保持了原程序的语义。由于表层语言目前尚未定义语义，前端将 Rattle 源码编译为 MIR 的过程是受信任的。

编译器本身[直接从 AnTT 自举而来](rattle/README.md#bootstrapping)。更多细节请见[威胁模型](rattle/docs/THREAT_MODEL.md)。

## 演示

### Rattle

- [一个经过验证的编译器](rattle/examples/exprc/README.md)，把一门小型表达式语言编译为 x86 可执行文件。它的规约只是一个解释器，而它的定理只有一行：当 Linux 加载并运行它生成的字节时，输出的是解释器返回的结果。
- [一个经过验证的 zlib](rattle/examples/zlib/README.md)，解压整个文件的速度约为 libdeflate（我们初步基准测试中最快的未验证库）的 1.5 倍。三种实现满足同一份 500 行的规约，连内联的 AVX-512 汇编都被证明了。
- [一个经过验证的光线追踪器](rattle/examples/ray_tracer/README.md)，从实数物理一路证明到浮点、SIMD 和线程。已证明其规约收敛到渲染方程，且该实现在数百万形状的场景下可与工业级光线追踪器竞争（初步结果）。

### AnTT

- [Lean 的 Mathlib 几乎全部内容](antt/mathlib/README.md)，作为一个 AnTT 库：超过 23 万条定理，已完成翻译并校验。
- [一个已有的广义黎曼猜想 Lean 证明](antt/mathlib/README.md)，基于 Levent Alpöge 与 Claude 合作完成的证明，翻译成了 1.4 GB 的 AnTT 证明项并完成校验。用于验证你的 Rattle 程序的同一个校验器，也能扩展到研究级数学。请注意，该证明尚未经过同行评审。

### 形式化 x86 处理器模型

- [Linux 可以在该模型上启动](x86-model/x86-examples/README.md)，从复位开始直到在四个处理器上进入 shell。它还可以在虚拟机中再启动一个 Linux。该模型是可执行的（用 Lean 编写），且足够完整，能运行真实的内核。
- [完整的用户态应用程序](x86-model/x86-examples/README.md)，例如 GCC、Python、带 JIT 的 Java、nginx 和 Doom 都能运行。甚至 Lean 也能在该模型上运行，它一边在模型上运行，一边校验一个关于该模型的证明。
- [一个用 Lean 编写的小型表达式语言验证编译器](x86-model/x86-demo/README.md)，它是 Rattle 那一个的对应版本，展示了如何针对该模型证明程序。

## 快速上手

- 要编写 Rattle 程序，请[构建编译器](rattle/README.md#building-from-source)并阅读[指南](rattle/docs/GUIDE.md)。
- 要学习 AnTT，请阅读[入门介绍](antt/docs/primer.md)。
- 要与 AI 模型协作，请给它[这两个技能](skills)。它们遵循 Agent Skills 格式，因此你可以把它们复制到你的工具的技能目录中。
- 要在 x86 处理器模型上运行二进制文件，请遵循[其构建说明](x86-model/README.md#building)，并查看[演示应用程序](x86-model/x86-examples/README.md)。

## 安全考量

[威胁模型](rattle/docs/THREAT_MODEL.md)列举了受信基，并列出了已知的漏洞。[AnTT 的 README](antt/README.md#trusted-base)描述了证明校验器的受信基。

- AnTT 和 Rattle 都存在已知漏洞，可能还有更多。请不要将它们用于生产用途。
- 自举 Rattle 工具链依赖于 AnTT，而 AnTT 目前未经验证，它又依赖 Rust 工具链。关于 Rattle 编译器的定理严格来说不能直接迁移到 `rattle` 可执行文件上，因为它静态链接了 AnTT 和 musl。
- 我们的证明止步于 x86 和 Linux 的模型，它们与真实系统的吻合度是经过测试而非经过证明的。模型对其运行环境做出假设，而运行时没有任何东西检查这些假设。例如，它假设处理器和内核没有缺陷、没有调试器接入，也没有人（包括程序自身）通过 `/proc` 写入它的内存。请见[威胁模型摘要](rattle/docs/THREAT_MODEL.md#the-machine)，以及 [Linux](x86-model/x86-user/docs/CLAIM.md) 和[处理器](x86-model/x86/docs/CLAIM.md)的完整假设列表。
- 检查无法防御恶意构建文件或伪造的缓存。不要与你不信任的人或任务共享 AnTT 或 Bazel 的缓存。
- 对于未经证明构建出来的程序，Rattle 不作任何保证。
- `tools` 和 `tests` 目录下的脚本只适用于受信任的输入。

## 开放问题

- **效应**：契约可以说出某个函数会发起哪些系统调用，以及它是否可能 panic 或无法终止，但每条语句都有自己的机制。我们能否在表层语言中用一个效应系统统一它们？
- **契约可读性**：我们如何让不熟悉 AnTT 的人类读者也能读懂契约？以及如何为形式化方法的采用设计"成功之坑"？
- **在栈和堆溢出的情况下证明不会中止**：Rattle 的语义对栈溢出和堆溢出建模，但目前没有提供排除它们的机制。资源边界在契约中应如何呈现，又该如何传递给优化后端？
- **证明活性和常量时间**：我们能证明终止性，但无法展示活性，也无法展示与时序或侧信道有关的安全属性。
- **证明 FFI**：对 C 的调用把其声明的契约当作公理，而没有任何定理覆盖由此产生的可执行文件。我们是否有一种在不同语言之间方便地组合定理的方法？
- **用于内核开发的 Rattle**：Rattle 非常适合高保证级别的内核开发，但它需要一个独立（freestanding）的目标、对硬件的建模，以及不符合调用约定的汇编桩函数。
- **更多目标**：库 crate 应如何跨多种目标架构和操作系统进行证明？我们目前只支持不带 glibc 的 x86-64 Linux。
- **扩展验证规模**：Rattle 目前验证的是单个用户态 Linux 进程。它如何扩展到针对大型分布式系统的定理？
- **渐进式采用**：我们如何让用户在现有的 Rust crate 图中，甚至从其他语言生态（如 JavaScript、JVM 和 .NET）中，渐进地采用 Rattle？
- **工具链与包管理**：Rattle 目前假定一种由 Bazel 驱动的类 monorepo 结构，并且不提供任何包注册表。

## 致谢

Rattle 建立在编程语言社区数十年的工作之上。我们尤其感谢：

- **Rust**：Rattle 的语法、类型系统、MIR 和标准库都沿袭 Rust，我们的借用检查器则遵循 Polonius。我们关于 pinning 的设计来自 withoutboats 的文章，尤其是 Pinned Places（withoutboats，2024）。
- **RustBelt 及其后续工作**：我们的程序逻辑建立在 Iris（Jung 等，JFP 2018）、RustBelt（Jung 等，POPL 2018）、RustBelt Meets Relaxed Memory（Dang 等，POPL 2020）、RustHornBelt（Matsushita 等，PLDI 2022）、RefinedRust（Gäher 等，PLDI 2024）及其后续工作（Gäher 等，OOPSLA 2026），以及 Nola（Matsushita 等，PLDI 2025）之上。
- **语义**：MIR 的语义借鉴了 MiniRust、Miri（Jung 等，POPL 2026）、Interaction Trees（Xia 等，POPL 2020）、Choice Trees（Chappe 等，POPL 2023）和 VIP（Lepigre 等，POPL 2022）。
- **终止性与无死锁**：我们遵循 Deadlock-Free Channels and Locks（Leino 等，ESOP 2010）、Modular Termination Verification（Jacobs 等，ECOOP 2015）和 Ghost Signals（Reinhard 等，CAV 2021）。
- **验证编译**：我们后端的证明遵循关于 CompCert（Leroy，CACM 2009）和 Concurrent CompCert（Cuellar 等，Princeton TR 2020）的论文，以及 Sequential Reasoning for Optimizing Compilers under Weak Memory Concurrency（Cho 等，PLDI 2022）。
- **编译器与运行时**：我们的泛型方案来自 Swift，许多优化来自 LLVM，编译器的数据导向设计来自 Zig，分配器的设计来自 Mimalloc（Leijen 等，APLAS 2019）。
- **类型理论**：AnTT 实现了笛卡尔立方体类型理论（Angiuli 等，MSCS 2021），并带有高归纳类型（Cavallo 等，POPL 2019）。它借鉴了 cooltt、redtt、Agda，以及 András Kovács 的 cctt 和 smalltt，其库则遵循 Lean 和 Mathlib。
- **处理器与内存建模**：我们实现了一种标准的非确定性操作语义来描述 x86 处理器。指令语义基于 Intel 和 AMD 手册，以及对观测到的实验数据的综合，类似于 Stratified Synthesis（Heule 等，PLDI 2016）。我们实现了 x86-TSO 内存模型（Sewell 等，CACM 2010）。

完整列表请见 [Rattle 的相关工作](rattle/RELATED_WORK.md)、[AnTT 的资料来源](antt/docs/sources.md)以及[声明](NOTICE)。

## 许可

版权所有 2026 Anthropic PBC

代码采用 [Apache License 2.0](LICENSE)，除非某个目录下的 `NOTICE` 或许可文件另有说明。[`NOTICE`](NOTICE)列出了他人工作的相关声明。
