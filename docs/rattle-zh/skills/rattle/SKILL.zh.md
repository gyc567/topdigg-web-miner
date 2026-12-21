---
name: rattle
description: 编写、证明并加速 Rattle 程序（.rt 文件，规格与证明写在 AnTT 中）。适用于契约、循环不变式、未闭合目标、证明错误以及固定规格下的快速代码。
license: Apache-2.0
---

# 编写与证明 Rattle

Rattle 看起来像 Rust，但契约和证明用 AnTT 编写，AnTT 是一个类似 Agda 的证明助手。本文中的路径都从 Rattle 仓库根目录起算，该仓库包含 `rattle/` 和 `antt/`。若你处在另一个 Bazel 模块中，`MODULE.bazel` 里的 `local_path_override` 指向 `rattle/` 文件夹。

请读一次 `rattle/docs/GUIDE.md`（5,000 tokens）。本页补充的是指南里留给读者自行摸索的部分。关于 AnTT 的语法与战术，请使用 `antt` skill。检索长文档时按标题查找，不要通读全文。

## 循环

1. 编写规格、代码及其契约。把默认战术所在的那一行放在 `proofs/Lib.antt` 中。
2. 在你的 Bazel 模块根目录运行 `bazel run //PACKAGE:NAME.dev`，可以对部分函数加上 `-- --only PREFIX`。一个小型 crate 只需几秒，所以每次编辑后都运行一次。
3. 输出会列出每个未闭合目标、它可能使用的事实，以及要粘贴的文本。绝不要猜测名字：照抄。输出很长时，先用 `grep -E '^error|^    goal'` 过滤。
4. 先给每个循环写好不变式。然后看战术留下了什么。
5. 对每个残留目标，先判断依据打印出的事实它是否成立。若不成立，就加强某个不变式或被调用者的 `ensures`，因为调用方永远看不到函数体。若成立，就往战术的规则集里加一条引理，或者直接回答那一个目标。
6. 当 `bazel build` 以 0 退出时就算完成。`.dev` 不给出结论，测试由 `NAME.tests.dev` 负责。

未闭合目标是正常现象，大多数证明经归纳后归结为几条简短的引理。缺少库引理并不是死路：把它陈述出来并证明它。一次只闭合一个目标，预计要跑二十次以上。在有时间限制时，用 `date` 查看时钟而不是靠猜，然后用好剩下的时间。

除非有人明确要求，绝不能靠削弱契约、强化 `requires`，或添加 `proved = False`、`unproved`、`axioms` 来蒙混过关。若某个断言无法证明，就说明是哪个目标未闭合以及为什么。

## 整个 crate

`BUILD.bazel`。`Vec` 和 `Box` 随 `std` 一起提供。

```
load("@rattle//bazel:rules.bzl", "rattle_library")

rattle_library(name = "sift", deps = ["@rattle//library/std"])
```

`src/lib.rt`。若没有第一行，每个目标还必须对 32 位的 `usize` 成立。

```rattle
#![targets("x86_64-linux")]

ghost { from native.List use get_elem? as item_at };

#[total]
pub fn small(items: &[u32], limit: u32) -> Vec<u32>
    ensures { result ≡ specs.below limit items.now }
{
    let mut kept = Vec::new();
    for &x in items {
        if x < limit {
            kept.push(x);
        }
    }
    kept
}

#[total]
pub fn find(items: &[u32], key: u32) -> Option<usize>
    ensures hit { (i : ℕ) → result ≡ Some i → item_at items.now i ≡ Some key }
    ensures miss { result ≡ None → (i : ℕ) → item_at items.now i ≢ Some key }
{
    let mut i = 0;
    while i < items.len() {
        if items[i] == key {
            return Some(i);
        }
        i += 1;
    }
    None
}
```

AnTT 文件自身不导入任何东西，连 `ℕ`、`≡` 或 `<` 都不导入。缺少导入是最常见的错误，而多余的导入无害，所以请把下面这一整块粘贴到下方每个文件中，放在所有定义之前。与你的名字冲突的可以去掉或改名（用 `as`）。`×`、`→`、`⊥`、`¬`、`tt` 和 `absurd` 是内建的。

```antt
from Prim.Native.Nat use suc, zero
from RattleGenerated.Prelude use
    Bool, Err, List, None, Ok, Option, Result, Some, [], bit_and, bit_or, bit_xor, cond, drop, eqb, false,
    inl, inr, leb, length, ltb, max, min, not, pos, refl, take, true, ℕ, ℤ, ⊤, ◌%◌, ◌&&◌, ◌*◌, ◌*ℤ◌, ◌++◌,
    ◌+◌, ◌+ℤ◌, ◌-◌, ◌-ℤ◌, ◌/◌, ◌<◌, ◌<ℤ◌, ◌>◌, ◌^◌, ◌||◌, ◌↔◌, ◌∷◌, ◌≡◌, ◌≢◌, ◌≤◌, ◌≤ℤ◌, ◌≥◌, ◌⊎◌
from Rattle.core.specs.Lemmas.Unsafe.Elements use
    at_back, at_bound, at_front, at_set, at_set_other, at_set_same, at_take, drop_next, has_some,
    swap_permutes, take_next
from native.List use
    elements, get_elem?, get_elem?-eq-get_or, get_elem?-eq-none, get_or, lengths, replicate, set
from std.List use Perm, append-nil, append_assoc, map, reverse
use std.List.Perm
from std.Path use ap, subst, sym, ◌∙◌
```

`specs/Lib.antt`。写成 `abbrev pub`，递归定义也要如此，这样子句才能引用它，战术也能看到其内部。谓词的类型以 `Type 0` 结尾。

```antt
-- the imports above

abbrev pub below : ℕ → List ℕ → List ℕ
below _ [] = []
below limit (x ∷ rest) = cond (ltb x limit) [ x ] [] ++ below limit rest
```

`proofs/Invariants.antt`

```antt
from RattleGenerated.Prelude use ThisTarget
mod invariants ⦃this_target : ThisTarget⦄ where

from Rattle.sift.crate.given use find-given, small-given
from Rattle.sift.specs use below
-- the imports above

abbrev pub small {𝓁} : small-given {𝓁, _}
small = record {
  loop-x = λ now. now.kept ++ below now.limit now.x-iterator ≡ below now.limit now.items.now;
}

abbrev pub find {𝓁} : find-given {𝓁, _}
find = record {
  loop-i = λ now. (j : ℕ) → j < now.i → get_elem? now.items.now j ≢ Some now.key;
  loop-i-measure = λ now. length now.items - now.i;
}
```

`proofs/Lib.antt`

```antt
from RattleGenerated.Prelude use ThisTarget
mod proofs ⦃this_target : ThisTarget⦄ where

from Rattle.core.specs.Lemmas.Auto use auto
from Rattle.sift.crate.needs use find-returns-clause-miss-goal
-- the imports above

pub ruleset default_tactic = (auto, append-nil, append_assoc)

pub find-returns-clause-miss {𝓁} : find-returns-clause-miss-goal {𝓁}
find-returns-clause-miss known _ i found = grind (elements, known.loop-i.invariant i)
```

指南里的 `pub from .. use auto as default_tactic` 等价于只含 `auto` 的规则集。`.rt` 中的子句只能看到 `RattleGenerated.Prelude`、`specs.NAME`、`types.NAME` 里的名字，以及 `ghost { from .. use .. };` 引入的东西。

## 子句如何看到值

| 代码 | 在子句或规格中 |
|---|---|
| `u8` 到 `u64`、`usize` | `ℕ`，其中 `-` 到 0 为止 |
| `i32` | `ℤ`：`x <ℤ pos 100`、`x +ℤ pos 1` |
| `bool` | `Bool`，它不是命题：写成 `b ≡ true` 或 `result ≡ ltb a 3` |
| `Vec<T>`、`[T; N]` | `List T`。`xs[i]` 给出 `get_elem? xs i ≡ Some v`，一次写入给出 `set xs i v`。在 `Vec` 上，这些要经过步骤 `deref` 或 `deref_mut`，其 `ensures` 说明切片是同一个列表。 |
| `f64` | `Float`，默认战术不认识它 |
| `&str`、`String`、`char` | 其字节的列表，以及 `ℕ` |
| `x: &T` | `x.now` |
| `x: &mut T` | `x.old` 和 `x.new` |
| `(A, B)`、`P × Q × R` | 扁平结构，用 `.0`、`.1`、`.2` |
| `Box<T>` | 就是 `T` |
| `enum E` 或常量 `K` | `types.Variant`、`types.K`。规格中导入 `from Rattle.CRATE.types use E, Variant`，若它位于模块 `m` 中还要加 `m-E`。 |
| `u32` 上的 `a & b`、`x << k`、`x >> k`、`!x` | `bit_and a b`、`x * 2 ^ k % 2 ^ 32`、`x / 2 ^ k`、`2 ^ 32 - 1 - x` |
| `f(a, b)`、`xs.len()` | `f a b`、`length xs.now`。每个运算符两侧都要留空格。 |

## 不变式

- 循环以其 `for` 变量命名，或以其条件中的第一个变量命名。标签则是显式指定：`'scan: while` 会给出字段 `scan`。
- 在切片或 `Vec` 上，`now.x-iterator` 是 `for x in` 尚未遍历完的部分列表。这类循环最容易证明，配上对列表递归的规格即可。在 `a..b` 上则有 `now.i` 和 `now.i-end`。对于遍历索引的循环，用 `get_or` 或 `take i` 表述的规格更合适。
- 在全函数代码中，`while` 或 `loop` 还需要 `loop-i-measure`。`for` 通常不需要。
- `&` 变量在不变式中是 `now.xs.now`，但在度量中是 `now.xs`。对 `&mut` 而言，`now.v.old` 是它当前的值，`now.args.v.old` 是进入函数时的值，而度量看到的是 `now.v`。
- 循环只保留其不变式所说的内容。要包含诸如 `now.low ≤ now.high` 这样的边界、保持不变的长度，以及被修改结构体自身的不变式。
- 若 `self` 的类型有 `Model`，其字段为 `now.fields_of-self.n`。模型的 `λ` 按顺序命名每个字段。方法的命名以 `impl-TYPE-` 开头。
- 全函数递归的 `f` 需要在这里给出 `abbrev pub f-size`。要在全函数代码中消去递归类型，把它标记为 `#[derive(Drop)] #[total]` 并提供 `T-impl-Drop-drop-size`。参考 `rattle/tests/programs/separate/c`。
- 泛型函数先接其泛型参数：`abbrev pub f {𝓁} : (g : _) → f-given {𝓁, _} g`。

## 回答目标

- 只回答战术留下的部分，一次处理一个 `f-GOAL`。`f-needs` 的记录必须填满每个字段。
- 事实形如 `known.STEP.FIELD`，按打印出来的写：`known.requires`（有多个子句时是 `.NAME` 或 `.unnamed-2`）、`known.loop-i.invariant`、`known.push.ensures.value`（或该子句的名字）、`known.element-xs.is`、`known.i.is`。
- 在输出中，目标可以使用打印在它上方的事实。字段写错时（比如 `known.zzz`）会把所有事实都列出来。
- 模块 `needs`、`given`、`goals`、`contracts` 和 `types` 都是生成的，任何文件里都没有它们的文本，所以不要去找。错误信息会显示它们的名字：`record { zzz = tt }` 会列出某个记录的字段，导入 `f-zzz` 会列出名字相近的那些。
- 带 `pub` 且与某个函数同名的引理算作该函数的答案，所以引理要取不同的名字。
- 在 `if` 或 `match` 汇合之后就按它分支：`elim known.if-x-y.branch [ inl way ↦ .. | inr way ↦ .. ]`，或者 `known.match-e.branch`。某个分支自身的事实是 `way.STEP.FIELD`。若分支占多行，请缩进。
- 战术不做归纳。把关于你规格的事实作为引理证明，用分类讨论加一次递归调用，然后把它加入 `default_tactic`。它必须是 `pub`，并且在该行之上：

```antt
pub below-append : (limit : ℕ) (xs ys : List ℕ) → below limit (xs ++ ys) ≡ below limit xs ++ below limit ys
below-append _ [] _ = refl
below-append limit (x ∷ xs) ys = grind (append_assoc, below-append limit xs ys)
```

- 若 `grind` 停在它自己的上限，那对目标什么也没说明。把它切成带类型的步骤，每步只带自己的事实：`let step : a ≡ b = grind_qf only (known.push.ensures.value) in grind only (step, ..)`。引理和量化事实的参数要你自己给上。
- 若 `grind_qf` 或 `omega` 打印出破坏目标的值，要读这些值（`grind_qf` 在 `only` 下不打印任何值）。真实的值意味着有 bug 或不变式太弱，不可能的值意味着缺少某个事实。
- `suc i` 和 `i + 1` 并不能靠 `refl` 相等。`grind` 能把它们联系起来，`let next : i + 1 ≡ suc i = omega in ap (λ n. take n xs) next ∙ ..` 也能。
- 要按数字分支，就让 `omega` 证明这些情形：`let cases : (i < k) ⊎ (k ≤ i) = omega in elim cases [ inl lt ↦ .. | inr ge ↦ .. ]`。
- 许多目标都需要的事实，用 `prove! { .. };` 在函数体里一次性陈述。
- 较长的引理放在 `proofs/NAME.antt` 中，并在 `proofs/Lib.antt` 里写 `pub mod NAME`（`Invariants` 除外）。通过 `from Rattle.CRATE.crate.proofs.NAME` 导入它们。这样的文件需要那两行头部，只有在它引用了某个目标时才需要 `mod NAME`。

| 用途 | 加入规则集，或加入 `grind` 的调用 | 来自 |
|---|---|---|
| `get_or`、push 与 pop、切片上的 `==` | `with_elements`、`with_lists` | `Rattle.core.specs.Lemmas.Auto` |
| `1 << k` | `with_powers` | 同上 |
| `++`、`take`、`drop`、`set` 的 `get_or` | `elements`、`lengths` | `native.List` |
| 上述操作的 `get_elem?`、遍历索引的循环、交换 | `at_front`、`at_back`、`at_take`、`at_set_same`、`at_set_other`、`take_next`、`drop_next`、`swap_permutes` | 上面的导入 |
| 一个字长中的某一位（`test_bit`）、掩码 | `digit_laws`、`bit_laws` | `native.Bits` |
| 迭代器适配器与 `collect` | `with_iterators` | `Rattle.alloc.specs.Lemmas.Collecting` |
| 哈希表 | `with_maps` | `Rattle.std.specs.Lemmas.Lookups` |
| SIMD 通道 | `lanes` | `Rattle.core.specs.Lemmas.Numbers.Simd` |
| 有符号除法 | `signed` | `Rattle.core.specs.Lemmas.Numbers.Integers.Signed` |

在你自己证明之前先找找引理。[references/lemmas.md](references/lemmas.md) 列出了关于列表、位和浮点的引理，其余的用下面这条命令找：

```sh
grep -RnE -A2 '^ *((abbrev|unfoldable) )?pub [^ ]*WORD' antt/lib/native/src antt/lib/src/List* rattle/library/*/specs rattle/logic/{floats,sep}/src/Proofs
```

库函数的契约就在它的源码里，例如 `grep -Rn -A6 'fn swap' rattle/library/core/src/slice`。许多冷门方法目前还没有契约。`Rattle.core.specs.X` 对应 `rattle/library/core/specs/X.antt`，`native` 对应 `antt/lib/native/src`，`std` 对应 `antt/lib/src`，而像 `RattleSep` 这样的名字是 `rattle/logic` 下的一个文件夹，`RattleIeee` 和 `RattleIntegers` 位于 `semantics` 之下。只在这些地方搜索，并用 `grep -R` 或 `rg -L`，因为许多文件是链接。

## 会失败的 Rust 习惯

- 结构体、枚举、类型参数、闭包参数或 `dyn` 除非是 `Drop` 或 `Copy`，否则不能离开作用域。写成 `#[derive(Drop)]`、`T: Drop`、`impl Fn(u8) + Drop` 和 `Box<dyn S + Drop>`。
- `+`、`[i]`、`as` 以及浮点运算符都是目标，运行时不会检查它们。
- 迭代器链、捕获 `&mut` 的闭包、`dyn`、`Cell` 和 match 守卫都很难证明性质。请使用 `for` 循环、泛型、`&mut` 和普通分支。
- 裸指针需要手写证明，工作量大得多。能选的时候就用索引、`split_at_mut`、`Simd`、`std::slot`（`Slot`，以及堆上的 `Slots`）或库自带的集合。不能选时，给一个代码块打标签，并在 `Invariants.antt` 中给出 `f-LABEL`，因为光有标签不起作用。
- impl 不能添加子句。把子句放到 trait 上，通过 `ghost` 成员来提供。
- `println!` 需要 `#[unconfined]`，之后 `main` 就什么也不能承诺。把契约放到它调用的某个函数上，或者复制下面的 `cat`。
- 子句模式中的名字会绑定变量，所以 `Some LIMIT ↦ ..` 会匹配任何东西。写成 `result ≡ Some types.LIMIT`。

契约可能太弱却依然能证明通过。把结果的每种情形和新状态都覆盖到，然后故意破坏函数体，检查构建是否拒绝它。

## 可参考复制的材料

| 任务 | 起点 |
|---|---|
| 关于标准输入输出的断言 | `rattle/tests/programs/cat`，文件处理可参考旁边的 `cp` 或 `save` |
| 递归枚举、解析器、编译器 | `rattle/examples/exprc`、`rattle/tests/programs/set` |
| 带不变式和模型的类型 | `rattle/tests/programs/set`、`rattle/tests/programs/by_hand/slots` |
| 原地查找与排序 | `rattle/library/core/src/slice` 和 `rattle/library/core/proofs/Sequences` |
| 浮点数 | `rattle/tests/programs/quadratic/roots`，以及 [references/lemmas.md](references/lemmas.md) 中的 Floats 部分 |
| SIMD | `rattle/tests/prover/vectors`、`rattle/tests/library/simd` |
| 线程与锁 | `rattle/tests/programs/counter`、`rattle/tests/programs/forks` |
| trait 定律 | `rattle/tests/programs/orders`、`rattle/tests/dialect/earliest` |
| 裸指针 | `rattle/docs/BY_HAND.md`，然后是 `rattle/tests/programs/by_hand` 下最接近的文件夹。通过 `&mut [T]` 写入的情形参考 `rattle/library/core/proofs/Sequences/Sort/Swapping.antt`。 |
| 已有 Rust 代码 | `rattle/tests/dialect/README.md` |

## 还可以去哪里读

| 用途 | 阅读 |
|---|---|
| 看不懂的报错信息 | [references/errors.md](references/errors.md) |
| 大型程序，或简单规格下的快速代码 | [references/large.md](references/large.md)，在写代码之前 |
| 目标和事实是怎么命名的 | `rattle/compiler/proving/derivation/README.md`：Goals、Answers、What a goal knows |
| 各个子句、trait、隐藏部分、层级 | `rattle/docs/REFERENCE.md`，然后 `rattle/compiler/proving/statements/README.md` |
| "暂时还无法生成证明" | `rattle/compiler/proving/proof-terms/README.md`：What is unsupported |
| 结论声称了什么，以及会误导人的契约 | `rattle/docs/THREAT_MODEL.md`、`rattle/docs/THREAT_MODEL_DETAILS.md` |
