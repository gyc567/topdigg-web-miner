# Forma

> 原文：README.md ｜ 译自英文原文，仅供中文读者参考，权威版本以英文原文为准

**一个面向 AI 智能体打造的、约 1.7 MB 原生版 / 约 0.8 MB WASM 的纯 Rust 无头 3D 多面体建模引擎，涵盖 CLI、WASM 与 MCP 服务器。**

<p align="center">
  <img src="assets/readme_hero.png" alt="Forma：面向 AI 智能体的纯 Rust 无头 Blender 重写版" width="100%" />
</p>

Forma 用一个纯 Rust 二进制文件，替换了无头 Blender 面向 AI 智能体的 3D 网格建模、布尔运算与影棚预览工作流：它用一套紧凑的声明式管道语言（`Forma-Pipe`）、语义化的边与面选择器、默认开启严格模式的流形 CSG 布尔运算、事务式快照，以及内置的零 GPU 影棚渲染器，取代了 953 MB 的桌面技术栈与脆弱的 `bpy` 脚本。

| 指标 | 原版无头 Blender 5.3 (`bpy`) | **Forma** | 改进 |
|---|---:|---:|---:|
| **冷启动求值 + GLB 导出** | 1,306.8 ms | **15.3 ms**（8 模型套件，批量法兰 `3.9 ms`） | **约 77 倍至 89 倍更快** |
| **完成时的 token 数（12 模型平均）** | 294,661 总计 | **84,551 总计** | **少 3.49 倍**（最高 **15.5 倍**） |
| **通过率（12 个模型 / 9 个实验室）** | 79.1% (`bpy`) | **95.5% – 100%** | **+16.4 个百分点** |
| **二进制 / 安装体积** | 953 MB | **约 1.7 至 1.8 MB** 原生版（**约 0.8 至 0.99 MB** WASM） | **约小 530 倍** |
| **内存峰值 RSS** | 223 MB | **约 6 至 14 MB**（macOS `6.1 MB` / Linux `13.5 MB`） | **少用约 16 倍至 36 倍内存** |
| **MCP 工具 schema 预算** | 无 | **900 个 `o200k` token**（4 个工具，原生版 = WASM） | 融合式单轮 `eval+out[]` |

---

## 功能特性

- **声明式 `Forma-Pipe` 语言：** 干净地串联图元与操作（`box | bevel | shell | cut`），并配合语义选择器（`vertical`、`top_rim`、`bottom_rim`、`outer_rim`、`top`、`sides`），完全不需要脆弱的整数顶点索引。
- **快速、水密的纯 Rust 内核：** 双精度多面体网格内核（水密流形多边形与三角形）、局部化的 BVH 布尔运算，并支持多孔图案的自动分块与回退、保边的倒角、Link-Condition 共面网格简化、shell/solidify、感知折痕的 Catmull-Clark 细分曲面、`pipe`、`loft`（`segs` 8 至 128）、螺旋 `thread`、`sweep`、`text3d`，以及 `pattern_linear`/`pattern_radial`。
- **空间约束、特征查询与确定性工艺检查：** 关系式摆放（`| on(base)`、`| align(axis, min|center|max, val)`）、BVH 加速的三维 `clearance(a, b)`、二维 `section(part, z)` 环与面积查询、确定性的 `features(part)` 几何事实提取（平面、孔与凸台、对称性、`min`/`p01`/`med` 壁厚，按部件惰性缓存，可通过 `forma inspect <mesh>` 或 MCP `inspect(part=...)` 获取）、欧拉亏格（`g`）诊断，以及 `forma lint` / `--critique` / MCP `inspect({ lint: true })`（零机器学习权重的工艺检查，加上成对装配接触图：`INTERSECTING`、`CONTACT`、`NEAR_GAP`、`DISJOINT`；在干净构建上不额外消耗 token）。
- **零 GPU 渲染与工程图：** 内置四视图（`quad`）或单视图（`front|back|right|left|top|iso`）影棚 PNG 渲染器，带无分支 SSAO-lite 与深度轮廓，以及 L1 流式纯 Rust Deflate 压缩（约 2.8 ms 内生成约 20 至 75 KB 的 PNG），另提供带尺寸标注的 1200×900 矢量 SVG 技术蓝图（`forma draw`）。
- **通用导入、减面与导出：** 纯 Rust 的 `.glb`（glTF 2.0，Y 轴向上）、`.obj`、`.stl` 导入器（`load("item.glb")`），保持拓扑的 QEM 网格减面（`| decimate(0.5)`），原生 `.glb`（PBR 与 LSCM/三平面 UV），解析式 B-Rep ISO 10303-21 `.step` AP214（支持 `PLANE`、`CYLINDRICAL_SURFACE`、`CONICAL_SURFACE`、`SPHERICAL_SURFACE` 与 `TOROIDAL_SURFACE`，配合精确的 `LINE`/`CIRCLE`/`ELLIPSE`/C¹ `B_SPLINE_CURVE` 边，已与 OpenCASCADE 8.0 对比验证，并对变形或导入的网格自动做水密平面面片缝合），以及 `.3mf`、`.stl`、`.obj`、`.svg`、`.png` 和 `.blend`（通过可选的 Blender 桥接）。用 `units("mm")` 声明你的模型单位（或 `forma eval --unit mm`；默认是米），`.3mf`/`.step` 会携带该单位，`.glb` 则按米缩放。
- **可选的无头服务器（`forma-server`）：** 独立可选启用的 HTTP/1.1 worker crate（`cargo build --release -p forma-server`，紧凑的静态二进制，小于 5 MB 的极简 `Dockerfile`），对核心 `forma` CLI、`forma-mcp` 或 `forma-3d` npm/WASM 包毫无影响。

---

## 快速上手

### 方案 1：借助 npm 零安装（跨平台 WASM）

```bash
npx -y forma-3d eval --strict --out flange.glb --render flange.png --draw flange.svg <<'EOF'
flange = box(4, 2, 0.4)
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
section(flange, 0.0)
EOF
```

### 方案 2：构建原生 Rust 二进制文件（约 1.7 至 1.8 MB）

```bash
git clone https://github.com/wrong-nebula/forma.git
cd forma
cargo build --release
./target/release/forma eval --strict --out flange.glb --render flange.png --draw flange.svg <<'EOF'
flange = box(4, 2, 0.4)
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
section(flange, 0.0)
EOF
```

<p align="center">
  <img src="assets/readme_quad_views.png" alt="内置纯 Rust 四视图影棚渲染" width="100%" />
</p>

---

## 面向 AI 智能体

Forma 被设计为可通过 **MCP**、**CLI**、**Agent Skills** 或 **GBNF 约束解码** 即插即用地供智能体使用：

- **让你的编码智能体完成 Forma 的配置：** 粘贴到 Claude Code、Codex、Cursor 或 Antigravity 中：
  ```text
  Run `curl -fsSL https://raw.githubusercontent.com/wrong-nebula/forma/main/docs/agent-setup.md`, read all of it, and set up Forma for me.
  ```
- **智能体配置手册：** [`docs/agent-setup.md`](docs/agent-setup.md)
- **LLM 智能体 Skill：** [`SKILL.md`](SKILL.md)
- **机器可读索引：** [`llms.txt`](llms.txt)
- **完整的智能体集成指南：** [`AGENTS.md`](AGENTS.md)
- **导出一个装配体：** [用 CLI 或 MCP 在同一个 GLB 中保留两个具名部件](AGENTS.md#export-two-named-parts-in-one-glb)。
- **约束解码语法：** [`grammar/forma_pipe.gbnf`](grammar/forma_pipe.gbnf)（`forma spec --gbnf`）

### 跨引擎目标规划器

用单一的 Forma 生产器完成 CAD 导出，或把它的网格直接交给渲染器。当目标需要时，条件化与动画能力也可使用。目标规划器从所请求的输出反推工作，选择生产器并复用共享前置条件。刚体装配只是其中一种可选配方。[目标规划器指南](https://github.com/wrong-nebula/forma/blob/main/examples/goal-planner/README.md)

可用引擎包括：用于几何与 CAD 导出的 Forma，用于网格条件化与碰撞外壳的 [Hullyeah](https://github.com/wrong-nebula/hullyeah)，用于绑定与动画的 [BoneDry](https://github.com/wrong-nebula/bonedry)，用于光照与渲染的 [Jolteon](https://github.com/wrong-nebula/jolteon)，以及用于可选世界生成的 [RootCause](https://github.com/wrong-nebula/forma/blob/main/examples/goal-planner/README.md#rootcause-environments)。

### MCP 服务器配置（`forma-mcp` / `npx -p forma-3d forma-3d-mcp`）

把 Forma 的 MCP 服务器（4 个工具：`eval`、`inspect`、`tx`、`export`，总计 **900 个 `o200k` token**，包含融合式 `eval(out=[])`、批量 `export(paths=[])`、具名 `view`、`inspect(part/lint)`、增量优先的 `observe()`、用于过期检测的 `sync:`，以及可选的 `--log` JSONL 会话日志，在原生版与 WASM 上均可用）加入任意 MCP 客户端：

```json
{
  "mcpServers": {
    "forma": {
      "command": "npx",
      "args": ["-y", "-p", "forma-3d", "forma-3d-mcp"]
    }
  }
}
```

或者从任何具备 shell 能力的智能体直接调用：
```bash
forma spec                                                # 约 485 token 的语言参考
forma eval --strict --critique --out out.glb script.forma # 事务式求值 + 0 token 的干净批评报告
forma inspect part.stl                                    # 不变量 + 编译后的 CAD 事实（平面、孔、壁厚）
forma lint --json script.forma                            # A 层几何 lint + 接触图
forma render --out preview.png script.forma               # 四视图影棚 PNG（约 2.8 ms，零 GPU）
forma draw --out blueprint.svg script.forma               # 带尺寸标注的矢量工程蓝图
```

---

## npm 包（`forma-3d`）

[![npm version](https://img.shields.io/npm/v/forma-3d?color=7ae08c&label=npm%20forma-3d)](https://www.npmjs.com/package/forma-3d)

在 macOS、Linux、Windows 或 JavaScript/TypeScript 环境中，直接从 npm（[**npmjs.com/package/forma-3d**](https://www.npmjs.com/package/forma-3d)）安装或运行 Forma 的零依赖 WebAssembly 引擎：

```bash
npm install forma-3d          # JS/TS ESM + WASM 库 + CLI + MCP 服务器
npx -y forma-3d eval --strict --out part.glb script.forma
npx -y -p forma-3d forma-3d-mcp  # stdio MCP 服务器
```

```js
import { evalPipe, exportMesh, renderPng } from "forma-3d";

const obs = await evalPipe(`flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))`, { strict: true });
const glb = await exportMesh(`flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))`, "glb");
const png = await renderPng(`flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))`, 512);
```

---

## Forma 的运行环境（边缘、云、Agent 虚拟机与离线沙箱）

由于 `wasm/forma.wasm` 是一个**约 0.8 MB 的零导入 WebAssembly 模块**（零 WASI，零顶层 `node:*` 导入），而静态 Linux 构建产物是**约 1.3 MB 的 LTO `musl` 二进制文件**（无 GPU，约 6 至 14 MB 内存），Forma 几乎可以运行在任何地方：

| 环境 | 提供方 / 运行时 | 运行方式 |
|---|---|---|
| **边缘与浏览器** | Cloudflare Workers、Vercel Edge、Netlify Edge、Deno Deploy、Supabase Edge Functions、Fastly Compute、Chrome/Safari/Firefox | 在 Cloudflare Workers 上零样板代码（`workerd` 会自动导入 `forma.wasm`）；其他环境使用 `forma-3d/edge` + `forma-3d/forma.wasm`（或 `fetch()`） |
| **无服务器与容器** | AWS Lambda（`x86_64` 与 Graviton `aarch64`）、ECS/Fargate、App Runner、Cloudflare Containers、Google Cloud Run、Fly.io、Azure、Railway、Render | 在 Node 运行时上执行 `npm install forma-3d`，或使用静态 `musl` 二进制文件，或使用小于 5 MB 的 `FROM scratch` [`Dockerfile`](Dockerfile)（`forma-server`） |
| **Agent 虚拟机与笔记本** | `boat.dev`、Modal、E2B、Daytona、Google Colab、Kaggle、Codespaces、Gitpod | `npx -y forma-3d`、`cargo build --release`，或静态 Linux 二进制文件 |
| **无网络沙箱** | ChatGPT 虚拟机（Code Interpreter / 自定义 GPT）、离线 AWS Lambda 与容器 | 从 GitHub Releases 上传 `forma-sandbox-linux-x86_64.zip`（含静态 `forma` + 零依赖 [`sandbox/forma.py`](sandbox/forma.py) + `SKILL.md`） |

### Cloudflare Workers / Edge / 浏览器

`forma-3d` 没有顶层 `node:*` 导入。在 Cloudflare Workers 上，`workerd` 导出条件会自动选择 [`lib/workerd.mjs`](lib/workerd.mjs)（它静态导入 `../wasm/forma.wasm`，以满足 Wrangler 内置的 `CompiledWasm` 规则，并在 isolate 发生 trap 时自动恢复缓存的 WASM 实例）：

```js
// Cloudflare Worker (zero boilerplate, no nodejs_compat required)
import { exportMesh } from "forma-3d";

export default {
  async fetch(req) {
    const glb = await exportMesh(await req.text(), "glb", { strict: true });
    return new Response(glb, { headers: { "content-type": "model/gltf-binary" } });
  },
};
```

```js
// Vercel Edge / Netlify Edge / Fastly (import ends in .wasm to match bundler rules)
import formaWasm from "forma-3d/forma.wasm";
import { exportMesh } from "forma-3d";
const glb = await exportMesh("a = box(1, 1, 1)", "glb", { wasm: formaWasm });

// Browser / Web Worker
import { loadForma } from "forma-3d/edge";
const engine = await loadForma(fetch("/forma.wasm"));
```

### 无网络沙箱（ChatGPT 虚拟机与 AWS Lambda Python）

GitHub Releases 包含静态 `x86_64-unknown-linux-musl` 与 `aarch64-unknown-linux-musl` 二进制文件（`forma` CLI 与 `forma-server`），以及一个单文件离线工具包（`forma-sandbox-linux-x86_64.zip`，内含 `forma`、[`sandbox/forma.py`](sandbox/forma.py) 与 `SKILL.md`）。当挂载在 `noexec` 卷上时（例如 ChatGPT 虚拟机中的 `/mnt/data`），`sandbox/forma.py` 会自动把二进制文件复制到 `/tmp/forma` 并执行 `chmod +x`：

```python
import sys, zipfile
zipfile.ZipFile("/mnt/data/forma-sandbox-linux-x86_64.zip").extractall("/tmp/forma_kit")
sys.path.insert(0, "/tmp/forma_kit")
import forma

print(forma.eval_pipe(
    "flange = box(4, 2, 0.4) | cut(cyl(0.5, 1))",
    out="/mnt/data/flange.glb",
    render="/mnt/data/flange.png",
))
```

---

## 文档

从 [**文档中心（`docs/README.md`）**](docs/README.md) 开始，或直接跳到指南：

| 目标 | 指南 |
|---|---|
| 一步步构建你的第一个水密 3D 部件 | [教程：构建你的第一个水密 3D 部件](docs/tutorials/first-part.md) |
| 连接 Claude Code、Cursor、Codex、ChatGPT 虚拟机或本地 LLM | [如何连接 AI 智能体（MCP、CLI、GBNF 与沙箱）](docs/how-to/connect-ai-agents.md) |
| 在 Node.js、Cloudflare Workers、Edge 或浏览器中嵌入 `forma-3d` | [如何在 JS、Edge 与浏览器中嵌入 forma-3d](docs/how-to/embed-wasm-js.md) |
| 部署 `forma-server`、Docker、AWS Lambda 或离线沙箱 | [如何部署 Forma（HTTP、Docker、云与沙箱）](docs/how-to/deploy-http-server.md) |
| 用 `mm`/`in` 作图，或修复并减面现有网格 | [如何处理单位与处理现有网格](docs/how-to/units-and-mesh-processing.md) |
| CLI 参数、退出码，以及原生版与 WASM 的对等性 | [参考：CLI（`forma` 与 `forma-3d`）](docs/reference/cli.md) |
| `Forma-Pipe`、`Forma-DSL`、单位与格式矩阵 | [参考：语言、单位与格式](docs/reference/language-and-formats.md) |
| MCP schema、JS/TS/Edge API，以及 HTTP 端点与限制 | [参考：MCP、JS/TS/Edge 与 HTTP API](docs/reference/apis.md) |
| 设计理念、6 个 crate 的工作区结构与事务式内核 | [为什么需要 Forma](docs/explanation/why-forma.md) · [架构](docs/explanation/architecture.md) |

---

## 基准测试

所有模型都在原版无头 **Blender 5.3.0（`bpy`）** 与 **Forma（`Forma-Pipe`）** 之间进行了正面对比评测，覆盖 6 个跨类别的精确尺寸任务（`flange_plate`、`pipe_tee`、`beveled_enclosure`、`hex_nut`、`subdiv_mug`、`pedestal_bowl`），并用 `trimesh` + `scipy` 独立验证（Chamfer 距离、Hausdorff-99、广义缠绕数体积 IoU、水密与非流形检查，以及 16 层平面可切片性）。

<p align="center">
  <img src="assets/readme_benchmarks.png" alt="12 模型基准测试结果：Forma 对比原版 Blender 5.3" width="100%" />
</p>

### 1. 跨实验室结果：9 个实验室共 12 个模型（`low` 推理档）

| 模型 | `bpy` 通过（P@1 / P@3） | **Forma 通过（P@1 / P@3）** | `bpy` token（API / 补全） | **Forma token（API / 补全）** | `bpy` 平均 IoU | **Forma 平均 IoU** | 补全 token 降幅 |
|---|---:|---:|---:|---:|---:|---:|---:|
| `anthropic/claude-opus-5.5` | 4/6 · 6/6 | **6/6 · 6/6** | 15,139 / 9,333 | **6,140 / 731** | 0.973 | **0.980** | **12.77 倍** |
| `anthropic/claude-haiku-5.5` | 4/6 · 5/6 | **3/6 · 6/6**\* | 36,296 / 25,815 | **18,159 / 8,474** | 0.807 | **0.978** | **3.05 倍** |
| `google/gemini-4-neon` | 4/6 · 6/6 | **5/6 · 6/6** | 28,447 / 20,867 | **12,938 / 7,388** | 0.970 | **0.974** | **2.82 倍** |
| `google/gemini-4-hydrogen` | 3/6 · 5/6 | **5/6 · 6/6** | 27,794 / 18,297 | **10,157 / 5,020** | 0.818 | **0.989** | **3.64 倍** |
| `openai/gpt-6.2-astra` | 4/6 · 6/6 | **4/6 · 6/6** | 9,914 / 5,787 | **6,798 / 950** | 0.970 | **0.978** | **6.09 倍** |
| `openai/gpt-6.2-sol` | 4/6 · 6/6 | **4/6 · 6/6** | 10,333 / 6,239 | **7,126 / 1,243** | 0.968 | **0.972** | **5.02 倍** |
| `qwen/qwen4-max` | 2/6 · 4/6 | **4/6 · 6/6** | 43,265 / 36,827 | **19,161 / 12,133** | 0.651 | **0.965** | **3.04 倍** |
| `z-ai/glm-5.4` | 5/6 · 6/6 | **3/6 · 6/6** | 9,380 / 6,151 | **11,632 / 2,696** | 0.960 | **0.985** | **2.28 倍** |
| `x-ai/grok-4.7` | 5/6 · 6/6 | **4/6 · 6/6** | 88,001 / 76,397 | **30,024 / 14,558** | 0.966 | **0.972** | **5.25 倍** |
| `deepseek/deepseek-v4.1-flash` | 1/6 · 1/6 | **3/6 · 4/6** | 61,812 / 56,599 | **37,825 / 29,120** | 0.167 | **0.661** | **1.94 倍** |
| `tencent/hy4-flash` (`none`) | 1/6 · 1/6 | **3/6 · 5/6** | 52,799 / 22,079 | **10,497 / 1,574** | 0.159 | **0.924** | **14.03 倍** |
| `mistralai/mistral-large-4-0`† | 0/1 · 1/1 | **1/1 · 1/1** | 12,666 / 10,270 | **1,331 / 664** | 1.000 | **1.000** | **15.47 倍** |
| **合计（67 组配对试验）** | **55.2% · 79.1%** | **67.2% · 95.5%** | **395,846 / 294,661** | **171,788 / 84,551** | **0.768** | **0.944** | **3.49 倍** |

*\*在随后 v0.2+ 的保边倒角修复之后，`claude-haiku-5.5` 提升到 **6/6（100%）Pass@1**（10,920 个 API token），且所有 4 个重新测试的模型都达到了 **24/24（100%）Pass@2**（平均 IoU `0.980`）。*  
*†在上游提供方返回 HTTP 400 之前完成了 1 组配对任务（`flange_plate`：Forma 单次生成对 `bpy` 三轮生成）。*

### 2. 推理强度扩展（`claude-haiku-5.5`、`gpt-6.2-sol`、`gemini-4-hydrogen`、`qwen4-max`）

| 推理档位 | 配对任务数 | `bpy` Pass@3 | **Forma Pass@3** | `bpy` API / 成本 | **Forma API / 成本** | `bpy` IoU | **Forma IoU** | 成本降幅 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **`none`** | 12 | 83.3% | **91.7%** | 53,812 / \$0.100 | **22,453 / \$0.012** | 0.792 | **0.925** | **8.57 倍** |
| **`low`** | 24 | 83.3% | **100.0%** | 117,688 / \$0.402 | **54,603 / \$0.132** | 0.811 | **0.976** | **3.05 倍** |
| **`medium`** | 24 | 83.3% | **100.0%** | 178,275 / \$0.693 | **56,488 / \$0.202** | 0.834 | **0.975** | **3.44 倍** |
| **`high`** | 24 | 83.3% | **95.8%** | 269,423 / \$1.285 | **80,107 / \$0.326** | 0.864 | **0.941** | **3.95 倍** |

### 3. 完整 12 任务套件汇总（4 个模型家族，144 次试验）

| 指标 | 原版 Blender 5.3（`bpy`） | **Forma（`Forma-Pipe`）** | 增益 |
|---|---:|---:|---:|
| **Pass@1 / Pass@3** | 68.8% / 85.4% | **81.2% / 97.9%** | **+12.5 个百分点** |
| **代码 token 中位数（`o200k`）** | 644 | **115** | **短 5.60 倍** |
| **平均体积 IoU** | 0.8421 | **0.9814** | **+0.1393** |
| **全部 12 个标准网格（构建 + `.glb`）** | 约 15,600 ms | **总计 61.2 ms（每个网格 5.1 ms）** | **12/12 `WT=ok NM=0`** |
| **模糊测试与确定性** | 无 | **11,000 次操作耗时 `2.46 s`（每次 0.22 ms）** | **0 次 panic · 0 个 NaN · `.glb` 字节完全一致** |

### 4. 智能体工作流与 100 场景多样性压力矩阵（原生版 + WASM + `trimesh`）

在**100 个多样的 3D 模型与装配体**上完成验证，涵盖 `um`/`mm`/`cm`/`in`/`m`/`ft` 各种尺度、1 至 30 个部件、7 种导出格式与 7 种渲染视图（[`bench/stress_matrix_100.py`](bench/stress_matrix_100.py)）：

| 指标 | 基线（`main`） | **优化后** | 增益 |
|---|---:|---:|---:|
| **通过率与跨 ISA 对等性（原生版 = WASM = `trimesh`）** | 无 | **100 / 100 通过** | `0` 次失败，`WT=ok NM=0` |
| **MCP 工具轮次中位数（100 个场景）** | 6.0 | **1.0** | **少 5.0 倍**（融合式 `eval(out=[])`） |
| **MCP 响应 token 总数（100 个场景）** | 172,711 | **82,510** | **-52.2%** |
| **大型场景（部件数 `>=10`，token 中位数）** | 5,531 | **1,922** | **-64.9%** |
| **增量编辑（增量优先的 `observe()`，中位数）** | 609 tok | **166 tok** | **-77.8%** |
| **单部件 `inspect(part=...)`（中位数）** | 637 tok | **110 tok** | **-82.4%** |
| **8 模型 CSG 内核套件（`perf_bench`，5 次运行取中位）** | 24.11 ms | **15.25 ms** | **快 1.58 倍**（`subdiv_mug` **快 2.45 倍**） |
| **512×512 四视图影棚渲染（`render_512px`）** | 4.67 ms | **2.81 ms** | **快 1.66 倍**（**-39.8%**） |
| **A 层 `forma lint`（28 模型 Track D 套件）** | 无 | **0% 误报率 · 100% 召回率** | 干净的 `--critique` 上**额外 0 个 token** |

完整日志与方法论：[`docs/EXTENDED_BENCHMARK_REPORT.md`](docs/EXTENDED_BENCHMARK_REPORT.md) · [`docs/VERIFICATION_REPORT.md`](docs/VERIFICATION_REPORT.md) · [`bench/results/stress_matrix_100.json`](bench/results/stress_matrix_100.json)。

---

## 贡献与路线图

欢迎贡献！从这里开始：

- **贡献者指南：** [`CONTRIBUTING.md`](CONTRIBUTING.md)：构建与测试命令、crate 结构、不可妥协的二进制体积/token/流形预算，以及设计评审流程。
- **公开路线图：** [`ROADMAP.md`](ROADMAP.md)：当前已可用能力、计划中的核心改进、可选启用的零膨胀插件，以及配套应用的边界。
- **蓝图与 RFC：** [`contribute/`](contribute/README.md)：[`forma-print`](contribute/forma-print.md)（3D 打印 DFM 与多色 `.3mf`）、[`forma-ue`](contribute/forma-ue.md)（UE5 / OpenUSD）、[`craftsmanship`](contribute/craftsmanship.md) 和 [`retopo`](contribute/retopo.md) 的详细规格。

---

## 许可证

GNU General Public License v3.0 或更高版本（`GPL-3.0-or-later`），详见 [`LICENSE`](LICENSE)。
