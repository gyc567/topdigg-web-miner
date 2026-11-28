---
title: "把「講清楚一台機器」寫成可以複製的程式碼：572 星開源 Skill 拆解"
date: "2026-11-29"
description: "inkworks-skill 是一個 572 星的 MIT 開源 Skill，把「解釋一台機器怎麼工作」做成可以暫停、逐步、拖曳、環繞的 3D 工程圖頁。它不生成模型檔、不生成影片，全部是程式碼：一個驅動角度控制所有運動，相位邊界是即時算出來的函數而非寫死的常數。本篇拆解它的三條設計哲學（一個驅動變數、相位必須誠實、它是圖不是渲染）、六條可以搬走的做法，並附上我自己的實測結果：三個機構煙測全過、截圖逐張核對、短片錄製零報錯。"
author: "瑞哥观势"
tags:
  - 開源專案分析
  - AI工具
  - 3D可視化
  - 內容生產
  - Agent Skill
  - 降本增效
categories:
  - AI應用
keywords:
  - "inkworks-skill"
  - "開源專案"
  - "3D 工程圖"
  - "three.js"
  - "單一驅動變數"
  - "可互動可視化"
  - "內容生產"
  - "實測驗證"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---
# 一個 572 星的開源項目，把「講清楚一臺機器」變成了可以複製的代碼

**結論先說：** 這個項目（`Moh4696/inkworks-skill`，MIT 協議，572 星）表面上是一個「3D 建模工具」，實際上它交付的是**一套內容生產的可信度機制**。

它的產出不是模型，不是影片，是**一個能被機器檢查的「解釋」**。你讓 AI 畫一臺發動機，它交回來的不是一個渲染文件，而是一張工程圖：一個驅動角度決定一切、每個相位都標着「這一步在幹什麼」、每個零件都有編號氣泡、儀表盤上的數字隨你的操作實時變、慢放 1/60 倍速你能看清活塞怎麼走。

對一個老闆來說，這比「AI 能生成影片」值錢得多。因爲**能生成影片的工具一抓一大把，能保證「解釋得對」的工具幾乎沒有。**

我把這套東西拆開講，再給你一份能直接跑起來的路徑，以及我實測出來的真假。

---

## 一、項目說明：它到底交付什麼

### 1.1 一句話定位

> 一個給 AI 編碼 Agent 用的 **Skill**（技能包），把「解釋一臺機器怎麼工作」做成一張可以暫停、逐步、拖拽、環繞的 3D 工程圖頁。

它不是 SaaS，不是 Web 應用，沒有註冊登錄，打開就一個網頁。安裝方式：

```bash
npx skills add Moh4696/inkworks-skill
```

或者不用 Node：

```bash
curl -fsSL https://raw.githubusercontent.com/Moh4696/inkworks-skill/main/install.sh | bash
```

作者（exploraX）在 README 裏寫得很剋制：這條命令用的是 `npx skills` 這個 CLI（需要 Node 22.20+），裝完**要新開一個 Agent 會話**才生效。

### 1.2 它的核心主張：一切代碼，沒有模型文件

這句話是理解整個項目的鑰匙：

> **Everything is code: three.js parts built from primitives, closed-form kinematics, no model files and no generated video.**

拆開說：

- **零件是代碼搭的**，不是從 3D 建模軟體導出的。引擎的缸體、活塞、曲軸、凸輪軸，全是用 three.js 的基礎幾何體（圓柱、盒子、球）在代碼裏拼的。
- **運動是閉式解算的**，不是關鍵幀動畫。你給一個角度，函數直接算出每個零件該在哪兒。
- **沒有模型文件，也沒有生成影片**。所以整個倉庫只有 3.5 MB。

這一條直接決定了它的商業價值：**一個 3D 講解頁，從代碼到上線，全流程可控、可復現、可 diff。** 而所有「上傳一個模型文件，AI 幫你渲染」的方案，都做不到這一點。

### 1.3 倉庫裏有什麼

```text
SKILL.md                 入口：工作流 + 7 條鐵律（全部硬規則）
kit/                     一個完整網頁，無構建步驟，three.js 已內置
  js/kit.js              渲染層：卡通材質 + 墨線描邊 + 隱藏線 + 玻璃 + 粒子流
  js/sheet.js            頁面層：DOM、狀態、主循環、兩種佈局、控件、儀表盤、圖表、標籤
  js/mechanisms/         每臺機器一個文件
    starter.js           最小完整機構（曲柄滑塊），每個字段都有註釋
    engine.js            直列四缸四衝程：4 個實例帶相位偏移、氣門機構、火花、燃氣、熱量
    pump.js              自行車打氣筒：杯形密封、球形單向閥、軟管、車輪、壓力錶
  tools/smoke.py         兩種佈局 × 三種屏幕尺寸，點遍所有控件，任何頁面報錯就失敗
  tools/shoot.py         無頭截圖
  tools/record.py        幀精確 60fps 講解短片（虛擬時鐘 + 畫出來的光標）
  tools/engine_sound.py  從短片逐幀狀態合成引擎音軌
scripts/new_project.py   腳手架：一條命令開一個新項目
references/              4 篇參考：機構 API、視覺規範、拍片指南、踩坑記錄
```

核心代碼規模：**2,699 行**（1,811 行 JS、640 行 Python、248 行參考文檔），另含 three.js r169 的內置副本。

### 1.4 三個機構，三種難度

| 機構 | 文件 | 行數 | 演示了什麼 |
| --- | --- | --- | --- |
| `starter.js` | 曲柄滑塊 | 113 | 最小完整模板，每個字段都有註釋，新項目從這裏改 |
| `engine.js` | 直列四缸四衝程 | 426 | 多實例 + 相位偏移、氣門機構、火花、按衝程變色的燃氣、排氣熱量、正時帶、P-V 循環圖 |
| `pump.js` | 自行車打氣筒 | 330 | 相位邊界隨狀態移動、機構內部狀態、自定義動作按鈕 |

**這三個是有梯度的，不是湊數。** `starter` 是給你改的，`engine` 是給你抄結構的，`pump` 是給你抄「動態邏輯」的。

---

## 二、核心思想：三個設計哲學

### 哲學一：**一個驅動變量控制一切**

這是整個項目最硬的技術決定，也是它能做到「精確」的根。

作者的規則原文：

> **One driver variable. Everything on screen comes from `state.theta`. Play, step, scrub, the recorder and the sound track only ever move theta. No wall-clock animation inside `pose()`, apart from smoothing that uses `dt`.**

翻譯成人話：**整個屏幕上會動的東西，追根溯源只有一個數字——驅動角度 `theta`。**

爲什麼這條值得單獨拎出來講？

因爲它是「能拖拽」和「只能看」的**分水嶺**。很多 3D 頁面看起來也能拖，但一旦你把時間軸往回拖，畫面就亂了——因爲動畫是用 `setInterval` 或者逐幀累加寫的，狀態和播放歷史綁死了。

Inkworks 的做法是：**每個零件的位置都是 `theta` 的純函數**。

```javascript
// 曲柄滑塊：滑塊位置 = 角度的閉式解
const slideX = (a) => R * Math.cos(a * D2R)
                  + Math.sqrt(L * L - (R * Math.sin(a * D2R)) ** 2);
```

這個式子意味着：給定任意角度，位置唯一確定。所以：

- 拖拽時間軸 = 直接把 `theta` 設爲某個值
- 慢放 = 每幀只推進 `theta` 一小步
- 逐步播放 = `theta` 跳到下一個相位邊界
- 錄製短片 = 用虛擬時鐘精確推進 `theta`

**四種交互，一套數學。** 這是我認爲整個項目最值得學的地方。

作者在 SKILL.md 裏還補了一條硬規定：

> 「如果你沒法把某個零件的位置寫成角度的函數，這個頁面就沒法拖拽、沒法逐步。」

這句話等於把「能不能交互」變成了一條**可檢查的工程約束**，而不是靠感覺。

### 哲學二：**相位必須是誠實的，不能僞造**

很多講解類可視化會偷懶：把一個循環硬切成四段，每段配一段文案。看起來很像那麼回事，但**它是假的**。

Inkworks 的規則：

> **Phases are honest. Phase boundaries come from the physics. If they move (the pump's delivery starts later as the tyre fills), compute them in `bounds(state)`; never fake a fixed split.**

看打氣筒這個例子就明白了：

```javascript
function openAngle(tyre) {          // 單向閥什麼時候打開
  const pt = tyre + 1;
  const hOpen = VMAX / pt - DEAD;
  if (hOpen <= 0.002) return 359.5;
  return 360 - Math.acos(...) / D2R;
}
```

打氣筒的「排氣」相位起點，取決於**氣筒壓力什麼時候超過胎壓**。胎越硬，這個相位起點越靠後，相位就越長。

所以作者把相位邊界寫成了一個**每幀計算的函數**：

```javascript
bounds: (s) => [0, 180, openAngle(s.mech.tyre ?? TYRE_START)],
```

後果是什麼？**圖表、相位面板、逐步按鈕，三者永遠一致。** 因爲它們讀的是同一個源。

作者在踩坑記錄裏寫這句話，我覺得是全文最好的一句教學：

> 「計算每一幀的 `bounds(state)` 讓圖表、相位面板和逐步按鈕保持一致，而那條移動的紅帶是整頁最好的教學瞬間。」

**換句話說：這個項目把「正確性」做成了「可視化的美感」。** 用戶拖快打氣速度，能親眼看到「排氣」相位被壓縮——這既是真物理，也是好演示。

### 哲學三：**它是圖，不是渲染**

這條是審美，但背後是工程。

> **Drawing, not render. Light greys, ink outlines, flat toon light, no shadows, no environment maps, no post effects.**

具體參數（我從 `references/look.md` 裏核過，全部對得上代碼）：

| 項 | 值 |
| --- | --- |
| 紙張底色 | `#f8f9fb`，20px / 100px 雙層淡藍灰網格 |
| 墨色 | `#161b26` |
| 材質 | `MeshToonMaterial`，三檔 ramp `[150, 205, 255]`，最近鄰採樣 |
| 光照 | 半球光 1.5 + 一盞平行光 2.2，**無陰影、無環境貼圖、無後處理** |
| 描邊 | 特徵邊 30 度閾值 + 恆定像素輪廓線 |
| 四個相位色 | 藍 `#2f7de1` / 赭 `#d98e04` / 紅 `#e5482f` / 灰 `#7b8494` |

關鍵約束只有一條：**同一個色相在整頁代表同一件事。** 3D 裏的燃氣、圖表裏的曲線、列表裏的小點、標籤底色、儀表讀數，全用這四個色，而且含義必須一致。

還有一條我很欣賞的細節：

> 「白紙上，任何比 `#8f98a7` 更暗的東西都會讀成一團黑。」

這不是審美潔癖，是可讀性工程。作者在踩坑記錄裏記了實錘：輪胎最初用 `#59606e`，結果在整頁裏黑成一坨，直接霸佔了畫面。

### 附加哲學（我覺得該單列）：**真實行爲優先**

> **Real behaviour. Use the real mechanism: real firing order, real valve timing, real check valve logic. Simplify numbers, never the logic, and say so in the text when you round.**

直列四缸的點火順序就是 **1-3-4-2**，代碼裏寫死：

```javascript
const OFFSET = [0, 540, 180, 360];   // 720 度循環裏的位置 -> 點火順序 1-3-4-2
```

而且從截圖的點火圖能看到四個缸的行程排布完全符合真實四缸機。

**這條是判斷一個講解內容可不可信的第一道閘。** 很多 AI 生成的機械講解，動畫是對的、結構是錯的、火力順序是編的。Inkworks 明確規定：**數字可以簡化，邏輯不能簡化，而且簡化了必須在文字裏說。**

---

## 三、歸納總結：六條可以直接抄走的觀點

### 觀點 1：**「一個驅動變量」是所有可交互可視化的地基**

不只是 3D。任何帶時間軸的動畫、任何可拖拽的圖表、任何需要精確復現的可視化，都適用這條：

**把所有狀態表達成一個變量的純函數。** 只要你做到了，播放、暫停、逐步、拖拽、倍速、錄製、測試就全是免費的。

反過來，如果你做不到，你會被迫用「加時間戳」「記錄關鍵幀」「存一串狀態快照」這類補丁，最後系統變得沒法測試也沒法復現。

**這條對你公司的價值：** 你的產品裏如果有任何一個「演示型」的頁面或功能，按這個思路重構一次，交互的可調試性會立刻上一個臺階。

### 觀點 2：**用「相位邊界是函數」替代「相位是常量」**

這是上一條的直接推論，但值得單獨說，因爲它能解決一類特別常見的**內容錯誤**。

很多講解內容會犯一個錯：把一個連續過程硬切成固定的幾段，然後給每段配文案。Inkworks 的做法是：**讓相位邊界成爲一個隨狀態計算的函數**。

落到你的業務裏：

- 一個用戶引導流程的「第幾步」，不該是寫死的常量，該是根據用戶當前狀態算出來的；
- 一份財務報告的「結論」，不該是根據模板填的，該是根據當月數據算出來的；
- 一個定價方案的分檔，不該是拍腦袋的，應該是根據用量算出來的。

**只要邊界是算出來的，你的解釋就永遠不會跟現實脫節。**

### 觀點 3：**「可交互」不是加個滑塊，是讓每個交互都改變同一個真相**

我實測了這個項目的 smoke 測試（下面詳細說），它檢查的每一項都是這個思路的體現：播放是否真的在推進 `theta`、逐步按鈕是否真的換相位、滑塊是否真的改變速率、相位列表跳轉是否真的到位、圖層開關是否真的改變狀態、拖拽圖表是否真的把 `theta` 拖到對應位置。

**反過來說：很多產品的「交互」是假的。** 滑塊能拖，但拖完數據沒變；步驟條能點，但點了之後狀態沒更新；篩選器能選，但結果是預先寫死的。

**這條很貴，因爲它是「能不能信」的分水嶺。**

### 觀點 4：**用腳手架 + 最小完整模板，降低「從零做一個新東西」的門檻**

作者提供了一條命令：

```bash
python3 scripts/new_project.py ~/how-a-lock-works --name lock --from starter --layout figure
```

它做的事：複製整個 kit、把 `starter.js` 複製成你的新機構、改 `id`、改 `index.html` 的 `data-mechanism`、把其他兩個示例挪進 `examples/` 目錄當參考。

**這不是一個腳本，這是「讓新同事第一個 PR 只改一個文件」的組織設計。**

對你的價值：如果你的團隊要做十種類似的頁面（十份方案書、十個產品演示頁、十個客戶定製頁），**你應該做的是「一個 kit + N 個數據文件」，而不是「N 份各寫各的」。**

### 觀點 5：**測試要測「狀態有沒有真的變」，而不是測「元素有沒有渲染出來」**

這個項目的 smoke 測試長這樣：

```python
t0 = ev(f"{S}.theta"); pg.wait_for_timeout(500)
check("plays", ev(f"{S}.theta") != t0)          # 播放真的推進了嗎
...
check("input raises rate", ev(f"{S}.rate") > r0 + 1e-6)   # 滑塊真的提速了嗎
...
check("toggle casing", ev(f"{S}.layers['casing']") != before)  # 圖層真的切了嗎
...
check("chart scrub", 0.6 < frac < 0.95, f"at {frac:.2f} of the cycle")  # 拖拽真的定位了嗎
```

**注意最後一項**：它不檢查「圖表元素存在嗎」，它檢查「拖完之後，`theta` 是不是真的落到了週期的 60%~95% 區間」。**斷言的是行爲，不是像素。**

這一條我要專門強調，因爲它是**很多公司測試做得沒價值的原因**：測的是「頁面上有個按鈕」，而不是「點了按鈕事情真的發生了」。

### 觀點 6：**踩坑記錄比文檔更值錢**

這個倉庫有 4 篇 `references/`，其中 `lessons.md` 只有 33 行，但每一條都是真實翻車：

| 踩的坑 | 修法 |
| --- | --- |
| 標註框堆到面板上 | 每幀重排：投影錨點、按 x 排序、分左右兩列、固定間距推開 |
| 模型被側邊面板擋住 | 用 `camera.setViewOffset` 把它居中到「自由區域」，距離按自由區域算，不是按窗口算 |
| 零件在行程末端跑出畫面 | `view.box` 必須覆蓋**全行程**，而且要看行程**兩端**的截圖，不只看起點 |
| 倒着點「上一步」會跳到前面 540 度 | `jumpTo(target, dir)` 必須帶方向參數 |
| 暫停時粒子亂竄、拖拽時倒流 | 粒子按 `theta` **移動了多少**推進，不用牆鍾時間 |
| 深色零件變成黑洞 | 白紙上不深於 `#8f98a7` |
| 火花在白紙上消失 | 改用普通混合，不用加色混合 |
| 噴泉標籤在手機上點不到 | 先把元素滾進視口再操作 |
| 虛擬時鐘下 rAF 凍結 | 輪詢要用 `polling=100`，不能等 rAF |

**這 9 條，每一條背後都是「做出來發現不對，再回來修」。** 這比任何教程都有用。

---

## 四、詳細教程：從零跑通一個

### 4.1 安裝

**方式一：一行命令（需要 Node 22.20+）**

```bash
npx skills add Moh4696/inkworks-skill
```

裝完**新開一個 Agent 會話**。

**方式二：不用 Node**

```bash
curl -fsSL https://raw.githubusercontent.com/Moh4696/inkworks-skill/main/install.sh | bash
```

它把倉庫克隆到 `~/.inkworks-skill`，然後往它能找到的每一個 Agent 裏做軟鏈。重跑一次就是更新，`--uninstall` 卸載。

**方式三：Claude Code / Codex 插件**

```bash
/plugin marketplace add Moh4696/inkworks-skill
/plugin install inkworks-skill@inkworks-skill
```

```bash
codex plugin marketplace add Moh4696/inkworks-skill
codex plugin add inkworks-skill@inkworks-skill
```

### 4.2 環境準備

**跑網頁本身**：一個瀏覽器 + Python 3。就這兩樣。

```bash
python3 kit/serve.py 9081
# http://localhost:9081/?m=engine
# http://localhost:9081/?m=pump&layout=sheet
# http://localhost:9081/?m=starter
```

**跑工具鏈**（截圖、錄製、煙測）：

```bash
pip install -r requirements.txt
python -m playwright install webkit
```

`requirements.txt` 裏只有三樣：`playwright>=1.45`、`numpy>=1.24`、`scipy>=1.10`。錄短片還要 ffmpeg。

> 注意：這個 Skill **沒有打包 `requirements.txt` 之外的任何依賴**，也不需要構建步驟。three.js r169 是內置在 `kit/vendor/three/` 的。

### 4.3 開一個新項目

```bash
python3 scripts/new_project.py ~/how-a-lock-works --name lock --from starter --layout figure
```

然後：

```bash
python3 ~/how-a-lock-works/serve.py 9081
```

**你要改的只有一個文件**：`js/mechanisms/lock.js`。

### 4.4 寫一個機構的完整步驟

作者在 SKILL.md 裏給的是 8 步工作流，我按順序拆開：

**第 1 步：先把機器釘死。** 寫代碼之前，先確定六件事：

| 要定的事 | 例子（打氣筒） |
| --- | --- |
| 它是什麼 | 自行車打氣筒 |
| 給誰看 | 想搞懂打氣筒爲什麼打不動的人 |
| **什麼單一變量驅動它** | 手柄行程（`theta` = 0~360 度） |
| 有幾個重複單元 | 1 個（引擎是 4 個缸） |
| 一個循環有幾個相位 | 3 個（吸 / 擠 / 排） |
| 讀者能控制什麼 | 打氣速度 |

作者特別加了一句：

> 「如果用戶有參考資料，先問它長什麼樣，這樣頁面才能和它明顯不同。」

**第 2 步：寫運動學。** 只寫角度的閉式函數：位置、氣門升程、壓力、體積。帶累加性質的狀態（胎壓、熱量）放進 `state.mech`，**只在角度前進時推進**。

**第 3 步：搭零件。** 用 `kit.part()` 做實體，`kit.ghost()` 做隱藏線外殼，`M.glass` 做透明管件，`kit.stream()` 做流體。嚴格遵守 `references/look.md` 裏的材質表。

**第 4 步：寫字。** 每個相位：一個大標題 + 一個單詞暱稱 + 兩三句大白話，說明什麼在動、它對流體或負載做了什麼、爲什麼重要。標籤 8 到 14 個，實時讀數 3 到 5 個。

作者的文案要求很具體：

> 「寫給一個 14 歲的好奇小孩看。」

以及一條貫穿全倉的禁令：**任何地方都不許用長破折號。** 我用 `grep` 掃過全倉庫，確實一個都沒有。

**第 5 步：構圖。** 設置 `view.target`、`view.dir`、`view.box`（**全行程的包圍盒**），然後調 `radius`、`radiusFigure`、`radiusCompact`，直到行程兩端都不出畫。

**第 6 步：檢查。**

```bash
python3 kit/tools/smoke.py --url "http://localhost:9081/?m=lock"
```

全過纔算過。然後用 `shoot.py` 在 1440x900、1280x720、390x844 三個尺寸、兩種佈局下各截一張，**人工看一眼**。作者特別強調：

> 「看行程的兩端，不只看起點。」

**第 7 步：錄短片（可選）。**

```bash
python3 kit/tools/record.py out.mp4 \
  --plan kit/tools/clips/pump_figure.py \
  --url "http://localhost:9081/?m=pump"
```

**第 8 步：加聲音（可選）。**

```bash
python3 kit/tools/record.py x --plan kit/tools/clips/engine_sheet.py \
  --url "http://localhost:9081/?m=engine" --dry --log out/state.json
python3 kit/tools/engine_sound.py out/state.json out/engine.mp4 out/engine-sound.mp4
```

原理很妙：**頁面狀態在虛擬時鐘下是確定性的**，所以同一次 dry run 能給出影片的精確逐幀狀態，音軌就從這個狀態算出來。引擎音的音高跟着轉速走（`firing rate = rpm / 30 Hz`），排氣共振在 75/155/330/720/1650/2600 Hz。

作者還給了建議：**拍完用 `ffmpeg ... showspectrumpic` 看頻譜圖再交。**

### 4.5 兩種佈局怎麼選

| 佈局 | 裏面有什麼 | 適合 |
| --- | --- | --- |
| `sheet` | 圖框 + 分區字母、標題、相位面板（帶實時讀數）、儀表盤、輸入滑塊、慢放按鈕、x-y 循環圖、走帶按鈕、標題欄、可拖拽的週期圖 | 給讀者探索的頁面 |
| `figure` | 機器單獨放在圓角卡片上、兩側標籤、單元編號標籤（虛線引線）、狀態行、一個精簡控制條 | 嵌入、發帖、剪短片 |

兩種**永遠都可用**，URL 加 `?layout=` 就能切。作者的建議是：給用戶看的時候兩個都展示。

`figure` 佈局的狀態行寫的是 `Shown at 1/60 speed · running`——**它明確告訴讀者「你現在看到的不是真實速度」**。這個細節很專業，因爲講解影片最容易被誤解的就是速度。

### 4.6 鍵盤與 URL 速查

| 操作 | 效果 |
| --- | --- |
| 空格 | 播放 / 暫停 |
| 左右方向鍵 | 上一個 / 下一個相位 |
| `?m=engine` | 切換機構 |
| `?layout=figure` | 切換佈局 |

控制檯裏有 `window.__sheet`，包含 `state`、`model`、`mech`、`kit`、`api`、`setFocus`、`jumpTo`、`setPlaying`、`layout`——腳本化截圖、錄製器和調試都走這個。

---

## 五、我實測的結果（這是本文最該被質疑的部分，所以先自證）

前面所有內容都是讀文檔和讀代碼得來的。**下面這一段是我自己跑出來的。**

### 5.1 環境與坑

本機 `pip install playwright` 撞上 PEP 668 externally-managed 環境，裝不了。我建了個 venv 解決：

```bash
python3 -m venv /tmp/inkvenv
/tmp/inkvenv/bin/pip install playwright
```

瀏覽器版本也對不上（Playwright 要 1255，本機緩存是 1243），軟鏈過去即可。

### 5.2 三個機構的煙測，全部通過

```bash
python3 kit/tools/smoke.py --browser chromium --url "http://localhost:9081/?m=engine" --sizes 1440x900,390x844
```

結果：

```text
[sheet 1440x900]
  ok  plays
  ok  pause
  ok  next phase 0->1
  ok  prev phase goes back 1->0
  ok  phase list jump -> 3
  ok  play
  ok  input raises rate 1424.3->3525.1
  ok  speed button
  ok  focus
  ok  toggle casing
  ok  toggle flow
  ok  toggle callouts
  ok  toggle orbit
  ok  chart scrub at 0.79 of the cycle
  ok  callouts shown 12 (want 4+)
  ok  no page errors
...
all checks passed
```

`engine`、`pump`、`starter` 三個機構、兩種佈局、多個尺寸，**全部 `all checks passed`**。其中 `pump` 的 `action 'Let air out'` 按鈕和 `figure` 佈局下的相位跳轉也通過了。

### 5.3 截圖逐張覈對

我截了 4 張（engine 和 pump，各兩種佈局），用視覺模型逐張覈對：

**engine 的 sheet 佈局**：

- 標題「How a **car engine** turns fuel into motion」，紅色斜體標註在正確位置
- 左側相位面板顯示 `01 Intake` / `"suck"`，配套的四段文案完整
- 實時讀數：`Crank angle: 104° of 720°`、`Intake valve: open 100%`、`Exhaust valve: shut`、`Spark: off`、`Cylinder pressure: 0.4 bar`
- 儀表盤：`1210 RPM`，油門 `15%`，慢放 `1/60 speed`
- 12 個編號氣泡全部對應正確：火花塞、凸輪軸進氣門、排氣門、活塞、連桿、曲軸、飛輪、正時帶、節氣門、進氣歧管、排氣歧管
- 底部點火圖：四個缸的行程排布**確實是 1-3-4-2**

**pump 的 figure 佈局**：

- 狀態行 `Shown at 1/2 speed · running`，相位 chip 顯示 `Squeeze`
- 11 個編號標籤：手柄、活塞桿、筒身、杯形密封、進氣口、單向閥、軟管、壓力錶、法式氣嘴、輪胎、腳板
- 底部控制條：走帶按鈕、速度 `1/4` `1/2` `1x`、`Pumping speed` 滑塊、讀數 `48/min`、`Let air out` 按鈕、`Drag to orbit`

### 5.4 短片錄製也跑通了

```bash
python3 kit/tools/record.py /tmp/inkclip --plan kit/tools/clips/pump_figure.py \
  --url "http://localhost:9081/?m=pump" --frames-every 30
```

輸出：

```text
plan: 44.4s, 2665 frames
   40.0s  2400 frames  (261s real)  rate 82 focus 1 slow 4 playing true
wrote /tmp/inkclip2: 2666 frames, 44.43s
no page errors
```

**幀精確、可復現、無頁面報錯。** 虛擬時鐘那套設計確實有效。

### 5.5 官方 CI 是綠的，但本地跑 check.mjs 是紅的——這裏要說清楚

我第一次跑 `node tests/check.mjs` 得到 `not ok - 8 problem(s)`，8 個 JS 文件全部報 ESM 解析錯誤。

**這不是倉庫的 bug，是我本機環境的問題。** 我的 `/tmp/package.json` 裏帶着 `"type": "commonjs"`，被 Node 的向上查找規則命中了。

我在乾淨目錄（`~/inkclean`）重跑：

```text
ok - 1 skills load, 5 manifests agree, 16 scripts parse
```

**exit 0，全過。** 官方 GitHub Actions 的兩次運行也都是 `success`。所以倉庫本身沒問題。

這個插曲其實很有教育意義：**同一個檢查腳本，在有污染的目錄裏紅，在乾淨目錄裏綠。** 如果你團隊裏有 CI 門禁，記得讓門禁跑在乾淨環境裏。

### 5.6 我實測發現的兩個真實小瑕疵

不吹不黑：

1. **打氣筒 figure 佈局裏，「進氣口」標籤的引線很長**，指向的終點在畫面右側，離泵體有點遠，讀者要愣一下才知道連的是哪根管子。
2. **淺色小字在部分面板裏偏淡**（比如 `SHOW` 這個小標題、底部 `48/min` 讀數），在低亮度屏幕上會有點喫力。

兩個都不影響功能，屬於「能用但還能更好」。

---

## 六、給老闆的判斷：什麼值得抄，什麼別抄

### 值得抄的三件事

**第一，「一個驅動變量」這個思路，可以套到你公司任何一條 AI 工作流上。**

不需要是 3D。你公司的報價系統、投放系統、客服 Agent、報表系統，只要存在「多個數據源描述同一件事」，就應該問一句：**能不能收斂成一個真相源，其他所有視圖都是它的純函數？**

你現在大概率不是「AI 不會做」，而是「AI 做完你不知道它到底做沒做完」。而這個項目的答案是：**讓狀態可以被斷言。**

**第二，「相位是函數，不是常量」是一條內容側的通用原則。**

你的產品說明頁、你的銷售話術、你的 onboarding 流程，凡是寫死了某個數字或某個步驟的地方，都應該改成從實際狀態算出來。寫死的東西遲早會被現實打臉。

**第三，「我實測過什麼」這一節本身，比技術更值錢。**

注意我上面用了 `README.md` 裏沒有的三樣東西：截圖逐張覈對、CI 綠但本地紅的插曲、兩個真實瑕疵。**一篇只複述 README 的文章沒有價值，一篇告訴你「我自己跑了一遍，結果如何，哪裏有坑」的文章纔有。**

順便說一句，作者在 `PROMPT.md` 裏公開了自己是怎麼做的：Claude Opus 5.5 在 Claude Code 裏，兩天內從零做出來，同時公開了完整的復現提示詞。**這是當下 AI 項目最值得學的工作方式：把提示詞和過程一起開源，別人能直接復現。**

### 別抄的三件事

**第一，別抄它的規模。** 它只有 2,699 行代碼、3.5 MB、兩個 commit（一個作者），這是**極小的**。別被「572 星」嚇到，也別把它當成「大項目」。它小，所以能讀完，所以能抄。

**第二，別把它當成「3D 建模工具」來買。** 它不生成模型，不做材質貼圖，不做角色動畫。你要做的如果是產品 3D 展示，這個項目幫不上你。**它的價值在「講清楚一個機制」，不在「做出好看的 3D」。**

**第三，別指望它一鍵出片。** 短片錄製是可選步驟，要 Playwright + ffmpeg，要寫 plan 文件，一個 44 秒的片段在軟體渲染下跑了 4 分多鐘。**它是「提高講解內容質量」的工具，不是「提高產能」的工具。**

### 順便提醒一個坑

這個項目**只有 2 個 commit、0 個 issue、作者單人開發、上線不到一週**（倉庫創建於 2026-11-25，最後一次推送就在同一天）。

不是說它不好，**是說它還沒有被時間檢驗過。** 572 星是四天攢的（跟 111 星的 chaojifeng 一樣，這個社區的傳播速度驚人）。

**你要抄的是它的思路，不是依賴它的代碼。** 思路不會過時，代碼會。

---

## 七、最後

這個項目最讓我佩服的不是「能用 three.js 畫出發動機」，是**它把「解釋得對」寫成了可檢查的東西**。

一個驅動角度決定一切，所以拖拽是精確的。相位邊界是算出來的，所以圖表和文字不會打架。測試斷言的是狀態變化，所以迴歸能被抓住。踩坑記錄寫進了倉庫，所以下一個人不用再踩一遍。

**它沒有承諾「做出來的都是對的」，它承諾「做錯的會被抓住」。** 這兩件事在商業上的差距，比技術差距大得多。

回到老闆的視角：

> **你的產品能不能被講清楚，取決於你有沒有一個「唯一真相源」。** 有，它就能被拖、能被逐步、能被測試、能在出問題時定位到具體哪一步。沒有，你所有的講解影片、產品演示、銷售 PPT，都是在猜。

作者還有一個動作你可能想抄：他在倉庫裏同時放了兩個同作者的兄弟項目（`open-3d-skills` 547 星、`cinematic-skill` 1127 星），形成了一個「3D 講解」產品線。**一個細分方向做深做透，比什麼都做一遍值錢。**

---

**項目地址**：GitHub `Moh4696/inkworks-skill`（MIT 協議）

**一句話給老闆**：別急着買 3D 工具。先想清楚你的產品有沒有一個「唯一真相源」——有的話，講清楚它是工程問題；沒有的話，先補這個，再談 3D。

---

Eric|瑞哥
廣東 深圳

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

企業的知識、業務數據、客戶數據，留在自己本地，私有化部署，數據不出門。它不是一個聊天工具，而是一套隨業務規模不停進化和最佳化的數字員工系統：文件放進去就能被檢索、被調用；用得越多，AI 越懂這家公司的口徑和打法；經驗從「躺在某個人的腦子裡」變成「長在系統裡」。

官網：kumolabsai.com

---

在這個快節奏的時代，我依然相信面對面、小範圍、高濃度的連結力量。

我致力於搭建一個"去泡沫化"的老闆圈子，重點關注：

🔹 電商全域：國內直播、跨境電商與出海項目孵化

🔹 創投與產投：金融銀行資源對接、企業融資與併購

🔹 內容生態：MCN機構、達人矩陣與品牌整合

🔹 組織建設：企業核心團隊搭建、高管尋訪

**【我的線下局】**

不辦大會，只辦"小會"。

✅ 創業私董會：深度剖析商業難題

✅ 老闆閉門飯：連結同頻靈魂，甚至解決人生大事（高品質單身圈層）

✅ 行業沙龍：聚焦具體賽道，促成實質合作

**篩選標準：**

只歡迎有結果、有邊界感、有長期主義心態的創辦人/合夥人。

時間寶貴，只留給有價值的人。
