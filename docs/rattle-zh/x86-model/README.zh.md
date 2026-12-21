# x86-model

本项目包含一个用 Lean 和 AnTT 两种方式开发的 x86 处理器形式化模型。这些形式化处理器模型还配有一个 `UserMachine` 模型（为用户级进程提供理想化的操作系统接口），以及一个在上述语义上执行二进制的运行器、一组示例程序和一个小型验证编译器。运行器和编译器仅以 Lean 实现，示例则是使用该运行器的脚本。

| 目录 | 内容 |
|---|---|
| `x86` | 机器：解码器、编码器、指令、内存序、分页、中断和虚拟机（`lean`、`antt`） |
| `x86-user` | 运行在机器指令与内存之上的 Linux 进程（`lean`、`antt`） |
| `x86-run` | 运行二进制并在模型上启动 Linux（`lean`） |
| `x86-examples` | Linux、Doom、编译器等在模型上运行的软件（脚本） |
| `x86-demo` | 一个针对简单表达式语言的小型验证编译器（`lean`） |

各子目录下的 `README.md` 文件包含关于使用各个组件的更多信息。该模型按 Intel 和 AMD 参考手册所述实现了 x86 规范（`x86/docs/COVERAGE.md` 列出了未覆盖的部分），此外还对若干被发现与手册不符的具体芯片系列做了专门处理。

## 构建

使用 Lean 构建，Lean 通过 [elan](https://github.com/leanprover/elan) 安装。若要构建和使用 AnTT 版本，请遵循 `antt` 目录中的构建说明。AnTT 的位置由环境变量控制：

| 变量 | 目录 | 未设置时 |
|---|---|---|
| `ANTT_HOME` | AnTT 目录，包含 `lib` 以及 `bin/antt` 或 `target/release/antt` | `antt` 来自 `PATH`，且只有在 `env.sh` 已在设置 `ANTT_HOME` 的情况下运行过时，它才能找到自己的库 |

```
export ANTT_HOME=/path/to/antt-checkout
```

`env.sh` 脚本把 AnTT 放到 `PATH` 上并链接其库。使用 `./env.sh ./build_all.sh` 构建全部 Lean 和 AnTT 组件，或者用 `lake build` 只构建 Lean 部分。`x86-run` 需要 x86-64 Linux 和一个 C 编译器，运行进程还需要 Linux 6.7 或更高版本。在其他系统上，这两种构建都会将其排除。

## 演示

要在语义的可执行解释上运行一个二进制文件，请使用
```
x86-run/.lake/build/bin/x86-run path/to/yourbinary args...
```
若要让该二进制文件写入文件，请用 `--box` 指定一个目录名。该运行器不是安全沙箱：它会在你的机器上代为执行该二进制文件的许多系统调用，因此请在虚拟机中运行不受信任的程序（`x86-run/README.md`）。

`x86-demo` 包含一个针对简单表达式语言的小型验证编译器，并有一个端到端证明：在 Linux 模型下且其写入成功的进程中，编译出的二进制文件会打印表达式求值的结果。
```
x86-demo/.lake/build/bin/compile 1 2 add 7 mul neg > program && chmod +x program &&
./program && x86-run/.lake/build/bin/x86-run ./program   # Both print -21.
```

`x86-examples` 包含若干能在 x86 模型上成功执行的大型示例程序。
```
x86-examples/nginx/run.sh         #  3 min  TLS web server
x86-examples/linux/run.sh shell   #  5 min  Boot Linux and attach a shell
x86-examples/java/run.sh          # 11 min  OpenJDK with its JITs
x86-examples/gcc/run.sh           # 14 min  Compile and run a ray tracer
x86-examples/doom/run.sh          # 15 min  Run 70 frames of Doom at 320x200
x86-examples/kvm/run.sh           # 15 min  Run Linux in a VM inside Linux
x86-examples/python/run.sh        # 17 min  CPython and NumPy
x86-examples/lean/run.sh          # 50 min  Run Lean on a proof about x86-model itself
```

## 验证

这个 x86 形式化模型接受了 Claude 大量的红队攻击，也接受了在真实硬件上的大量模糊测试。真实系统的行为与模型一致这一点是经过测试而非经过证明的：`x86/docs/CLAIM.md` 和 `x86-user/docs/CLAIM.md` 陈述了这两项主张及其所依赖的假设。
