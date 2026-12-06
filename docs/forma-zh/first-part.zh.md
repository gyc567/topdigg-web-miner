# 构建你的第一个水密 3D 部件

> 原文：docs/tutorials/first-part.md ｜ 译自英文原文，仅供中文读者参考，权威版本以英文原文为准

在本教程中，你将使用 `forma-3d` WASM CLI 从零开始创建一个严格水密的安装支架，验证其流形几何，渲染一张四视图预览 PNG 和一张三视图 SVG 工程蓝图，并导出适合网页使用的 `.glb` 文件与毫米级精度的 `.3mf` 文件，用于 3D 打印。

## 前置条件

- Node.js `18.0.0` 或更高版本（`node --version`）。
- 一个工作目录为空的终端。不需要 Rust 工具链、GPU 或 Blender 安装。

为本次演练创建一个干净的文件夹：

```bash
mkdir forma-first-part && cd forma-first-part
```

确认 `npx forma-3d` 能正常运行：

```bash
npx -y forma-3d --version
```

你应该看到 `forma 0.4.5`。

## 第 1 步：创建并验证一块底板

从一个最小的 `Forma-Pipe` 脚本开始，它定义一块尺寸为 `4 x 2 x 0.4` 单位、以原点为中心的矩形板：

```bash
cat > bracket.forma <<'EOF'
bracket = box(4, 2, 0.4)
EOF
```

用 `forma-3d eval` 对脚本求值：

```bash
npx forma-3d eval bracket.forma
```

Forma 默认开启严格流形检查，并打印一条紧凑的观察结果：

```text
OK [7.81ms] parts=1
- bracket: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=3.200 bbox=[-2.00,-1.00,-0.20]..[2.00,1.00,0.20] size=[4.00,2.00,0.40]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
diff: +bracket (vol=3.200)
```

注意这一行中的四个字段：

- `WT=ok`：网格是水密的（闭合实体，零孔洞）。
- `NM=0`：非流形边为零。
- `B=0`：开放边界边为零。
- `tags`：Forma 自动为每个语义面打上了标签（`top`、`bottom`、`front`、`back`、`left`、`right`）。

## 第 2 步：切孔、给竖直棱边倒角并查看截面

现在用管道阶段（`|`）扩展 `bracket.forma`：钻出中心通孔（`r = 0.5`），用 `at=[...]` 坐标列表钻出四个角上的安装孔（`r = 0.2`），给竖直棱边倒角，指定一种拉丝板岩 PBR 材质，并测量 `z = 0` 处的截面：

```bash
cat > bracket.forma <<'EOF'
bracket = box(4, 2, 0.4)
  | cut(cyl(0.5, 1.0))
  | cut(cyl(0.2, 1.0), at=[(-1.4, -0.5, 0), (-1.4, 0.5, 0), (1.4, -0.5, 0), (1.4, 0.5, 0)])
  | bevel(vertical, 0.12)
  | mat("anodized_slate", color=(0.35, 0.48, 0.62), metallic=0.85, roughness=0.3)
section(bracket, 0.0)
EOF
```

运行 `eval`，并用一条命令同时输出 `.glb` 网格、四视图着色 PNG 预览和三视图正交 SVG 图纸：

```bash
npx forma-3d eval bracket.forma \
  --out bracket.glb \
  --render bracket.png \
  --draw bracket.svg
```

Forma 会校验得到的实体，并打印更新后的不变量以及截面查询结果：

```text
OK [189.23ms] parts=1
- bracket: V=336 F=520 WT=ok NM=0 B=0 g=5 vol=2.677 bbox=[-2.00,-1.00,-0.20]..[2.00,1.00,0.20] size=[4.00,2.00,0.40]
  tags: bevel(520) bottom(176) hole(160) side(8) top(176)
diff: +bracket (vol=2.677)
query: section(part, z=0.000): loops=6 area=6.6914 perim=19.8738 xy=[-2.000,-1.000]..[2.000,1.000] size=[4.000,2.000]
```

确认刚才发生了什么：

- 亏格从 `g=0` 增加到了 `g=5`，因为支架现在有五个通孔（一个中心孔加四个角孔）。
- `section(bracket, 0.0)` 报告 `loops=6`（一条外轮廓加五条内孔边界）以及精确的截面面积 `6.6914`。
- `WT=ok NM=0 B=0` 证明布尔运算与倒角产生了一个干净的实体。

验证三个输出文件都存在于磁盘上：

```bash
ls -lh bracket.glb bracket.png bracket.svg
```

打开 `bracket.png` 查看四视图预览（等轴测、前、右、顶），打开 `bracket.svg` 查看带尺寸标注的正交蓝图。

## 第 3 步：导出毫米级精度的 3MF 文件用于 3D 打印

默认情况下，Forma 的坐标单位是米。当你为切片器编写实体零件时，请在脚本顶部声明 `units("mm")`，并直接以毫米为单位书写尺寸：

```bash
cat > bracket-mm.forma <<'EOF'
units("mm")
bracket = box(80, 40, 8)
  | cut(cyl(10, 20))
  | cut(cyl(3.2, 20), at=[(-30, -12, 0), (-30, 12, 0), (30, -12, 0), (30, 12, 0)])
  | bevel(vertical, 2.5)
EOF
```

求值并直接导出为 `.3mf`：

```bash
npx forma-3d eval bracket-mm.forma --out bracket-mm.3mf
```

Forma 会在头部确认 `unit=mm`，并在 `.3mf` 包内部嵌入 `unit="millimeter"`：

```text
OK [65.88ms] parts=1 unit=mm
- bracket: V=336 F=520 WT=ok NM=0 B=0 g=5 vol=21980.009 bbox=[-40.00,-20.00,-4.00]..[40.00,20.00,4.00] size=[80.00,40.00,8.00]
  tags: bevel(520) bottom(176) hole(160) side(8) top(176)
diff: +bracket (vol=21980.009)
```

## 你取得了什么

你仅用 `npx forma-3d` 就创建了一个经过验证、严格水密、带五个通孔与倒角棱边的 3D 部件，从数学上检查了它的截面，渲染出四视图 PNG 与 SVG 蓝图，并导出了 `.glb` 与毫米级 `.3mf` 交付物。

## 下一步

- 通过 MCP 把你的编码智能体连接到 Forma：[如何连接 AI 智能体](../how-to/connect-ai-agents.md)。
- 把 Forma 嵌入 Node.js、Cloudflare Workers、Edge 或浏览器：[如何嵌入 forma-3d](../how-to/embed-wasm-js.md)。
- 了解 Forma 的事务式回滚与不变量机制：[解释：架构](../explanation/architecture.md)。
