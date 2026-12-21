---
name: antt
description: 在 AnTT 中编写、检查和修复定义与证明。AnTT 是一种立方体类型理论，语法类似 Agda。适用于 .antt 文件、antt-project.json，以及 AnTT 的错误与目标。
license: Apache-2.0
---

# AnTT

AnTT 是一个证明检查器：依赖类型、类 Agda 的语法、立方体内核。证明就是一个项。没有战术脚本：`rw`、`simp`、`omega` 和 `grind` 是出现在期望证明之处的项。Lean 和 Agda 的习惯常常给出错误的文本，所以写之前先读下面的表格。本文中的路径相对于 AnTT 文件夹，写作 `ANTT`。用 `cargo build --release -p antt` 在那里构建检查器。

## 项目与循环

`antt-project.json`，旁边是一个 `src/` 文件夹，其根模块为 `src/Lib.antt`：

```json
{"name": "demo", "mounts": {"std": "ANTT/lib", "native": "ANTT/lib/native"}, "native-extensions": ["nat"]}
```

只有父模块点名了，一个文件才是模块：`src/Lib.antt` 中的 `pub mod Foo` 让 `src/Foo.antt` 成为模块 `demo.Foo`。同级模块通过库的名字导入，`from demo.Foo use f`，并且只能看到 `pub` 的东西。`omega` 和 `grind` 需要扩展 `nat`。

```
antt check --allow-holes src/Foo.antt   # while working: goals and errors of one file
antt check src                          # to finish: exit 0 means no hole and no error
antt info src/Foo.antt:12:7             # goal of a hole, type of a name, where it is defined
antt type src/Foo.antt NAME             # also an imported name or a path: std.List.map
antt nf src/Foo.antt NAME               # evaluate a definition
antt fmt src/Foo.antt                   # format, sort imports
```

1. 写好签名和 `f x y = ?goal`，绑定器写在左边。检查一下，读一读上下文以及 `⊢` 之后的那一行。
2. 从外向内填充，留出命名空洞。`{! e !}` 会在目标处尝试 `e`；`rw e ?` 和 `simp L ?` 会显示剩下什么。
3. 读拒绝信息的第一句话：它大多会说明该写什么，比如一行 `use`、一行 `unfolding` 或缺失的子句。
4. 最后运行 `antt check src`。检查 `src/Lib.antt` 时会跳过它没有导入的子模块。

退出状态：0 表示接受，1 表示拒绝，2 表示调用错误，3 表示触及某个上限。`Parse` 或 `Layout` 错误会使整个文件失效并隐藏其他所有错误，所以先修它。缓存是可信的；要对别人的文本下结论，加上 `--no-cache` 并阅读 `antt print --standalone FILE THEOREM`。

在 Rattle crate 里没有项目文件：`bazel run //PACKAGE:NAME.dev` 等同于 `antt check --allow-holes`，而步数上限无法提高。其余内容见 `rattle` skill。

## 一个完整的例子

```antt
from Prim.Native.Nat use suc, zero, ℕ, ◌+◌, ◌<◌, ◌≤◌
from native.Bool use leb
from native.Nat use add_assoc, zero-add
from std.Bool use Bool, cond, false, true
from std.List use List, [], ◌++◌, ◌∷◌
from std.Logic use inl, inr, ◌⊎◌
from std.Path use ap, refl, sym, ◌∙◌, ◌≡◌

data Tree {ℓ} (A : Type ℓ) : Type ℓ where
  leaf : Tree A
  node : Tree A → A → Tree A → Tree A

-- A function by clauses. Levels stand after the name, in the signature only.
size {ℓ} : {A : Type ℓ} → Tree A → ℕ
size leaf = 0
size (node l x r) = suc (size l + size r)

mirror {ℓ} : {A : Type ℓ} → Tree A → Tree A
mirror leaf = leaf
mirror (node l x r) = node (mirror r) x (mirror l)

-- Induction is recursion. `unfolding` opens definitions, also those of this file.
mirror-mirror {ℓ} : {A : Type ℓ} (t : Tree A) → mirror (mirror t) ≡ t
unfolding mirror
mirror-mirror leaf = refl
mirror-mirror (node l x r) = rw (mirror-mirror l, mirror-mirror r) refl

-- No tactic does induction: list the recursive calls as facts.
size-mirror {ℓ} : {A : Type ℓ} (t : Tree A) → size (mirror t) ≡ size t
unfolding size mirror
size-mirror leaf = refl
size-mirror (node l x r) = omega (size-mirror l, size-mirror r)

-- `elim` is the match expression. `(r → ih)` names the induction hypothesis.
sum : List ℕ → ℕ
sum = elim [ [] ↦ 0 | x ∷ (r → ih) ↦ x + ih ]

sum-append : (xs ys : List ℕ) → sum (xs ++ ys) ≡ sum xs + sum ys
unfolding sum
sum-append [] ys = sym (zero-add (sum ys))
sum-append (x ∷ xs) ys = simp (sum-append xs ys, add_assoc)

record Span : Type 0 where
  lo : ℕ
  hi : ℕ
  ordered : lo ≤ hi

widen : Span → Span
widen s = record s { hi = s.hi + 1; ordered = omega s.ordered }

-- Σ is `×` with a binder. It is flat: the fields are .0 .1 .2
between : (a b : ℕ) → a + 2 ≤ b → (m : ℕ) × (a < m) × (m < b)
between a b h = (a + 1, omega, omega)

-- `grind` joins arithmetic, equations and case splits.
larger : ℕ → ℕ → ℕ
larger a b = cond (leb a b) b a

larger_is : (a b : ℕ) → (a ≤ larger a b) × (b ≤ larger a b)
unfolding larger
larger_is a b = grind

-- To split on a computed value and keep the equation, pass it and `refl` to a helper.
zero_or_suc : (f : ℕ → ℕ) (n : ℕ) → (f n ≡ 0) ⊎ ((m : ℕ) × (f n ≡ suc m))
zero_or_suc f n = go (f n) refl
  where
    go : (k : ℕ) → f n ≡ k → (f n ≡ 0) ⊎ ((m : ℕ) × (f n ≡ suc m))
    go zero e = inl e
    go (suc m) e = inr (m, e)

-- A hole shows its goal, here what `rw` left.
todo : (a b : ℕ) → a ≡ b → a + a ≡ b + b
todo a b p = rw p ?rest
```

## 定义是封闭的

一个定义不会为它的使用者展开，甚至在自己的文件里也不会。`twice 2 ≡ 4` 靠 `refl` 会被拒绝，除非在签名下方、与签名同列的位置写上 `unfolding twice` 这一行。战术同样遵守这一点：对 `omega` 和 `grind` 而言，被封闭的调用是未知项，`simp f` 也展开不了任何东西。

- `unfolding f g` 在函数体中展开它们，绝不在签名中展开。`unfold f in e` 为单个项展开它们，签名中也可以用。
- `abbrev f : …` 在任何地方都会展开。用于类型必须能计算的东西，比如一个到 `Type 0` 的函数，以及实例。
- 在其模块及下层模块之外，只有 `unfoldable pub` 或 `abbrev pub` 的 `f` 才能被展开。否则就使用它的引理。
- 目标会说明被卡住的调用在等什么。就按那个变量分支。
- 少展开。封闭的调用按参数比较，这很便宜，也让 `_` 可以被解出。

## ℕ 的两种

| | native，即 `Prim.Native.Nat` | 一元表示，即 `std.Nat` |
|---|---|---|
| 适用场景 | 程序、算术、大数值 | `std` 中以此计数的类型 |
| `omega` 和 `grind` 的算术 | 支持 | 不支持 |
| 可计算 | 封闭项：`2 * 3 + 1 ≡ 7` 靠 `refl` | `n + 0` 和 `n + suc m`；但 `0 + n` 不行 |
| 卡住 | `n + 0`、`n + 1`、`suc m + n` | 大数值很慢 |
| 定律 | `native.Nat`、`native.Numerals`、`native.Bits` | `std.Nat` |
| `length`、`take`、`drop` | `native.List`，配 `lengths`、`elements` 这两个集合 | `std.List` |

优先用 native 的那一种。两种都对 `zero` 和 `suc n` 做模式匹配。索引写成 `suc n`，绝不要写 `n + 1`。`n < m` 就是 `suc n ≤ m`。减法到 0 为止，`n / 0` 为 0。用 `dec_le`、`dec_lt`、`ℕ_discrete`（`native.Decide`）判定，或用 `leb`、`ltb`、`eqb`（`native.Bool`）测试。

## 要改掉的习惯

| Lean 或 Agda | AnTT |
|---|---|
| `by omega`、`by simp [a, b]` | `omega`、`simp (a, b)`；这个列表就是 `simp` 使用的全部内容 |
| `rw [a, ← b]; t`、`rw [a] at h` | `rw (a, ← b) t`、`rw a at h`（一个项）；`rw a` 以 `refl` 结束 |
| `sorry`、`{!!}` | `?name`；`_` 不是空洞，它是在让 AnTT 推断 |
| `a+b`、`[1, 2]` | `a + b`、`[ 1, 2 ]`；没有空格时 `a+b` 是一个名字，而 `[1` 是 `Parse` 错误 |
| `->`、`∀ x`、`fun x => e`、`λ x → e` | `→`、`(x : A) → B`、`λ x. e` |
| `_+_`、`import`、`open import` | `◌+◌`；`from M use a, ◌+◌`；运算符、`refl` 和构造子也要导入 |
| `Prop`、`Set`、`Type`、`Type u` | `Type 0`、`Type ℓ`；没有累积性 |
| `=`、`rfl`、`symm`、`trans`、`cong`、`funext` | `≡`、`refl`、`sym`、`p ∙ q`、`ap f p`、`fun_ext`（`std.Path`） |
| `∧`、`Σ`、`∃`、`∨`、`True` | `×`、`(x : A) × P x`、后者或 `∥ ((x : A) × P x) ∥₁`、`⊎` 或截断的 `∨₁`、`Unit {0}` |
| `>`、`≥`、`≠`、`∘`、`id` | `b < a`、`b ≤ a`、`≢`（`std.Logic`）、一个 `λ` |
| `p.1`、`fst`、`⟨a, b, c⟩` | `p.0`；`(a, b, c)`，嵌套方式与类型完全一致 |
| `f {ℕ}`、`@f` | `f {A = ℕ}`；裸花括号装的是层级，`f {0}` |
| `[Monoid A]`、`instance` | 一个 record、`⦃m : Monoid A⦄`、`instance abbrev nat_add : Monoid ℕ` |
| `(e : T)` | `let x : T = e in …` |
| `match`、`with`、`cases` | 子句，或 `elim e [ p ↦ a \| q ↦ b ]` |
| `if c then a else b` | `cond c a b`（`std.Bool`），对 `Dec` 用 `ite d a b` |
| 模式 `0`、`n + 1`、`n@(suc m)`、`.x` | `zero`、`suc n`；没有 as 模式，也没有点模式 |
| 荒谬模式 `()` | `f i = elim i [ ]`，或对 `h : ⊥` 用 `absurd h` |
| 匹配 `refl`、`subst h` | `rw p t`、`subst P p x`、`path_j` |
| `f {A : Type 0} : A → A` | `f : {A : Type 0} → A → A`；只有层级跟在名字后面 |
| `elim f x [ … ]`、两个待匹配项 | `elim (f x) [ … ]`；只能有一个待匹配项，所以两个请用带子句的辅助函数 |
| `data pub T`、定义之前使用 | `pub data T`、`abbrev pub f`；名字只在其声明之下可见 |
| `variable`、`section` | `mod _ {A : Type 0} (f : A → A) where`，需要缩进 |
| `termination_by` | 只支持结构递归：加入燃料，或用 `WellFounded.fix` |
| `example`、`theorem`、`def` | 一个具名签名，然后写子句 |
| `postulate` | `axiom`，除非项目在 `"axioms"` 中列出，否则会被拒绝 |

AnTT 可能接受但含义不同的疏忽：

- 作用域内不是构造子的模式名会绑定变量并匹配一切：可能是拼写错误、构造子没导入、已定义的常量、`refl`。要读警告信息。`yes` 和 `no` 是构造子，所以不要把它们用作变量。
- `elim t [ … ]` 不会细化目标。对于提到 `t` 的目标，请用子句、函数形式 `elim [ … ]`，或 `elim t as (λ x. M x) [ … ]`。
- 在嵌套的 `elim` 中，给每个分支的变量取新名字，因为重复使用会遮蔽外层的值。
- `A × B × C` 是一个三元组，不是嵌套的二元组。`(x : A) × P x → Q` 是 `((x : A) × P x) → Q`。
- `search` 和 `grind` 可能编造数据。请自己写见证和两侧：`(a, refl, inl omega)`。

## 用哪个战术

每个战术都接受一个列表 `(lemma, h x)`。`omega`、`grind`、`grind_qf`、`cc`、`search` 和 `hlevel` 还会读取作用域内的假设，而 `only (…)` 会把这些排除掉。`rw`、`simp` 和 `grw` 只按各自的列表行事，不接受 `only`。作为参数时，把带列表的调用放在括号里：`f (omega h) x`。

| 目标 | 调用 |
|---|---|
| native 数字的顺序或等式，线性的或乘开后线性的 | `omega` |
| 来自数字冲突的任意目标 | `absurd omega` |
| 带等式、函数、分情况、`%`、乘积的数字 | `grind`；引理以裸名列出 |
| 按 `Bool`、枚举、`Option` 分支的代码 | `grind_qf`，放在 `unfolding` 之下；引理要带上自己的参数 |
| 作为事实的测试，`ltb a b ≡ true` | `grind` |
| 由等式得到的 `a ≡ b`；构造子互不相同或单射 | `cc` |
| 改写一次，或一直改写到没有匹配 | `rw L t`、`simp L t` |
| 反向应用引理；一份简单事实的记录 | `search L` |
| `IsProp T`、`IsSet T`、`Discrete T` | `hlevel`、`hlevel le_prop`（`native.Bridge`） |
| 在 `≤` 之下改写 | `grw (le_trans, h) t` |
| 多种尝试 | `first_of (assumption, omega)`，先用代价低的调用 |
| 环、域、线性算术 | `lib/solver` 中的函数；见 `lib/README.md` 的最后一节 |

先试 `omega`，再试 `grind`，最后才手写证明。在归纳中，按子句分支并列出递归调用。"目标推不出来"会伴随破坏它的值：在那里找缺失的事实。`omega` 把 `f (i + 1)` 和 `f (suc i)` 当作两个未知项；`grind` 或 `ap f omega` 能把它们联系起来。如果 `simp` 在归纳步骤里改写过多，就用同样的列表配合 `rw`，并且不要用交换律。要只改写一处，写成 `ap (λ x. …) p`。

## 找引理

没有 `exact?`。在挂载的源码里搜索，然后询问类型：

```
rg -L -n '^\s*((instance|unfoldable|abbrev|pub) )*\S*append\S*( \{[^}]*\})? :' ANTT/lib/src ANTT/lib/native/src
antt type src/Foo.antt std.List.length-append
```

命名沿用 Lean 的风格但重新拼写：蛇形命名，两个名字之间用短横线。所以是 `add_comm` 和 `le_refl`，而 `zero-add`、`length-append`、`to_list`。写个猜测成本很低：`Scope` 错误会给出 `use` 行或相近的名字；挑你那个类型所在的模块。陈述 `A ↔ B` 的引理是一对：`.0` 是 `A → B`。`lib/README.md` 列出了各个模块。至于 Mathlib，按 `mathlib/GUIDE.md` 挂载它并使用 `mathlib/tools/find.py`。

## 常见错误

| 信息 | 修法 |
|---|---|
| "does not unfold here" | 加上它点名的 `unfolding` 行；在签名中则改成 `abbrev` |
| native 的 `n + 1` 或 `n + 0` 处出现 `TypeMismatch` | `omega`，或 `simp unary_clauses t`（`native.Numerals`） |
| 期望 `ℕ`，实际是 `std.Nat.ℕ` | 两种混用了：函数或引理要从 `native` 取 |
| `unsolved ?k` | 写出 "to decide it" 显示的内容：`f {x = e}`，或 `_` 对应的项 |
| `CannotInfer`、`ExpectedRecord`、`ExpectedFunctionType` | 某个数字、元组、`λ`、`elim` 或战术没有类型：用带类型的 `let`，用 `zero` 表示 `0`，或用 `◌≡◌ {A = ℕ} 1 1` |
| 战术的目标 "is not yet determined" | 写出该调用周围的 `_` 或隐式参数；战术从不替你选 |
| `ImplicitNotDetermined` | 把该参数写成显式的 |
| 上下文里出现 "(not in scope)" | 在左边绑定它：`f {A} ⦃m⦄ x = …` |
| `refl` 处出现 `ConstructorOfWrongType` | 从 `std.Path` 导入 `refl` |
| `NotStructural` | 对模式的一部分递归，写在调用里，不要通过 `let` |
| `MissingCases` | 粘贴它打印出来的那个子句 |
| `IndexEquationNotSolved` | 把 `n + 1` 写成 `suc n`；否则把索引变成变量并传入一个等式 |
| `RewriteNoOccurrence` | 用 `?` 查看目标；重新排列列表，给出参数，或展开 |
| `Scope`：在 `pub` 签名中却是私有的 | 把类型以及 record 的字段标记为 `pub` |
| `DependsOnUnadmitted` | 修好它点名的那个声明 |

`where` 辅助函数需要签名，不接受 `unfolding` 行或 `abbrev`，也不能调用上方的函数：把递归调用作为参数传进去。

## 触及上限时

`ResourceLimit`（退出码 3）不能说明文本有问题。每个声明的上限是 50,000,000 步。

1. 若拒绝信息里出现 `?N`，就写出那个参数。
2. 读它比较的两个类型。若它们本该相等，就在变量层面把它证明成一条引理然后改写：`refl` 会算出两边。
3. 缩短 `unfolding` 行，并把冗长的 `where` 辅助函数移到顶层。
4. 若某个战术 "broke off" 或 "stopped at its own limit"，就少给它一些东西：`only (…)`、带参数的引理、把一个步骤陈述为引理。没有任何标志会改变它的预算；调用末尾的 `steps n` 才会。只有在下面这种情况下才调高：低于默认值时，该调用会丢掉它最后的几次尝试。
5. 只有当成本随输入成比例增长时，才调高 `--step-limit N`。它会重新检查导入。
6. 不要在 `subst` 或 `rw` 已经移动过的索引值上做计算。

## 还可以去哪里读

按标题搜索，`rg -n '^#' docs/primer*.md`，只读需要的那一节。

| 用途 | 打开 |
|---|---|
| 语法、隐式参数、类、record、`data`、模块 | `docs/primer.md` §4，然后 `docs/primer-language.md` |
| 目标、空洞、错误的确切含义 | `docs/primer.md` §2、`docs/primer-goals.md` |
| 战术读了什么、为何拒绝 | `docs/primer-tactics.md` |
| 路径、`IsProp`、`IsSet`、截断 | `docs/primer.md` §5 |
| 算术、位、字节、native 列表 | `docs/primer.md` §6.3、§6.4、§6.10；`lib/native/src/OmegaExamples.antt` |
| 立方体、`hcom`、高阶归纳类型 | `docs/primer-cubes.md` |
| 缓慢的检查 | `docs/slow-checks.md`、`docs/primer-pitfalls.md` |
| 可复制的已检查示例 | `docs/primer/src/Snippets.antt`、`Toy.antt` |
| 结论意味着什么 | `docs/what-accepted-says.md` |
