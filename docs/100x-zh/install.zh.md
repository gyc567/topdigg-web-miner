# 完整安装说明

简短版见 [README](../README.md#install)。如果你想先阅读校验和再安装单个文件，请前往[安装固定版本](#安装固定版本)。本页包含安装器的所有选项，以及它会触碰的所有文件。

100x 由两部分组成。技能（skill）是代理（agent）读取的文件夹。它们会调用一个命令行工具 `100x`，用来完成提示词做不到的事：时钟、截图、评审（judge）、各项检查以及报告。两部分都在本仓库中。你需要 Node 22 或更高版本。Playwright 可以在项目目录中找到，也可以在 `~/.100x` 中找到。如果两处都没有，`100x browsers` 会把它安装到 `~/.100x`。

共有三种进入方式。第一种会给你全部内容，也是本仓库测试所用的方式。

### 从克隆安装

克隆或下载本仓库，`cd` 进入该目录，然后运行安装器：

```bash
./scripts/install.sh --dry-run   # preview
./scripts/install.sh
```

安装器会创建符号链接、少量小文件以及存放它们的文件夹，此外什么都不做。它绝不会穿透它遇到的符号链接去写入。

- `~/.100x/`，其中 `bin/` 放 CLI 链接，`repo` 是本次检出（checkout）所在的位置，还有 `config.json`、`profile.md`，以及一份它创建内容的记录（`install.json`）。
- `~/.local/bin/100x`，这样在任何把该目录加入 PATH 的 shell 中都能使用 `100x`。
- `~/.agents/skills` 中每个技能各一个链接：`100x` 及其各模式 `100x-mockup`、`100x-wrapup`、`100x-overnight`、`100x-report`、`100x-setup`、`100x-continue`、`100x-judge`、`100x-grind`、`100x-solo`、`100x-status`、`100x-adhd` 和 `100x-bakeoff`。有 23 个应用会读取该目录。另外 50 个应用各自有自己的目录，用 `--also <id>` 链接它，例如 `--also claude` 或 `--also windsurf`。`--also all` 会链接本机上存在目录的每一个应用，当你使用多个应用时这是最省事的做法。安装器会列出它找到的应用，并打印访问它们的命令。每个应用、它的目录和调用形式见 [harnesses.md](harnesses.md)。其他任何应用都可以用 `--also-dir <folder>` 指定它读取的目录。对于只打开仓库、从不读取你的 home 目录的代理，`100x install --project` 会把技能复制到 `<dir>/.agents/skills`，而 `--project --project-apps claude` 还会把它们复制到该应用在那个目录下读取的文件夹中。
- 还有一个链接，给辅助技能 `unslop-text`。它指向 `vendor/` 中的固定副本，运行时以 `100x text` 的形式使用它。你自己创建的指向自己副本的链接会被保留，除非你传入 `--force`。传入 `--unslop-text <dir>` 可链接某个检出目录，或用 `--no-unslop` 跳过它。旧版安装链接的 `unslop-design` 会在你下次运行安装器时被移除，并恢复成你之前创建的那个链接。

随时可以再次运行它。它会对已经正确的内容报告 `unchanged`。它绝不替换真实的文件夹或文件，只有加上 `--force` 时才会替换指向别处的链接。在这个仓库里执行 `git pull` 就会更新安装，因为一切都是链接。

### 安装固定版本

每个版本只有一个文件，`100x-engineer-skill-<version>.tgz`。本页给出了当前版本的 SHA-256，因此你可以在 npm 从中运行任何东西之前先核对它。无需克隆。

- 版本：`0.1.8`
- SHA-256：`de36d8e807046b9cfa96eeb0780e8398fbc2b232a0294284952c487565afa588`

在 macOS 和 Linux 上：

```bash
curl -fsSLO https://github.com/DeadInternetStudios/100x-engineer-skill/releases/download/v0.1.8/100x-engineer-skill-0.1.8.tgz &&
echo "de36d8e807046b9cfa96eeb0780e8398fbc2b232a0294284952c487565afa588  100x-engineer-skill-0.1.8.tgz" | shasum -a 256 -c - &&
npm install -g ./100x-engineer-skill-0.1.8.tgz &&
100x install
```

校验会输出 `100x-engineer-skill-0.1.8.tgz: OK`。每一行只有在前一行成功时才会运行，因此校验和不匹配就会中断整个链条，什么都不会被安装。如果校验失败，在任一系统上都请删除该文件并重新下载。如果第二次仍失败，就不要继续运行，请开一个 issue。

在 Windows 上，使用 PowerShell：

```powershell
curl.exe -fsSLO https://github.com/DeadInternetStudios/100x-engineer-skill/releases/download/v0.1.8/100x-engineer-skill-0.1.8.tgz
if ((Get-FileHash .\100x-engineer-skill-0.1.8.tgz -Algorithm SHA256).Hash -eq 'de36d8e807046b9cfa96eeb0780e8398fbc2b232a0294284952c487565afa588') { npm install -g .\100x-engineer-skill-0.1.8.tgz; if ($LASTEXITCODE -eq 0) { 100x install } } else { Write-Error 'The checksum does not match. Nothing was installed.' }
```

安装这一行会把工具放到你的 PATH 上，技能就在包内。`100x install` 做的正是上面安装器做的事。要更新，用同样的方式安装更新的版本，并使用本页为其给出的校验和，然后再次运行 `100x install`。`npm update -g` 不会去寻找新版本，因为这个包来自文件。

发布工作流也可以把同一个文件带上来源证明（provenance）发布到 npm，但需要所有者开启该功能。在包上架 npm 之前，上面的命令就是安装方式。上架之后，`npm view 100x-engineer-skill dist.integrity` 会显示 npm 持有的哈希，而 npmjs.com 上的包页面会把来源证明链接到构建它的工作流运行和提交。若要自行检查签名，把它安装到一个空文件夹中（`npm install 100x-engineer-skill`）并在那里运行 `npm audit signatures`；该命令不会检查全局安装。

100x 之后下载的东西也是固定的。`100x browsers` 安装 Playwright 1.65.1，`100x helper setup` 安装 `@cursor/sdk` 1.4.2。该工具为两者的每个包都持有确切版本号和 npm 完整性哈希（SHA-512）：Playwright 和 playwright-core，以及该 SDK 及其依赖、它的 zod peer 依赖和你所在机器对应的平台包。它按确切名称向 npm 逐个请求，因此 SDK 发布的版本范围无法选中更新的版本。它在关闭包脚本的情况下安装（`--ignore-scripts`），所以安装期间不会运行包中的任何东西，并在之后立即校验每一个哈希。只有在全部通过后，它才会运行浏览器下载或辅助工具。出现不匹配时，它会把该包从 `node_modules`、从该前缀的 `package.json` 以及两个 lockfile 中删除，这样之后的安装就无法把它带回来，并停止执行。浏览器构建版本就是 Playwright 版本所指定的那个。

### 查看版本是在哪里构建的

校验和说明这个文件就是本页所指的那个文件，但不说明是谁构建的。由[发布工作流](../.github/workflows/release.yml)构建的版本还附带一份已签名的构建来源证明（attestation），由 GitHub 的 `actions/attest-build-provenance` 为该文件及 `SHA256SUMS` 生成。它记录了是哪个工作流、在哪个仓库、从哪个提交构建了该文件。使用 GitHub CLI：

```bash
gh attestation verify 100x-engineer-skill-<version>.tgz \
  --repo DeadInternetStudios/100x-engineer-skill \
  --signer-workflow DeadInternetStudios/100x-engineer-skill/.github/workflows/release.yml
```

它会报告文件来自哪里，当没有匹配的证明时会以错误退出。被你改过的文件，或由另一个仓库、另一个工作流构建的文件，都不会匹配。提交信息就在证明中：加上 `--format json` 可以读取完整的验证结果。

自 0.1.4 起，发布中还会把证明保存为一个文件，`100x-engineer-skill-<version>.intoto.jsonl`。把它下载到 tarball 旁边，下面的命令就会用它核对该文件，同时仍然要求该证明由发布工作流生成。

```bash
gh attestation verify 100x-engineer-skill-<version>.tgz \
  --repo DeadInternetStudios/100x-engineer-skill \
  --signer-workflow DeadInternetStudios/100x-engineer-skill/.github/workflows/release.yml \
  --bundle 100x-engineer-skill-<version>.intoto.jsonl
```

0.1.4 的那个文件是在该版本发布之后才加入的。它就是工作流构建该版本时生成的证明，可用 `gh attestation download` 获取。

它能证明的是：这个文件由该工作流从该提交构建而成。它不能证明的是：该提交上的代码是安全的或经过审查的。这与其他任何版本所做的来源声明完全相同，而且代码是公开的，你可以自行阅读。手工构建的版本没有这些。这适用于截至并包括 0.1.3 在内的所有版本，对这些版本上面的命令会失败，通常是 HTTP 404 错误。请改用上面的校验和。

工作流使用 `npm pack` 构建，并拒绝发布 SHA-256 与本页所列不一致的文件。[SECURITY.md](../SECURITY.md) 说明检查了什么、没检查什么。

### 从包的副本建立链接

安装器会把技能和 `100x` 命令链接到它运行所在的目录。从克隆安装或执行 `npm install -g` 之后，该目录会保留下来。但启动器（launcher）的缓存不会。`npx` 会把包解包到 npm 的缓存（`<npm cache>/_npx/<hash>/node_modules/<package>`）中仅供一次运行使用，而 `rm -rf ~/.npm` 或清理类应用会把它清空，因此指向其中的链接会指向空处。当安装器发现自己是从那里运行时，它会把包复制到 `~/.100x/pkg`（如果你设置了 `X100_HOME`，则在其内部），并从那里建立链接。技能、`100x` 命令和 `100x doctor` 都读取该副本，即使 npm 缓存消失后它们仍能工作。

安装器会自动检测 `npx`。`pnpm dlx` 从 pnpm 自己的 store 运行代码，其路径看不出是缓存（实测如此），因此需要 `--copy`，`bunx` 和 `yarn dlx` 同理。`--copy` 从克隆安装时也一样生效，此时技能链接到包的副本而不是克隆本身。本页并不建议你通过启动器安装：上面的版本才是经过校验和核对的那一个。

该副本包含 npm 发布的全部内容（`package.json`、README、LICENSE 以及 `files` 中列出的文件夹），别无其他。它是整体替换的，因此 `pkg` 要么是旧包，要么是新包，绝不会各一半。如果复制失败，原先的安装会原样保留，并给出说明原因的消息。同时进行两次安装会互相排队等待。

要更新，请从较新的版本运行 `100x install --copy`。副本会被原地替换，而指向 `~/.100x/pkg` 的链接不会改变。用同一个包再次运行时，一切都会报告 `unchanged`。你在 `~/.100x/pkg` 内编辑过的文件会在下次更新后消失。把你自己的改动保存在 `~/.100x/config.json` 和 `~/.100x/profile.md` 中，更新不会动它们；或者从克隆安装，那份你可以编辑并 `git pull`。

要移除它，运行 `100x install --uninstall`。它会删除该副本；如果 `~/.100x` 是安装器创建的，还会删除该目录。不是安装器创建的 `pkg` 会原样保留。

由较旧的 `npx` 运行创建的安装，其链接直接指向 npm 缓存本身。`100x doctor` 会说明这一点（`npx cache`，一个警告），而 `100x install --copy --force` 会把它移到副本中。不加 `--force` 时，安装器会不动这些链接，就像对待任何指向别处的链接一样，并输出 `Not finished`。`100x install --uninstall` 也不会把指向缓存的链接还回来。

未经实测的部分：Windows、`bunx` 和 `yarn dlx` 没有实际运行过，而 `npx` 是针对离线 tarball 运行的，不是针对 npm registry。

### 在 Windows 上

同样的方式在 PowerShell、cmd 和 Git Bash 中都可用。有三处不同。

- **一个 POSIX shell。** 你为评审（judge）或原型设置的命令，例如 `review.command`，是为带 `$VARIABLES` 的 `sh` 编写的。100x 使用 Git for Windows 安装的 `sh.exe` 来运行它们。它会在 PATH 和常见的 Git 目录中查找，`X100_SH` 可以指定另一个。Claude Code 同样需要 Git for Windows，所以你应该已经装了。
- **链接。** Windows 只允许管理员或开启了开发者模式的机器创建符号链接。安装器会先尝试创建一个，当 Windows 拒绝时，就为每个技能文件夹创建一个目录联接（junction），代理应用以同样的方式读取它们。`100x` 程序是两个小型启动器，在本次检出上运行 `node`，分别是供 cmd 和 PowerShell 使用的 `100x.cmd`，以及供 Git Bash 使用的 `100x`。安装器会说明它创建的是哪一种。`100x doctor` 把三者都算作已安装，`--uninstall` 会移除它们。`X100_NO_SYMLINK=1` 会要求即使在符号链接可用的地方也走目录联接和启动器方案。
- **文件夹。** 启动器会放到 `%USERPROFILE%\.local\bin`，在你于 Windows 设置中（搜索"环境变量"）添加之前该目录不在 PATH 上。`npm install -g` 会自行把 `100x` 放到 PATH 上。Playwright 把浏览器保存在 `%LOCALAPPDATA%\ms-playwright`。

在这个仓库里执行 `git pull` 会更新安装，因为目录联接和启动器都指向本次检出。

### 使用 skills.sh

[skills.sh](https://skills.sh) 是一个技能目录，也是一个命令行工具 `skills`，可以把它们复制进你使用的应用中。没有需要提交的东西：等人们用该工具安装后，仓库自然会被收录。

```bash
npx skills add DeadInternetStudios/100x-engineer-skill --skill '*' -g   # all thirteen skills, copied into your global skills folder (-g, or `100x install` does not see them)
npx skills add DeadInternetStudios/100x-engineer-skill --list         # what is in the repo, installing nothing
npx skills update -g                                                  # bring the copies up to date
```

`skills` 工具只安装技能，不装其他东西，所以 `100x` 工具仍须通过上述两种方式之一获得。在它之后运行 `100x install`：它会看到这些副本，报告 `present`，并且不改动它们。`100x doctor` 会说明每个副本是否包含与工具运行时所在检出相同的文件，因为为更新版本工具编写的技能可能会调用旧版本没有的命令。

每个技能在自己的文件夹中都是完整的，因此单独安装一个也不会坏掉。它通过名称引用其他技能，并打印它们与 `100x` 共享的指南 `100x ref <name>`，而 `100x validate` 会对任何指向自身文件夹之外文件的技能报错失败。`skills` 工具匿名统计安装次数。`DISABLE_TELEMETRY=1` 可以关闭该统计。
