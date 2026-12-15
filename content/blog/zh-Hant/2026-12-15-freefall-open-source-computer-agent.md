---
title: "一個晚上2810星：Skydive開源替代的真分水嶺"
date: "2026-12-15"
description: "OpenAI 把能看螢幕、能點滑鼠的電腦代理鎖進 ChatGPT Pro 訂閱後十幾個小時，GitHub 上出現了一個 MIT 協議的替代品 Freefall。本文拆解它的安全閘門設計、四種操作模式、模型無關架構與 MCP 整合，核驗了它的四個真實缺口（一天速成、ad-hoc 簽名讓權限靜默失效、Windows/Linux 客戶端不可用、行銷話術要打折），並給出可直接重現的 8 步上手教學。"
author: "瑞哥观势"
tags:
  - 開源專案
  - 電腦代理
  - AI安全
  - 智慧體
  - MCP
  - 降本增效
categories:
  - AI 工具深度解析
keywords:
  - "Freefall"
  - "OpenAI Skydive"
  - "電腦代理"
  - "安全閘門"
  - "MCP"
  - "Background 模式"
  - "本地模型"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

**結論先行：**

2026 年 12 月 14 日，OpenAI 在 ChatGPT 桌面端推出 Skydive，一個能看螢幕、能點滑鼠的電腦代理，只對 ChatGPT Pro（月費 100 美元起）和 Business Premium 開放，歐洲經濟區、英國和瑞士還只給 Business Premium。

12 月 15 日，也就是 Skydive 上線十幾個小時後，GitHub 上出現了一個叫 Freefall 的開源專案。到我寫這篇稿子的當天晚上，它已經拿到 2810 個 star、505 個 fork，一天之內漲了兩倍多。

但我更想跟你聊的不是 star 數，而是 Freefall 倉庫裡那一層**被你忽略的東西：260 行的安全閘門程式碼**。

因為電腦代理這個賽道，未來會分成兩種公司：一種把「能不能點」當護城河，另一種把「哪些不能點」當護城河。老闆你現在要做的判斷，是押哪一種。

**一個反直覺的事實**：Skydive 賣的是訂閱，Freefall 賣的是 MIT 協議。也就是說，**能用 OpenAI 模型、但不想付 100 美元月費、或者不允許螢幕出海的團隊，現在有免費替代品**。這是這個專案真正值得關注的商業含義。

**第二個反直覺的事實**：Freefall 的作者在倉庫裡寫下，它是在 Skydive 上線當晚用大約 30 分鐘做出來的，而且用的就是 Skydive 本身。這句話我沒法獨立核實，但它指向一個很實在的結論：**一旦底層模型（能看螢幕、能理解截圖）的價格降到足夠低，「把模型接到作業系統」這件事的工程門檻會塌到幾個晚上。** 護城河不在搭建速度上。

## 一、Freefall 到底是什麼：一個能聽你說話、看著螢幕、替你動手的 macOS 代理

用一句話說清架構：它把「看螢幕」和「動手」拆成兩個角色，中間加一道安全閘。

• **規劃模型（Planner）**：接收螢幕幀和你的語音，輸出一行一個的命令（click、type、press、scroll、drag），寫完一行立刻執行一行，不用等整段回覆結束。

• **決策模型（Decider）**：只回答有界的布林或選一問題，比如「這句話是對我說的嗎」「這步做完了嗎」「這個動作有風險嗎」「這個計畫還新鮮嗎」。這類問題走專門為選擇題最佳化的後端，而不是讓大模型回答。

• **安全閘（Safety Gate）**：每一條命令執行前都必須過它。允許、確認、拒絕三選一。

• **執行器（Executor）**：把命令翻譯成 macOS 事件，注入真實滑鼠鍵盤。

為什麼要拆出決策模型？既然大模型已經能看螢幕能動手，為什麼還要多養一個模型？倉庫 README 給了自己的實測：在同一張截圖上做五種類型化判斷，用 OpenAI Decisions API 是 736 毫秒，用 Responses API 等首段文字要 2619 毫秒。**作者自己標註了「單次執行，不是基準測試」**，這點我得替他說實話，但從工程角度看這個拆分方向是對的：把「快判斷」和「慢規劃」分流，比讓一個大模型包辦所有事更省延遲也更省錢。

程式碼規模我數過了：

• Python 大腦（規劃 + 決策 + 安全閘 + 執行 + 協議）：79 個檔案，14670 行
• Swift 原生 macOS 客戶端（選單列 App + 無頭客戶端 + 測試用 FixtureApp）：14720 行
• Rust 客戶端（Windows / Linux）：`clients/core` 加兩個平台 crate
• 協議：`protocol/freefall-protocol.v1.json`，JSON Schema 定義，一份協議三套實作共用，Python、Swift、Rust 各自有測試對著 schema 校驗

測試密度也不低：Python 側 47 個測試檔案、412 個測試函式，加上 Swift 和 Rust 兩套。

有意思的是作者怎麼解釋選型：**大腦用 Python，因為它要打進每個安裝包裡；Windows 和 Linux 客戶端用 Rust，因為「一個要往你電腦裡注入輸入的程式，值得用記憶體安全的語言」**。這個理由比「Rust 效能好」務實得多。

## 二、它到底比 Skydive 強在哪：四個老闆能直接感知的差別

### 1. 模型不綁定：你用哪個模型，它就當哪個模型的-transport 層

Freefall 支援的 provider 是一串 `vendor:model` 字串：

• `openai:` / `anthropic:` / `gemini:` / `openrouter:` / `gemini-live:` / `gemini-computer-use:` / `openai-realtime:`
• 本地或自託管：`ollama:` / `lmstudio:` / `vllm:` / `openai-compatible:`
• `chatgpt:`：不用 API key，走你已經登入的 Codex CLI，權限被鎖死為唯讀、臨時、只能返回一個命令列的工具

**對老闆的含義**：你可以在「敏感資料不出門」和「用最強模型」之間做切換，而不是被綁死在一個訂閱裡。用 Ollama 跑本地模型，螢幕和語音都不出你的機器。

### 2. Background 模式：它幹活，你的滑鼠不動

這是我覺得最有商業價值的一個設計。四個模式：

| 模式 | 做什麼 | 你的滑鼠 | 你碰鍵鼠時 |
|---|---|---|---|
| Dry-run | 只規劃、只顯示，絕不點擊 | 不動 | 目前命令停止 |
| Background（App 預設） | 在目標 App 內部用輔助功能操作，另一個 App 可以留在前景 | **完全不動** | 不影響你，你可以繼續幹別的 |
| Drive | 用真實滑鼠鍵盤，像人一樣操作 | 會動 | 你接管，命令停止並釋放按住的鍵 |
| Guide | 只講解、只指、只畫圈，**拒絕執行任何操作類命令** | 不動 | 不影響 |

**為什麼這一條值錢**：Skydive 是 ChatGPT 桌面端的一個功能，它要的是「你看著螢幕操作」。而 Freefall 的 Background 模式意味著**你可以在它跑批次處理的同時繼續幹自己的活**。對一個每天要在十幾個視窗之間切換的老闆，這不是體驗升級，這是能不能用的問題。

### 3. 安全不是「問模型」，是寫死在程式碼裡

這一節是本文的核心，Freefall 和競品拉開距離的地方。

倉庫裡有這麼一段自我標註，來自對比頁面：另一個開源替代品 Opensky 的安全說明寫著，敏感操作確認是「向模型請求的，不是作業系統強制執行的」。這個差別不是措辭問題，是架構問題。

Freefall 的安全閘執行順序是寫死的：

**第一步，硬拒絕規則。** 正規表示式比對危險 shell 文字：`rm -rf`、`sudo`、`mkfs`、`dd if=`、`:(){`、管線給 `sh` 的 curl、`diskutil erase`、`csrutil disable`。Windows 側另有一套：`del`、`erase`、`rmdir`、`diskpart`、`bcdedit`、`cipher /w`、`format`、`reg delete`、`vssadmin delete`、`powershell -enc`。而且它不是簡單 substring 比對，比對的是**命令位置**（考慮 `;` `|` `&` `(` 等分隔符和 shell 包裝），所以「請幫我格式化這個報告」這種正常句子不會誤傷。

還有一層細節值得說：拒絕檢查會先把 shell 混淆還原再判斷，`${IFS}` 展開成空格，反斜線跳脫還原（`s\udo` 等於 `sudo`）。**攻擊者會藏命令，安全閘不能只查字面。**

**第二步，必確認規則。** 刪檔案類組合鍵（`cmd+delete`、`cmd+shift+delete`、`cmd+option+delete`，Windows 的 `shift+forwarddelete`），以及**帶換行的輸入文字**，因為打換行等於中途按下 Enter，可能直接把訊息發出去。逆向刪除、繞過回收桶的刪除，確認；鎖定、執行、關掉 App，不確認。

**第三步，決策模型打風險分。** 只有「不可逆的高風險動作」才去問決策模型：發訊息、發郵件、刪除、購買付款、輸入憑證。按住鍵、拖曳、貼上、離開 App、一般點擊和打字，不問。

這裡有個細節做得很克制：**風險分低也不能覆蓋前兩步規則**。也就是說，就算模型說「這個刪除很安全」，硬拒絕規則依然攔得住。這是把模型放在權力結構的正確位置，模型只能加碼，不能減碼。

**第四步，物理急停。** Esc 連按兩次（1 秒內）停止一切，釋放所有按住的鍵和滑鼠按鈕。`--live` 模式下如果監聽輸入的 tap 裝不上，直接拒絕啟動。

### 4. 隱私：預設全部上傳，但它把這件事說在前面

這點必須講得誠實。**Freefall 預設把你整個螢幕推給模型**，倉庫自己寫得很清楚：

• 螢幕幀：預設整個顯示器；Private 模式只傳你指定的那個 App 的視窗，其餘部分塗黑
• 語音：按住 `Control+Space` 期間；Live 模式下持續
• 輔助功能文字：被操作的 App 的文字，**密碼和安全輸入框的值永不讀取、永不傳送**

它的做法是：第一次連的時候彈一頁說明「Freefall 執行時會把你的螢幕、你的語音和你正在用的 App 的文字發給 <provider>」，你接受一次；執行期間選單列一直顯示「Screen → OpenAI」這樣的流向。

我覺得這個設計值得單獨說一句：**大多數工具把資料流向藏進設定頁，Freefall 把它做成執行時常駐的狀態顯示。** 它不是技術選擇，這是信任設計。換句話說，你憑什麼相信一個剛開源一天的專案不會偷偷多傳一個視窗？

而且它的隱私保護是**程式碼強制**的，不是靠提示詞。有個叫 `FrameGuard` 的元件，每一幀都檢查「目標 App 視窗矩形之外有沒有亮起來的像素」，超過 0.5% 就熔斷整輪執行。**沒有已知矩形時一律不放行**（fail closed）。這是「隱私模式真的只錄了那一個 App」的硬證據，而不是一句宣傳。

還有一個容易被忽略的工程細節：錯誤訊息脫敏。倉庫裡有專門的 `redact.py`，在 provider 閘道把請求原樣回顯（`?key=xxx`、`Authorization: Bearer xxx`）時，把密鑰、token、JWT、`sk-` 開頭的字串、`AIza` 開頭的 Google key 全部換成 `[redacted]`，並且**按長度從長到短替換**，防止短前綴先被替換掉、長的尾巴露出來。

## 三、必須知道的坑：四個我不建議你現在就上生產的理由

我得潑點冷水。這專案好，但好專案不等於能進生產。

### 坑一：一天之內從零到 2810 star，程式碼成熟度不可能跟上

倉庫建立於 2026 年 12 月 15 日 00:03（UTC），到當天晚上已經有 28 個提交、94 個 open issue、505 個 fork。貢獻者 API 顯示至少有 9 個人參與，主作者提交占 12 個。

**這意味著什麼**：這個專案還沒有經過哪怕一次完整的「別人用、我不管」週期。README 裡的 Roadmap 第一條還寫著「簽名並公證的 app 下載，這樣你不用自己建置」。**也就是說現在要跑起來，你得自己 clone、自己 build、自己處理 macOS 權限。**

### 坑二：ad-hoc 簽名會讓你的系統權限靜默失效

這是 macOS 上最噁心的一類坑，Freefall 自己也踩了並給了解法。

每個 ad-hoc 建置的簽名都是新的，而 macOS 把「螢幕錄製」「輔助功能」「輸入監控」「麥克風」這四項權限綁定到簽名上。**你重新 build 一次，這些權限就悄悄失效了**，系統設定裡還顯示「已開啟」，但那是給舊建置的。

Freefall 的解法是 `make app-stable`：首次執行時在自己的 keychain 裡建立一個自簽名身分，以後每次建置都用它簽名，權限就保住了。這個身分只留在你的機器上，不是 Developer ID。從 ad-hoc 切到 stable 需要你再授權一輪。

**老闆視角**：如果你打算讓團隊用，第一件事不是教他們裝 Python，而是教他們用 `make app-stable`，否則每週都會有人來報「昨天還能用今天不行了」。

### 坑三：Windows 和 Linux 的狀態，文件自己前後不一致

這是我在核對時發現的真實矛盾，值得單獨拎出來說，因為**這類矛盾是判斷專案成熟度最直接的指標**。

• 倉庫的 `docs/llms.txt` 寫：Windows 和 Linux 是 planned，help wanted，**目前還不可用**
• 同一份倉庫的 `clients/` 目錄裡，`clients/windows` 和 `clients/linux` 兩個 Rust crate 確實存在，Linux 側有 `atspi.rs`、`display.rs`
• 但 README 寫：Windows **有一個實驗性的、未測試的 CLI**，只給貢獻者用，對應 issue #63

結論很清楚：**Windows 和 Linux 客戶端程式碼存在，但沒有經過測試，不可用。** 想在這兩個平台上用，現實的選項是看另一個開源專案 Opensky（我查了它的倉庫資料：2026 年 12 月 14 日 22:23 建立，MIT，JavaScript/Electron，460 star、64 fork，它自己在描述裡也寫著 experimental）。

**判斷**：如果你團隊在 Windows 上，這條路今天走不通。別被「跨三平台」的敘事帶走。

### 坑四：作者自己的行銷話術要打折看

倉庫裡寫「built in about 30 minutes on the night OpenAI Skydive launched, using Skydive itself」，還寫「launch post on X passed 330,000 views」「1,200+ GitHub stars and 190+ forks in its first day」。這些數字全部出自專案自己的文件，我無法獨立核實。

而且注意口徑變化：`llms.txt` 寫「第一天 1200 star」，實際到當天晚上是 2810。**同一份文件裡的數字自己都在漲**。

這不代表專案是假的，程式碼是實的、測試是真的。但**「用 Skydive 自己 30 分鐘做出替代品」這個敘事是行銷，不是技術論證**。我的讀法是：作者大概率有大量前置累積（能被 Skydive 當成工具用，說明他對這塊很熟），30 分鐘指的是「把它拼出來」的那一晚，不是從零理解這個領域的那一晚。

## 四、詳細教學：60 秒跑起來，然後按老闆的順序評估

以下命令和路徑逐字來自倉庫 README、Makefile 和 `scripts/install.sh`。

### 環境需求

• macOS 14 或更高（`sw_vers -productVersion` 檢查，低於 14 直接拒絕安裝）
• Command Line Tools（`xcode-select --install`），**不需要完整 Xcode**
• Python 3.11 或更高，或者裝 [uv](https://docs.astral.sh/uv/)
• Windows 側目前只有實驗性 CLI，不建議生產使用

### 第一步：一條命令裝好

```bash
git clone https://github.com/walidboulanouar/freefall && cd freefall
make app                      # Python 大腦裝進 .venv + 生成 Freefall.app
open app/build/Freefall.app
```

`make app` 會做三件事：建立 `.venv`（只裝精確鎖版本的依賴）、編譯 Swift App、往 `~/Library/Application Support/Freefall/brain.json` 寫一個小檔案告訴 App 大腦在哪。**不安裝系統級任何東西，也不在這一步問你要密鑰。**

如果你經常重建，用這個：

```bash
make app-stable               # 自簽名身分，權限不會因重建而失效
```

### 第二步：不想裝 App，純終端跑

```bash
make demo                     # 腳本化的假模型，dry run，不需要密鑰和網路
make doctor                   # 缺什麼、怎麼修，用人話講
```

### 第三步：先 dry-run，看清楚它要幹什麼

這一步別跳過。**dry-run 會規劃步驟並顯示它會在哪裡動手，但不點任何東西。**

```bash
export OPENROUTER_API_KEY=...
export OPENAI_API_KEY=...     # 決策模型用

freefall run --dry-run --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

它會列印命令和這些命令會產生的系統事件，**一個都不注入**。先讀一遍這些命令是不是你想要的。

### 第四步：確認無誤再開 live

```bash
freefall run --live --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

開之前它會要你確認。執行中：**Esc 連按兩次（1 秒內）停一切**，真滑鼠或鍵盤動作會暫停代理並把控制權交回你。

### 第五步：用語音

```bash
freefall run --voice --provider gemini:gemini-3.1-flash-lite              # 麥克風
freefall run --voice-file hello.wav --provider gemini:gemini-3.1-flash-lite  # 檔案
```

麥克風要裝額外依賴：`pip install -e ".[dev,voice]"`。App 裡按住 `Control+Space` 說話，鬆開即執行。

### 第六步：排錯，就用 doctor

```bash
freefall doctor
```

它會告訴你：目前缺哪些權限（並給出該開啟哪個系統設定頁面）、能看到哪些 API key 的**名字**（永遠不顯示值）、目前選中的模型和它的 key 是否可用、哪些模型能答上來。**「能看到哪些 key」只看變數名，不看值**，這個細節說明作者對密鑰處理的重視是貫穿的。

### 第七步：讓它變成你其他 AI 工具的手腳（MCP）

這條對做自動化的人價值最大。`freefall mcp` 透過 stdio 提供 MCP 服務：

```bash
claude mcp add freefall -- freefall mcp
```

Codex（`~/.codex/config.toml`）：

```toml
[mcp_servers.freefall]
command = "freefall"
args = ["mcp"]
```

Cursor（`.cursor/mcp.json`）：

```json
{ "mcpServers": { "freefall": { "command": "freefall", "args": ["mcp"] } } }
```

暴露的工具：觀察螢幕、啟動任務、查詢任務狀態、發命令、問決策模型、指一個滑鼠動作、停止、切模式。

如果要走 HTTP，必須自己產生隨機密鑰：

```bash
export FREEFALL_MCP_TOKEN=$(openssl rand -hex 32)
freefall mcp --http 127.0.0.1:8766
# 每個請求帶 Authorization: Bearer <token>
```

**注意**：HTTP 只綁 `127.0.0.1`，但**拿到 token 的人可以看到你的螢幕畫面**。只給你信任的客戶端。

### 第八步：看它自己的效能記錄

```bash
freefall replay runs/       # 上一次執行的時序表
freefall bench              # 採集延遲和 provider 延遲
```

每次動作都會記錄觀測、傳輸、推理、派送、應用回應、回饋六個時間點，寫成本地 JSONL。**這個「六個時鐘」的設計我很喜歡**：大部分 agent 工具只告訴你「慢」，它告訴你慢在哪一段。

## 五、設計哲學：作者在權衡裡放棄了什麼

這一節是我讀完程式碼後最想跟老闆說的部分。

### 放棄一：不用任何廠商 SDK

CONTRIBUTING 裡寫死了規則：**Provider 適配器直接用 httpx，遵循 `providers/base.py` 的約定（`create(model, config)`、設定 `self.timing`、錯誤裡絕不放密鑰）。**

代價是自己維護每個 provider 的串流協議適配；收益是**依賴樹小到可以逐個鎖版本**，而且換模型廠商不用改程式碼。這對一個「要打進每個安裝包」的工具是正確取捨。

### 放棄二：依賴精確鎖版本，而且每個都要解釋為什麼

`pyproject.toml` 裡不是 `>=`，全是 `==`：

```toml
"mcp==1.30.0",
"httpx==0.29.0",
"pillow==13.0.0",
"pyobjc-framework-ScreenCaptureKit==13.1; sys_platform == 'darwin'",
```

而且註解解釋了原因：MCP SDK 從 1.26.0 升到 1.30.0，是為了修掉幾個安全通告（GHSA-jpw9-pfvf-9f58 等）。

**「這個工具要往你的電腦裡注入輸入，所以依賴集是固定的、被審過的，要升級必須刻意為之」**，這是寫在註解裡的一句話。我認為這是整個倉庫最值錢的一句註解，比任何一段架構說明都值錢。

### 放棄三：Live 模式明說是 preview

README 對 Live 模式（一個即時多模態模型持續聽你說話、看螢幕、用工具操作）的定性是 preview，並且寫明「the OpenAI Realtime backend has not been run against the live API yet」。Qwen 的 realtime provider 標註為「experimental and untested：CLI 能用，App 不提供」。

**願意在自己 README 裡寫「這塊沒測過」，是判斷專案誠實度的最好指標。**

### 放棄四：把「誰在說話」的判斷交給決策模型，把「能不能做」的判斷交給硬規則

模型決定效率，規則決定安全，兩者不混。這是整個設計的骨架。

### 放棄五：模式本身就是安全機制

Guide 模式下，應用程式會**拒絕執行每一條操作類命令**。這不是靠提示詞約束，是程式碼層的拒絕。Dry-run 也是預設，命令列不加 `--live` 就不注入任何東西。

## 六、我的判斷：什麼場景該用，什麼場景別碰

那麼什麼場景該用？下面這三條都滿足，才值得動：

• 你在 macOS 上，團隊願意自己 build、自己管權限
• 有明確的、重複的、跨 App 的操作可以固化（比如每天從某個後台匯出資料到表格、反覆在幾個工具之間搬運資訊）
• 你能接受「螢幕會出網」這件事，或者你能用本地模型（Ollama / LM Studio）把它壓回本地

**別碰的場景**：

• 涉及資金操作、批次刪除、對外傳送，就算有確認，也別把決策權交給一個 30 分鐘做出來的專案的風險評分
• 你的機器上開著密碼管理器，記得用 `--exclude-app <bundle id>` 把密碼管理器排除出採集範圍
• Windows 和 Linux 使用者，客戶端不可用，別被跨平台敘事帶走
• 需要 SLA 和長期維護的生產鏈路，它今天還是 0.1.0，還沒有簽名公證的安裝包

**那麼老闆現在該做什麼？三個動作**：

• 如果你團隊裡有人已經在用 ChatGPT Pro 做桌面自動化，讓他試一次 Freefall 的 Background 模式，對比一下「模型自己看螢幕操作」和「後台 App 操作 + 你繼續幹活」這兩個體驗的差別，這直接決定這個工具能不能進你的工作流。

• 現在就該做的一件事是**給自己團隊定一條螢幕代理的規矩**：哪些 App 必須排除採集、哪些動作必須人工確認、密鑰只走環境變數不要貼進對話框。Freefall 已經把這三件事做進了程式碼，你要做的是把它變成公司的操作紀律，而不是指望工具替你把關。

• 別把 2810 star 當訊號，把那 260 行安全閘門和「依賴精確鎖版本」這兩件事當訊號。**star 是注意力，鎖版本和硬拒絕規則才是工程判斷。**

## 七、寫在最後

OpenAI 把電腦代理做成了 100 美元月費的訂閱，Freefall 用 MIT 協議把它拆成了零件。這件事說明的不是「開源贏麻了」，而是：**電腦代理的門檻正在塌陷，而安全工程才是稀缺的那一層。**

對你的公司來說，真正的機會可能不在「擁有一個代理」，而在於「把代理塞進你現有的三個工具（Claude Code、Codex、Cursor）裡，讓它們能看你的螢幕、能動手」。MCP 那條路今天就能走。

真正的風險也不在技術，在權限。**一個能看見你螢幕、還能按你說話的智慧體，權限邊界必須是公司制度，而不是工具預設值。** 這是你讀完這篇稿子最該帶走的一句。

---

Eric|瑞哥
廣東 深圳

✅前IBM架構師｜區塊鏈書《區塊鏈核心技術與應用》合著者
技術程式碼倉庫:https://github.com/gyc567
個人網站:www.topdigg.com
💼新加坡資管公司前CTO
👉公眾號「瑞哥观势」主理人
💎聚焦在:創富和守富
🎯專注老闆群體：用AI 降本增效
微信:360369487

---

**🏢 企業 AI 落地：KumoAI 企業知識庫定製化開發**

我把企業 AI 的落地做成了自己的產品：**KumoAI 企業級 AI 辦公中台**。

企業的知識、業務資料、客戶資料，留在自己本地，私有化部署，資料不出門。它不是一個聊天工具，而是一套隨業務規模不停進化和優化的數位員工系統：文件放進去就能被檢索、被呼叫；用得越多，AI 越懂這家公司的口徑和打法；經驗從「躺在某個人的腦子裡」變成「長在系統裡」。

官網：kumolabsai.com

---

在這個快節奏的時代，我依然相信面對面、小範圍、高濃度的連結力量。

我致力於搭建一個"去泡沫化"的老闆圈子，重點關注：

🔹 電商全域：國內直播、跨境電商與出海專案孵化

🔹 創投與產投：金融銀行資源對接、企業融資與併購

🔹 內容生態：MCN機構、達人矩陣與品牌整合

🔹 組織建設：企業核心團隊搭建、高階主管尋訪

**【我的線下局】**

不辦大會，只辦"小會"。

✅ 創業私董會：深度剖析商業難題

✅ 老闆閉門飯：連結同頻靈魂，甚至解決人生大事（高品質單身圈層）

✅ 行業沙龍：聚焦具體賽道，促成實質合作

**篩選標準：**

只歡迎有結果、有邊界感、有長期主義心態的創辦人/合夥人。

時間寶貴，只留給有價值的人。
