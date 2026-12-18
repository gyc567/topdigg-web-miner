# agy 评审命令

本仓库中唯一一条被刻意排除在技能之外的命令行，以及原因。返回 [README](../README.md)。

## 为什么它不在技能里

`skills/100x/references/apps.md` 记录了评审在各应用中如何启动，`100x ref apps` 会把它打印出来，因此 `100x-setup` 可以逐字写出那条命令。Antigravity CLI 是例外。其 1.4.5 版本唯一遵守的写入规则是 `write_file(*)`，也就是该账户能写的所有文件，而它的命令规则并没有收窄 shell。技能是代理会阅读并可能据以行动的页面，所以技能只点明这个风险并指向这里，而不是印出一条授予所有文件的命令。

## 各次运行所测得的情况

在 macOS 上针对 `agy` 1.4.5 运行，参数取自 `agy --help`。

- 没有一条按路径限定的写入规则被遵守。`write_file(<absolute path>)`——该应用文档中用于其自身访问授权的形式——对文件、文件夹、带尾斜杠的文件夹及其下的 `**` 都被拒绝，`.100x/**` 和 `**` 同样被拒绝。
- 命令规则并没有收窄 shell。只允许 `command(git diff)` 时，评审仍运行了 `git log`、`git status` 和 `ls /`。有一条 `deny` 规则确实生效了：被拒绝的文件保持不变，而 `write_file(*)` 仍然被允许。
- `--mode plan` 拒绝写入，所以一个必须写出自己发现文件的评审不能用它，而在所检查的运行中 `--sandbox` 也没有阻止那次写入。

所以以这种方式启动的评审是以所有者的权限运行的，并且可以运行允许列表中未列出的命令。当其中某个应用能在该账户上操作时，请用 `claude`、`codex` 或 `gemini` 作为评审。

## 那条命令

在所有者自己写的项目上运行它，在一个可以丢弃的检出目录里运行；当项目是别人写的时，则要放在容器里或一台不存放任何凭据的机器上运行。它不是沙箱。

```sh
agy -p "$X100_TASK" ${X100_MODEL:+--model "$X100_MODEL"} ${X100_EFFORT:+--effort "$X100_EFFORT"} --mode accept-edits --settings "{\"permissions\":{\"allow\":[\"write_file(*)\",\"command(git status)\",\"command(git diff)\",\"command(git log)\",\"command(npm test)\",\"command(npm run build)\",\"command(npm run lint)\",\"command(100x shots)\",\"command(100x text lint)\"]}}"
```

手动写进去，一次即可：

```sh
100x config set review.command '<the line above>' --global
100x config role review --model gemini-4-neon --option effort=high --global
```

当你同时设置思考强度时，模型要按家族 id 来设置。像 `agy models` 列出的那种带级别的 id，与同一次运行中的 `--effort` 会让应用直接拒绝：`--model gemini-4-hydrogen-high conflicts with --effort=low`。

每周额度是同一账户上的备用评审无法挽救一次运行的又一个原因。额度用尽时，`agy` 会在读取任务之前以 3 退出，而 `100x review-run --fallback` 会在同一账户上用备用模型重跑同一条命令，所以备用模型会以同样的方式失败。要在额度用尽时仍能存活的备用评审，必须是另一个应用的命令，在运行之前就设置好 `review.command`。

还没有人通过这条命令跑完过一次完整评审。
