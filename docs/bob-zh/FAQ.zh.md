# FAQ

关于 Bob 的简明解答。语言说明见 `bob spec`（`bob spec all` 列出全部主题）。安装配置见
[README](../README.md) 和 [MCP 说明](../tools/mcp/README.md)。

## 如何安装 Bob 并连接到 Claude、Codex、Cursor 或 MCP 客户端？（How do I install Bob and connect it to Claude, Codex, Cursor, or an MCP client?）

把下面这段内容粘贴给带 shell 的编程 agent（Claude Code、Codex、Cursor 或类似工具）：

```
Install Bob from github.com/bndrwe/bob by running its installer: tools/install.sh on Linux or
macOS, tools/install.ps1 in PowerShell on Windows. Then run `bob spec` to learn the language.
```

或者你也可以自行安装：

```sh
# Linux or macOS
curl -fsSL https://raw.githubusercontent.com/bndrwe/bob/main/tools/install.sh | sh
```

```powershell
# Windows
irm https://raw.githubusercontent.com/bndrwe/bob/main/tools/install.ps1 | iex
```

安装脚本会把 `bob` 放到 `~/.local/bin`（Windows 上是 `%USERPROFILE%\.local\bin`），并把
`skills/bob/SKILL.md` 保存为 Claude Code skill，同时把 `bob-mcp.py` 放到 `bob` 旁边。它们会打印
Claude Code 的 MCP 配置行；不会修改任何客户端的配置。

Claude Code:

```sh
claude mcp add -s user bob -- python3 ~/.local/bin/bob-mcp.py
```

在 Windows 上：`claude mcp add -s user bob -- py -3 %USERPROFILE%\.local\bin\bob-mcp.py`。

Claude Desktop、Cursor 和其他 MCP 应用使用同一个 `mcpServers` 配置块。必须使用完整路径。
详见：[tools/mcp/README.md](../tools/mcp/README.md)。

Codex 和其他 shell agent 可以直接运行 `bob`。安装完成后，`bob spec` 就是语言说明，
`bob eval --json scene.pipe` 则是检查命令。

## 我或我的 agent 编辑脚本时，能看到模型随之变化吗？（Can I watch the model change while I or my agent edit the script?）

可以，在任何系统上都可以：`bob-live scene.pipe` 会在实时窗口中以 3D 方式打开它，并在每次
保存时更新，脚本错误会叠加显示在最后一个正常模型之上。`bob-live scene.pipe --lan` 还会打印
一个链接和二维码，供同一网络内的手机或平板访问。agent 可以用 MCP 工具
`live_preview` 打开它。详见：[tools/live/README.md](../tools/live/README.md)。

## Bob 能制作视频和动画吗？（Can Bob make video and animation?）

是的。`render(frames=48, fps=24)` 会为每一帧重新运行脚本，并设置 `t`（秒）、`frame`、
`frames` 和 `fps`，因此 `| rot(0, 0, 90 * t)` 可以让一个零件旋转，而
`camera((5*sin(radians(a)), -5*cos(radians(a)), 2), (0,0,1))` 可以让相机环绕。

- `--render f.png` 在帧数超过一帧时会写出 `f_0000.png`、`f_0001.png`、……
- `--render clip.gif` 写出循环播放的 GIF
- `--render clip.y4m` 写出 Y4M 视频（`ffmpeg -i clip.y4m clip.mp4`）

`keys()` 给出关键帧之间的取值，`follow()` 让零件或相机沿路径移动，而
`render(shutter=0.5)` 添加运动模糊。一个 GLB 包含整段动画片段：会移动、旋转或缩放的零件、
绑定到骨架的那些零件（见下一个问题）以及相机。以其他方式改变形状的零件，在其中是静止的。
STL、OBJ 和 3MF 只有第 0 帧。每一帧都是一次完整渲染；先试试 `--preview --frames 4`。
`bob spec anim` 是简明参考文档。[examples/animation.pipe](../examples/animation.pipe)
在相机绕圈的同时让摆锤摆动。

## Bob 有骨骼绑定和关节吗？（Does Bob have rigging and joints?）

是的。`skeleton("biped"|"bird"|"quadruped", size)`，或者你自己给出的一份骨骼列表；`pose()` 旋转
骨骼，`reach()` 把一只脚或一只手放到某个点上，而 `part | bind(pose)` 用自动权重让一体式的
身体弯曲。`cycle()` 内置了现成的动作（走路、奔跑、待机、跳跃、转身、挥手、攻击，以及适用于鸟的
振翅和滑翔），而 `jiggle()` 让头发、耳朵、尾巴和背带在身体之后摆动。
这样一来，GLB 就同时带有蒙皮和动画片段。`bob spec rig` 是参考文档；
[bird_flight.pipe](../examples/bird_flight.pipe) 和
[walk_cycle.pipe](../examples/walk_cycle.pipe) 是完整的示例。

## 我能在游戏里使用这些角色吗？（Can I use the characters in a game?）

是的。`clips("idle", "walk", "jump")` 把多个具名的动画片段放到同一副骨架上，存为一个 GLB；
[game_character.pipe](../examples/game_character.pipe) 中有六个。这些动画片段是原地播放的，Bob
会打印出双脚不打滑时对应的速度（单位为米每秒）。模型以米为单位，朝向 +Z，
双脚站在原点处，并保持建模时的姿势。每个顶点最多有四个权重，
它们的和为 1。

- `skeleton(..., names="humanoid")` 按照 Unity 的 humanoid、Godot 的 humanoid 配置以及
  VRM 的方式命名骨骼；`"mixamo"` 和 `"unreal"` 则使用它们各自的命名方式。

  | Bob | humanoid | mixamo（在 `mixamorig:` 之后） | unreal |
  |---|---|---|---|
  | hips, spine, chest | Hips, Spine, Chest | Hips, Spine, Spine1 | pelvis, spine_01, spine_02 |
  | neck, head | Neck, Head | Neck, Head | neck_01, head |
  | shoulder_l, arm_l | LeftShoulder, LeftUpperArm | LeftShoulder, LeftArm | clavicle_l, upperarm_l |
  | forearm_l, hand_l | LeftLowerArm, LeftHand | LeftForeArm, LeftHand | lowerarm_l, hand_l |
  | thigh_l, shin_l | LeftUpperLeg, LeftLowerLeg | LeftUpLeg, LeftLeg | thigh_l, calf_l |
  | foot_l, toes_l | LeftFoot, LeftToes | LeftFoot, LeftToeBase | foot_l, ball_l |

- `root=true` 会在地面上添加一根用于根运动的骨骼，`cycle(..., travel=true)` 会移动它。
- 标记为 `"socket"` 的骨骼不会移动任何顶点：可以把武器或包挂在它上面。
- 每两根骨骼之间都有一根辅助骨骼（`NAME_half`），用来防止肘部和膝盖塌陷。
  动画片段会移动它。来自其他程序的动画片段则不会，因此这时关节弯曲得不够平滑。
- 已在 three.js 和 Godot 4.5 中测试过，在 Godot 中名称以 `_loop` 结尾的动画片段会重复播放。
  未在 Unity 或 Unreal 中测试，因为它们需要 glTF 导入器。
- 对于会眨眼和说话的面部，给脚本为每种表情设置一个值，并为每种表情保存一份
  模型。`tools/glb_shapes.py` 会把它们合并成一个带 blendshape（变形目标）的 GLB，
  并保留骨架和动画片段：

  ```
  bob eval --scene --out face.glb face.pipe
  bob eval --scene --set blink=1 --out blink.glb face.pipe
  python3 tools/glb_shapes.py face.glb out.glb blink=blink.glb
  ```

  这个值只能移动顶点，就像 `scale(1, 0.4, 1.25 - 1.15*blink)` 中那样。如果某个值改变了顶点的
  数量，或者某个切割或 `remesh()` 依赖于它，那么这个值会被报告出来，并且不会写出任何内容。

对于你想在另一个程序里自行旋转的零件，`group("arm/hand", ["hand"],
pivot=(x,y,z))` 会命名一个层级结构，并把每个组的原点放在关节上。这样，导出的 `--scene` GLB 就带有
父级节点（`hero` > `spine` > `shoulder_l` > `elbow_l`）。
[examples/character.pipe](../examples/character.pipe) 就是这样构建的，每根骨骼对应一个零件。
`part | pivot((x, y, z))` 把某个零件的节点原点放在一个铰链上，而不会在场景中移动它；
`pivot("origin"|"center"|"base")` 为未分组的零件设置默认值。

## Bob 能制作有机形状、角色和人脸吗？（Can Bob make organic shapes, characters, and faces?）

可以，以多边形网格的形式。可用的工具：

- `spline`、`bezier`、`nurbs` 和 `resample`，用于生成平滑路径
- `loft` 穿过横截面，`sweep` 沿 3D 路径拉伸 2D 轮廓，`tube` 配合半径列表
- `revolve` 旋转一个 `(r, z)` 轮廓，`sheet` 用于布料或叶片
- `deform(bend|twist|taper|curve|lattice)` 和 `subsurf`，用于平滑粗糙的笼架
- `join`，无需布尔运算即可把重叠的部件保留为一个整体

示例中的角色就是用这些部件搭建出来的：四肢用管体和球体，躯干用旋转体
或放样体，头部用二十面体球或拼装出的头骨，眼睛用球体。
[examples/character.pipe](../examples/character.pipe) 是低多边形的；
[examples/character_real.pipe](../examples/character_real.pipe) 是一个放样出来的乙烯基玩具人偶，带有
皮肤次表面散射。没有雕刻笔刷，没有混合形状（blend-shape）面部绑定，也没有专用的
面部拓扑。

## Bob 能在 Windows 和 macOS 上运行吗？（Does Bob run on Windows and macOS?）

可以，两者各有一个自带的独立程序，不需要任何额外组件。安装器会下载该程序，并对照
发布版本的 SHA256SUMS 进行校验。

- **Linux x86-64：** 主程序，也是唯一经过验证的程序。
- **Windows：** `bob.exe`，适用于 PowerShell、cmd 和 Git Bash。如果在某台机器上无法运行，安装器
  会把 Linux 程序放进 WSL，由 `bob` 调用；`$env:BOB_WSL = '1'` 就是请求这样做。
- **macOS：** 一个用于 Apple Silicon 的程序，可用 [Metal](../tools/metal/README.md) 渲染，也可在
  处理器上渲染（`--cpu`）；另一个用于 Intel，只能在处理器上渲染。如果两者都无法运行，安装器会在已安装
  Rust 和 Xcode 命令行工具（Command Line Tools）的环境中编译 Bob，否则就在 Docker（Docker Desktop、
  OrbStack 或 Colima）中运行 Linux 程序。`BOB_NATIVE=0` 表示请求使用 Docker。在 Apple Silicon 上这会用到
  QEMU，因为 Docker 默认的 Rosetta 模拟会产生错误的倒角，并在切削时卡死（[#34](https://github.com/bndrwe/bob/issues/34)）。

Windows 和 macOS 的程序是用 rustc 编译的同一套源码
（[tools/native](../tools/native/README.md)）。它们尚未经过验证，在人们实际使用之前一直属于
实验性质。GitHub 的 Windows 机器和 Mac 会在每个发布版本时测试它们：只有当某个程序生成的模型
与 Linux 程序逐字节完全一致，并且通过其他测试时，才会被放到该版本中。另有一个面向 Apple Silicon 的
[带 Rattle 的 CPU 构建版本](../tools/macos/README.md)。

## 系统要求是什么？（What are the system requirements?）

- 一个约 1.25 MB 的程序（在 Linux 上为 1,253,449 字节），无需安装任何库，也不需要额外的数据文件。
- 在 Intel 和 AMD 平台上，需要支持 AVX2 的处理器：大约从 2013 年起。
- 建模的负载很轻。在 Bob 公布的基准测试集上（4 核机器），峰值内存
  平均为 1.91 MB，每个部件为 1.2 到 3.5 MB。
- 发布版渲染器是一个 CPU 路径追踪器（path tracer）。默认使用全部核心（`render(threads=)`
  可以覆盖这一设置，最高 256）。一张 1280×720 的静帧耗时从几秒到两三分钟不等，
  取决于场景和机器。若需全高清，使用
  `bob render --out f.png --size 1920x1080 scene.pipe`；若需 4K，使用 `--size 3840x2160` 或
  在脚本中使用 `render(size=(3840,2160))`。图像尺寸最大为 8,192×4,096 像素。
- 若要在显卡上渲染，可以使用 [`bob-gpu`](../tools/gpu/README.md)，它需要单独下载。它的检查
  已在 NVIDIA 显卡上通过；据用户报告，在 Linux 上的一块 AMD 显卡（Radeon 880M）上也通过了。Windows 上的 AMD
  以及其他型号的 AMD 显卡尚未运行过，因此 AMD 仍属实验性质。
- Linux 发布版二进制文件没有公布最低内存或操作系统版本要求。建模可以在小型
  Linux 机器上完成；大规模渲染需要为图像、BVH 和网格准备内存。macOS 的程序
  需要 macOS 13 或更高版本。
- MCP 服务端需要 Python 3.8 或更高版本（仅使用标准库）。

## 三角形数量和细节级别是怎么起作用的？（How do triangle count and level of detail work?）

`segs` 是圆形形状的细分度。圆柱、圆锥、球体、圆环和 `revolve` 默认
使用 `segs=32`；`tube` 默认为 12；`loft` 默认为 24。球体和圆环还可以用 `rings=`。更高的
`segs` 意味着更多的面。低多边形建模通常使用 `segs=6..10` 和 `icosphere(r, 1)`。

`smooth(angle=35)` 改变的是着色：比 `angle` 更锐利的边会保持折痕。它不会增加
三角形。`flat()` 关闭平滑。`subsurf(levels)` 是加密网格的操作；
每一级都会把每个面的每个角变成一个四边形（在四边形网格上每个面变成 4 个）。
`icosphere(r, subdiv)` 对球体做同样的事。

`bob eval --json` 会报告每个部件的 `faces`（多边形数量）。`--full` 会额外给出 `verts`、`tris`
和 `surface_area`。文本报告会打印 `V=`（顶点）和 `F=`（面）。对
STL 执行 `bob inspect` 统计的是三角形，因为 STL 存储的就是三角形。

## Bob 能导入 `.blend` 文件吗？OBJ 和 STL 呢？（Can Bob import `.blend` files? What about OBJ and STL?）

`load("file.obj")` 读取一个网格，STL、GLB、glTF、3MF、PLY 和 OFF 也同样如此。`import()` 是同一个调用。`yup=true` 把 Y 轴向上的文件旋转到 Bob 的 Z 轴向上的空间；GLB 则不需要这一步。`load("file.glb", part="lid")` 取文件中的一个部件，而单独一行写出的 `load("file.glb", parts=true)` 会把它们全部按各自的名称添加进来。材质的颜色和其他参数会一并带过来，贴图和动画则不会。

`.blend` 不是 Bob 能读取的网格格式。`load("file.blend")` 会以 `unsupported mesh format` 停止。STEP 同理，Bob 只能写出它。一个可选的 [STEP 检查器](STEP_INSPECTION.md) 能列出 STEP 文件中的实体，但它不会把该文件导入 Bob。

要把 Blender 场景带进 Bob，从 Blender 导出 GLB、OBJ 或 STL，然后用 `load()` 载入。要在 Blender 中打开 Bob 的成果，导出 GLB（File > Import > glTF），或者使用 [Bob 的插件](../tools/blender/README.md)。

## Bob 写出哪些导出格式？还缺哪些？（Which export formats does Bob write? What is missing?）

`--out file.glb`、`.stl`、`.obj`、`.3mf`、`.step`、`.usdz`、`.usda`、`.ply`、`.off`、`.amf`、`.dae`、`.x3d` 和 `.wrl`。GLB 携带 PBR 材质、灯光和相机；`--scene` 只是让它携带全部部件而不是最后一个。STL 用于 3D 打印。OBJ 是最朴素的网格。3MF 也用于 3D 打印：它保留每个部件的名称和基色，以及以毫米计的尺寸，该尺寸由 `units()` 换算而来（除非脚本另有说明，单位是米）。其中每个部件都必须是 watertight（封闭无漏）。STEP 面向 CAD 程序，名称、颜色、单位和规则都一样：它的面是平面，所以圆柱是一个多面的棱柱。USDZ 可以在 iPhone 或 iPad 上打开，USDA 与它一样只是文本；它们带有名称、朴素材质和以米为单位的尺寸。其余格式是给那些需要它们的程序用的。

`--out` 写出最后一个部件；当部件绑定到骨架时，则写出所有已绑定的部件，格式不限，并且会有一条警告指出它略过了哪些部件。`--scene` 写出每一个部件。

带 UV 的 OBJ 会保留这些 UV，经过切割、连接和摆姿仍然保留，进入 GLB 后也一样。对于其他任何网格，Bob 会从六个方向贴上照片纹理，所以它自己的渲染不需要 UV；`tools/glb_uv.py` 会给 GLB 加上匹配的 UV，Blender 插件则重建着色器。

[`bob-fbx`](FBX.md) 需要单独下载，它也能用 `--out file.fbx` 写出二进制 FBX：UV、内嵌贴图、层级、绑定和动画。`--shape blink=1` 会为顶层的 `blink` 参数添加一个具名的混合形状。

## 我该如何检查 manifold 或 watertight 网格以及几何质量？（How do I check manifold or watertight meshes and geometry quality?）

每一次 `bob eval` 都会检查每个部件。文本行看起来像这样：

```
- plate: F=196 WT=ok g=1 vol=2.886 bbox=[-2,-1,-0.2]..[2,1,0.2]
```

- `WT=ok` 表示 watertight（封闭）。`WT=NO` 表示有泄漏。
- 有泄漏的部件会加上 `NM`（non-manifold edges，非流形边）、`B`（boundary，开放边）以及 `open_at`，后者是其中第一条边上的一个点。
- 当一个部件不是单一连通体时会出现 `pieces`，当它身上有贯穿的孔洞时会出现 `g`（genus，亏格）（杯把是 1）。
- 三个或更多编号部件的检查结果会合成一行：`leaf_0..93`。当它们不是单纯的副本时（车削件，或其他部件），这一行以 `sizes vary` 结尾。
- `vol` 和 `bbox` 分别是体积和尺寸。

`--json` 总是包含 `watertight`、`volume` 和包围盒。有泄漏的部件还会得到 `boundary_edges`、`non_manifold_edges` 和 `open_at`（第一条坏边上的一个点）。警告会指出可能的错误：没有切中、被分开的部件、几乎相碰的部件、丢失的材质。

`bob inspect part.stl`（或 `.obj`）会对已有网格运行同样的检查。Bob 没有线框视口；上面的数字就是几何报告。`--preview --render` 是快速出图的方式。


## 一个零件可以有多种材质吗？（Can one part have more than one material?）

一个零件只有一种材质。`a | add(b)` 会保留 `a` 的材质，并警告 `b` 的材质已丢失。
`mat(faces=)` 不受支持；该材质覆盖整个零件。

把颜色不同的部件保留为彼此独立的零件：

```
body = box(1, 1, 1) | mat("steel")
cap  = cyl(0.4, 0.2, z0=1) | mat("gold")
```

随后，`--scene --out scene.glb` 会把两者都写出。`join()` 同样保留第一个网格的材质。

## Bob 如何与 Blender 配合？（How does Bob work with Blender?）

Bob 通过智能体编写的脚本完成建模、灯光、动画、路径追踪（path tracer）和导出。若要手动编辑，
可在 Blender 中打开 Bob 的 GLB：插件会重建 Bob 的程序化着色器、相机、灯光、
天空和地面。Bob 所运行、读取和写入的内容见
[兼容性（Compatibility）](../README.md#compatibility)。
