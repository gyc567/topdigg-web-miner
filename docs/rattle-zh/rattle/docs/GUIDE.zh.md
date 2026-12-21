# Rattle 指南

如果你熟悉 Rust，Rattle 应该会让你感到顺手。每个值都有一个所有者，它可以把它出借给多个读者（用 `&`）或一个写者（用 `&mut`），并且该语言有结构体、枚举、模式匹配、泛型、trait、闭包和 `async`。

主要区别在于：凡是类型系统无法证明代码安全的地方，Rattle 都要求你给出证明。然后你可以用同一套机制来证明代码是正确的。契约和证明用 AnTT 编写，它是一个类似 Agda 或 Lean 的证明助手，我们会边讲边解释它的语法。本指南覆盖基础内容，而[参考资料](REFERENCE.md)给出详细规则和边界情况。

## 搭建一个 crate

一个 crate 把代码、规约和证明放在不同的目录里。要了解一个 crate 承诺了什么，你只需要读它的契约、它的 `specs/`、这些契约导入的定义，以及它的 Bazel 文件，因为 AnTT 会替你检查证明。

| 路径 | 内容 |
|---|---|
| `src/` | 代码及其契约，放在 `.rt` 文件里。没有契约的代码也可以用 `.rs` 文件。 |
| `specs/` | 契约用到的定义，用 AnTT 编写 |
| `proofs/` | 证明，同样用 AnTT 编写 |
| `lemmas/` | 其他 crate 可以导入的证明 |
| `BUILD.bazel` | 一个 `rattle_library` 或 `rattle_binary` 规则 |

```
load("@rattle//bazel:rules.bzl", "rattle_binary")

rattle_binary(
    name = "program",
    deps = ["@rattle//library/std"],
)
```

crate 的名字在其 Bazel 文件中定义，根目录是 `src/main.rt` 或 `src/lib.rt`。关于如何在你自己的 Bazel 模块中使用 Rattle，请见 [`tests/outside`](../tests/outside)。如果该 crate 使用 `thread_local!`，或含有调用库的常量或静态项（例如 `AtomicUsize::new(0)`），请在其规则中加上 `const_eval = True`。

构建一个 crate 同时也会验证它，包括它的 [`#[test]` 函数](../tests/runner/README.md)，并且除非每个证明都通过检查，构建就会失败（其 Bazel 文件中列为未证明的模块除外）。构建通过时，除了可能的公理之外，不会打印任何关于证明的信息；而在二进制文件的规则中写 `o3 = True` 会给你一个优化过的可执行文件。构建在每次编辑后都会重新验证整个 crate，因此我们提供了几种更快迭代的方式。

- **增量检查**：`bazel run //PACKAGE:NAME.dev` 只重新检查发生变化的部分，加上 `-- --only PREFIX` 可以进一步缩小到特定函数。你仍然需要一次正常构建来验证整个程序。
- **跳过证明**：规则中的 `proved = False` 会跳过它自身及其依赖项的证明，而一个已验证的 crate 不能依赖它。`rattle build --unproved` 同样跳过证明，无需 Bazel，并支持 `--incremental` 和 `--watch`。Rattle 对这类构建不作任何保证，即使是安全代码也不作保证。

## 从没有证明开始

最容易的入门方式是 Rust 方言，你可以通过 `#![dialect(Rust)]` 或一个 `.rs` 文件获得它。在这种方言里，溢出和越界索引会 panic，浮点数可以是 NaN，而你声明的每个类型都可以被 drop。例如，Rattle 能在不带任何契约或手写证明的情况下证明[这个函数](../tests/first_programs/word_frequency/src/main.rt)是安全的。

```rattle
fn normalize(word: &str) -> String {
    word.chars()
        .filter(|c| c.is_alphabetic())
        .collect::<String>()
        .to_lowercase()
}
```

这只说明程序是安全的，因此它仍可能 panic、永远运行下去或打印出错误的结果。两种方言可以相互调用，[方言的 README](../tests/dialect/README.md)描述了它与 Rust 的差别。本指南余下部分讲的是标准 Rattle。

## 契约

契约陈述一个函数假定什么、保证什么。

```rattle
#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}
```

子句花括号里的文本是一个 AnTT 命题，它永远不会运行。AnTT 应用函数时不带括号，所以 `specs.larger x y` 类似于 `specs::larger(x, y)`，这条子句读作"返回值等于 `x` 与 `y` 中较大的那个"。编译器为每个子句引入如下名字：

- **参数**：函数的每个参数都以其自身的名字可用。
- **返回值**：`ensures` 子句称它为 `result`。
- **你的规约**：`specs` 是该 crate 自己的 AnTT 库，来自它的 `specs/` 目录。子句不能调用 Rattle 函数，所以契约的词汇就在这里定义。
- **你的类型和常量**：`types` 含有编译器为它们生成的 AnTT 定义，例如 `types.LIMIT`。
- **一个前导库**：数字、列表和逻辑的[常用定义](../compiler/proving/statements/README.md#the-prelude)总是可用，[`ghost { from .. use .. };`](REFERENCE.md#imports)则能导入更多。

子句使用数学意义上的值，因此一个 `u8` 是一个自然数，一个 `Vec` 是一个列表。我们用 `≡` 表示相等，用 `×` 表示"与"，用 `⊎` 表示"或"，用 `→` 表示"蕴含"。有符号整数的类型是 `ℤ`，并有自己的运算符，例如 `x <ℤ pos 100`。

下面是 `larger`，取自该 crate 的 [`specs/Lib.antt`](../tests/programs/separate/a/specs/Lib.antt)。

```antt
from Prim.Native.Nat use ℕ
from native.Bool use ltb
from std.Bool use cond

abbrev pub larger : ℕ → ℕ → ℕ
larger x y = cond (ltb x y) y x
```

在导入之后，第一行说明 `larger` 接受两个自然数（`ℕ`）并返回一个，第二行把它定义为 `if x < y { y } else { x }`。`abbrev` 让证明可以透过这个名字看到它的定义。要了解更多，请看 AnTT 的 `docs/primer.md`。

一个函数的契约由以下子句和属性构成。

| 语法 | 含义 |
|---|---|
| 无契约 | 该函数没有未定义行为，除了通过其参数或静态项之外不做 IO，但它可能 panic 或永不返回。 |
| `requires { P }` | 每个经过验证的调用者都必须证明 `P`。运行时不检查它。 |
| `ensures { Q }` | 如果函数返回，`Q` 成立。 |
| `#[never_panics]` | 该函数不会 panic。 |
| `#[total]` | 该函数不会 panic，且在没有线程被饿死时会终止。系统调用可能阻塞，因此全函数不做 IO。 |
| `#[unconfined]` | 该函数可以退出并做任何 IO，例如 `println!`。 |

你可以通过 `#![total]` 或 `#![never_panics]` 为整个 crate 设置默认值，而 `#[partial]` 让某个函数退出 `#![total]` 的适用范围。Rust 方言中的 crate 一般默认是 `#[unconfined]`，以便它们在任何地方都能做 IO。一个使用了 `println!` 的 `main` 必须是 unconfined 的，因此它不能是全函数，也不能有 `ensures`。

引用需要一种谈论变化的方式。对 `&`，`x.now` 是它所指向的值。对 `&mut`，`x.old` 是调用前的值，`x.new` 是借用结束时的值。因此下面这条契约说的是新的向量是旧的向量追加了 `value`。

```rattle
pub fn push(&mut self, value: T)
    ensures { self.new ≡ self.old ++ [ value ] }
```

契约从不排除栈耗尽，只有[特定的限制](../compiler/proving/statements/README.md#what-a-call-may-do)才排除堆耗尽。泛型函数的契约假定它所调用的 trait 方法也表现良好。[参考资料](REFERENCE.md#contracts)给出了其他限制，包括针对线程、`async` 和 IO 的限制。

契约也可以描述 [IO](../tests/programs/cat/src/main.rt)、[锁](../tests/programs/counter/src/main.rt)和[取消](../tests/programs/cancel/src/main.rt)。关于如何阅读这些内容，请见[记号表](../library/core/README.md#reading-a-contract)，其他子句请见[契约参考](../compiler/proving/statements/README.md)。

### 不变量与模型

类型也可以有契约。不变量是已验证代码为某个类型的每个值保持不变的事实，而模型是在契约中代表该值的数学值。

```rattle
use std::marker::Model;

#[derive(Drop)]
pub struct Even {
    n: u8,
    ghost even: { n % 2 ≡ 0 },
}

impl Model for Even {
    ghost Value = { ℕ };
    ghost Even = { λ n. n };
}

impl Even {
    #[total]
    pub fn new() -> Even
        ensures { result ≡ 0 }
    {
        Even { n: 0 }
    }
}
```

- **不变量**：`even` 是一个 `ghost` 字段，因此它只存在于证明中。创建或修改 `Even` 的代码必须证明它，而任何持有 `Even` 的代码都可以假定它。
- **模型**：`Value` 表明契约把一个 `Even` 看作自然数，下一行则说明如何从其字段计算这个数（`λ n. n` 类似于 `|n| n`）。这就是为什么 `new` 只需写 `result ≡ 0`。

这个例子留下两个目标，下一节的默认策略会证明它们。

trait 也可以有 ghost 成员，如[参考资料](REFERENCE.md#invariants-and-models)所示。

## 证明

对于大多数安全代码，编译器处理关于内存的推理，并给你留下一串目标，也就是需要你证明的事实。构建会打印每个未完成的目标，以及在代码的该位置上已知的信息。我们的 `max` 函数有一个目标，即其返回值满足 `ensures`，下面就是[它的证明](../tests/programs/separate/a/proofs/Lib.antt)。

```antt
from RattleGenerated.Prelude use ThisTarget
mod proofs ⦃this_target : ThisTarget⦄ where

use Rattle.a.crate.needs as needs
from std.Logic use inl, inr

pub max {𝓁} : needs.max-needs {𝓁}
max = record { returns = λ known. elim known.if-x-y.branch [ inl way ↦ grind_qf | inr way ↦ grind_qf ] }
```

- **目标**：编译器生成一个记录类型 `needs.max-needs`，其中 `max` 的每个目标对应一个字段。证明就是这个类型的一个值，因此证明一个函数就像填写一个结构体。
- **已知什么**：`λ known. ..` 是一个闭包，它的参数保存了你可以使用的事实。这里 `known.if-x-y.branch` 说明 `if` 走了哪个分支。
- **证明**：`elim` 类似于 `match`，每个分支对应 `if` 的一条分支。每个分支调用 `grind_qf`，这是一个用等式和算术搜索证明的策略。
- **样板代码**：像这样的证明文件开头都有相同的前两行，每个证明都传递 `{𝓁}`。`mod` 之后的名字在 `Lib.antt` 中是 `proofs`，在别处通常就是该文件自身的名字。`Rattle.a.crate.needs` 中的 `a` 是该 crate 的名字。

你可以用 `?` 表示证明中任何尚未完成的部分，构建会打印那里需要什么。你也可以在 `proofs/Lib.antt` 中设置[默认策略](../compiler/proving/derivation/README.md#answers)，它会尝试处理你没有亲自证明的每一个目标。

```antt
pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic
```

如果几个目标需要同一个事实，可以在函数体中用 `prove!` 陈述一次。

```rattle
let (left, right) = (a / 2, b / 2);
prove! { left + right < 256 };
left + right
```

这会添加一个名为 `prove` 的目标，后面的目标可以把它用作 `known.prove`。它永远不会运行，也不属于函数的契约。

要证明关于某个循环的什么，你需要给它一个不变量，也就是每次迭代都成立的事实。要证明一个循环或递归函数会终止，你需要给它一个度量，也就是一个总是会减小的数。两者都放在 [`proofs/Invariants.antt`](../tests/programs/vec/app/proofs/Invariants.antt) 中，参考资料给出了[完整示例](REFERENCE.md#a-loop)。

使用裸指针的代码需要一份用分离逻辑写成的[手写证明](BY_HAND.md)，这工作量大得多。目前，[某些安全代码](../compiler/proving/derivation/README.md#when-you-prove-by-hand)也是如此。

### 公理

公理是被假定而未经证明的事实，证明默认不能使用任何公理。如果你需要经典数学，可以在 crate 的 Bazel 文件中允许排中律和选择公理。

```
rattle_library(name = "shapes", axioms = ["Prim.Axiom.lem", "Prim.Axiom.ac"])
```

每个依赖它的 crate 都必须列出相同的公理。验证一个程序会打印每个公理的名称和类型，[威胁模型](THREAT_MODEL.md)描述了公理如何影响你所信任的东西。crate 不能声明自己的公理，但可以使用 AnTT 库中的公理，如[这个例子](../tests/prover/axioms/classical/BUILD.bazel)所示。

## 这门语言

### 运算符需要证明

Rattle 不在运行时检查溢出或越界索引。相反，以下每个运算符都会产生一个证明义务。

| 你写的 | 你要证明的 |
|---|---|
| `a + b`、`a - b`、`a * b`、`-a` | 它不会溢出。 |
| `a / b`、`a % b` | `b` 不为零且商不会溢出。 |
| `a << n`、`a >> n` | `n` 不为负且小于 `a` 的位数。 |
| `a[i]` | `i` 在界内。 |
| `&a[i..j]` | 该范围在界内，并且对于字符串来说落在字符边界上。 |
| `n as u8` | 该数能放下。`usize` 可能有 32 位，除非该 crate 带有 `#![targets("x86_64-linux")]`。 |
| `f32` 或 `f64` 上的算术 | 结果不是 NaN。 |

如果你想要回绕语义，请使用 `wrapping_add` 之类的方法；如果想允许 NaN，请使用 `std::num::MaybeNan<f64>`。只有这些运算符和 `f64::sqrt` 会排除 NaN，因此像 `mul_add` 和 `hypot` 这样的方法在已验证的程序中仍可能产生 NaN。

### 除非实现 `Drop`，否则类型是线性的

Rattle 有三类类型，它们的区别在于一个值离开作用域时会发生什么。

- **线性（默认）**：一个值必须恰好被消费一次，因此让它离开作用域是错误。
- `Drop`：这些类型是仿射的（affine），像大多数 Rust 类型一样，因此一个值可以离开作用域。编译器随后会 drop 它，这可以选择性地运行你自己的析构函数。
- `Copy`：一个值同样可以离开作用域，而且可以自由地用 `memcpy` 复制。这些类型没有析构函数。

类型参数默认也是线性的，因此会 drop 一个 `T` 的泛型代码需要 `T: Drop` 约束。对于你自己的类型，派生 `Drop` 就能得到 Rust 的通常行为。

```rattle
#[derive(Drop)]
struct Pause {
    is_over: bool,
}
```

你可以用一个列出其所有字段的模式来消费一个线性值。线性并不排除泄漏，因为安全代码仍可能把一个值留在静态项里或一个 `Rc` 环中。

要添加析构函数，实现 `fn drop(&mut self) { .. }`。编译器会在析构函数运行之后 drop 每个字段，因此含有线性字段的类型不能实现 `Drop`。

### Panic 会中止

没有栈展开，因此 panic 会以 `SIGILL` 杀死进程，且不运行任何析构函数。标准库中的大多数 panic 会向标准错误打印一条消息，但 `panic!` 和 `assert!` 一般只在使用 Rust 方言的 crate 中才这样做。栈溢出会以 `SIGTRAP` 悄无声息地杀死进程。

### 单态化是可选的

编译器可以自由地只编译一次泛型函数，并在运行时传入其类型的大小和方法，类似 Swift。它也可以像 Rust 那样为特定类型特化该函数，因此单态化只是一种优化。无论采用哪种方式，对于每个满足约束的类型，该函数只被验证一次。

由于泛型代码可能在运行时布置其类型，当某个类型过大、包含自身或嵌套过深时，它可以中止。默认的深度限制是 128，你可以用 `--//bazel:max_type_depth` 更改它。

### 每个类型都有大小

在 Rattle 中，`str`、`[T]` 和 `dyn Trait` 不是类型。相反，像 `&[T]` 和 `Box<dyn Trait>` 这样的指针是双字长的库结构体，而泛型项只有在显式支持它们时才接受这些参数。你可以为你自己的指针类型[加入 `dyn` 支持](../tests/programs/owner/pointer/src/lib.rt)。

### 线程

普通的 `Mutex` 不需要任何证明，但它可能死锁。要排除这种情况，请使用 `Mutex<T, Leveled>`，它给每个锁一个数字层级。然后你要证明你的代码按从高层级到低层级的顺序获取锁，并释放每一个守卫。Rattle 只有在其 `main` 是 `#[total]`（也就是说不能读也不能写）时，才会证明一个程序无死锁。与 Rust 不同，`lock()` 和 `join()` 不需要 `unwrap()`。

Drop 一个 `JoinHandle` 会分离其线程，而 `Relaxed` 原子操作的行为类似 acquire 或 release。

### Pinning 与 async

Pinning 是语言的一部分，因此 future 通过 `&pin mut` 引用被轮询，被标记为 `pin` 的已 pin 值的字段也是被 pin 的。`Pin<&mut T>` 和 `Pin<Box<T>>` 是 `&pin mut T` 和 `PinBox<T>` 的别名。

`async` 块可以有与 `async fn` 相同的[子句](../tests/programs/blocks/src/main.rt)。`async` 闭包受限更多，因为它们还不能有子句，也还不能出借其捕获的变量。

### SIMD

`Simd<T, N>` 是有 `N` 个通道的向量，其中 `N` 是 2 的幂，最大为 64。它的运算符不需要证明：整数通道会回绕，浮点通道可能变成 NaN，整数除法在除数为零时 panic。契约把一个向量看作其各通道的列表，每个运算都规定了[单个通道中会发生什么](../library/core/specs/Numbers/Simd.antt)。

### 其他特性

- **Trait 定律**：手写的 `PartialEq` 或 `Ord` 实现必须证明它是合法的，例如它的序关系是传递的。它的规约放在 `specs/Impls.antt`，证明放在 `proofs/Impls.antt`。
- **具名实现**：一个类型可以用多种方式实现某个 trait，因为任何 crate 都可以添加[一个具名实现](../tests/programs/orders/README.md)，例如 `impl Ord for Point as ByX`。
- **闭包契约**：闭包也有契约，因此调用一个 `F: Fn(u8)` 意味着要证明它的 `requires`。加上 `F: Unconditional` 约束则只接受那些总是可以被调用的闭包。
- **不安全代码**：`unsafe` 标出借用检查器不够用的地方，因此我们在逻辑中证明其安全性。
- **内联汇编**：[一个 `asm fn`](../logic/assembly/README.md)包含针对其契约验证过的机器码。
- **借用检查**：[借用检查器](../compiler/borrowck/README.md)沿各条路径分别跟踪借用，因此在某个分支中返回借用不会阻塞其他分支。

关于标准库，请见 [`core`](../library/core/README.md) 和 [`std`](../library/std/README.md) 的 README。

## 缺失的部分

- **语言特性**：没有 `static mut`、`union`、`repr(packed)`、枚举上的 `repr(C)`、`asm!`、`core::arch` 或 `include_bytes!`。我们也没有过程宏、构建脚本或包管理器。
- **完整的标准库**：该库有大多数常见类型，但缺少它们较少用的方法，也无法启动进程。`os::linux` 只有部分系统调用，且没有 `mmap` 或 `io_uring`。
- **库契约**：除少数模块外，库都已被证明是安全的，但其中大部分还没有功能契约。例如，你无法证明任何依赖某些迭代器所产出内容的东西。
- **验证过的 FFI**：调用[外部函数](../compiler/backend/abi/ffi/README.md#with-a-verdict)会把其契约当作公理，而没有任何定理覆盖由此产生的可执行文件。被外部代码调用的程序需要 `proved = False`。
- **完整的证明生成**：编译器无法为[某些安全代码](../compiler/proving/proof-terms/README.md#what-is-unsupported)生成证明，对某些有效函数它生成的证明也通不过检查。非常大的函数和 crate 还可能超出 AnTT 的步数限制。
- **泛型类型的编译期检查**：一个过大、嵌套过深或包含自身的类型，可能编译通过然后在运行时中止，即使在已验证的程序中也是如此。
- **调试信息**：可执行文件有函数名，但没有行号表或展开表，并且内联函数在性能分析器和调试器中显示在其调用者的名字之下。

[参考资料](REFERENCE.md#other-rules)列出了较小的限制。
