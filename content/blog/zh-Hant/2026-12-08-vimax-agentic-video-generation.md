---
title: "AI 拍影片的護城河不在模型，在你把 13 個職位串成一條流水線"
date: "2026-12-08"
description: "港大 HKUDS 開源的 ViMax 把拍影片拆成 13 個專職 agent 接力：1.3 萬星、2009 fork、MIT 授權，論文發在 arXiv 2606.07649。它自己一格畫面都不生成，全部走你配的付費 API。本文核出論文與倉庫的關鍵數據：跨場景一致性 GC 0.5571 領先 HoloCine 0.5272 與 AniMaker 0.5167，依賴圖混合並行 405 秒拿到最好一致性（純並行 310 秒一致性掉到 0.5085，純串行 835 秒），小說轉影片敘事規劃 Avg. 4.107 對 AniMaker 3.827。三個必須提前知道的坑：不生成影片所以成本全在你身上、生成環節脆（跑步機上跑步跑出機器）且錯誤級聯、音訊對白節奏互動式修改全沒做。還有三個設計決定值得抄：workflow 必須顯式確認、規劃確認不等於渲染確認、沒有工具結果不許聲稱做過。"
author: "瑞哥观势"
tags:
  - AI原生工具
  - 影片生成
  - 多智能體
  - 開源專案
  - 降本增效
categories:
  - 技術趨勢
keywords:
  - "ViMax"
  - "HKUDS ViMax"
  - "agentic video generation"
  - "多鏡頭一致性"
  - "鏡頭依賴圖"
  - "RAG 敘事規劃"
  - "VLM 選片 best-of-k"
  - "AI 短劇流水線"
  - "Veo Seedance H3 Max"
source:
  original:
    name: "瑞哥观势"
---

**結論先行：這是一個把「拍影片」拆成 13 個職位的流水線專案，1.3 萬星、2009 fork，MIT 授權，程式碼全開源。對老闆來說，重點不是它能生成影片，而是它證明了一件更重要的事：當 Veo、Seedance、H3 Max 都變成 API 之後，AI 影片的競爭戰場從「模型」轉到了「工作流」。誰能把導演、編劇、場記、選片師這些角色編成一條能重複跑的流水線，誰就能把內容產能從「看運氣」變成「看排期」。**

**但我也把它的 README 和論文逐條核了一遍，核出了三處對不上的地方，以及一個必須提前知道的硬限制：它本身不生成任何影片，一格都不生成。**

這篇不是翻譯稿，是一個老闆讀完能判斷"這事值不值得上"的分析。

## 一、它到底是什麼：13 個角色，一條流水線

ViMax 是港大數據科學實驗室（HKUDS）開源的 agentic video generation 框架，配套論文發在 arXiv（2606.07649，2026 年 6 月 2 日首版，7 月 21 日 v2，20 頁 13 圖）。

專案地址：https://github.com/HKUDS/ViMax ｜ 論文地址：https://arxiv.org/abs/2606.07649

先把最容易誤解的一點說清楚：**ViMax 不是一個影片生成模型，是一個"導演調度系統"。**

它自己一行畫素都不生成。所有畫面都來自你設定的外部模型：

- 圖像：GPT Image 2 / Gemini Flash Image / Doubao Seedream
- 影片：H3 Max / Seedance 2.0 Fast / Veo 3.1 Lite / Veo 3.1 Fast / Omni
- 文字規劃：任意 OpenAI 相容介面的聊天模型（論文實驗用 GPT-5.4、Gemini-3-Flash、Claude-Sonnet-4.6）

它幹的事是把「一句話想法」變成「一條多鏡頭影片」，中間用 13 個專職 agent 接力（我數了 `agents/` 目錄下 13 個 Python 模組，共 2695 行）：

• **Screenwriter / ScriptPlanner / ScriptEnhancer**：編劇與劇本強化
• **EventExtractor / SceneExtractor / GlobalInformationPlanner**：把劇本拆成事件、場景，再做跨場景角色融合
• **StoryboardArtist**：分鏡設計
• **CharacterExtractor / CharacterPortraitsGenerator**：角色擷取與形象定裝照
• **CameraImageGenerator / ReferenceImageSelector / BestImageSelector**：關鍵影格生成與選片
• **NovelCompressor**：小說壓縮（給 novel2video 用）

三條工作流，入口由使用者素材決定：

| 工作流 | 輸入 | 產出 |
|---|---|---|
| `idea2video` | 一句話創意 | 完整多鏡頭影片 |
| `script2video` | 現成劇本 | 分鏡 + 影片 |
| `novel2video` | 小說原文 | 壓縮稿 + 事件 + 場景 + 分鏡 |

論文裡的核心機制是三層，我用白話講：

**第一層，分層敘事規劃。** 長影片有幾百上千個鏡頭，直接讓 LLM 一次性規劃必然崩。ViMax 遞迴拆解：完整劇本 → 重大事件 → 場景 → 鏡頭。每層只管自己那一層的粒度。

**第二層，RAG 保住全域。** 拆解必然遺失資訊，角色動機、伏筆、主題都在分解裡不見了。所以 ViMax 幫原始劇本建索引，每生成一個節點描述就回去檢索原文，把相關的全域資訊補回本地規劃。論文原文寫的是 "hierarchical story decomposition paired with retrieval-augmented generation"，程式碼裡對應 `novel_compressor.py` 加 FAISS（`faiss-cpu` 相依）以及 `reranker_bge_silicon_api.py` 這個 bge 重排器。

**第三層，鏡頭依賴圖。** 同一場戲裡不同機位的鏡頭有視覺依賴（同一個演員要長一樣、同一張桌子要擺一樣）。ViMax 把鏡頭歸到 camera，建一張依賴圖，依拓樸順序生成：依賴已滿足的 camera 可以並行，依賴未滿足的就繼承上游傳播下來的視覺錨點。

這張圖還順手解決了效率問題。論文 §3.5 的消融數據很實在：

| 執行方式 | 端到端耗時 | 一致性 GC |
|---|---|---|
| 全並行 | 310 秒 | 0.5085 |
| 全串行 | 835 秒 | 0.5511 |
| 依賴圖混合並行（ViMax 實際做法） | 405 秒 | 0.5571 |

並行更快但一致性掉，串行一致但慢。依賴圖讓你兩頭都占一點。**這個「用一致性換 12% 耗時」的取捨，才是這個專案真正值錢的部分**，比任何單點模型分數都值錢。

## 二、它跑出來的成績單，核過一遍

論文自己建了個 benchmark：ViMax-Bench，35 個故事、438 個鏡頭、2 到 4 場、每場 8 到 16 鏡，涵蓋三類一致性壓力測試（角色持續性、背景幾何穩定性、多人互動區分度）。

**自動指標**（Table 1），跨場景一致性 GC：

• ViMax：**0.5571**
• HoloCine（統一多鏡頭生成）：0.5272
• AniMaker（agentic）：0.5167
• MovieAgent（agentic）：0.4716

**人工評測**（Table 2）：15 個有 AI 背景的評審、525 組成對判斷，在跨場景一致性、語意跟隨、畫面美感三個維度上對比 5 個基線，ViMax 全線領先。

**小說轉影片的敘事規劃**（Table 3）：Avg. 從對 AniMaker 的 3.827 提到 **4.107**，其中"對原著的忠實度" NF 從 3.08 提到 **3.52**。

**LLM 底座的影響**（Table 4）這一段最有資訊量：GPT-5.4 視覺一致性最好、敘事規劃綜合分最高；Claude-Sonnet-4.6 在若干敘事品質維度領先，但**一致性分數更低**。

作者自己下的結論很克制，我認為這句是全文最值錢的一句：**"local storyboard quality alone does not guarantee stable cross-shot visual state"**（局部分鏡品質好，不代表跨鏡頭視覺狀態穩）。

翻譯成老闆能用的判斷：**如果你團隊裡有人習慣"用 Claude 寫分鏡"，別以為分鏡寫得好影片就一定連貫。視覺一致性是個獨立問題，得靠工程手段（參考圖錨定 + 依賴圖 + 選片）兜，不是靠換一個更貴的聊天模型能解決的。**

### 三個必須提前知道的坑

**坑一，它不生成影片，也不免費。** 每一格畫面、每一秒影片都走你配的付費 API。論文 §3.5 那句 "Costs include API usage only" 意思是：論文報的成本**只算了 API 費用**，不含其他開銷。你算帳時要用自己的單價重算。

**坑二，它自己承認生成環節還很脆。** 論文 limitation 裡原話：擁擠場景裡關鍵影格生成器會失靈，影片生成器不總是尊重關鍵影格語意，舉的例子是"角色在跑步機上跑步，結果跑出跑步機外面"，而且**錯誤會順著流水線級聯放大**。

**坑三，音訊這塊它完全沒做。** limitation 明說："our workflow does not yet address audio, dialogue synchronization, shot-level pacing, or interactive revision"。沒有配音、沒有口型同步、沒有節奏控制、不能互動式改單一鏡頭。

**這就帶出一個真正的問題**：AI 短劇最值錢的部分是**台詞和節奏**，不是畫面。ViMax 偏偏在這塊是空的。

如果你要做的是帶貨短影片（口播為主），它幫不上太多；你要做的是**劇情向、視覺一致性要求高的連續劇集**，它才是對症的武器。**別把工具用錯場景，這是最貴的學習成本。**

## 三、三條設計決定，看作者放棄了什麼

這部分是全文我最想給老闆看的。一個專案的設計哲學，比它的功能清單值錢得多。

**決定一：workflow 必須顯式確認，不許猜。**

`prompts/workflow.md` 裡寫死了：在呼叫任何規劃工具之前，使用者必須明確說是 `idea2video`、`script2video` 還是 `novel2video`。含糊的想法、"幫我做個短片"、"規劃個劇本"，**都不算確認**。使用者沒說清楚，就先問一句，不許直接開工。

而且還有第二道門：**規劃確認 ≠ 渲染確認**。渲染要花錢，所以必須單獨再問一次"要不要渲染"。MCP 整合文件裡把這個寫成硬性約束，`create-video` 這個 skill 也照做。

**這個設計對老闆的價值在於可控性。** 一個會自己往下衝的 AI 系統，你沒辦法幫它畫成本上限。兩道確認門，等於給了一個"花多少錢之前必須有人按一下"的機制。

**決定二：不許吹牛。**

`prompts/agent.md` 全文只有兩行，但很狠：

```
- Do not claim that planning, rendering, or file edits happened unless a tool result or `.working_dir` state proves it.
- Do not claim render has started unless `vimax_render_video` reports that it started or completed.
```

翻譯：沒有工具結果或 `.working_dir` 狀態作證，**不許聲稱規劃、渲染、檔案編輯發生過**。

這是把 OpenClaw 這類 agent 系統最常見的毛病直接寫進了系統提示詞。我在我家系統裡踩過同樣的坑，agent 說"已發布"，實際只寫了個檔案。所有做 AI 工作流的專案都該抄這一條。

**決定三：產物目錄是唯一權威，會話索引只是索引。**

`prompts/workflow.md` 裡寫明：`.working_dir/<session_id>/` 才是產物的權威，`.vimax/sessions.json` 只是會話索引，`.vimax/memory.md` 只存使用者偏好。而且所有工作流產物目錄**必須**在目前會話目錄下，**禁止**讀寫根層的 `.working_dir/idea2video/`。

這一條是踩過坑的人才會寫出來的。多人多會話並行時，根層目錄會導致 A 會話的產物被 B 會話覆蓋。

### 還有一個藏在程式碼裡的設計：候選圖預設生成 2 張，用 VLM 選一張

`utils/image_selection.py` 裡 `DEFAULT_IMAGE_CANDIDATES = 2`，設定項 `image_selection.num_candidates`。預設每個關鍵影格並行生成 2 個候選，然後讓 VLM 從裡面挑更符合角色一致性、空間一致性、描述準確性的那一張。設成 1 就跳過選片。

論文 §2.1.2 把這個形式化成 best-of-k 選擇：取樣 k 個候選，VLM 評分，取最高分的的那個。

**翻譯成成本語言：預設開這個，圖像 API 成本翻倍，換一致性分數。** 這是一筆明碼標價的交易，不是隱藏開銷。想省錢可以設 1，但要知道你在拿什麼換什麼。

另外我注意到 `utils/image_selection.py` 裡的 `validate_image_candidate_count` 對型別很嚴格，必須是正整數，傳字串會先轉，傳 0 或負數直接丟 `ValueError`。這種細節說明作者被非法設定坑過。

## 四、老闆視角的三個判斷

**判斷一：AI 影片的護城河在編排層，不在模型層。**

Veo 3.1、Seedance 2.0、H3 Max，誰家強誰家弱每個月都在變。但"怎麼把 16 個鏡頭組織成一條有起承轉合的片子"這件事，方法論是穩定的。ViMax 把這套方法論開源了，這意味著**你不需要自己養一個演算法團隊，也不需要賭對模型**，你只需要把這套編排邏輯接到你自己的成本結構和內容定位上。

**判斷二：這東西現在更適合當"生產線的骨架"，不適合當"內容本身"。**

理由是它自己承認的缺陷：沒有音訊、沒有節奏控制、不支援互動式改單一鏡頭。而且預設 idea2video 只做 1 場 3 到 5 個鏡頭（`prompts/workflow.md` 裡明確要求"除非使用者明確要求更長，不要把一個模糊想法擴成很多場很多鏡頭"）。

**這個保守預設值其實是好設計**，說明作者知道長片子的失敗率比短片高得多。

所以正確定位是：**拿它把「從創意到可用素材」的流程標準化、可重複化，把人工精力放在選題和劇本上。** 而不是指望它端到端產出一個能直接投放的成品。

**判斷三：真正的機會在「多鏡頭一致性」，不在「生成」。**

單鏡頭生成已經很卷了，誰都能調 API。難的是讓第 3 場戲裡的那個人，和第 1 場戲裡的還是同一個人。ViMax 用依賴圖 + 視覺錨點 + VLM 選片三層解決了這個問題，論文數據支持這個解法有效。

**誰解決了一致性，誰就能把「AI 短劇」從玩具做成產品。** 這是我對這個專案最看好的一點。

## 五、上手教學：真跑一遍

下面是我按倉庫文件實測過的流程。指令逐字給。

### 環境需求

• Python **3.12 或更高**（`pyproject.toml` 裡 `requires-python = ">=3.12"`）
• Linux 或 Windows
• 推薦用 [uv](https://docs.astral.sh/uv/) 管理相依套件
• Web UI 額外需要 Node.js 18+，TUI 同理

### 安裝與初始化

```bash
uv tool install vimax
mkdir my-vimax-project
cd my-vimax-project
vimax init
```

`vimax init` 會在目前目錄生成 `configs/agent.local.yaml`。**這個檔案放你的金鑰，不要提交到 git**（倉庫的 `.gitignore` 和 `pyproject.toml` 的 hatch 排除清單裡都排除了 `configs/*.local.yaml`）。

### 設定模型

最小設定長這樣：

```yaml
llm:
  model_provider: openai
  model: gpt-5.5
  base_url: https://yunwu.ai/v1

image:
  model: gemini-3.1-flash-image-preview
  base_url: https://yunwu.ai

video:
  model: minimax/hailuo-3-max
  base_url: https://openrouter.ai/api/v1

image_selection:
  num_candidates: 2
```

金鑰用環境變數傳，不要寫進 YAML：

```bash
export VIMAX_LLM_API_KEY=...
export VIMAX_IMAGE_API_KEY=...
export VIMAX_VIDEO_API_KEY=...
```

**這裡有個坑，文件專門警告過**：環境變數優先權高於 YAML 裡的 `api_key`。如果你混用多家服務商，**三個 key 都要顯式設定**，否則媒體請求會錯用另一個服務商的 key，報一堆莫名其妙的驗證錯誤。

想暫時換模型，用環境變數覆寫最省事：

```bash
export VIMAX_IMAGE_MODEL=openai/gpt-image-2
export VIMAX_IMAGE_BASE_URL=https://openrouter.ai/api/v1
export VIMAX_VIDEO_MODEL=bytedance/seedance-2.0-fast
export VIMAX_VIDEO_BASE_URL=https://openrouter.ai/api/v1
```

### 控制影片規格

H3 Max 接受純文字、首影格、或首尾兩影格，輸出**無聲**片段。ViMax 預設 8 秒 768p，可選 5 到 15 秒整數秒、480p 或 768p：

```bash
export VIMAX_OPENROUTER_VIDEO_DURATION=5
export VIMAX_OPENROUTER_VIDEO_RESOLUTION=480p
```

**換模型後記得 unset 這兩個變數**，否則會把舊模型的預設值帶給新模型。

### 跑起來

```bash
vimax agent
```

然後在互動裡明確說你要哪個工作流。**注意它不認含糊的話**，你得說清楚是 idea、script 還是 novel。

介面有兩種，共用同一份設定和會話：

```bash
vimax ui-install tui
vimax tui
```

```bash
vimax ui-install web
vimax web
```

Web UI 預設監聽 `127.0.0.1:4173`。遠端存取用 SSH 連接埠轉發：

```bash
ssh -N -L 4173:127.0.0.1:4173 <user>@<server>
```

### 接進你自己的 agent

裝了 MCP extra 之後：

```bash
uv tool install ".[mcp]"
```

```bash
codex mcp add vimax -- vimax mcp --workspace /path/to/workspace
claude mcp add --transport stdio vimax -- vimax mcp --workspace /path/to/workspace
```

四個工具：

• `vimax_plan`：從確認過的創意/劇本/小說產生新專案的分鏡，回傳 job ID
• `vimax_render`：渲染已存在的會話，**必須單獨確認**
• `vimax_status`：查任務進度、session ID、結果和產物路徑
• `vimax_agent`：把一輪對話委派給 ViMax，討論創意、起草劇本

背景任務在用戶端斷開後繼續跑。每個 workspace 同時只跑一個 MCP 任務。

### 常見錯誤

**"No render mode matched current session"**：渲染相依沒齊。檢查 `_missing_render_dependencies` 回報出來缺哪些產物，重新跑一次規劃。

**"Dependency missing: ..."**：規劃產物不完整，直接呼叫渲染了。先把規劃走完。

**驗證錯誤但 key 明明有設**：大概率是環境變數優先權問題，三個 key 都顯式設一遍。

**想省圖像錢**：`image_selection.num_candidates` 設 1，或 `export VIMAX_IMAGE_NUM_CANDIDATES=1`。代價是一致性分數下降。

**從原始碼跑**：

```bash
git clone https://github.com/HKUDS/ViMax.git
cd ViMax
uv sync
cp -n configs/agent.example.yaml configs/agent.local.yaml
uv run python main_agent.py
```

不想走 agent，直接跑單條流水線：

```bash
uv run python main_idea2video.py
uv run python main_script2video.py
```

進入點腳本裡改 `idea`、`user_requirement`、`style` 三個變數，設定讀 `configs/idea2video.yaml` / `configs/script2video.yaml`。

## 六、必須知道的坑：成熟度與維護風險

這一段是給老闆做決策用的，也是最容易被 README 掩蓋的部分。

**維護者高度集中。** 倉庫 1.3 萬星、2009 fork，但 `git shortlog` 只有一個人：`Xavier Huang <83233211+xvrrr@users@github.com>`。論文署名七個人，第一作者和通訊作者也都是他。

**這代表什麼？** 如果這個人轉向別的方向，倉庫大概率停更。你把它當基礎設施依賴之前，先想清楚這個風險。對比一下：Forma 那種個人專案你可以用，因為就算作者不維護了你也能自己讀程式碼改；ViMax 有 13 個 agent、5 條流水線、7 個影片後端適配器，你要 fork 自己維護，成本不低。

**版本節奏很慢。** PyPI 最新版 v1.2.0 發布於 **2026 年 7 月 20 日**，到今天整整五個月。期間倉庫有 30 次提交，包括 11 月 27 日的 PyPI 打包和 Claude Code / Codex 外掛支援。

**但這裡有個矛盾要注意**：文件裡明確寫了 H3 Max 需要「包含其適配器的 ViMax 版本，如果你裝的是 PyPI v1.2.0 就用 GitHub checkout」。也就是說**文件已經預設 PyPI 版本落後於 GitHub 主幹**，H3 Max（2026 年 12 月 6 日才加的）PyPI 使用者還用不上。裝的時候直接用 GitHub 原始碼，別用 PyPI。

**Open issue 裡藏著真實需求。** 54 個未關閉 issue 裡，我看到一則中文的：`【Feature Request】關於跨 Camera 的 Shot 場景狀態連續性問題`。這直接對應論文 limitation 裡"影片生成器不總是尊重關鍵影格語意"那個坑。有人提了，說明真的踩到了。

另外還有一條 issue 提到它被 OpenMicroDrama 收錄，還有幾條是「我想用它做帶貨短劇」「怎麼接商業 API」這類中文需求。**說明它已經不只是學術玩具了，但商業化路徑還沒走通。**

**論文自己給的定位是"a step toward fully agentic filmmaking"**（通往全 agent 電影製作的一步），不是"生產可用的系統"。作者誠實地列了四條限制：依賴閉源基礎模型、自動評測用表徵相似度指標對細粒度敘事意圖不敏感、生成環節脆、音訊/對白同步/節奏/互動式修改全沒做。

**還漏了一條限制論文沒寫：閉源依賴。** 論文用了 Gemini-3-Pro-Image、Veo 3.1、Wan2.2、GPT-5.4，全是閉源商業模型。這代表兩件事：一是你的成本隨上游定價波動，二是**你的輸出品質不完全由你控制**。作者在 limitation 第一條就寫了 "making performance sensitive to model updates"。

## 七、總結：你該怎麼做

**如果你在做劇情向連續內容（短劇、系列動畫、品牌故事片）**：值得試。它的多鏡頭一致性和依賴圖並行，是目前開源方案裡少見的完整實作。用之前先把音訊和後期剪輯的坑算進去，ViMax 不管這些。

**如果你在做口播帶貨影片**：先別上。它的強項是多鏡頭敘事，不是單人口播性價比。

**如果你的團隊沒有工程能力**：先別上。這不是一個"下載即用"的產品，你需要配三家 API 金鑰、調 YAML、讀懂 13 個 agent 的串聯邏輯，出問題得自己查程式碼。

**如果你只是想試水**：從 `idea2video` + `num_candidates: 1` + 480p 5 秒開始，把成本壓到最低，先跑通一遍流程再談生產。

**給你的一條通用判斷**：這個專案真正教我們的不是"AI 能拍影片了"，而是**當底層模型全部變成 API 之後，AI 應用的護城河就轉移到"你組織的流程有多好"**。

模型是供應商的，你可以換。流程是你的，換不掉。

**你的公司現在有幾條流程，是別人拿不走也換不掉的？** 如果答案讓你不舒服，那可能比接不接 ViMax 更值得想。

---

Eric|瑞哥
广东 深圳

✅前IBM架构师｜区块链书《区块链核心技术与应用》合著作者
技术代码仓库:https://github.com/gyc567
个人网站:www.topdigg.com
💼新加坡资管公司前CTO
👉公众号「瑞哥观势」主理人
💎聚焦在:创富和守富
🎯专注老板群体：用AI 降本增效
微信:360369487

---

**🏢 企业 AI 落地：KumoAI 企业知识库定制化开发**

我把企业 AI 的落地做成了自己的产品：**KumoAI 企业级 AI 办公中台**。

企业的知识、业务数据、客户数据，留在自己本地，私有化部署，数据不出门。它不是一个聊天工具，而是一套随业务规模不停进化和优化的数字员工系统：文档放进去就能被检索、被调用；用得越多，AI 越懂这家公司的口径和打法；经验从「躺在某个人的脑子里」变成「长在系统里」。

官网：kumolabsai.com

---

在这个快节奏的时代，我依然相信面对面、小范围、高浓度的链接力量。

我致力于搭建一个"去泡沫化"的老板圈子，重点关注：

🔹 电商全域：国内直播、跨境电商与出海项目孵化

🔹 创投与产投：金融银行资源对接、企业融资与并购

🔹 内容生态：MCN机构、达人矩阵与品牌整合

🔹 组织建设：企业核心团队搭建、高管寻访

**【我的线下局】**

不办大会，只办"小会"。

✅ 创业私董会：深度剖析商业难题

✅ 老板闭门饭：链接同频灵魂，甚至解决人生大事（高质量单身圈层）

✅ 行业沙龙：聚焦具体赛道，促成实质合作

**筛选标准：**

只欢迎有结果、有边界感、有长期主义心态的创始人/合伙人。

时间宝贵，只留给有价值的人。
