# Rattle

本目录包含 Rattle 语言：其编译器、程序逻辑、标准库和示例。如果你是 Rattle 的新手，请先构建下面的编译器，然后阅读[指南](docs/GUIDE.md)。

## 工作原理

- **契约**：函数声明用 AnTT 编写的 `requires` 和 `ensures` 契约。编译器把每个函数转化为证明义务，把常规的那些从借用检查器那里消解掉，其余的交给某个策略或[手写证明](docs/BY_HAND.md)。
- **经验证的不安全代码**：`unsafe` 块和其他一切一样都会被验证，因此一个不含外部代码的已验证程序没有未定义行为。
- **一种 Rust 方言**：Rattle 支持一种 Rust 方言，类似 Rust 处理版本（edition）的方式。你可以从[普通 Rust](tests/dialect/README.md) 出发，不带契约也能获得内存安全证明，通常无需手工付出证明工作。
- **一个经过验证的后端**：证明是关于 MIR（编译器的中间表示）的，[后端的定理](compiler/backend/refinement/README.md)把这些证明一路带到不含外部代码的程序的最终可执行文件。前端负责把源码降级为 MIR，除去其对 AnTT 的调用之外已被证明是内存安全的，但我们信任它是正确的。
- **自举**：编译器用 Rattle 编写，并[从 AnTT 自举而来](#bootstrapping)。

## 自举

Rattle 编译器是用 Rattle 写的，所以必须先由别的东西来编译它。我们用 AnTT 来做这件事，这意味着你无需预编译的 Rattle 二进制文件就能[从源码构建整套工具链](#building-from-source)。

1. **构建 AnTT**：Cargo 构建 AnTT，它既能运行程序也能校验证明。目前这一步信任 AnTT 的 Rust 生产实现。
2. **构建第一个编译器**：AnTT 运行一个小型 Rattle 编译器，该编译器本身用 AnTT 编写，配有一个参考前端和一个简单的、经过验证的后端。它把真正的编译器源码编译成可执行文件。
3. **自举**：编译器随后多次重建自身，最后得到两次 O3 构建，二者必须逐字节一致。

最终的 `rattle` 可执行文件并未经过验证，因为它静态链接了 AnTT，且我们构建它时不校验证明。为避免信任它来检查自己的后端，我们还只用 AnTT [重新检查那些证明](bootstrap/recheck/README.md)。每个阶段及其受信任的部分请见[自举的 README](bootstrap/README.md)。

## 限制

Rattle 只支持 x86-64 Linux。该语言和标准库尚[不完整](docs/GUIDE.md#what-is-missing)。

一个已验证的程序仍可能因栈或堆耗尽而中止，后端的定理允许在任意调用处发生栈溢出。[威胁模型](docs/THREAT_MODEL.md)列举了受信基，并列出了已知漏洞。

## 快速上手

你需要一台带 AVX2 的 x86-64 Linux 机器、16 GiB 内存、约 10 GB 磁盘、网络访问、gcc，以及以 `bazel` 名称安装的 [Bazelisk](https://bazel.build/install/bazelisk)。请[从源码构建编译器](#building-from-source)，这需要四到六小时，还需要 rustup 和 32 GiB 内存，然后在本目录下运行以下命令。

```sh
echo hello | bazel run //tests/programs/cat   # prove a program that copies its input, and run it
bazel test //tests/runner/stack:stack_test    # run a crate's #[test] functions
```

首次构建会检查逻辑和标准库，在 12 核上大约需要 5 分钟。关于如何在你自己的 Bazel 模块中使用 Rattle，请见 [`tests/outside`](tests/outside)。

## 不带证明的构建

`rattle build --unproved` 会跳过所有证明，这是最快的迭代方式。Rattle 对这类构建不作任何保证，甚至安全代码也可能破坏内存。

```sh
bazel build --output_groups=code //library/{core,os,access,heap,global,alloc,std}
build/rattle build --unproved --crate-name bank --output build/bank \
    --library-crates core,os,access,heap,global,alloc,std \
    $(for c in core os access heap global alloc std; do echo $c=bazel-bin/library/$c/$c.rti; done) \
    bank=tests/first_programs/bank/src/main.rt,core,std
build/bank
```

## 从源码构建

在 12 核、32 GiB 内存的机器上，自举编译器需要四到六小时。你需要 [rustup](https://rustup.rs)、网络访问、Bash 4.4 或更高版本、GNU 命令行工具（coreutils 8.31 或更高版本），以及位于 `../x86-model` 的 x86 模型。然后运行：

```sh
(cd ../antt && rustup target add x86_64-unknown-linux-musl)
./bootstrap.sh
```

这会用 Cargo 构建 AnTT，用 AnTT 构建第一个编译器，然后用它自身重建编译器四次，并检查最后两次构建是否逐字节一致。结果位于 `build/rattle`。健康的运行可能有一个小时毫无输出，它会打印一条无害的提示，说明某些函数未被编译。编辑编译器或逻辑之后，运行 `./bootstrap.sh build/rattle`，大约 45 分钟即可用你现有的编译器完成重建。

## 测试

这些测试运行的是未验证的程序，因此我们建议在沙箱中运行它们。在 12 核上，它们大约需要 90 分钟和 45 分钟，你应预留 32 GiB 内存和 100 GB 磁盘。

```sh
bazel test --define checked=off //...              # tests, and proofs of the logic, library and examples
bazel test //compiler:proved //compiler:verdicts   # the compiler's own proofs
```

`rattle` 可执行文件自己会检查这些证明，而它本身未经验证，因为它链接了 AnTT 和 musl。你可以只用 AnTT [重新检查后端的证明](bootstrap/recheck/README.md)。

## 目录结构

| 目录 | 内容 |
|---|---|
| `compiler/` | 编译器，以普通 Rattle crate 的形式 |
| `library/` | `core`、`alloc`、`std` 及各种分配器，及其证明 |
| `logic/` | MIR 的语义与程序逻辑，以 AnTT 库的形式 |
| `bootstrap/`, `reference/` | 用 AnTT 编写、用于自举编译器的后端与前端 |
| `examples/` | 较大的已验证程序，例如[一个编译器](examples/exprc/README.md)、[zlib](examples/zlib/README.md)和[一个光线追踪器](examples/ray_tracer/README.md) |
| `tests/` | 编译器测试和[较小的已验证程序](tests/programs/README.md) |
| `docs/` | 指南、威胁模型，以及关于[宏](docs/MACROS.md)和手写证明的参考资料 |
| `tools/` | [格式化器](tools/format/README.md)、[追踪器](tools/tracer/README.md)及其他工具 |
| `bazel/`, `antt/` | Bazel 规则以及指向 AnTT 各库的链接 |
| `third_party/` | 移植过来的代码，以及 Rattle 所依赖项目的许可 |

每个 crate 把它的规约放在 `specs/`，把证明放在 `proofs/`。关于 Rattle 所依赖的工作，请见 [RELATED_WORK.md](RELATED_WORK.md) 和 [NOTICE](NOTICE)。
