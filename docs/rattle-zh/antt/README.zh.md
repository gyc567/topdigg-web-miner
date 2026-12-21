# AnTT

研究预览版本。不再维护，也不接受贡献。

版权所有 2026 Anthropic PBC

AnTT[^1] 是一个证明助手，实现了谓词性的[笛卡尔立方体类型理论](https://www.cambridge.org/core/journals/mathematical-structures-in-computer-science/article/syntax-and-models-of-cartesian-cubical-type-theory/01B9E98DF997F0861E4BA13A34B72A7D)。它最直接地受到（立方体的）[Agda](https://agda.readthedocs.io/en/latest/getting-started/what-is-agda.html) 和 [cooltt](https://github.com/RedPRL/cooltt) 的启发。我们用 AnTT 承担 [Rattle](../rattle/README.md) 这一经过验证的类 Rust 系统编程语言的契约层与证明层。

AnTT 面向主要由智能体编写的代码构成的大规模验证项目而设计。这一点体现在隐式参数求解器和实例求解器的设计上：我们更偏好可预测性更强的算法，代价是用户有时必须提供额外的标注。[^2]

特性：
- **富有表达力的类型**：AnTT 支持索引类型和高归纳类型，并支持带计算内容的 univalence。像 LEM 这样的经典公理，可以按项目逐个选择启用。
- **良好的性质**：类型判定和定义等价在设计上对代换和转换是稳定的。策略（tactic，比如 `rw`、`simp`，或 AnTT 的线性算术求解器 `omega`）以双向类型检查器的意义实现检查或综合规则。策略可以依赖期望类型和上下文，但重要的是，与 Lean 不同，这里没有可变的目标状态。不透明性/可归约性通过 [Gratzer 等人的受控展开](https://doi.org/10.1017/S0960129525100327)来处理，它比 Lean 的 `opaque` 声明或 Lean 模块更灵活，也不像 Lean 的 `@[irreducible]` 那样临时拼凑，后者不过是 elaborator 的一个提示。
- **规模化**：类型检查是并行的，并在声明级别缓存，同时考虑被调用者是否被展开。定义默认是不透明的，因此不会以妨碍缓存的方式被意外展开。在冷启动时，AnTT 大约用六分钟在 16 核上检查完[几乎整个 Mathlib 的翻译版本](mathlib/README.md)（初步结果）。
- **小内核**：与（立方体的）Agda 不同，但和许多其他证明助手一样，AnTT 有一个极小的内核，会重新检查其 elaborator 产出的每一个项。
- **可嵌入**：AnTT 打包为一个 Rust 库。宿主可以把自己的模块、语法或策略作为插件加入，也可以调用 AnTT 的组件，例如解析器、elaborator 或内核。注意：宿主应以 `overflow-checks = true` 构建 AnTT，以免回绕的算术产生 `⊥` 的证明。

## 示例

下面展示 AnTT 中无序有限自然数集合[^3]的类型，以及一个对该集合求和的函数：

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/example-dark.svg">
  <img src="docs/images/example-light.svg" alt="定义高归纳类型 `Bag` 和 `sum : Bag → ℕ` 的 AnTT 代码">
</picture>

<details>
<summary>复制为文本</summary>

```
from std.Nat use add_left_comm, zero, ℕ, ◌+◌
from std.Path use refl, ◌≡◌

infixr 5 ◌∷◌
data Bag : Type 0 where
  [] : Bag
  ◌∷◌ : ℕ → Bag → Bag
  -- A path constructor establishing that `Bag` is unordered
  swap : (x y : ℕ) (xs : Bag) → x ∷ y ∷ xs ≡ y ∷ x ∷ xs

sum : Bag → ℕ
sum [] = zero
sum (x ∷ xs) = x + sum xs
-- Goal               : sum (x ∷ y ∷ xs) ≡ sum (y ∷ x ∷ xs)
-- Goal (normal form) : x + (y + sum xs) ≡ y + (x + sum xs)
-- add_left_comm      : (n m k : ℕ) → n + (m + k) ≡ m + (n + k)
sum (swap x y xs i) = add_left_comm x y (sum xs) i

total : sum (7 ∷ 8 ∷ 9 ∷ []) ≡ 24
-- `sum` is opaque to the normalizer unless we ask to unfold it
unfolding sum
total = refl
```

</details>

## 快速上手

你需要 [rustup](https://rustup.rs/)，它会获取 `rust-toolchain.toml` 中锁定的 Rust 1.99 nightly[^4]，以及一个 C 编译器（用于构建 `mimalloc`）。我们只在 x86-64 Linux 上对 AnTT 做过充分测试，无法保证它在其他目标上能编译。构建大约需要 15 分钟和 9 GiB 内存。

```sh
cargo build --release -p antt -p antt-core
```

请从[入门介绍](docs/primer.md)开始。其余文档请见[索引](docs/README.md)。[标准库](lib/README.md)位于 `lib/`，`editors/` 存放 AnTT 的语法定义，`antt lsp` 提供语言服务器。从其他项目移植过来的文件位于 `third_party/` 并以符号链接指向正确位置，因此请用 `cp -rL` 复制诸如 `lib/` 这样的目录。

## 受信基

本仓库包含一个快速的 AnTT 内核和一个慢速的 AnTT 内核，后者通过 [Aeneas](https://github.com/AeneasVerif/aeneas)[^5] 得到了验证（一个有意思的项目是自举，即用 Rattle 编写快速的 AnTT 内核）。`antt check` 信任快速内核、序列化器以及其他把项传给它的代码、来自先前运行的任何缓存、任何启用的原生扩展、第三方 crate `libc`、`num-bigint` 和 `mimalloc`，以及 Rust 工具链。它还信任 elaborator 及任何插件会把你的源码转变成预期的陈述。作为某个重要定理的最后一道检查，你可以用全新的缓存和慢速内核重新检查它：

```sh
export ANTT_CACHE_DIR=$(mktemp -d)
antt check src
antt-core --show NAME $ANTT_CACHE_DIR
```

这里 `NAME` 是某个定义的完全限定名，例如 `std.Nat.add_comm`。`antt-core` 默认使用慢速内核重新检查 `antt check` 写出的核心项，并打印 `NAME` 类型的传递闭包的 elaborator 形式，以便你对照预期的陈述进行核对。请注意：
- `antt-core` 不读取项目文件，因此项目使用的任何原生扩展和公理都必须通过 `--allow-native-ext` 和 `--allow-axioms` 传给它。见[参考资料](docs/core-checker.md)。
- 我们有意不在上面的 `antt` 命令中传入 `--interfaces` 或 `--recheck-links`，因为这样做会引入所谓的接口文件（如 Rattle 的 Bazel 集成所使用的），它们相当于另一类缓存。

关于受信基更详细的说明以及与其他证明助手的比较，请见[概览](docs/overview.md)。

[^1]: 读作 "ant"。
[^2]: 尽管如此，正如人们从 Agda 预期的那样，AnTT 确实支持通过 hole 进行交互式编辑。
[^3]: 为简单起见，此处的 `Bag` 并非集合截断的，因此它并不完全是我们预期的有限多重集类型。
[^4]: 稳定版大概也可以，因为我们没有使用任何 nightly 特性，但我们是在 nightly 上测试 AnTT 的。
[^5]: 对于慢速内核，我们已经证明：其规则所接受的无公理定义，翻译到 Lean 后具有一个模型，因此它们不包含假命题的证明。该证明不涵盖这些规则周围的代码。确切的陈述见[此页面](docs/kernel/proved.md)。我们尚未发表该证明本身。
