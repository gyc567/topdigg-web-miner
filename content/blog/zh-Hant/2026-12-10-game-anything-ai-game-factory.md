---
title: "AI 造遊戲的門檻不在生成，在能不能證明它按規則在跑"
date: "2026-12-10"
description: "HKUDS 開源的 Game-Anything 四天漲到 4594 星、451 fork，MIT 授權，56 個 commit，9 個貢獻者。它最值錢的是給 AI 生成的遊戲裝了一道驗收閘門：六項自動檢查，一條決定結果的規則拿掉後結果必須變，同一款遊戲人類能玩、Agent 也能訓練。本文核出全部實測數據：16 款示範遊戲、13 套風格包、31 個類型模板、6 個引擎模板、35 個工作室技能、10 個已發布 Mod，以及環境驗收常數 MIN_DIFFICULTIES 3、WINDOW_BAND [0.2,0.8]、WINDOW_SEEDS 16、TRAIN_SEEDS 12。訓練側結論更硬：貪婪即時獎勵在 64 個留出回合裡 0 勝率，表格 Q-learning 41/64（64.1%，Wilson 95% 區間 51.8 到 74.7%），隨機 2/64。六個必須提前知道的坑：環境品質靠人寫 knowledge.json、Mod 覆蓋六個商業遊戲需按不可信程式碼評估、專案只有四天歷史介面還會動、npm 與 PyPI 尚無該套件（registry 404）、8 個 issue 裡已有中文提問、AGX 平臺程式碼不在倉庫內，且 arXiv 2611.29238 是同組關聯工作而非本文專案。"
author: "瑞哥观势"
tags:
  - AI原生工具
  - 開源專案
  - 遊戲開發
  - 智慧體環境
  - 降本增效
categories:
  - 技術趨勢
keywords:
  - "Game-Anything"
  - "HKUDS Game-Anything"
  - "AI 生成遊戲"
  - "game harness"
  - "groundTruth 檢查"
  - "Agent 訓練環境"
  - "Q-learning 基線"
  - "AGX"
  - "ga CLI"
source:
  original:
    name: "瑞哥观势"
---

**結論先行：這是一個 4 天漲到 4594 星的開源專案，MIT 授權，56 個 commit，9 個貢獻者，其中作者一人提交 40 次。它最值錢的不是「AI 能做遊戲」，而是給 AI 生成的遊戲裝了一道驗收閘門：六項自動檢查，一條規則改了就必須讓結果發生變化，同一個遊戲人類能玩、Agent 也能訓練。對老闆來說，這套「先立規則，再讓 AI 幹活，最後機器驗收」的做法，比 16 款示範遊戲本身更值得抄。**

**我把它 clone 下來，把 README、harness、gamehub、eval、integrations 全部讀了一遍，還在本機真跑通了安裝、建遊戲、開預覽三步。核出來的結論和宣傳語不完全一樣，下面逐條給你。**

## 一、它到底是什麼：一個給 AI 造遊戲用的工廠

專案網址：https://github.com/HKUDS/Game-Anything ｜ 官網大廳：https://agx.cool/

HKUDS（港大資料科學實驗室）開源的 Game-Anything，定位是一套給 AI 程式設計助手用的遊戲生產 harness。倉庫描述一句話說清：

> Turn any knowledge into a game. Players and AI agents share the same rules, seeds and rewards.

翻譯成大白話：把任何你想學的東西變成一款能玩的遊戲，人和 AI 在同一套規則、同一個隨機種子、同一套獎勵函式下玩同一款遊戲。

先看幾個硬數字，都是我今天實測的，不是抄 README：

| 項目 | 實測值 | 怎麼來的 |
|---|---|---|
| 星標 / Fork | 4594 / 451 | GitHub API 即時查詢 |
| 建立時間 | 2026-12-06 | 倉庫 created_at |
| 最近推送 | 2026-12-09 | 倉庫 pushed_at |
| Commit 數 | 56 | `git rev-list --count HEAD` |
| 貢獻者 | 9 人 | contributors API |
| 主要作者提交 | 40 / 56 | `git log` 作者統計 |
| 授權 | MIT | LICENSE 檔案 |
| 示範遊戲 | 16 款 | `games/` 目錄實測 |
| 風格包 | 13 套 | 排除 `_gallery` `_pinned` `_shared` |
| 類型模板 | 31 個 | 排除 `_shared` 與建置腳本 |
| 引擎模板 | 6 個 | 3d / browser / realtime / scene / godot / unity |
| 工作室技能 | 35 個 | 36 個目錄，`ga-roles` 只有 README 無 SKILL.md |
| 已發布 Mod | 10 個 | `mod-releases/index.json` |

四個發布節點，全在 12 月 6 日到 9 日之間：12 月 6 日首版（harness + agent API + 16 款遊戲），12 月 7 日第一次社群貢獻加 `ga mod`，12 月 8 日所有遊戲加了開始 / 暫停 / 重玩，12 月 9 日 GameHub 支援 Mod 下載和「最近五次成績」。

**一個剛開源四天的專案，能拿到 4594 星，本身就是一條數據：現在最稀缺的不是遊戲創意，是能讓 AI 穩定產出可用產品的流程。**

## 二、核心思想：一條規則，兩個消費者

這個專案真正的設計核心，寫在 `harness/skills/game-anything/references/product-rules.md` 第一條：

> A real game, never a learning game.

不是教學小遊戲，是真的遊戲。規則裡明確禁止課程頁、術語彈窗、問答測驗、教育 App 介面。教學只能透過玩法、教練提示和裁判發生。

這一條決定了整個專案的形態。第二個核心是**同一個模擬同時服務兩類消費者**：

- 人：在瀏覽器裡點滑鼠、鍵盤、觸控螢幕，玩。
- Agent：透過 API 在同樣的規則、同樣的 seed、同樣的獎勵下訓練。

程式碼層面這件事很硬。16 款遊戲全部用同一套協定，遊戲在 `ga.json` 裡宣告觀測空間、動作空間、難度與 seed 劃分，然後 `reset` 開一個帶種子的任務，`step` 施加一個合法動作並回傳觀測、獎勵與回合是否結束。

同一套模擬意味著獎勵函式不能為了「好玩」而糊弄，也不能為了「好訓」而退化。

## 三、設計哲學：三條讓 AI 不許糊弄你的規矩

我讀完整個 harness 之後，提煉出三條最有老闆價值的規矩。

### 規矩一：決定結果的規則，必須留下出處和邊界

每一款遊戲目錄下都有 `design/knowledge.json`。我讀了 `games/glider` 的那份，每條規則都長這樣：

- `id`、`statement`：規則說了什麼
- `boundary` + `boundaryNote`：這條規則在什麼條件下成立，哪些是簡化
- `misconception` + `misconceptionSource`：玩家最容易搞錯的地方，以及這個誤解是實測來的還是假設的
- `source`：出處，帶連結與章節，例如滑翔機規則引用 FAA-H-8083-13B 第 3 章
- `mechanic`：這條規則在遊戲裡對應哪個機制
- `verification`：**驗證方式寫在檔案裡**，例如 `rules.js stallSpeed(bank) = 65·√(1/cos bank)`

最後這條是精髓。規則不是寫在文件裡就算數，是**必須能用程式碼指認它在哪個函式裡落地、怎麼算的**。

### 規矩二：改一條規則，結果必須變

`ga verify` 的六項檢查裡，最狠的一項叫 `groundTruth`，中文就是「真相」。它做的事是：**移除一條決定結果的規則，看結果是否改變**。如果拿掉之後遊戲輸贏不變，說明這條規則根本沒被實作。

| 六項檢查 | 它在看什麼 |
|---|---|
| Opens and plays | 能否啟動、渲染、輸入、重開，主迴圈、語言、輸入回饋 |
| A newcomer knows what to do | 新手引導、可讀文案、首屏答案、盲玩、介面版面 |
| Looks good in the chosen style | 素材、動畫、美術、場地利用、動效與角色回應 |
| Fun and fair | 勝負分布、難度、盲玩、是否存在支配性捷徑、是否覆蓋宣告的規則 |
| The domain's rules decide outcomes | 規則出處，移除決定性規則後結果是否改變 |
| Replays reliably and agents can train | 帶 seed 的重複回合、環境 API、在留出任務上相對凍結基線的提升 |

前五項管「是不是好遊戲」，第六項管「是不是能訓 Agent」。**這兩件事能用同一套自動化檢查同時覆蓋，才是這個專案最狠的地方。**

規矩三是驗收環境的參數，我直接從 `harness/cli/lib/envgate.mjs` 裡讀出來：

| 常數 | 值 | 意義 |
|---|---|---|
| `MIN_DIFFICULTIES` | 3 | 至少 3 檔難度 |
| `WINDOW_BAND` | [0.2, 0.8] | 訓練視窗內基線勝率區間 |
| `WINDOW_SEEDS` | 16 | 每個策略每個難度 16 個留出回合 |
| `TRAIN_SEEDS` | 12 | 訓練回合數 |
| `WINDOW_POLICIES` | random / greedy / informed | 三條基線策略 |

意思是：隨機策略不能太弱，貪婪策略不能太強，介於兩者之間才說明這個遊戲**既有學習空間又不是純運氣**。

## 四、老闆視角：三個判斷

**判斷一：這個專案最該抄的是「規則先行」，不是「16 款遊戲」。**

遊戲會過時，模板會過時，但「決定結果的規則要留出處、要能被程式碼指認、拿掉它結果必須變」這套東西，可以直接搬到你的數位員工系統、你的業務流程、你的風控規則上。

你要做企業 AI 落地，最難的不是讓模型生成一份看起來對的方案，是**證明這份方案真的在起作用**。這就是 `groundTruth` 的商業價值。

**判斷二：訓練資料這條線，作者已經替你走通了最難的一段。**

倉庫 `harness/agent-api/baselines/` 裡有現成的四條基線：合法隨機、貪婪即時獎勵、表格 Q-learning、LLM 轉接器，還有兩個 PPO 實作。在 `market` 這個訓練示範遊戲上，768 個訓練任務、20473 次決策之後，同一組 64 個留出 seed 的結果是這樣的：

| 凍結策略 | 勝場 | 成功率 | 95% 區間（Wilson） |
|---|---:|---:|---|
| 合法隨機 | 2/64 | 3.1% | 0.9 到 10.7% |
| 貪婪即時獎勵 | 0/64 | 0.0% | 0.0 到 5.7% |
| 表格 Q-learning | 41/64 | 64.1% | 51.8 到 74.7% |

注意第二行。**貪婪即時獎勵 0 勝率**，這不是 bug，是設計。說明在這個環境裡「只挑眼前收益最大」會輸，必須考慮跨回合的折現報酬。這條結論可以直接搬到你的業務自動化上：只最佳化當前這一步的系統，長期一定打不過會做短視取捨的系統。

README 裡那條學習曲線更能說明問題：Q-learning 在 3 次練習後贏下 0% 的未見關卡，練到 1536 次之後贏 89%，隨機策略一直卡在 3%。**從 0% 到 89%，中間只差一個「會延遲滿足」的策略。**

**判斷三：它的雙消費者模型，暴露了一個大多數團隊沒意識到的機會。**

同一套規則既讓人玩，又讓 Agent 訓。這意味著任何領域，只要規則是確定的、結果是可判定的，就能同時擁有「給人練手的沙盤」和「給 Agent 訓的環境」。

你自己的業務裡有沒有這種東西？信貸審核、客服工單、供應鏈調度、維運值班。這些都是規則明確的場景。**如果你把規則寫成 `knowledge.json` 那種結構，你順手就得到了一個能訓 Agent 的模擬器，而不是只能靠線上真實流量試錯。**

## 五、上手教學：真跑一遍

我今天在本機實測過，下面每條指令都是真跑出來的。

### 環境需求

- Node.js 20.10 以上（我這邊實測 24.19.0，PASS）
- Python 3.10 以上（跑訓練和基線才需要，純玩不用）
- 一個 AI 程式設計助手：Codex、Claude Code、WorkBuddy、Gemini CLI、Cursor、OpenCode、GitHub Copilot、nanobot 共 8 種

### 第一步：裝進你的工作區

從原始碼目錄跑安裝腳本，腳本會同時給 8 個工具各裝一份技能和說明檔案：

```sh
git clone https://github.com/HKUDS/Game-Anything.git game-anything
cd game-anything
npm install

workspace=$(mktemp -d)
bash scripts/install.sh "$workspace"
cd "$workspace"
```

安裝器預設會下載 Chromium，讓 Agent 能給自己的作品截圖並檢查。下載失敗或者你不想等，用環境變數略過：

```sh
GA_SKIP_BROWSER=1 bash scripts/install.sh "$workspace"
```

略過之後 Agent 就沒辦法截圖自查。想補回來：

```sh
npx --no-install playwright install chromium
```

### 第二步：確認裝好了

```sh
npx --no-install ga doctor
```

我這邊實測輸出（節選）：

```
Node.js: 24.19.0
Headless runtime: PASS
Playwright Chromium: 153.0.8010.12
Repository skills: 35 (/tmp/ga-install-test/node_modules/game-anything/harness/skills)
Installed skills: 35/35 (/tmp/ga-install-test/.agents/skills)
```

數字對得上：倉庫裡 36 個技能目錄，`ga-roles` 只有 README 沒有 SKILL.md，所以有效技能 35 個。**`ga doctor` 報 35 就說明裝全了，少一個目錄它會報 35/34 這類分母不等的狀況。**

### 第三步：建一個自己的遊戲

```sh
npx --no-install ga init first-game \
  --id first-game --title "First Game" \
  --template room-management
```

`--template room-management` 是那個雙語烘焙店模板，原始碼在 `harness/kits/genre-templates/room-management`。

### 第四步：開預覽

```sh
npx --no-install ga serve first-game
```

我這邊實際印出的網址是 `http://127.0.0.1:22708/game/index.html`，HTTP 狀態 200，頁面 2461 位元組，head 裡能看到 `data-pack="template-default"`。

瀏覽器開啟後可以加 `?lang=en` 或 `?lang=zh-CN` 切換語言。

### 第五步：驗收

```sh
npx --no-install ga verify first-game
```

報告會寫到 `qa/verification.json`，六項檢查逐項給結果。想看單項細節加 `--details`。想連生產紀錄和美術證據一起看用 `--profile portfolio`。

倉庫裡 `ga verify` 的選項還有：`--only controls` 只查控制流程，`--only` 可以按項挑。

### 常見錯誤

| 現象 | 原因 | 處理 |
|---|---|---|
| `Saved preview port 22708 is in use` | 連接埠被占用 | 換個連接埠，或先關掉舊行程 |
| `No supported provider credentials configured` | 美術生成沒設 provider | 不影響純程式碼美術，正常出圖走程式碼繪製路線 |
| `codex: not installed; login unknown` | 對應 CLI 沒裝或沒登入 | 裝 CLI 或換別的 host，`ga doctor` 會給每個 host 的修復提示 |
| 技能裝成 34/35 | 目錄被手動刪過 | 重跑 `install.sh` |
| Windows 上 `ga init` 報 `EPERM` | 上游已修，需要拉到最新 | 倉庫 12 月 8 日的更新裡專門修了這條 |

### 訓練部分（可選）

```sh
market=harness/agent-api/examples/market
mkdir -p .ga-tmp
out=$(mktemp -d .ga-tmp/baseline-market.XXXXXX)
model="$out/model.json"
python3 -B harness/agent-api/baselines/train.py "$market" --out "$model" --n 768 \
  --features forecast:2,aged:2,fresh:3,price:3,day:7

GA_BASELINE_MODEL="$model" node harness/cli/ga.mjs arena "$market" --split heldout --n 64 \
  --policies harness/agent-api/baselines/random-policy.py,harness/agent-api/baselines/greedy.py,harness/agent-api/baselines/q-learning.py
```

瀏覽器回放還需要 `python3 -m playwright install chromium`。

## 六、必須知道的坑

**坑一：不是所有遊戲都能訓 Agent，環境品質差距很大。**

`groundTruth` 和 `mastery` 兩項檢查就是用來篩這個的。規則實作不到位，或者難度曲線是亂的，`ga verify` 會直接不通過。**別以為裝好工具就能自動產出可訓練的環境，那一步要人寫 `knowledge.json`。**

**坑二：Mod 這塊要特別小心。**

`ga mod` 做的「持續生效增強」覆蓋了 Minecraft Java、Civilization VI、Cities: Skylines、GTA V on FiveM、Stardew Valley、Terraria 六個遊戲。倉庫的 `SECURITY.md` 寫得很清楚：**社群提交的遊戲是不可信程式碼**，所以 CI 用 `gitleaks` 掃金鑰、在斷網的 docker 容器裡跑（唯讀根檔案系統、唯讀掛載、丟棄 Linux capability、非 root 使用者）。

你自己給現有遊戲加 Mod，等於往一個已經裝在自己電腦上的程式裡塞程式碼。這條要評估，不要順手就裝。

**坑三：專案只有四天歷史，介面還在動。**

56 個 commit 裡 40 個是作者本人，9 個貢獻者裡排第二的只提交了 4 次。package 版本還停在 0.1.1。開源四天沒有破壞性變更的承諾，也沒有 API 穩定期。**現在接進生產，早晚要改。**

**坑四：npm 和 PyPI 上還沒有這個套件。**

我查了 npm registry 的 `game-anything` 和 PyPI 的 `ga-env`，都回傳 404。倉庫 `site.json` 裡 `npm` 和 `pypi` 兩個欄位是空的，註解裡寫著等發布後再填。所以現在只能從原始碼裝，或等發布。

**坑五：8 個 open issue 裡有兩個暴露了成熟度。**

- `#21`：[Replay] Bridge seed 42 成功提示裡的金幣數字和頂欄金幣看起來像同一個餘額
- `#11`：希望加 Gemini / agy 作為 review 和 model host（目前 host 表裡 Gemini CLI 是三個槓）
- `#10`：土耳其語翻譯，以及第三個遊戲語言支援路徑
- `#4`：一個中文提問

第 4 條是中文提問，我點進去看了一下，這說明**國內已經有開發者在用，並且遇到了具體的坑**。

**坑六：那個 AGX 平臺是產品的另一半，但它在倉庫之外。**

`https://agx.cool/` 是 GameHub 大廳和 Agent 對戰競技場，站台設定裡每個遊戲的線上網址是 `https://{id}.gameanything.cc/game/index.html`。README 花了很多篇幅講 AGX，但**這部分程式碼不在這個倉庫裡**，你 clone 下來得不到它。

論文要分開說。arXiv 2611.29238《GameAnything: From Any Inspirations to Playable Game Worlds》（Wenyi Wu 等，2026 年 11 月 22 日提交）講的是多模態靈感驅動的遊戲開發和 GameAnything-Bench 基準。**它和這個倉庫是同一課題組的關聯工作，但倉庫裡沒有任何 arXiv 引用，README 也沒提這篇論文。**不要把兩者當成同一個東西，引用時分開說。

## 七、總結：你該怎麼做

這個專案的價值不在 16 款遊戲，在於它把「AI 產出能不能用」這件事從人眼看變成了機器判。

給你三個動作：

**動作一，今天就能抄。** 把你現在最重要的那條業務規則，寫成 `knowledge.json` 那種結構：規則說了什麼、成立邊界是什麼、玩家（也就是 Agent）最容易錯在哪、出處在哪、程式碼裡哪個函式實作了它。**這一步不用裝任何東西，收益立刻就有。**

**動作二，給你的 AI 產出加一條 `groundTruth`。** 挑一條你系統裡「最關鍵」的業務規則，規定：移除它，輸出必須變。這條自檢寫進你的驗收腳本，比讓人工抽查便宜一百倍。

**動作三，有場景再上工具。** 如果你的領域規則確定、結果可判定、需要人和 Agent 共用一套環境，那就去 clone 下來跑一遍 `ga doctor` 和 `ga init`。**如果你的領域規則本身說不清，做成遊戲也沒用，先把規則寫清楚。**

回到標題：AI 造遊戲的門檻不在能不能生成，在**能不能證明它真的按你寫的規則在跑**。

**你手上哪個業務最需要一道這樣的閘門？規則和結果的關係，現在有人能證明嗎？**

---

Eric|瑞哥
广东 深圳

✅前IBM架構師｜區塊鏈書《區塊鏈核心技術與應用》合著作者
技術程式碼倉庫:https://github.com/gyc567
個人網站:www.topdigg.com
💼新加坡資管公司前CTO
👉公眾號「瑞哥观势」主理人
💎聚焦在:創富和守富
🎯專注老闆群體：用AI 降本增效
微信:360369487

---

**🏢 企業 AI 落地：KumoAI 企業知識庫客製化開發**

我把企業 AI 的落地做成了自己的產品：**KumoAI 企業級 AI 辦公中台**。

企業的知識、業務資料、客戶資料，留在自己本地，私有化部署，資料不出門。它不是一個聊天工具，而是一套隨業務規模不停進化和最佳化的數位員工系統：文件放進去就能被檢索、被呼叫；用得越多，AI 越懂這家公司的口徑和打法；經驗從「躺在某個人的腦子裡」變成「長在系統裡」。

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

✅ 產業沙龍：聚焦具體賽道，促成實質合作

**篩選標準：**

只歡迎有結果、有邊界感、有長期主義心態的創辦人/合夥人。

時間寶貴，只留給有價值的人。
