---
title: "程式碼越寫越胖，Agent 越讀越貴：NVIDIA 開源 nanolize，要把倉庫重新寫小"
date: "2026-12-30"
description: "NVIDIA 實驗室開源 nanolize，口號是 Start nano. Stay nano.。本文從 AI Builder 視角拆解它如何把重寫和驗收分開、nano-coding 如何從第一遍就寫精簡程式碼、Nano Code2Video 如何把文字 brief 變成影片，並核對論文與 README 中的精簡比例、凍結檢查和成片成本口徑。"
author: "瑞哥观势"
tags:
  - nanolize
  - NVIDIA
  - coding agent
  - token efficiency
  - Code2Video
  - 程式碼精簡
  - harness engineering
categories:
  - 開源專案
keywords:
  - "nanolize"
  - "NVlabs nanolize"
  - "Start nano Stay nano"
  - "nano-coding"
  - "Nano Code2Video"
  - "程式碼精簡 token"
  - "行為保持重寫"
source:
  original:
    name: "NVlabs/nanolize（GitHub）"
    url: "https://github.com/NVlabs/nanolize"
---

AI 寫程式碼越來越快，副作用也越來越明顯：倉庫越來越胖。

可選功能、相容層、為了「以後可能用到」而提前搭好的抽象，一層層疊上去。人讀起來累，Agent 讀起來更貴。它每理解一次、修改一次、跑一次，都要把這些結構噪音重新吞進上下文。

NVIDIA 實驗室開源的 [NVlabs/nanolize](https://github.com/NVlabs/nanolize)，口號只有一句：**Start nano. Stay nano.** 從第一行就寫小，寫完之後也保持小。

截至 2026-12-30 23:20（北京時間），這個倉庫約 4,602 星、375 個 fork，授權是 Apache-2.0。GitHub 記錄的建立時間是 2026-12-05 00:03（北京時間），最新提交在 2026-12-30 12:00（北京時間）。它不是又一個「幫你壓縮行數」的工具，而是一套給 coding agent 用的、帶證據的程式碼精簡流程。

## 一、文章背景與專案簡介

倉庫描述寫的是：Start nano. Stay nano. Nano code2video. 專案頁在 [nanolize 專案頁](https://nvlabs.github.io/nanolize/)，技術報告是 arXiv 上的 [Nanolize Code with Agents](https://arxiv.org/abs/2612.10354)，發布於 2026-12-07。論文作者包括 Yukang Chen、Song Han 等。

README 把倉庫拆成四塊：

| 位置 | 作用 |
| --- | --- |
| `nano-skill/SKILL.md` | 通用編碼規則，讓 Agent 從第一遍就寫精簡程式碼 |
| `nanolize/` | Python 核心引擎、CLI、MCP 服務和外掛工作流，用來精簡既有倉庫 |
| `nano-code2video/skill/` | 渲染指南和擷取工具，幫助單個 Agent 寫程式碼搭 3D 場景、運鏡並同步聲音 |
| `nano-code2video/harness/` | 協調多個 Agent，在 GPU 叢集上建構 Blender 場景並檢查成片 |

一句話抓住這個專案：**程式碼的下一任讀者，越來越多是 Agent；倉庫的結構性肥胖，會變成後續每一次理解、修改和執行的 token 成本。**

## 二、雙重驗證說明

本文的關鍵數字和機制，對照了三類一手材料：

- 本地複製的 [NVlabs/nanolize](https://github.com/NVlabs/nanolize) 主分支，提交 `8e7d3a8`（2026-12-30 12:00，北京時間），包括 README、`nano-skill/SKILL.md`、中文手冊 `docs/manual.zh-CN.md`、產物模式文件和 harness 限制說明。
- GitHub API 回傳的倉庫中繼資料：星標、fork、授權、建立時間和最近推送時間。
- arXiv 摘要 [Nanolize Code with Agents](https://arxiv.org/abs/2612.10354)。

論文摘要與 README 的總帳可以互相核對：9 個倉庫的 715 項檢查，加上 14 個倉庫的 603 項檢查，等於 README 寫的 1,318/1,318。下文引用的比例、金額和口徑，都以這些材料為準，不把估算成本寫成實際帳單。

## 三、胖的不是行數，是結構

技術報告把問題說得很直接：現代開源庫會累積多年的可選功能、相容層和散落的抽象，而 Agent 寫出來的程式碼會加速這種增長。

這種膨脹會抬高認知負擔，直接變成 coding agent 理解、修改和執行程式碼時更高的 token 成本。**只壓縮行數，去不掉這些結構性的雜物。**

所以 nanolize 量的不是物理行數。中文手冊寫明，程式碼量用同一個固定分詞器統計原始碼加設定的總 token 數，物理行數只作參考。這裡的 token 是倉庫靜態體積，不是某次模型呼叫的輸入輸出消耗。固定詞表隨倉庫分發，使用前按 SHA-256 校驗；詞表缺失或被改動時明確報錯，不切換計數規則。

對 AI Builder 來說，這個區分很重要。你讓 Agent 少寫幾行，不等於下一個接手這個倉庫的 Agent 會少花 token。真正貴的，是散落的抽象、單一呼叫方的包裝層，以及沒人敢刪的相容程式碼。

## 四、一個倉庫，三件事

倉庫自己把路徑分成三條。

- **nano-skill**：通用的 nano-coding 技能，讓 Agent 從第一遍就寫精簡程式碼。複製進技能目錄即可，不需要常駐程序。
- **nanolize**：改寫已經存在的倉庫，並驗證你選擇保留的行為。
- **Nano Code2Video**：把一份文字 brief 變成影片。單 Agent 用 nano-code2video 技能寫 3D 場景、運鏡和聲音；多 Agent 的 harness 在 Slurm 叢集上協調建構、比較鏡頭，並用 Blender 渲染。

前兩條對應口號的兩半。Start nano，是新程式碼一開始就別長胖。Stay nano，是舊倉庫可以被重寫回精簡形態，而且要證明行為還在。第三條是這套方法的展示場：用程式碼生成影片。README 的說法是，從 `apollo_11.md` 到 `apollo_11.mp4`。

## 五、Start nano：第一遍就別寫胖

nano-coding 的定位是常開的精簡工程模式，覆蓋日常編碼、從零開始的倉庫、功能修改和重構。它要求在寫下第一行之前就決定程式碼的大小和清晰度：用最小的完整設計、扁平的模組結構和最少的資料結構解題，驗證通過就停。

幾條具體規則值得直接拿走：

- 先標出影響範圍，不要把無關目錄逛一遍。改現有倉庫時，保留它的層次、介面和約定。
- 只做被要求的範圍。含糊的需求，只交付最小可工作的核心。
- 複用順序是：省略未要求的範圍，複用倉庫既有程式碼，再用標準庫或平台內建能力，再用環境裡已安裝的套件，最後才寫最少的直接程式碼。
- 在出現第二個呼叫方之前，不要為單個呼叫方引入類別、包裝器、工廠、字串註冊表或 DTO 轉接層。
- 新專案保持扁平，深度不超過 1。新專案從 1 到 3 個內聚檔案起步，只在真實的狀態、儲存或硬體、可選的 CLI/UI 邊界處拆分。
- 一次修改、一次檢查，然後停止。只有新的非平凡邏輯才補一個小測試或斷言。

nano-code2video 技能把同一原則用到程式化影片上：追求能渲染出宣告影片的最小 `cl100k_base` 程式碼 token 數，並且用盡量少的 Agent 回合到達，同時不降低畫面和聲音品質，不刪 brief 裡的規格，也不做那種反而膨脹 token 的假壓縮。

它還有一句對成本結構的判斷：**在多輪軌跡裡，95% 以上的總 token 來自回合數乘以上下文大小，而不是程式碼輸出本身。** 少寫一點程式碼有用，少繞幾圈更有用。

## 六、Stay nano：重寫和驗收必須分開

nanolize 最值得學的設計，是把「重寫」和「驗證」拆開。

統一流程是：先選擇功能範圍，再根據功能契約獨立重寫。保留全部功能和刪掉一部分功能，走的是同一套流程。

實作用的 Agent 從新的上下文和空的實作工作區開始。它拿到所選功能的契約和私有知識包，不拿原版測試，也不拿 Git 歷史。但它可以從第一次呼叫起，唯讀地查閱自己負責的功能、這些功能的依賴以及上級功能的生產原始碼。手冊寫得很清楚：檢查通過，說明的是行為保住了，不是「沒看過原版也做對了」。交付報告還會寫明每次呼叫借了多少檔案、打開了多少，以及交付程式碼與原版逐行重合多少。

驗收在另一邊。原倉庫上的測試和基線輸出，會在測試任何新程式碼之前被加強並凍結，成為行為檢查。獨立驗證方保留這些原始檢查。

還有一條硬規則：**功能優先於程式碼量。** 初始軟目標是原版原始碼與設定總 token 的 50%，但修復已確認的回歸時允許局部增碼。全部行為驗收通過後，不會只為了重新壓回 50% 再削功能。提交之後，所有選定功能都是必須滿足的要求，不能因為程式碼量沒達標就繼續刪功能。

預設流程選擇核心及必要依賴。「核心功能 / 全部功能」只是快捷選擇，使用者仍可逐項增選或取消非基礎功能。程式碼寫在隔離的 worktree 裡，你原來的 checkout 和分支保持不變。預設情況下，執行狀態放在 checkout 旁邊的 `nanolize-runs/`。

手冊還劃了一條邊界：有限測試通過，不等於已經證明全部功能等價。

## 七、數字要看分母

README 給出的總帳是：nanolize 重寫了 23 個倉庫，覆蓋 Python、C++、C、Rust、Go、JavaScript 和 TypeScript。

| 範圍 | 結果 |
| --- | --- |
| 9 個完整倉庫的 Python 基準 | 平均少 45.3% token |
| 14 個多語言倉庫 | 平均少 58.8% 原始碼 token |
| 凍結行為檢查 | 1,318/1,318 通過 |

論文摘要把這兩組拆開了：9 個開源倉庫（包括 Detectron2）平均減少 45.3%，715 項凍結行為檢查全部通過；另外 14 個倉庫、覆蓋 7 種語言（包括 C、C++、Rust 和 Go），平均減少 58.8%，603 項檢查全部通過。

更貼近日常使用的是下游數字：在單獨的 Detectron2 理解任務上，Agent 使用重寫後的程式碼，比使用原版少消耗 **36.5%** token。

Code2Video 這邊，23 組並排的程式化影片對比（不用與使用 nano-code2video）平均結果是：程式碼小 **51.4%**，工作階段 token 少 **68.7%**，成本低 **53.2%**。

這些數字說明精簡可以和凍結檢查同時成立，不說明任何倉庫都能無風險地砍一半。最終報告會把完整原版、所選範圍的原版估算量、重構後實測量分開列出。刪減範圍與重構精簡分開報告，兩種百分比不能相加。

## 八、用程式碼拍電影，帳單並不 nano

Nano Code2Video 的成片表很適合拿來降溫。數字按 README 原表摘錄。

| 影片 | 時長 | Agents | Tokens (M) | 模型成本 (API) | GPU 小時 |
| --- | --- | --- | --- | --- | --- |
| Apollo 11 Extended | 422s | 14,458 | 25,501 | $15,585.39 | 715.43 |
| Apollo 11 | 232s | 14,271 | 23,381 | $14,660.39 | 500.43 |
| Concorde Chases the Sun | 199s | 9,799 | 18,566 | $12,890.68 | 494.32 |
| The Rooftop Pear Tree | 30s | 4,681 | 13,913 | $8,534.10 | 590.60 |
| Robot Badminton | 30s | 3,261 | 8,176 | $5,169.18 | 588.38 |
| Rally in the Rain | 40s | 515 | 6,281 | $4,518.60 | 731.30 |
| Flight over the Pyramids | 29s | 821 | 3,214 | $2,013.30 | 379.53 |
| Space Elevator | 28s | 1,103 | 1,833 | $1,211.43 | 39.44 |
| Nano Interstellar | 30s | 761 | 1,039 | $703.72 | 25.40 |
| The Last Bowl | 30s | 364 | 1,088 | $691.30 | 41.18 |
| Relay Station | 15s | 172 | 598 | $376.60 | 22.81 |
| The Watchmaker | 15s | 181 | 548 | $358.44 | 25.08 |

README 對口徑有說明：數字覆蓋整次製作，包括支援性工作階段；一次製作可能跨多次執行和人工修改。Agents 統計的是有用量記錄的工作階段。模型成本是按歷史費率估算的，不含 GPU 費用。GPU 小時統計的是分配到的容量，包括渲染之間的空閒時間。公開成片還可能需要單次執行之外的外部素材和人工輸入。

所以不要把這張表讀成「生成一條影片的標價」。它說明的是另一件事：多 Agent 做長片，成本和協調成本會迅速放大。精簡程式碼、減少回合，才有意義。

harness 的流程是：brief 變成鏡頭要求，再變成可編輯的 Python 程式碼、Blender 場景檔和渲染幀。排程器記錄每個鏡頭哪一版被審過、哪一版進入渲染農場。新的審閱者比較候選畫面時，看不到作者，也看不到程式碼。

它目前是 v0.1.0 research preview。完整示例需要一台帶 4 張 CUDA GPU 的節點，以及付費模型工作階段。可以先在 CPU 上測流水線，不花模型額度，但 CPU 冒煙測試仍然需要 Slurm 分配。限制文件寫明，相同設定下結果可能不同，也不保證照片級真實感；針對這份公開預覽的真實工作階段端到端驗證仍待完成。

## 九、詳細教程：怎麼開始用

**路徑 1：只裝技能，從第一遍寫小。** 在倉庫根目錄，把需要的技能複製到 Agent 的技能目錄。兩者都不需要常駐程序。

```bash
mkdir -p ~/.claude/skills/nano-coding
cp nano-skill/SKILL.md ~/.claude/skills/nano-coding/

mkdir -p ~/.claude/skills/nano-code2video
cp -R nano-code2video/skill/. ~/.claude/skills/nano-code2video/
```

Codex 用 `~/.codex/skills/`，Gemini / Antigravity 用 `~/.gemini/antigravity/skills/` 或 `~/.gemini/skills/`，Cursor 用 `~/.cursor/skills/`。

**路徑 2：用 nanolize 精簡既有倉庫。** 需要 Python 3.11+ 和 Git。Linux 上，Claude Code 和 Antigravity 執行器預設使用 bubblewrap。

```bash
uv tool install --python 3.12 git+https://github.com/NVlabs/nanolize.git
claude plugin marketplace add https://github.com/NVlabs/nanolize.git && claude plugin install nanolize@nanolize
nanolize doctor path/to/repo
```

然後讓 Agent 指向一個乾淨的 Git checkout：

```text
/nanolize:nanolize path/to/repo
/nanolize:nanolize path/to/repo scope=all unattended=on
/nanolize:nanolize path/to/repo product=video
```

第一條打開互動式功能選擇。第二條做全倉庫無人值守重寫。第三條用於 Code2Video 倉庫，以渲染出的影片和音訊為準。

**路徑 3：影片產物模式。** 預設 `accept=visual`，要求畫面比對不超過固定上限，並且聲音、串流結構和時間逐位相同；預設 `sizes=one`，只驗證一個交付尺寸。`accept=exact` 要求成片逐幀相同。`sizes=all` 會宣告文件寫明的每個尺寸。產物模式不選擇功能範圍，也沒有提交確認步驟。範圍就是渲染讀到的檔案。成片之外的說明資訊、參數寫錯時的報錯、沒有宣告的尺寸、別的平台，不在保證範圍內。

**路徑 4：叢集製片。** harness 需要 Linux、Slurm、共享儲存和 Blender。先做 CPU 冒煙測試，等到日誌出現 `SMOKE PASS`。最小示例 The Marble 是一顆玻璃彈珠滾過桌面、停在一本書前的四秒鏡頭，輸出 960 × 540。執行打印出的 `supply` 命令會申請四卡節點，並啟動付費模型工作階段。

Codex 外掛、Antigravity CLI 和任意 MCP 客戶端（`nanolize serve`）也有入口。沒有 uv 時，可以用 pipx 或 venv 安裝。

## 十、設計哲學

我從這套設計裡抽出四條，給正在用 Agent 寫程式碼的人。

1. **小，是下游成本，不是審美。** 程式碼短但難改，沒有意義。值得追的是下一個 Agent 讀懂、改對、跑通要少花多少 token。
2. **生成和驗收不要交給同一個角色。** 重寫 Agent 可以看生產原始碼，但測試和基線由獨立驗證方凍結。通過，證明的是行為還在。
3. **功能優先於比例。** 50% 只是軟目標。行為沒保住，省下的 token 沒有意義。
4. **回合比輸出更貴。** 多輪軌跡裡，大部分 token 花在反覆帶著上下文來回，而不是花在最終寫下的那幾行。

## 十一、我的幾個獨立觀點

1. **Agent 寫程式碼的預設傾向是加層，不是減層。** 它很擅長補一個轉接器、一個設定項、一段相容分支。沒有「寫完就停」和「不要為單個呼叫方搭架子」的約束，倉庫會在看起來很勤快的過程中變胖。
2. **精簡工具如果不能證明行為，就只是壓縮。** nanolize 把凍結檢查放在新程式碼之前，這個順序比「重寫後再補測試」更可信。
3. **Code2Video 的價值，不只是成片好看。** 它把「程式碼是否完成了任務」變成可以渲染、可以逐幀比較的產物。對 Builder 來說，這是一種比口頭驗收更硬的完成定義。
4. **不要把研究預覽當成生產流水線。** harness 自己列出了畫面、評判和排程上的已知問題，並說明相同設定下結果可能變化。可以學習它的分工和證據鏈，但不要按成片表去承諾交付成本和畫質。

## 十二、綜合評價與適用人群

價值在於，它把「讓程式碼變小」從風格偏好，改成了可選擇範圍、可凍結驗收、可報告口徑的工程流程。局限也清楚：凍結檢查不是全部功能等價的證明；產物模式不保證成片之外的行為；harness 依賴叢集、付費模型和 GPU，而且仍是研究預覽。

更適合這些人：

- 已經在用 Claude Code、Codex、Cursor 或 Antigravity，並且倉庫開始被 Agent 反覆修改的開發者。
- 想從第一遍就約束 Agent 不要過度設計的 AI Builder。
- 用程式碼生成程式化影片，並且關心程式碼體積、工作階段 token 和渲染驗收的人。
- 需要在保留指定行為的前提下，評估舊倉庫能不能被重寫得更小的團隊。

不適合把「平均減少 45.3%」直接當成自己倉庫的預期，也不適合在沒有 Slurm 和 GPU 的環境裡，把完整製片流程當成開箱即用的影片生成器。

## 結語：小，是為了讓下一個 Agent 走得動

nanolize 沒有承諾「程式碼越短越好」。它承諾的是另一件事：在你選定要保住的行為之內，把結構性的肥胖拿掉，並且用凍結的檢查證明行為還在。

Agent 時代，程式碼的讀者越來越多是下一個 Agent。倉庫每胖一分，後續每一次理解、修改和執行都要付費。Start nano，是別從第一天就埋下這筆帳。Stay nano，是已經埋下的帳，還可以在證據約束下重寫掉。

你現在的倉庫裡，有多少程式碼是功能本身，又有多少只是為了讓 Agent 多繞幾圈？歡迎說說你最想先精簡的是哪一類。

參考資源：[NVlabs/nanolize](https://github.com/NVlabs/nanolize)；技術報告 [Nanolize Code with Agents](https://arxiv.org/abs/2612.10354)；[nanolize 專案頁](https://nvlabs.github.io/nanolize/)；[文件](https://nvlabs.github.io/nanolize/doc)。

---

我把企業 AI 的落地做成了自己的產品：**KumoAI 企業級 AI 辦公中台**。

企業的知識、業務資料、客戶資料，留在自己本地，私有化部署，資料不出門。它不是又一個聊天工具，而是一套隨業務規模不停進化和最佳化的數位員工系統：文件放進去就能被檢索、被呼叫；員工用得越多，AI 越懂這家公司的口徑和打法；經驗從「躺在某個人的腦子裡」變成「長在系統裡」。

官網：kumolabsai.com

---

在這個快節奏的時代，我依然相信面對面、小範圍、高濃度的連結力量。

我致力於搭建一個"去泡沫化"的老闆圈子，重點關注：

🔹 電商全域：國內直播、跨境電商與出海專案孵化

🔹 創投與產投：金融銀行資源對接、企業融資與併購

🔹 內容生態：MCN機構、達人矩陣與品牌整合

🔹 組織建設：企業核心團隊搭建、高階人才尋訪

**【我的線下局】**

不辦大會，只辦"小會"。

✅ 創業私董會：深度剖析商業難題

✅ 老闆閉門飯：連結同頻靈魂，甚至解決人生大事（高品質單身圈層）

✅ 行業沙龍：聚焦具體賽道，促成實質合作

**篩選標準：**

只歡迎有結果、有邊界感、有長期主義心態的創辦人/合夥人。

時間寶貴，只留給有價值的人。
