<h1>
<picture>
<source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
<img src="docs/logo.svg" alt="Bob" width="230">
</picture>
</h1>

**一个面向 AI 智能体的 3D 建模、灯光与渲染引擎。** 单个 1.25 MB 文件，无任何依赖。

> **Bob 是为 AI 智能体打造的。** 你告诉你的智能体你想要什么；它会编写一段简短的 Bob 脚本，
> 读取 Bob 回传的检查结果，修正自己的错误，然后把模型、图片或视频交给你。
> 若想手动编辑，可在 Blender 或任意 3D 工具中打开 Bob 生成的文件。

**[下载最新版本](https://github.com/bndrwe/bob/releases/latest)** 或 [一行
安装](#how-to-use-it)。如果你愿意支持 Bob 的后续开发，
[请我喝杯咖啡](https://buymeacoffee.com/bndrw88)。安装与能力相关的问题请见 [FAQ](docs/FAQ.md)。

- **小巧：** 单个 1,253,449 字节的静态二进制文件，无任何依赖。
- **快速：** 在 Bob 的 31 项基准测试集上，最高比 Blender 快 626 倍（平均快 265 倍），
  最高比 Sculta 0.5.0 快 2.8 倍（平均快 2.0 倍）（[数据与限制](#benchmarks)）。长脚本
  同样保持高速：一块带 160 道切口的平板，逐一构建仅需 0.055 秒。
- **照片级真实：** 一个带 HDRI 与物理天空的 CPU path tracer，支持真实金属、玻璃、次表面
  散射、照片纹理、景深与镜头效果。一行 `photo()`，就能把主体
  放进一间有窗光和相机镜头的房间。
- **毛发、天气与建筑：** `fur()` 能在任意部位生长毛发、草地或绒毛，`snow()`、`rain()`、
  `fog()` 和 `wind()` 填充空气，而
  `mat("windows")` 则在一整条房屋街道的玻璃后面点亮房间。
- **会动的角色：** 骨骼、行走循环、会摆动的头发与背带，以及供游戏引擎使用的、带
  命名动画片段的 GLB 文件。
- **为智能体而生：** 核心语言一屏即可读完（`bob spec`，约 1,000 个 token），并且
  每个部件都会返回紧凑的检查结果，智能体可以直接读取（封闭实体、孔洞、体积、尺寸、
  几乎相接的部件），从而自行发现并修正错误。错误信息会给出行号、列号和修复
  方法，而 `--preview` 可以在不做完整渲染的情况下检查场景。批量运行可用一次调用构建多个模型或变体；通过 MCP，构建同一个
  部件的 20 个变体时，每个模型消耗的 token 比 20 次单独调用少约 70%。既可在 shell 中使用，也可作为
  [MCP 服务器](tools/mcp/README.md)。

![Bob 与 Sculta、Blender 的对比](bench/results/figures/summary.png)

## 如何使用（How to use it）

你不需要学习 Bob，你的智能体（agent）会。

**1. 安装它。** 把下面这段粘贴给你的编程智能体（Claude Code、Codex、Cursor，或任何带 shell
的智能体）：

```
Install Bob from github.com/bndrwe/bob by running its installer: tools/install.sh on Linux or
macOS, tools/install.ps1 in PowerShell on Windows. Then run `bob spec` to learn the language.
```

它在 Linux 和云端智能体上运行，在 Windows 和 macOS 上也各有一个小程序。如果你用的是 Claude Desktop、Cursor
或其他 MCP 应用呢？安装程序还会配置好 Bob 的 [MCP 服务器](tools/mcp/README.md)，并打印出
需要添加的那一行。

**2. 用日常语言说出你想要什么。**

> 一个放在胡桃木桌上的白色陶瓷咖啡杯，窗外洒进柔和的晨光。以
> 1080p 渲染，并给我一个我能在 Blender 里打开的 GLB。

> 一个给 25 mm 管子用的墙面支架，带两个螺丝孔，输出成我可以 3D 打印的 STL。

> 围绕一盏黄铜台灯做 5 秒的镜头环绕，输出成循环播放的 GIF。

**3. 你的智能体用 Bob 来构建它。** 它会写几行 Bob 脚本并运行。Bob 会逐个构建
零件，通常只需几毫秒，并逐个汇报：它是不是封闭实体、有多少个面、
有多少个孔、它的体积和尺寸，以及两个零件是否几乎相触却并未连接。
最后一项能捕捉到只有看图才会发现的错误：

```
warning: parts "mug" and "handle" almost touch (gap 0.0055); join them with add() or move one
- mug: F=98 WT=ok vol=0.167 bbox=[-0.4,-0.4,0]..[0.4,0.4,1]
- handle: F=290 WT=ok vol=0.005 bbox=[0.41,-0.05,0.2]..[0.64,0.05,0.8]
```

智能体读懂了这个提示，装上把手，然后重新运行：

```
- mug: F=400 WT=ok g=1 vol=0.172 bbox=[-0.4,-0.4,0]..[0.62,0.4,1]
```

得到一个带有一个贯穿孔的实体零件（`g=1`，也就是把手形成的环）。然后 Bob 渲染整个场景。

**4. 拿到你的文件。** 图片为 PNG，动画为 GIF 或视频，模型为 GLB、STL、OBJ、
3MF、STEP 或 USDZ，可用于 Blender、3D 打印机、CAD、游戏引擎、iPhone 或网页。

**实时预览。** `bob-live scene.pipe` 会在 Windows、Linux 和 macOS 上用一个实时窗口打开场景，
并在每次保存时更新；
`--lan` 还能在你手机上显示（[实时预览](tools/live/README.md)）。

**5. 通过提问来修改。** “把杯子改成蓝色，把把手加粗。”智能体编辑脚本，
Bob 重新构建模型，通常远不到一秒。如果想手动编辑，就在 Blender 里打开 GLB；Bob 的插件
会一并带入它的材质、相机和灯光（[详情](#using-bobs-files-in-other-tools)）。

<details>
<summary><b>自己动手安装</b></summary>

在 Linux 或 macOS 上：

```sh
curl -fsSL https://raw.githubusercontent.com/bndrwe/bob/main/tools/install.sh | sh
```

在 Windows 上，用 PowerShell：

```powershell
irm https://raw.githubusercontent.com/bndrwe/bob/main/tools/install.ps1 | iex
```

每个系统都会得到一个属于它自己的小程序，不需要任何额外依赖，并会与发行版的
SHA256SUMS 校验核对：64 位 Linux、Windows（`bob.exe`）和 macOS，在 Apple
Silicon 上搭配 [Metal](tools/metal/README.md)。Linux 版本是唯一经过验证的。其他版本是 [同一份源码](tools/native/README.md)
用 rustc 编译，在人们真正用起来之前都算实验性。GitHub 的机器为每个
发行版构建并测试它们，而且只有那些产出的模型与 Linux 文件逐字节完全相同的程序才会发布上去。在
没有原生可运行版本的地方，安装程序就退回到 Linux 文件，Windows 上用 WSL，Mac 上用 Docker。它们
还会把 `skills/bob/SKILL.md` 保存成 Claude Code 的 skill；其他智能体的话，把它放到该智能体读取
说明文件的位置即可。

要使用显卡渲染，请添加 `bob-gpu`。它是与 `bob` 并列的独立程序

并且只需要该显卡的驱动，或者在 Linux 上使用 AMD 显卡时需要 ROCm 的 HIP 库。对于 Linux
（[Windows](tools/gpu/README.md)）：

```sh
curl -fL --create-dirs -o ~/.local/bin/bob-gpu https://github.com/bndrwe/bob/releases/download/v1.3/bob-gpu-linux-x86_64
chmod +x ~/.local/bin/bob-gpu
bob-gpu devices                             # the cards that it can use
bob-gpu render --out house.png house.pipe
```

它的检测在 NVIDIA RTX 2050、4070 和 4090 笔记本显卡上已经通过，在 Windows 11 和 WSL 中同样通过。有用户
报告说它在一张 AMD 显卡上也通过了，即 Linux 上的一张 Radeon 880M。Windows 上的 AMD 以及其他各种 AMD 显卡
尚未运行过，因此 AMD 仍处于实验阶段：`bob-gpu check` 会[尝试你的显卡](tools/gpu/README.md#try-your-card)并
写出一个供发送的文件。

对于带骨骼、动画片段和混合形状的 FBX 文件，还有一个独立的程序 `bob-fbx`。对于 Linux
（[Windows 和 macOS](docs/FBX.md)）：

```sh
curl -fL --create-dirs -o ~/.local/bin/bob-fbx https://github.com/bndrwe/bob/releases/download/v1.3/bob-fbx-linux-x86_64
chmod +x ~/.local/bin/bob-fbx
bob-fbx eval --scene --out scene.fbx scene.pipe
```

要手动下载二进制文件，可以从
[最新版本](https://github.com/bndrwe/bob/releases/latest)获取。`main` 上的每个新二进制文件都
保存在 [`dist/`](dist) 中，并自动作为版本发布。

```sh
curl -LO https://github.com/bndrwe/bob/releases/latest/download/bob-linux-x86_64
curl -LO https://github.com/bndrwe/bob/releases/latest/download/SHA256SUMS
sha256sum -c --ignore-missing SHA256SUMS && chmod +x bob-linux-x86_64
```

</details>

<details>
<summary><b>自己写脚本（Write a script yourself）</b></summary>

`plate.pipe`：

```
plate = box(4.0, 2.0, 0.4)
  | bevel(vertical, 0.3, segs=6)
  | cut(cyl(0.5, 0.6, segs=64))
  | cut(cyl(0.25, 0.6, segs=48), at=[(1.4,0.5,0),(-1.4,0.5,0),(1.4,-0.5,0),(-1.4,-0.5,0)])
  | mat("steel", metallic=1, roughness=0.3)
light("area", at=(-3,-4,5), look=(0,0,0), power=900, size=3)
camera((4.2,-5.0,3.4), (0,0,0), fov=34)
render(size=(1280,720), spp=64)
```

```sh
bob eval --json --out plate.glb --render plate.png plate.pipe
bob spec        # the language; bob spec all for every topic
```

`panel = box(1) | inset(top, 0.1, depth=-0.2)` 会以 0.1 宽的边框内凹顶面。
每个被选中的面都会有自己的边框。正的 depth 会抬高内侧面，而
省略 depth 则使其与表面齐平。通过法线选择面，可以使用 `top`、`bottom`、`left`、`right`、
`front`、`back` 或 `sides`，也可以使用 `all`。

更多场景见 [examples/](examples)。

</details>

## 功能说明（What it does）

- **建模：** 盒子、圆柱、圆锥、球体、圆环、旋转、拉伸、管体、地形、
  渐开线直齿轮和螺纹，支持沿 3D 路径扫掠、穿过横截面的放样、
  加厚的板片，以及样条曲线和贝塞尔曲线（用 `resample` 保证间距均匀）来构造有机部件，还包括弯曲、扭曲、锥化、曲线和
  晶格形变、实例化副本和 3D 文字。`join()` 在不做布尔运算的情况下合并网格（对
  树木和树叶很高效），`group("arm/hand", [...], pivot=(x,y,z))` 为带有关节
  原点的层级命名，因此角色的手臂能在 Blender 或 three.js 中绕肩转动。来自其他工具的文件用 `load()`
  加载（[格式](#compatibility)）。并集、
  差集和交集采用精确的局部布尔运算，并有 BSP
  作为后备；差集只触及大零件的少数几个面时，只重算那几个面，
  而 `cut([parts])` 或 `cut(part, at=[points])` 能正确地减去重叠工具体。倒角、抽壳、实体化、细分曲面、镜像、阵列和径向复制。
- **检查：** 每个零件都会报告水密性（watertightness）、非流形边和边界边、壳数量、
  亏格（genus）、体积和包围盒，以及漏水和多余碎片出现的位置，好让代理能看见
  自己的错误并加以修正。`--full` 还会加上顶点数、三角形数和表面积。
- **材质：** 颜色采用 sRGB，与 CSS 中一样：`(0.8, 0.1, 0.1)` 或 `"#cc2222"`。采用 Principled 风格的 BSDF（金属、粗糙度、玻璃、清漆、绒感、发光），带有
  能量守恒的粗糙金属、实测的金属边缘色调、拉丝金属（直纹、旋纹或
  放射状），用于污渍和印刷的不均匀光泽（`rough_var=`），以及用于
  瓷器、大理石和蜡的次表面散射。水和粗糙玻璃守恒能量，让阳光穿过它们照到下方的地面
  并呈现波纹。程序化着色器
  （木纹和地板条、大理石、砖块、噪声、voronoi、水波、磨损和污垢等等）
  以及照片纹理，HDR 或 PNG：可以把颜色、粗糙度、法线和凹凸贴图按其自身的
  UV 贴到已加载的 OBJ 上，贯穿差集、连接和姿态，并带入 GLB；也可以在完全没有 UV 的情况下
  贴到任意网格上（`tools/totex.py` 用于转换照片）。
- **草图和混合：** 带圆角、孔洞和偏移的平面形状（`rect2d`、`circle2d`、`fillet2d`、
  `cut2d` 等）可用来拉伸或扫掠，另有 `smooth_add`、`smooth_cut` 和 `smooth_intersect` 用于彼此
  融为一体般的形状（[sketch_hinge.pipe](examples/sketch_hinge.pipe)）。
- **脚本中的检查：** `assert clearance(lid, box) >= 0.2` 会在零件装不下时带消息中断；此外还有
  `connected`、`grounded`、`swing_clear`、`slide_clear` 以及尺寸、体积和截面。
- **UV：** `unwrap()` 把零件平铺展开以便贴上照片纹理；GLB 会带上这些 UV。
- **毛发和草：** `part | fur(length=, density=, curl=)` 在出图时生成毛束：皮毛、草、
  地毯或绒布玩偶。它们会跟随姿态，并在 `wind()` 中弯曲。GLB、STL 和 OBJ 文件不含毛束。
- **天气：** `snow()`、`rain()`（会打湿朝上的表面，并留下水洼）和 `fog()` 采用真实的尺寸和速度，
  由场景中的灯和太阳照亮，带有光晕和光束。毛发和天气在 CPU 上渲染。
- **建筑：** `mat("windows")` 把房间和灯具放到玻璃后面，`grime=` 让砖和混凝土变旧。
  [buildings.pipe](examples/buildings.pipe) 中有一个可供复制的 `building()` 函数，能把整栋房子做成彼此分离的零件。
- **照片观感：** `photo()` 设定一个带窗户的房间、一枚对准主体的镜头和胶片色调。
  木纹跟随每块木料，各份复制品略有差异，边缘略微圆滑
  （[breakfast_photo.pipe](examples/breakfast_photo.pipe)）；`round=0`、`wear=0` 和 `vary=0` 可关闭这些效果。
- **光照与渲染：** 点光源、聚光灯、圆形或矩形面光源和太阳光，一次调用即可生成成排灯光
  （`light(at=[...])`），还有 HDRI 和物理天空。带 BVH 和每个核心上都跑降噪器的路径追踪器（path tracer），
  以及景深、泛光、镜头效果和 AgX 或 ACES 色调
  映射。`--size 1920x1080` 或 `render(size=(3840,2160))`
  设置图像尺寸，总共可达 8192x4096 像素。
  `render(transparent=true)` 会写出用于合成的 RGBA PNG：没有地面或天空
  背景，而天空仍会照亮模型。还有 GPU 构建版本：[bob-gpu](tools/gpu/README.md)，是
  针对 Linux 和 Windows 上 NVIDIA 显卡的单独下载，以及针对 AMD 显卡的版本（尚属实验性，目前只在 Linux 上跑过一台）。同样是实验性的：面向 Apple Silicon 的 [Metal](tools/metal/README.md)，以及
  面向 Windows 上 NVIDIA 显卡的 [CUDA/OptiX](tools/optix/README.md)。
- **动画：** 任何东西都能动，可用关键帧、路径和运动模糊；Bob 可写出 PNG 帧、
  循环 GIF、Y4M 视频或带动画的 GLB
  （[下文](#animation)）。
- **角色：** 适用于人物、鸟类、四足动物或你自己造的形象的骨骼、姿态、保持踩稳的脚、
  自动蒙皮、预制动作（走、跑、待机、跳、挥手、振翅）以及
  会摆动的头发、耳朵和背带。GLB 带有蒙皮和一个或多个命名的动画片段（`bob spec rig`、
  [walk_cycle.pipe](examples/walk_cycle.pipe)、[game_character.pipe](examples/game_character.pipe)）。
- **导出：** 带 PBR 材质、灯光和相机的紧凑 GLB（共用同一位置和
  法线的角点共用一个顶点，网格放得下时使用 16 位索引，照片纹理路径写在
  材质的 extras 中），带绑定、动画片段和混合形状的二进制 FBX（[`bob-fbx`](docs/FBX.md)，单独下载），
  以及 STL 和 OBJ。只有相机和灯光的场景仍能导出有效的 GLB。

语言遵循 Sculta-Pipe（Sculta 以前叫 Forma），而只使用 Bob 已运行过的操作和选项的 Sculta 脚本
无需改动即可运行，颜色也不例外。
`--strict` 是默认设置；与 Sculta 一样，`--no-strict` 会构建自相交的 extrude2d 或
revolve 轮廓，只给出警告，而不会拒绝它。

## 动画（Animation）

任何东西都能动起来：`render(frames=48, fps=24)` 会为每一帧重新运行脚本，并设置 `t`
（秒）和 `frame`，因此 `| rot(0, 0, 90 * t)` 能让一个部件旋转。`--render clip.gif` 会写入一个
循环播放的 GIF，`clip.y4m` 写入一个视频（`ffmpeg -i clip.y4m clip.mp4`），`f.png` 则写入带编号的帧
（`bob spec anim`）。

## 在其他工具中使用 Bob 的文件（Using Bob's files in other tools）

- **Blender、three.js、Unity、Unreal、Godot：** 使用 GLB。它携带网格、PBR 材质、灯光
  和相机。在 Blender 中：File > Import > glTF。GLB 中经过 `unwrap()` 处理的
  部件带有 UV 坐标。Bob 在世界空间中为其他纹理做盒式投影；对于同样需要 UV 坐标的引擎，
  `python3 tools/glb_uv.py in.glb out.glb` 会用相同的盒式投影把它们加上。
  `python3 tools/glb_shapes.py` 可从同一模型的多个版本生成变形（morph targets），
  例如眨眼或微笑（[详见](docs/FAQ.md)）。
  `python3 tools/glb_merge.py in.glb out.glb` 把同一材质的各部件合并为一个网格，
  以减少游戏引擎中的绘制调用；各部件仍保留其命名节点。
- **3D 打印与切片软件：** 使用 3MF 或 STL。`bob eval --scene --out model.3mf part.pipe` 保留每个
  部件的名称和颜色，并以毫米为单位写出，因此要设置 `units("mm")`（默认单位是米）。每个
  部件都必须是 watertight 的。它不包含打印机设置或打印布局。`bob inspect --json part.stl`
  会报告文件的边界尺寸、体积和 watertight 状况。
- **CAD：** 使用 STEP。每个部件都是一个实体，带有名称、颜色和尺寸；共面的三角形属于同一个面，
  曲面侧边仍保持为分面。
- **iPhone 和 iPad、USD 工具：** 使用 USDZ 或 USDA，带名称和纯色材质，单位为米。
- **其他所有格式：** OBJ、PLY、OFF、AMF、DAE、X3D 或 WRL。
- **从一种格式转到另一种：** `bob convert part.glb part.step --from mm`。

要做一个小型、可复现的 STL 到切片软件的检查，请参阅 [3D 打印交接文档](docs/3d-printing.md)。

`--out` 只保存脚本中的最后一个部件，因为前面的部件通常只是建模步骤。绑定到骨架的部件会
一起保存。加上 `--scene` 可以保存每一个部件：

```sh
bob eval --scene --out scene.glb scene.pipe
```

一次调用处理多个模型：列出多个脚本和一个已存在的输出文件夹，并加上 `--variant`（或
`--set`）来在不编辑脚本的情况下改变某个脚本的顶层数值。每次运行打印一行 JSON，
一次失败不会中断其余运行。通过 MCP，一次 `eval` 调用接受同样的列表。

```sh
bob eval --out-dir out --variant w=0.8 --variant 'w=1.6;top="steel"' table.pipe chair.pipe
```

在场景 GLB 中，同一次 `inst` 调用产生的副本共享同一个网格和材质。每个副本都保留
自己的节点名和变换。当拉伸可能改变折痕角度，或影响非平面四边形如何被拆分
成三角形时，Bob 会单独烘焙被拉伸的副本。其他在位置和材质上相等的部件，
只存储一次法线和三角形。

程序化着色器（木纹、大理石、窗户等）在 Bob 内部计算，因此其他工具拿到的是它们的
基础颜色，而着色器的设置存放在材质的 `extras` 中。照片贴图
（`texture=`、`rough_tex=`、`bump_tex=`）也同样存放在那里，按脚本给出的路径记录。对于 Blender，
插件 `tools/blender/bob_import.py` 会把这些着色器和照片贴图重建为可编辑的节点
材质，其中包括通过 `def oak(m) = mat(m, ...)` 之类的辅助函数设置的材质，可以把它们
烘焙成图像贴图，并设置好 Bob 的相机、灯光、天空和地面。通过 Edit > Preferences > Add-ons >
Install 安装它，然后在 `--scene` GLB 或 `.pipe` 上使用 File > Import > Bob scene。
你也可以[在后台保存打包的 `.blend` 文件](tools/blender/README.md#save-an-editable-file)
并把每个部件的原点设到它的中心或底面。

## 基准测试（Benchmarks）

`bench/tasks` 中有 32 个测试零件，在一台共享的 4 核机器上每个跑 5 次。每个数字都是 31 个零件上的几何
平均值；国际象棋兵被排除在外，因为 Blender 为它编写的脚本不使用布尔运算，所以那并不是同一件
事情。每个引擎都要启动、构建零件并保存一个 GLB。

| | Bob | Sculta 0.5.0 | Blender 4.0.2 |
|---|---|---|---|
| 完整运行（启动、构建、保存 GLB） | 2.36 ms | 4.68 ms（慢 2.0 倍） | 626 ms（慢 265 倍） |
| 仅建模步骤 | 0.95 ms | 1.77 ms（慢 1.9 倍） | 29.0 ms（慢 31 倍） |
| 峰值内存 | 1.86 MB | 7.97 MB（多 4.3 倍） | 222 MB（多 120 倍） |
| 冷启动 | 0.85 ms | 1.53 ms | 413 ms |
| 程序体积 | 1.25 MB | 7.18 MB | 149 MB，另有 466 MB 的库 |
| 脚本体积（词与符号） | 70 | 70（同一脚本） | 719，加上它所需的 bpy 辅助函数 |
| 闭合实体 | 32 / 32 | 32 / 32 | 32 / 32 |

Bob 在全部 31 个零件上都比 Sculta 快（1.2 倍到 2.8 倍），并且在每个零件的完整运行上
都比 Blender 快（83 倍到 626 倍）。这台机器是共享的，因此单件的比值会带有一些噪声。这些是
Bob 自带的测试零件，体积小、构建快，因此 Blender 的启动时间在它的数字里占了主导。

同样的脚本不做任何改动，分别在 Bob 和 Sculta 0.5.0 上从启动到保存 GLB（几何平均值）：

| | Bob 快出的倍数 | 更快的情形 |
|---|---|---|
| Sculta 自带的切割测试 | 2.3 倍 | 8 / 8 |
| Sculta 的 100 个更大模型，每个最多 30 个零件 | 1.7 倍 | 90 / 100 |
| 会增长的脚本：切割、合并、球体、循环 | 2.1 倍 | 17 / 18 |

一个 400 点的轮廓倒角约需 0.01 s，一块带四个 64 边的孔和 `bevel(all)` 的板件约 0.03 s 构建完成
且边缘精确，一个 384x192 的球体带 268 处凹坑切割约需 1.1 s。
完整方法与逐零件表格：[bench/results/BLENDER.md](bench/results/BLENDER.md)。
图表：[bench/results/figures/benchmarks.pdf](bench/results/figures/benchmarks.pdf)。

运行方式：`python3 bench/compare.py` 会检查每个零件并与 Sculta 计时对比，
`python3 bench/blender_bench.py` 加上 Blender，`bench/tests.sh` 运行回归测试套件。
前置条件见 [bench/README.md](bench/README.md)。

## 兼容性（Compatibility）

- **运行于：** 64 位 Linux、Windows 以及 macOS 13 及更高版本，支持约 2013 年及以后的 Intel 和 AMD
  处理器（AVX2），以及 Apple Silicon。Windows 和 macOS 的程序是在 GitHub 的机器上构建和测试的，
  在人们实际使用之前一直属于实验性质（[详情](tools/native/README.md)）。
- **渲染于：** CPU，使用全部核心。或者使用显卡，通过 [`bob-gpu`](tools/gpu/README.md)，需要单独下载：Linux 和
  Windows 上的 NVIDIA，AMD 为实验性支持。实验性构建：
  [Apple Silicon 上的 Metal](tools/metal/README.md) 和 [Windows 上使用 NVIDIA 卡的 CUDA/OptiX](tools/optix/README.md)。
- **导入：** GLB、glTF、STL、OBJ、3MF、PLY 和 OFF，使用 `load("file.glb")`（`yup=true` 会转换那些没有声明
  Y 轴朝上的文件）。仅支持形状和纯色材质；不支持贴图和动画。
- **导出：** GLB、STL、OBJ、3MF、STEP、USDZ、USDA、PLY、OFF、AMF、DAE、X3D 和 WRL。`--draw f.svg` 会绘制
  带有隐藏线的正视图、右视图和俯视图，以及整体尺寸。
- **Sculta 脚本：** 只使用 Bob 原样运行过的操作和选项的脚本。遇到未知选项会直接报错并指明该选项，
  绝不会静默改变行为。
- **材质：** 每个零件一份。`a | add(b)` 会保留 `a` 的材质并给出警告；颜色不同的
  零件请保持为独立零件。

## 构建（Building）

Bob 使用 [Rattle](https://github.com/anthropics/rattle) 编写，这是 Anthropic 的经验证系统
语言。每个源文件都是 `.rt`。

- `src/*.rt`：建模器、布尔运算、导出器和 path tracer。只有 `cli.rt` 负责 IO；其余所有
  模块都被限制在封闭环境中。`bazel build //:bob_proved` 证明每个运算符、索引、类型转换和浮点
  运算都是安全的。当某个边界取决于输入时，`src/at.rt` 和 `src/conv.rt` 会在运行时检查并 panic，
  与 Rust 的做法一致。
- `kernel/`：带已证明契约的 Rattle，用于闭合实体检查和 GLB 容器。参见
  [kernel/README.md](kernel/README.md)。

```sh
ln -s /path/to/rattle third_party/rattle   # a checkout of anthropics/rattle, with build/rattle bootstrapped
bazel build //:bob                         # optimized, proofs skipped
bazel build //:bob_with_symbols            # with function names, for profilers
bazel build //:bob_proved                  # proves the kernel's contracts and the whole program safe
```

## 许可证（License）

MIT。请参阅 [LICENSE](LICENSE)。
