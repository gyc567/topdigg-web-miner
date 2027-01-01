---
name: bob
description: 使用 Bob（一个无界面的建模器与 path tracer）建模 3D 零件和场景。可从一段简短的脚本生成用于打印的实体零件、供 three.js 或 Blender 使用的 GLB 模型，或渲染出的产品图。
---

# Modeling with Bob

先运行 `bob spec`：其中包含语法、形状、操作、材质、灯光、常见陷阱和一个示例。
仅在需要时再阅读 `bob spec materials`、`scene`、`anim`、`rig`（骨架、姿态、会动的角色）、
`sculta`（齿轮、螺纹、文本、放样、变形、复制）或 `cli`。通过
MCP 时，同样的步骤对应工具 `spec`、`eval`、`render`（它会给你显示 PNG）和 `inspect`。

## 循环（The loop）

1. 编写脚本（`s.pipe`）。
2. `bob eval s.pipe`（耗时以毫秒计）：每个零件输出一行。`WT=ok` 表示 watertight（水密），
   `WT=NO` 表示在 `open_at` 附近有泄漏；`pieces` 显示它不是一体时的件数，`g` 表示它有
   贯穿孔（一个带把手的杯子有 1 个）。警告会指出可能出错的地方，例如没有切中的切除、
   几乎相接的零件，或被 hold 了两次的零件。（`--json` 给程序提供同样的信息。）
3. 不断修复，直到每个零件都是 watertight 的、件数与你预期的相同，并且没有任何警告。
   通过各个 box 检查尺寸与接触情况（当两者的 z 值相等时，杯子就立在桌面上）：无需渲染。
   报错会给出行号和列号：只修复那一个地方。
4. 看一眼：`bob eval -q --preview --render s.png s.pipe`（400 px，8 次采样）。
5. 最终：`bob eval -q --render s.png --out s.glb s.pipe`。`--out` 会写出最后一个零件
   （如果零件中有绑定到骨架的部件，就写出全部这类部件），并用一条警告指出其余部分；
   要输出每个零件，请加上 `--scene`，同时带上灯光和相机。`-q` 会省略报告。

一个零件只有一种材质：把颜色不同的部件保持为彼此独立的零件。

要输出多个模型，或同一个模型的多个尺寸，用一次调用即可：`bob eval --out-dir out a.pipe b.pipe`，
或 `--variant w=0.8 --variant 'w=1.6;top="steel"'`，它们会替换脚本顶层的 `w = ...`
（MCP 中为 `scripts`、`sets` 和 `out_dir`）。参见 `bob spec cli` 的末尾。

## 再看一个例子（One more example）

```
vase = revolve(spline([(0,0), (0.05,0), (0.09,0.06), (0.06,0.18), (0.035,0.24), (0.045,0.28)], 8), segs=64)
  | shell(0.003) | smooth() | mat("ceramic", color=(0.485,0.626,0.798))
lawn = box(40, 40, 0.1, z0=-0.1) | mat(color="#89b36c", roughness=1)
world(physical=2, sun=(-0.5,-1,0.35))
render(size=(800,800), spp=64)
```

## 提示（Tips）

- 颜色采用 sRGB，与 CSS 相同。灯光的 `power` 单位是瓦，并随距离衰减：小型零件旁半米处的
  面光源约 10 W，2 到 3 米处照亮一张桌子需 300 W，室外则用 `world(sun=...)`。
  使用 `light(at=[p1, p2, ...])` 时，每盏灯都会得到完整的 `power`。
- 任何圆形的东西都用 `revolve`（花瓶、棋子、瓶子）。`tube(path, [r0, r1])` 沿路径逐渐变径
  （壶嘴、桌腿）。`subsurf(n)` 把粗糙的控制网格变光滑。
- `at=` 接受一组点，因此一次 `cut` 就能钻出整套螺栓孔阵列。
- `thread` 从 z=0 开始，而不是居中：用 `align_z0(z)` 把它对齐到螺栓头上，稍微重叠一点，
  然后 `add`。同一模数的两个齿轮在 `module * (z1 + z2) / 2` 处啮合；当 `z2` 为偶数时，
  第二个齿轮要转 `180 / z2` 度。
- 树木、角色、水面、游戏引擎用的节点组、动态效果或写实的室外渲染：请先阅读本目录下的
  `scenes.md`。
- three.js 和 Blender 可直接读取 GLB（Y 轴向上）。`tools/blender/bob_import.py` 可导入一个
  `--scene` GLB，或导入一个 `.pipe`，并把 Bob 的着色器重建为节点材质。
