---
title: "Rust 寫影片：fframes 比 Remotion 快 30 倍，但真正的護城河不是速度"
date: "2026-12-18"
description: "fframes 是一個用 Rust 程式碼渲染影片的框架，GitHub 7286 星，官方實測比 Remotion 快 17 到 30 倍。本文拆解它的 SVG 樹渲染管線、編譯期雜湊快取、原生預覽與 AI 批註 JSON 通道，也核驗了官方基準測試必須打折扣的地方（99,000 個重疊圓形的 SVG 過度繪製壓力測試，GPU 那一行還來自另一台機器），並給出八個坑和一套可直接重現的上手教學。"
author: "瑞哥观势"
tags:
  - 開源專案
  - Rust
  - AI 影片
  - 影片生成
  - Remotion
  - 降本增效
categories:
  - AI 工具深度解析
keywords:
  - "fframes"
  - "Rust 影片渲染"
  - "Remotion"
  - "svgr 巨集"
  - "compile-time-svgtree"
  - "AI 審片"
  - "即時預覽"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

**結論先行：**

2026 年 12 月 16 日，一個叫 fframes 的 Rust 框架放出 v1.5.0，GitHub 上已經有 7286 個 star。它做一件事：用 Rust 程式碼渲染影片。

官方 README 第一句寫的是「Video vibe coding framework that is actually fast」，官方自己的對比實測裡，它比 Remotion 快 **17 到 30 倍**。

但我更想跟你聊的不是這個倍數。這個專案真正有意思的地方，是它**從架構設計上就不是給人寫影片的，是給 AI 代理寫影片的**。

它的 skill 檔案裡明確寫著：不允許用 Python、shell 或者 ffmpeg 腳本去剪片、拼接、變速、調色，也不允許用腳本產生 Rust 程式碼或資料表。所有的時間軸、動畫曲線、音軌位置必須寫在 Rust 程式碼裡。

翻譯成人話：**別的框架把程式碼當草稿紙，fframes 把 Rust crate 當成影片的唯一真相源。**

這對你意味著什麼？意味著一個 AI 代理寫出來的影片，不是「一段能播放的素材」，而是**一個可以被人 review、可以被打回去重寫的程式**。這是兩種完全不同的生產資料。

**一個反直覺的事實**：Remotion 是 React 生態，生態成熟、招人好招；fframes 是 Rust，學習曲線陡得多。但如果你現在的痛點是「同一個模板影片，一週要出 30 條不同文案版本」，那你缺的不是生態，是**渲染速度和可迭代性**。前者 Remotion 也能做，但每改一句話都要重啟瀏覽器重新渲染，代理的迭代迴圈會被拖死。

---

**一、它到底是怎麼運作的**

fframes 的核心抽象只有一個：**每一幀返回一棵 SVG 樹**。

你實作一個 `Video` trait，告訴框架多寬多高多少幀，然後寫一個 `render_frame` 方法，返回一棵用 `svgr!` 巨集寫的 SVG 樹。巨集的寫法和 JSX 幾乎一樣，只是大括號裡塞的是 Rust 運算式。

```rust
fn render_frame(&self, frame: Frame, ctx: &FFramesContext) -> fframes::Svgr<'_> {
    fframes::svgr!(
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
            <rect x="400" y="400" width="200" height="200" fill="blue"
                transform={frame.animate(fframes::timeline!(
                    at 0., animate Transform::translate(0, 0) => Transform::translate(200, 480),
                    Easing::Linear,
                    at 2. => 6.0, animate Transform::translate(200, 480) => Transform::translate(750, -400),
                    Easing::Linear,
                ))}/>
        </svg>
    )
}
```

就這一層。沒有場景樹、沒有時間軸編輯器、沒有屬性面板。`timeline!` 巨集負責關鍵影格和緩動，`Frame` 結構體告訴你現在是第幾幀、第幾秒。

然後往下就是一條工業級的渲染管線（這段是我讀原始碼 `fframes/src/lib.rs` 的模組註解得到的，不是猜的）：

1. 影片時長、場景劃分、音軌位置在渲染開始時**解析一次**，變成影格時間線
2. 每幀並行渲染，所以 `render_frame` **必須是純函式**，不讀檔案、不做 IO、不 panic
3. SVG 樹交給渲染後端光柵化：CPU 用 tiny-skia，GPU 用 Skia（Metal 或 Vulkan）
4. 分段編碼走 FFmpeg，最後拼接、混音、封裝

有幾個設計細節值得單獨拎出來，這是它快的真正原因：

**編譯期生成 SVG 樹。** 開啟 `compile-time-svgtree` 特性後，巨集在編譯期就把 SVG 樹生成好，而且**不含 `{}` 插值的子樹會帶一個靜態雜湊**，渲染後端可以跨影格快取光柵化結果。反過來，如果你把動畫包在靜態裝飾外面，快取就失效了。這條規則直接寫進了 API 說明文件。

**場景用 `Overlap::Previous(0.4)` 做交叉淡化**，是加在 `duration()` 之上的，不是取代。所以你算場景時長的時候，得按「cue 差值」算，然後再疊 0.5 秒的轉場視窗。這種設計比 Remotion 的 `TransitionSeries` 更直白，也更不容易算錯。

**原生即時預覽視窗 + AI 審片通道。** 這是我認為整個專案最被低估的部分。預覽視窗裡可以右鍵在畫面上批註、畫圈、手寫，按 Enter 送出。送出之後，每條批註會以**一行 JSON** 的形式輸出到 stdout。

原文寫得很清楚：`"event":"fframes.review"`，帶 `text`、`frame`、`timecode`，如果有畫圖還會帶 `image_path`（該影格帶批註的全解析度 PNG 的絕對路徑）。

**一個正在執行的 AI 代理可以一直讀這個 stdout，拿到你的批註，然後去改 Rust 程式碼，改完重新渲染，再讓你看下一版。** 整個「提意見 → 改程式碼 → 出新片」的迴圈，是程式化閉環，不是人在剪輯軟體裡拖時間軸。

---

**二、官方的速度實測，要打折扣看**

儲存庫裡有一個 `render-bench/vs-remotion/` 目錄，官方自己寫了對比腳本。我把原始數據撈出來了（M5 Max，單次執行）：

| 管線 | 完整 MP4 匯出耗時 | fframes GPU 加速比 |
| --- | ---: | ---: |
| fframes + Skia GPU | 4.074 s | — |
| fframes CPU（tiny-skia） | 69.740 s | 17.12× |
| Remotion + FFmpeg，18 標籤頁 | 109.227 s | 26.81× |
| Remotion + MediaBunny | 121.132 s | 29.73× |

M4 Max 上同機對比：fframes CPU 81.141 秒，Remotion + FFmpeg 118.680 秒，Remotion + MediaBunny 131.637 秒。

**先說好消息**：README 標題寫「over 30x faster than remotion」，實測最快 29.73×，這基本是誠實的，沒有吹牛。作者還專門用八標籤頁又跑了一次，得到 98.759 秒，也就是 24.24×。

**現在說必須打折扣的地方**。這個基準測試的 README 自己寫了一句免責聲明，原文是：

> This is an SVG overdraw stress test, not a claim about all Remotion videos.

場景是 **9.9 萬個互相重疊的圓形加 1000 個變化的數字面板**，1000×1000 的 viewBox 拉伸到 3840×2160，10000 個半徑在 16 到 28 之間做動畫。這是**極端 SVG 過度繪製壓力測試**，不是典型的 Remotion 影片。

差別在哪？Remotion 的強項是 React 元件複用和瀏覽器裡現成的 CSS 動畫生態；fframes 的強項是純 SVG 樹 + 原生光柵化。**你影片裡 DOM 元素越多、複用越充分，Remotion 的優勢就越明顯，差距就越小。** 官方自己也承認：「等位元率目標不保證等品質」。

還有幾條限制得說清楚：

• 加速比是**同機對比**，不是「fframes 快 30 倍」的普適結論，硬體不同比值會變
• fframes GPU 那一行是在 M4 Max 上測的（usvgr 0.46.1，fast shapes），**和其他三行不是同一台機器**，所以嚴格來說這張表裡 GPU 那一行不能直接橫比
• 每個管線限時 10 分鐘，超時就砍
• 「快」是匯出快，**不等於你的迭代快**。你的迭代快不快，取決於你改一行文案之後要重跑多少東西

最後這條才是關鍵，也是我要說下面那段的前鋪。

---

**三、fframes 真正的護城河：預覽**

Remotion 也有預覽，也有熱更新。但 fframes 的預覽是**原生視窗**，不是瀏覽器分頁。

它支援什麼？拖動膠片條擦洗，點場景標記停在首幀，`[` `]` 跳場景，`,` `.` 單幀步進，空格播放/暫停。全螢幕時時間軸仍然可見，視窗裡按 `Shift+T` 隱藏時間軸、`T` 喚回。

影片視窗裡右鍵可以暫停並寫批註，按住右鍵拖動可以手寫畫圈，Shift + 拖動畫矩形，Cmd/Ctrl+Z 復原，`Cmd/Ctrl+Shift+Z` 重做。批註和標記在播放和擦洗時，會在標註影格前後各五秒內淡入淡出。交叉淡化期間做的批註，只在兩個場景重疊時出現。

還有一個細節我覺得是神來之筆：JSON 欄位 `anchor` 保存原始右鍵位置（影片像素座標），畫和復原都**不會移動這個錨點**。也就是說代理拿到批註時，知道的是「在畫面哪個位置」，不是「在視窗哪個位置」。視窗縮放了也不影響。

macOS 上預覽會用 VideoToolbox 硬解，格式不支援才回落到軟體解碼。GPU 預覽直接用 Skia 畫進視窗 drawable，預設緩衝區最多快取四棵準備好的場景樹，拖時間軸時只準備指標下的那一幀。解碼器會複用已經沒有任何場景樹持有的影格的像素緩衝區。

**把這段翻譯成經營語言**：你在做 AI 影片生產，瓶頸不是「最終匯出多快」，是「從點子到看到第一版要多久」。fframes 的原生預覽 + JSON 批註通道，把這個迴圈從「分鐘級」壓到「秒級」，前提是你的影片是用程式碼寫的。

這才是 Rust 帶來的紅利。不是渲染快，是**回饋快**。

---
**四、必須知道的坑**

這是我最想幫你省錢的部分。

**坑一：一個人維護的專案。** 作者是 Dmitriy Kovalenko 一個人，儲存庫從 2021 年 11 月建立至今，MIT 授權，40 個 open issue。這不是批評，是說清楚：**你上生產必須自己 fork 兜底**，別指望上游給你 SLA。

**坑二：版本號在飛。** crates.io 上 fframes 最新是 `1.5.1-rc.0`（2026-12-17），往前看是 `1.4.5-rc.9`、`1.4.5-rc.8`、`1.4.5-rc.7`、`1.4.5-rc.4`。**一週內出了好幾個 rc**。這意味著兩件事：更新很勤快是好事，但 **API 破壞性變更會跟著來**。鎖定版本號，別跟 latest。

**坑三：CI 快取會導致 SIGILL。** 這個坑很硬。README 裡明確寫：不用 `build-portable` 特性時，原始碼編譯會用 `-march=native -mtune=native`。你在 CI 上快取了這個產物，換一台 CPU 不同的 runner 復原，就會 `SIGILL`（非法指令）直接崩。修法是在 Cargo.toml 裡加：

```toml
[target.'cfg(not(any(target_arch = "wasm32", windows)))'.dependencies]
fframes = { workspace = true, features = ["build-portable"] }
```

**坑四：字型必須在 media 目錄裡。** 文字渲染成錯的字型時，`inspect` 會報 `No match for ... font-family`。把字型檔案放進專案的 `media/` 資料夾，用它的確切 family name。`include_media_dir!` 巨集會把每個檔案變成一個欄位，字型按 family name 註冊。

**坑五：multi-scene 範本只支援 16:9。** 直向或方形要用 `--template single-scene`，否則 `cargo fframes new` 直接報錯。

**坑六：Skia 從原始碼編譯時的 bindgen 報錯。** 只在同時開 `metal` 和 `vulkan` 時出現。macOS 上 `export LIBCLANG_PATH=$(xcode-select -p)/Toolchains/XcodeDefault.xctoolchain/usr/lib` 就好。

**坑七：Windows 上編解碼器 feature 要關掉。** Windows 鏈的是 BtbN 的預編譯 FFmpeg 9.0 共用函式庫，不能從原始碼編譯，所以 `h264`、`h265` 這些 codec feature 必須留著不開，否則建置直接失敗。

**坑八（這條最容易被忽略）：你的程式碼就是你的影片。** 改一句話措辭，重算繪的是整棵樹。fframes 的快是「相對 Remotion 快」，不是「不重算繪」。一個 3000 個元素的場景，改文案照樣要重新走一遍光柵化。**指望範本化批量出片，得先想清楚哪些部分是編譯期常量。**

---

**五、上手教學，從零到出片**

**環境準備**

macOS：

```sh
brew install pkg-config ffmpeg x264 x265 opus nasm ninja
```

Debian / Ubuntu：

```sh
sudo apt-get install -y yasm nasm ffmpeg libx264-dev libx265-dev libopus-dev libclang-dev clang ninja-build libvpx-dev libasound2-dev
```

Arch：

```sh
sudo pacman -S ninja yasm nasm ffmpeg x264 x265 opus clang
```

**方式一：走 AI 代理（推薦，也是這個專案的主打）**

```sh
npx skills add https://fframes.studio
```

裝完 `fframes-video` skill，讓你的代理直接開工。官方 skill 裡有一條鐵律我特別認同：

> 影片就是那個 Rust crate 和 `media/`。

所有可重複使用的繪製邏輯寫進 Rust，定時的字幕文字和逐詞中繼資料可以放在 VTT/JSON 裡透過同一套媒體提供者載入。**原始檔案照使用者給的樣子放進 `media/`**，不要自己轉碼改名。

**方式二：手動起專案**

```sh
cargo install --locked cargo-fframes
cargo fframes new my-video --format landscape --fps 30 --yes
cd my-video && cargo run --release -- preview
```

參數：`--template single-scene|multi-scene`、`--format landscape|portrait|square|uhd`、`--fps`、`--title`、`--backend`。

**想跟上游 main 分支走**，加 `--git https://github.com/dmtrKovalenko/fframes`。

**算繪和輸出**

```sh
cargo run --release -- render out.mp4
```

從儲存庫裡預覽任意範例：

```sh
just preview hello-world
just render beta
```

**只輸出單格檢查**，不裝 Skia 也能跑：

```sh
cargo fframes new my-cpu-video --backend cpu --yes
cd my-cpu-video && cargo run --release -- frame 1s
```

**CPU 後端專案沒有 `preview` 命令**，這是設計如此，不是 bug。

**第三步：把 AI 代理接進審片循環**

這是這套工作流的關鍵一步，也是官方 skill 裡 `Follow live preview comments` 那一節講的內容。

代理啟動預覽，然後**持續讀 stdout**，直到預覽結束。每收到一行 `fframes.review` JSON，就去改對應的 Rust 程式碼，重新算繪。批註帶 `image_path` 的時候，代理可以直接開啟那張 PNG 看畫在哪。

原文明確寫了一句，很見功力：

> Submitting a comment does not start a new agent turn.

提交批註不會觸發新的代理回合。也就是說，這套東西設計成**代理主動輪詢 stdout**，而不是靠事件喚醒。這避免了「代理等回覆、等回覆、等回覆」的循環空轉。

**第四步：交付**

skill 裡給的交付順序是：先定清楚這段影片的調性和要傳達的那一件事，再選聲音（音樂的節奏和 beat 決定所有時間軸），然後設計運動，**最後**才是寫程式碼。

這條順序聽著像廢話，但對 AI 代理是剛需。代理最容易犯的錯是一上來就畫，然後發現節奏不對，全部推倒重來。

---

**六、我的判斷：這個專案適合誰，不適合誰**

**適合的場景，我列三個：**

• **同一範本、大量變體。** 一週出 30 條不同文案的影片，範本骨架用靜態子樹（享受雜湊快取），變的只有文案和配色。改一個字不用重算繪整片的話，你會感謝編譯期雜湊這個設計。

• **需要人審、需要打回重寫的交付流。** 老闆給批註，代理接批註改程式碼，再出片。這個循環在 Remotion 裡要靠人把批註變成 issue 或評論再回寫程式碼，摩擦大得多。

• **有音訊、需要卡點、需要精確到格子的片子。** 字幕、逐詞高亮、VTT 解析、音訊混音（求和、閃避、淡入淡出、主限幅）都在函式庫裡，不用你自己拼 ffmpeg 濾鏡鏈。

**不適合的場景，我也直說：**

• **團隊裡沒有人寫 Rust。** 學習曲線不是一週能吃下的，招人成本實實在在。你要是只有前端和設計，那 Remotion 的招人優勢壓倒性。

• **需要大量重複使用現成 React 元件生態的專案。** fframes 是 SVG 樹，不是 DOM。你的圖表庫、動畫庫、互動元件庫全都用不上。

• **「我要做一條複雜的三維動畫」。** 它確實有 3D 能力（`fframes::three_d`、Three.js 整合），還有 GPU shader 層（SkSL 背景 + Shadertoy 光線步進器裁進卡片），但這是 Rust 側的 3D，不是 WebGL 側的 3D。生態厚度跟 Three.js 比還是差著量級。

• **純 Lottie 播放。** 它支援 Lottie，但「每個動畫都是 Lottie 檔案、音樂在 Rust 裡合成」這種片子，用現成工具更快。

**一句總結我的立場**：如果你已經在用 AI 代理批量生產影片，fframes 值得花一個下午試一次；如果你在組建傳統影片團隊，Remotion 仍然是更安全的選擇。

**你現在可以做的三件事：**

1. 拿一條你已經做過的、最簡單的 10 秒影片，用 fframes 重做一遍，只為感受「改一行到出片」的真實耗時。這個數字會替你做決定。
2. 把你現在跑批量影片的那套流程裡，**最耗人工的那一步**單獨拎出來。如果那一步是「人肉看片然後打回」，原生預覽 + JSON 批註通道能直接解決它；如果那步是「找素材」，換框架幫不上忙。
3. 如果決定試，**第一件事是 fork 儲存庫鎖版本**，別直接依賴 crates.io 的 latest。一個人維護的專案，你的 fork 就是你的保險。

---

Eric|瑞哥
廣東 深圳

✅前IBM架構師｜區塊鏈書《區塊鏈核心技術與應用》合著者
技術程式碼儲存庫:https://github.com/gyc567
個人網站:www.topdigg.com
💼新加坡資管公司前CTO
👉公众号「瑞哥观势」主理人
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
