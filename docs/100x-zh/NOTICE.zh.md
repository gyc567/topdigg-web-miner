# 声明

100x 在 MIT License 下复用自 pstack 的理念、结构和部分措辞。本文件列出各部分内容的来源，并附上游许可证全文。

## pstack

- 来源：https://github.com/cursor/plugins/tree/main/pstack
- 固定的提交：`bf0c7cd80abdbf7fe47b634978a7d1b4071f71a7`（版本 0.15.42）
- Copyright (c) 2026 Lauren Tan

改编自 pstack。

- 决策日志的列和书写规则，来自 `show-me-your-work` 技能。参见 `skills/100x/references/decisions.md` 和 `lib/decisions.mjs`。
- 无人值守运行的骨架（先退出判定，每次迭代一行），来自 `autonomous-run` 剧本。参见 `skills/100x/references/unattended.md`。
- 路由器中的工作规则（复述目标、标注主张、绝不阻塞等待人类、动手执行而非发问），来自 `poteto-mode`。参见 `skills/100x/SKILL.md`。
- `skills/100x/references/principles.md` 中的原则摘要，压缩自各个原则技能。

未取自 pstack 的部分。委派式实现、swarm 与 arena 面板、按角色的子代理模型、拉取请求收尾。

### pstack 许可证

```
MIT License

Copyright (c) 2026 Lauren Tan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## unslop-text

它是所有者自己的项目（MIT），位于其自己的仓库中。它发布的文件夹的固定副本以技能的形式随附在 `vendor/` 中，未作修改，`companions.json` 记录了对应的提交。该固定文件夹只包含技能本身，因此不携带自己的许可证文件。该项目的 MIT License 覆盖其在此处的文件夹，正如本仓库的 MIT License 覆盖其余部分。请在其自己的仓库中修改它，然后运行 `node scripts/vendor-companions.mjs`。
