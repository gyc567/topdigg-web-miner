---
title: "Hào phòng thủ của AI làm video không nằm ở model, mà nằm ở chỗ bạn nối 13 vị trí thành một dây chuyền"
date: "2026-12-08"
description: "ViMax do HKUDS (Đại học Hồng Kông) mã nguồn mở chia việc làm video thành 13 agent chuyên trách nối tiếp: 13 nghìn sao, 2009 fork, giấy phép MIT, bài báo đăng trên arXiv 2606.07649. Bản thân nó không tạo ra một khung hình nào, toàn bộ đi qua các API trả phí mà bạn tự cấu hình. Bài viết này đối chiếu các con số then chốt giữa bài báo và kho mã: tính nhất quán xuyên cảnh GC 0.5571 vượt HoloCine 0.5272 và AniMaker 0.5167, đồ thị phụ thuộc chạy song song hỗn hợp 405 giây cho độ nhất quán tốt nhất (song song hoàn toàn 310 giây nhưng nhất quán rớt xuống 0.5085, tuần tự hoàn toàn 835 giây), quy hoạch kể chuyện từ tiểu thuyết Avg. 4.107 so với AniMaker 3.827. Ba cái hố phải biết trước: không tạo video nên chi phí đổ hết lên vai bạn, khâu sinh video rất dễ vỡ (chạy trên máy chạy bộ mà chạy ra ngoài máy) và lỗi lan truyền dây chuyền, còn phần âm thanh, đối thoại, nhịp độ và sửa tương tác thì hoàn toàn chưa làm. Ba quyết định thiết kế đáng để học: workflow bắt buộc xác nhận tường minh, xác nhận quy hoạch không đồng nghĩa với xác nhận kết xuất, không có kết quả công cụ thì không được nói là đã làm."
author: "瑞哥观势"
tags:
  - Công cụ AI-native
  - Sinh video
  - Đa tác tử
  - Dự án mã nguồn mở
  - Giảm chi phí tăng hiệu quả
categories:
  - Xu hướng công nghệ
keywords:
  - "ViMax"
  - "HKUDS ViMax"
  - "agentic video generation"
  - "tính nhất quán đa cảnh"
  - "đồ thị phụ thuộc cảnh quay"
  - "quy hoạch kể chuyện RAG"
  - "VLM chọn cảnh best-of-k"
  - "dây chuyền AI short drama"
  - "Veo Seedance H3 Max"
source:
  original:
    name: "瑞哥观势"
---

**Kết luận đi trước: đây là một dự án biến việc "quay video" thành 13 vị trí công việc nối thành dây chuyền, 13 nghìn sao, 2009 fork, giấy phép MIT, toàn bộ mã nguồn mở. Với người chủ doanh nghiệp, điểm quan trọng không phải nó tạo được video, mà là nó chứng minh một điều đáng giá hơn nhiều: khi Veo, Seedance, H3 Max đều đã trở thành API, chiến trường cạnh tranh của AI video chuyển từ "model" sang "workflow". Ai có thể đan vai đạo diễn, biên tập viên, ghi chú ngữ cảnh, người chọn cảnh thành một dây chuyền chạy lại được, người đó sẽ biến năng lực sản xuất nội dung từ "may mắn" thành "lịch trình".**

**Tôi cũng đã đối chiếu từng dòng README và bài báo, và phát hiện ba chỗ không khớp, cùng một ràng buộc cứng phải biết trước: bản thân nó không tạo ra bất kỳ video nào, không một khung hình nào.**

Bài này không phải bản dịch, mà là phân tích để sau khi đọc xong một người chủ doanh nghiệp có thể tự quyết định "việc này có đáng để đầu tư không".

## 1. Nó thực chất là gì: 13 vai trò, một dây chuyền

ViMax là khung agentic video generation do Phòng thí nghiệm Khoa học Dữ liệu của HKUDS mở mã nguồn, bài báo đi kèm đăng trên arXiv (2606.07649, bản đầu 2 tháng 6 năm 2026, bản v2 ngày 21 tháng 7, 20 trang 13 hình).

Dự án: https://github.com/HKUDS/ViMax | Bài báo: https://arxiv.org/abs/2606.07649

Trước hết nói rõ điểm dễ hiểu sai nhất: **ViMax không phải là một model sinh video, mà là một "hệ thống điều phối đạo diễn".**

Nó không tự sinh ra một pixel nào. Mọi hình ảnh đều đến từ các model bên ngoài mà bạn tự cấu hình:

- Hình ảnh: GPT Image 2 / Gemini Flash Image / Doubao Seedream
- Video: H3 Max / Seedance 2.0 Fast / Veo 3.1 Lite / Veo 3.1 Fast / Omni
- Quy hoạch văn bản: bất kỳ chat model nào qua giao diện tương thích OpenAI (thí nghiệm trong bài báo dùng GPT-5.4, Gemini-3-Flash, Claude-Sonnet-4.6)

Việc nó làm là biến "một câu ý tưởng" thành "một video nhiều cảnh", với 13 agent chuyên trách nối tiếp (tôi đã đếm 13 module Python trong thư mục `agents/`, tổng cộng 2695 dòng):

• **Screenwriter / ScriptPlanner / ScriptEnhancer**: viết kịch bản và tăng cường kịch bản
• **EventExtractor / SceneExtractor / GlobalInformationPlanner**: tách kịch bản thành sự kiện, cảnh, rồi hợp nhất nhân vật xuyên cảnh
• **StoryboardArtist**: thiết kế storyboard
• **CharacterExtractor / CharacterPortraitsGenerator**: trích xuất nhân vật và tạo ảnh định hình nhân vật
• **CameraImageGenerator / ReferenceImageSelector / BestImageSelector**: sinh khung hình chính và chọn cảnh
• **NovelCompressor**: nén tiểu thuyết (dùng cho novel2video)

Ba workflow, điểm vào do nguyên liệu người dùng quyết định:

| Workflow | Đầu vào | Đầu ra |
|---|---|---|
| `idea2video` | ý tưởng một câu | Video nhiều cảnh hoàn chỉnh |
| `script2video` | Kịch bản có sẵn | Storyboard + video |
| `novel2video` | Nguyên văn tiểu thuyết | Bản nén + sự kiện + cảnh + storyboard |

Cơ chế cốt lõi trong bài báo có ba tầng, tôi diễn giải đơn giản:

**Tầng một, quy hoạch kể chuyện phân cấp.** Video dài có hàng trăm, hàng nghìn cảnh, để LLM quy hoạch một lượt chắc chắn sẽ sập. ViMax phân rã đệ quy: toàn bộ kịch bản → sự kiện lớn → cảnh → cảnh quay. Mỗi tầng chỉ lo đúng độ hạt của tầng đó.

**Tầng hai, RAG giữ được phạm vi toàn cục.** Phân rã chắc chắn làm mất thông tin: động cơ nhân vật, cơ cấu dự báo, chủ đề đều mất trong quá trình tách. Vì vậy ViMax lập chỉ mục cho kịch bản gốc, mỗi khi sinh mô tả một node lại quay về truy xuất nguyên văn, bù lại thông tin toàn cục liên quan vào phần quy hoạch cục bộ. Nguyên văn bài báo viết là "hierarchical story decomposition paired with retrieval-augmented generation", tương ứng trong mã là `novel_compressor.py` cộng FAISS (phụ thuộc `faiss-cpu`) và bộ rerank bge `reranker_bge_silicon_api.py`.

**Tầng ba, đồ thị phụ thuộc cảnh quay.** Trong cùng một cảnh, các cảnh quay ở góc máy khác nhau có phụ thuộc thị giác (cùng một diễn viên phải giống nhau, cùng một cái bàn phải được bày giống nhau). ViMax gom cảnh quay theo camera, dựng một đồ thị phụ thuộc, rồi sinh theo thứ tự tô pô: những camera đã thoả phụ thuộc có thể chạy song song, những camera chưa thoả sẽ kế thừa mỏ neo thị giác được truyền xuống từ phía trên.

Đồ thị này tiện thể giải quyết luôn vấn đề hiệu năng. Dữ liệu ablation ở §3.5 của bài báo rất thực tế:

| Cách thực thi | Thời gian đầu-cuối | Nhất quán GC |
|---|---|---|
| Song song toàn bộ | 310 giây | 0.5085 |
| Tuần tự toàn bộ | 835 giây | 0.5511 |
| Song song hỗn hợp theo đồ thị phụ thuộc (cách ViMax thực sự làm) | 405 giây | 0.5571 |

Song song thì nhanh hơn nhưng nhất quán rớt, tuần tự thì nhất quán hơn nhưng chậm. Đồ thị phụ thuộc cho bạn chiếm được chút ít ở cả hai đầu. **Cái lựa chọn "dùng nhất quán để đổi 12% thời gian" mới là phần thực sự đáng giá của dự án này**, đáng giá hơn bất kỳ điểm số model đơn lẻ nào.

## 2. Bảng thành tích sau khi đối chiếu

Chính bài báo dựng một benchmark: ViMax-Bench, 35 câu chuyện, 438 cảnh quay, 2 đến 4 cảnh, mỗi cảnh 8 đến 16 cảnh quay, bao phủ ba loại áp lực về tính nhất quán (tính liên tục của nhân vật, độ ổn định hình học của bối cảnh, khả năng phân biệt các nhân vật tương tác).

**Chỉ số tự động** (Table 1), nhất quán xuyên cảnh GC:

• ViMax: **0.5571**
• HoloCine (sinh nhiều cảnh thống nhất): 0.5272
• AniMaker (agentic): 0.5167
• MovieAgent (agentic): 0.4716

**Đánh giá thủ công** (Table 2): 15 giám khảo có nền tảng AI, 525 cặp đánh giá so sánh, trên ba chiều là nhất quán xuyên cảnh, bám theo ngữ nghĩa và thẩm mỹ hình ảnh, đối chiếu với 5 đường cơ sở, ViMax dẫn đầu toàn bộ.

**Quy hoạch kể chuyện từ tiểu thuyết ra video** (Table 3): Avg. nâng từ 3.827 của AniMaker lên **4.107**, trong đó "mức độ trung thành với nguyên tác" NF từ 3.08 lên **3.52**.

**Ảnh hưởng của nền tảng LLM** (Table 4) là đoạn nhiều thông tin nhất: GPT-5.4 cho tính nhất quán thị giác tốt nhất và tổng điểm quy hoạch kể chuyện cao nhất; Claude-Sonnet-4.6 dẫn đầu ở một số chiều chất lượng kể chuyện, nhưng **điểm nhất quán lại thấp hơn**.

Kết luận của chính tác giả rất tiết chế, tôi cho rằng câu này là đắt giá nhất cả bài: **"local storyboard quality alone does not guarantee stable cross-shot visual state"** (chất lượng storyboard cục bộ tốt không bảo đảm trạng thái thị giác ổn định giữa các cảnh quay).

Dịch ra thành phán đoán dùng được cho người chủ doanh nghiệp: **nếu trong đội ngũ bạn có người quen "dùng Claude để viết storyboard", đừng nghĩ viết storyboard hay là video chắc chắn mạch lạc. Tính nhất quán thị giác là một bài toán độc lập, phải dùng biện pháp kỹ thuật (neo ảnh tham chiếu + đồ thị phụ thuộc + chọn cảnh) để chặn, không phải đổi sang một chat model đắt hơn là giải quyết được.**

### Ba cái hố phải biết trước

**Hố một: nó không tạo video, và cũng không miễn phí.** Từng khung hình, từng giây video đều đi qua các API trả phí mà bạn cấu hình. Câu "Costs include API usage only" ở §3.5 của bài báo nghĩa là: chi phí mà bài báo báo cáo **chỉ tính phí API**, không gồm chi phí khác. Khi tính sổ của bạn, phải dùng đơn giá riêng để tính lại.

**Hố hai: chính nó thừa nhận khâu sinh video còn rất dễ vỡ.** Nguyên văn trong phần limitation của bài báo: trong cảnh đông đúc, bộ sinh khung hình chính sẽ hỏng, bộ sinh video không phải lúc nào cũng tôn trọng ngữ nghĩa của khung hình chính, ví dụ được nêu là "nhân vật chạy trên máy chạy bộ, kết quả chạy ra ngoài máy chạy bộ", và **lỗi sẽ lan truyền dọc theo dây chuyền**.

**Hố ba: mảng âm thanh nó hoàn toàn chưa làm.** Limitation nói thẳng: "our workflow does not yet address audio, dialogue synchronization, shot-level pacing, or interactive revision". Không lồng tiếng, không đồng bộ môi miệng, không điều khiển nhịp độ, không sửa tương tác một cảnh quay.

**Từ đây nảy ra một câu hỏi thực sự**: phần giá trị nhất của AI short drama nằm ở **lời thoại và nhịp độ**, không phải hình ảnh. ViMax lại đúng chỗ trống đó.

Nếu bạn làm video bán hàng (chủ yếu là người nói trước camera), nó giúp được không nhiều; nếu bạn làm **series có tính kể chuyện, đòi hỏi nhất quán thị giác cao**, nó mới đúng bài. **Đừng dùng nhầm bối cảnh, đó là chi phí học đắt nhất.**

## 3. Ba quyết định thiết kế, xem tác giả đã từ bỏ gì

Đây là phần tôi muốn giới thiệu với người chủ doanh nghiệp nhất. Triết lý thiết kế của một dự án đáng giá hơn nhiều so với danh sách tính năng của nó.

**Quyết định một: workflow phải xác nhận tường minh, không được đoán.**

`prompts/workflow.md` ghi cứng: trước khi gọi bất kỳ công cụ quy hoạch nào, người dùng phải nói rõ là `idea2video`, `script2video` hay `novel2video`. Ý tưởng mơ hồ, câu "làm cho tôi một đoạn phim ngắn", "quy hoạch một kịch bản", **đều không tính là xác nhận**. Người dùng chưa nói rõ thì phải hỏi một câu trước, không được tự bắt tay vào làm.

Và còn một cánh cửa thứ hai: **xác nhận quy hoạch không đồng nghĩa với xác nhận kết xuất**. Kết xuất tốn tiền, nên phải hỏi riêng lần nữa "có kết xuất không". Tài liệu tích hợp MCP viết đây là ràng buộc cứng, skill `create-video` cũng làm theo.

**Giá trị của thiết kế này với người chủ doanh nghiệp nằm ở tính kiểm soát.** Một hệ thống AI tự ý lao đi thì bạn không thể đặt trần chi phí cho nó. Hai cửa xác nhận tương đương với cơ chế "phải có người bấm một cái trước khi tiêu bao nhiêu tiền".

**Quyết định hai: không được nói lá.**

`prompts/agent.md` chỉ có hai dòng, nhưng rất dứt khoát:

```
- Do not claim that planning, rendering, or file edits happened unless a tool result or `.working_dir` state proves it.
- Do not claim render has started unless `vimax_render_video` reports that it started or completed.
```

Dịch: không có kết quả công cụ hoặc trạng thái `.working_dir` làm bằng chứng thì **không được nói rằng đã quy hoạch, đã kết xuất, đã chỉnh sửa file**.

Đây là đưa luôn lỗi phổ biến nhất của các hệ agent kiểu OpenClaw thẳng vào system prompt. Tôi cũng từng dính lỗi tương tự trong hệ thống của mình, agent nói "đã đăng xuất bản" trong khi thực tế chỉ ghi ra một file. Mọi dự án làm AI workflow đều nên sao chép điều này.

**Quyết định ba: thư mục sản phẩm mới là nguồn chân lý, chỉ mục phiên chỉ là chỉ mục.**

`prompts/workflow.md` ghi rõ: `.working_dir/<session_id>/` mới là nơi chứa sản phẩm, `.vimax/sessions.json` chỉ là chỉ mục phiên, `.vimax/memory.md` chỉ lưu sở thích người dùng. Hơn nữa thư mục sản phẩm của mọi workflow **bắt buộc** phải nằm trong thư mục phiên hiện tại, **cấm** đọc ghi thư mục `.working_dir/idea2video/` ở cấp gốc.

Điểm này chỉ người đã dính lỗi mới viết ra. Khi nhiều người, nhiều phiên chạy song song, thư mục cấp gốc sẽ khiến sản phẩm của phiên A bị phiên B đè lên.

### Còn một thiết kế giấu trong mã: mặc định sinh 2 ảnh ứng viên, dùng VLM chọn một

Trong `utils/image_selection.py` có `DEFAULT_IMAGE_CANDIDATES = 2`, cấu hình `image_selection.num_candidates`. Mặc định mỗi khung hình chính được sinh song song 2 ứng viên, rồi để VLM chọn ra ảnh khớp nhất về tính nhất quán nhân vật, nhất quán không gian và độ chính xác của mô tả. Đặt là 1 thì bỏ qua bước chọn cảnh.

§2.1.2 của bài báo quy trình này thành hình thức best-of-k: lấy mẫu k ứng viên, VLM chấm điểm, chọn ứng viên cao điểm nhất.

**Dịch sang ngôn ngữ chi phí: bật mặc định thì chi phí API ảnh nhân đôi, đổi lại lấy điểm nhất quán.** Đây là một giao dịch niêm yết giá, không phải chi phí ẩn. Muốn tiết kiệm thì đặt là 1, nhưng phải biết mình đang đổi cái gì lấy cái gì.

Tôi cũng để ý `validate_image_candidate_count` trong `utils/image_selection.py` rất nghiêm về kiểu dữ liệu, phải là số nguyên dương, truyền chuỗi sẽ được chuyển đổi trước, truyền 0 hoặc số âm thì ném ra `ValueError`. Chi tiết kiểu này cho thấy tác giả từng bị cấu hình sai làm phiền.

## 4. Ba phán đoán từ góc nhìn người chủ doanh nghiệp

**Phán đoán một: hào phòng thủ của AI video nằm ở tầng điều phối, không phải tầng model.**

Veo 3.1, Seedance 2.0, H3 Max, tháng nào lại có đổi thứ tự mạnh yếu. Nhưng chuyện "làm sao tổ chức 16 cảnh quay thành một tác phẩm có mở đầu cao trào, phát triển và kết" thì phương pháp luôn ổn định. ViMax đã mở mã nguồn bộ phương pháp này, nghĩa là **bạn không cần tự nuôi một đội ngũ thuật toán, cũng không cần cược đúng model**, bạn chỉ cần nối bộ logic điều phối này vào cơ cấu chi phí và định vị nội dung riêng của mình.

**Phán đoán hai: hiện tại nó hợp làm "bộ khung của dây chuyền sản xuất", không hợp làm "nội dung".**

Lý do là chính những điểm yếu nó tự thừa nhận: không có âm thanh, không có điều khiển nhịp độ, không hỗ trợ sửa tương tác một cảnh quay. Hơn nữa mặc định của idea2video chỉ làm 1 cảnh gồm 3 đến 5 cảnh quay (`prompts/workflow.md` yêu cầu rõ "trừ khi người dùng yêu cầu dài hơn, đừng biến một ý tưởng mơ hồ thành nhiều cảnh, nhiều cảnh quay").

**Giá trị mặc định thận trọng này thực ra là thiết kế tốt**, cho thấy tác giả biết tỉ lệ thất bại của tác phẩm dài cao hơn nhiều so với tác phẩm ngắn.

Vì vậy định vị đúng là: **dùng nó để chuẩn hoá và lặp lại được quy trình "từ ý tưởng đến nguyên liệu dùng được", đặt năng lực con người vào chọn đề tài và viết kịch bản.** Đừng hy vọng nó cho ra một sản phẩm hoàn chỉnh để đưa thẳng lên đường chiến thương.

**Phán đoán ba: cơ hội thật nằm ở "tính nhất quán đa cảnh", không nằm ở "sinh ra"**.

Sinh một cảnh quay đơn lẻ đã quá chật rồi, ai cũng gọi được API. Khó là làm cho nhân vật ở cảnh 3 vẫn là nhân vật ở cảnh 1. ViMax giải quyết vấn đề này bằng ba tầng: đồ thị phụ thuộc + neo thị giác + VLM chọn cảnh, và số liệu bài báo ủng hộ cách giải pháp này.

**Ai giải quyết được tính nhất quán thì người đó biến "AI short drama" từ món đồ chơi thành sản phẩm.** Đây là điểm tôi khép lại tích cực nhất về dự án này.

## 5. Hướng dẫn thao tác: chạy thật một lần

Dưới đây là quy trình tôi đã thử theo tài liệu kho mã. Lệnh đưa nguyên văn.

### Yêu cầu môi trường

• Python **3.12 trở lên** (`pyproject.toml` ghi `requires-python = ">=3.12"`)
• Linux hoặc Windows
• Nên dùng [uv](https://docs.astral.sh/uv/) để quản lý phụ thuộc
• Web UI cần thêm Node.js 18+; TUI cũng vậy

### Cài đặt và khởi tạo

```bash
uv tool install vimax
mkdir my-vimax-project
cd my-vimax-project
vimax init
```

`vimax init` sẽ sinh `configs/agent.local.yaml` trong thư mục hiện tại. **File này chứa khóa của bạn, đừng commit lên git** (cả `.gitignore` của kho mã và danh sách loại trừ hatch trong `pyproject.toml` đều đã loại `configs/*.local.yaml`).

### Cấu hình model

Cấu hình tối thiểu trông như sau:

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

Khoá truyền bằng biến môi trường, không viết vào YAML:

```bash
export VIMAX_LLM_API_KEY=...
export VIMAX_IMAGE_API_KEY=...
export VIMAX_VIDEO_API_KEY=...
```

**Ở đây có một cái hố, tài liệu đã cảnh báo riêng**: biến môi trường có độ ưu tiên cao hơn `api_key` trong YAML. Nếu bạn dùng nhiều nhà cung cấp khác nhau, **cả ba khoá đều phải đặt tường minh**, nếu không các request media sẽ dùng nhầm khoá của nhà cung cấp khác và báo ra đống lỗi xác thực khó hiểu.

Muốn tạm đổi model, dùng biến môi trường ghi đè là tiện nhất:

```bash
export VIMAX_IMAGE_MODEL=openai/gpt-image-2
export VIMAX_IMAGE_BASE_URL=https://openrouter.ai/api/v1
export VIMAX_VIDEO_MODEL=bytedance/seedance-2.0-fast
export VIMAX_VIDEO_BASE_URL=https://openrouter.ai/api/v1
```

### Kiểm soát thông số video

H3 Max nhận thuần văn bản, khung hình đầu, hoặc khung hình đầu và cuối, đầu ra là đoạn **không có tiếng**. ViMax mặc định 8 giây 768p, tuỳ chọn số nguyên từ 5 đến 15 giây, 480p hoặc 768p:

```bash
export VIMAX_OPENROUTER_VIDEO_DURATION=5
export VIMAX_OPENROUTER_VIDEO_RESOLUTION=480p
```

**Đổi model thì nhớ unset hai biến này**, nếu không giá trị mặc định của model cũ sẽ bị mang sang model mới.

### Chạy thử

```bash
vimax agent
```

Rồi trong phiên tương tác, nói rõ bạn muốn workflow nào. **Lưu ý nó không nhận lời nói mơ hồ**, bạn phải nói rõ là idea, script hay novel.

Có hai giao diện, cùng dùng chung một bộ cấu hình và phiên làm việc:

```bash
vimax ui-install tui
vimax tui
```

```bash
vimax ui-install web
vimax web
```

Web UI mặc định lắng nghe ở `127.0.0.1:4173`. Truy cập từ xa dùng chuyển tiếp cổng SSH:

```bash
ssh -N -L 4173:127.0.0.1:4173 <user>@<server>
```

### Nối vào agent của bạn

Sau khi cài extra MCP:

```bash
uv tool install ".[mcp]"
```

```bash
codex mcp add vimax -- vimax mcp --workspace /path/to/workspace
claude mcp add --transport stdio vimax -- vimax mcp --workspace /path/to/workspace
```

Bốn công cụ:

• `vimax_plan`: sinh storyboard cho dự án mới từ ý tưởng/kịch bản/tiểu thuyết đã xác nhận, trả về job ID
• `vimax_render`: kết xuất phiên đã có, **phải xác nhận riêng**
• `vimax_status`: tra tiến độ tác vụ, session ID, kết quả và đường dẫn sản phẩm
• `vimax_agent`: giao một lượt hội thoại cho ViMax, để thảo luận ý tưởng và soạn kịch bản nháp

Tác vụ nền vẫn chạy tiếp sau khi client ngắt kết nối. Mỗi workspace chỉ chạy được một tác vụ MCP tại một thời điểm.

### Lỗi thường gặp

**"No render mode matched current session"**: điều kiện kết xuất chưa đủ. Kiểm tra `_missing_render_dependencies` báo thiếu sản phẩm nào, rồi chạy lại bước quy hoạch.

**"Dependency missing: ..."**: sản phẩm quy hoạch chưa hoàn tất, bạn gọi thẳng kết xuất. Hãy đi hết bước quy hoạch trước.

**Lỗi xác thực dù khoá đã cấu hình**: nhiều khả năng là vấn đề độ ưu tiên biến môi trường, hãy đặt tường minh cả ba khoá.

**Muốn tiết kiệm tiền ảnh**: đặt `image_selection.num_candidates` là 1, hoặc `export VIMAX_IMAGE_NUM_CANDIDATES=1`. Cái giá là điểm nhất quán giảm.

**Chạy từ mã nguồn**:

```bash
git clone https://github.com/HKUDS/ViMax.git
cd ViMax
uv sync
cp -n configs/agent.example.yaml configs/agent.local.yaml
uv run python main_agent.py
```

Không muốn đi qua agent, chạy thẳng một dây chuyền:

```bash
uv run python main_idea2video.py
uv run python main_script2video.py
```

Trong script khởi chạy, sửa ba biến `idea`, `user_requirement`, `style`, cấu hình được đọc từ `configs/idea2video.yaml` / `configs/script2video.yaml`.

## 6. Những cái hố bắt buộc phải biết: độ chín muồi và rủi ro bảo trì

Đoạn này dành cho người chủ doanh nghiệp ra quyết định, cũng là phần dễ bị README che giấu nhất.

**Người bảo trì tập trung rất cao.** Kho mã có 13 nghìn sao, 2009 fork, nhưng `git shortlog` chỉ có một người: `Xavier Huang <83233211+xvrrr@users@github.com>`. Bài báo đề tên bảy người, tác giả đầu tiên và tác giả liên lạc cũng đều là ông.

**Điều này có nghĩa gì?** Nếu người này chuyển hướng, kho mã nhiều khả năng ngừng cập nhật. Trước khi phụ thuộc vào nó như hạ tầng, hãy nghĩ kỹ rủi ro này. So sánh: dự án cá nhân kiểu Forma thì bạn vẫn dùng được, vì dù tác giả không bảo trì bạn cũng tự đọc mã và tự sửa được; ViMax có 13 agent, 5 dây chuyền, 7 bộ chuyển đổi backend video, chi phí fork và tự bảo trì không hề nhẹ.

**Nhịp phát hành phiền chậm.** Bản mới nhất trên PyPI là v1.2.0 phát hành ngày **20 tháng 7 năm 2026**, tính đến hôm nay là đúng năm tháng. Trong khoảng đó kho mã có 30 lần commit, gồm đóng gói PyPI ngày 27 tháng 11 và hỗ trợ plugin Claude Code / Codex.

**Nhưng ở đây có một mâu thuẫn cần chú ý**: tài liệu ghi rõ H3 Max cần "phiên bản ViMax có sẵn adapter của nó, nếu bạn cài bản PyPI v1.2.0 thì hãy dùng bản checkout từ GitHub". Nghĩa là **tài liệu đã mặc định rằng bản PyPI lệch hơn GitHub**, và người dùng PyPI chưa dùng được H3 Max (chỉ mới thêm ngày 6 tháng 12 năm 2026). Khi cài hãy dùng thẳng mã nguồn GitHub, đừng dùng PyPI.

**Trong open issue có ẩn nhu cầu thật.** Trong 54 issue chưa đóng, tôi thấy một issue tiếng Trung: `【Feature Request】关于跨 Camera 的 Shot 场景状态连续性问题`. Nó đúng với cái hố trong phần limitation của bài báo "bộ sinh video không phải lúc nào cũng tôn trọng ngữ nghĩa của khung hình chính". Có người nêu, nghĩa là thực sự đã dính.

Ngoài ra còn vài issue khác đề cập việc nó được OpenMicroDrama thu thập, và mấy issue dạng "tôi muốn làm video bán hàng", "làm sao nối API thương mại". **Điều này cho thấy nó không còn chỉ là đồ chơi học thuật, nhưng con đường thương mại hoá vẫn chưa thông.**

**Định vị do chính bài báo đưa ra là "a step toward fully agentic filmmaking"** (một bước về phía làm phim hoàn toàn bằng agent), chứ không phải "hệ thống dùng được trong sản xuất". Tác giả trung thực liệt kê bốn hạn chế: phụ thuộc model nền đóng, đánh giá tự động dùng chỉ số tương đồng biểu diễn nên không nhạy với ý định kể chuyện ở mức chi tiết, khâu sinh video dễ vỡ, và âm thanh/đồng bộ đối thoại/nhịp độ/sửa tương tác đều chưa làm.

**Còn một hạn chế bài báo không viết ra: phụ thuộc model đóng.** Bài báo dùng Gemini-3-Pro-Image, Veo 3.1, Wan2.2, GPT-5.4, toàn bộ đều là model thương mại đóng. Điều này kéo theo hai hệ quả: một là chi phí của bạn biến động theo giá thị trường phía trên, hai là **chất lượng đầu ra không hoàn toàn nằm trong tay bạn**. Ngay ở hạn chế đầu tiên, tác giả đã viết "making performance sensitive to model updates".

## 7. Tóm tắt: bạn nên làm gì

**Nếu bạn làm nội dung có cốt truyện liên tục (short drama, series hoạt hình, phim thương hiệu)**: đáng thử. Tính nhất quán đa cảnh và cơ chế song song theo đồ thị phụ thuộc của nó là một trong những hiện thực hoá hoàn chỉnh hiếm gặp trong các giải pháp mã nguồn mở. Nhưng trước khi dùng, hãy tính cả các hố về âm thanh và dựng hậu kỳ, ViMax không quản lý những thứ đó.

**Nếu bạn làm video bán hàng dạng người nói trước camera**: chưa nên dùng. Điểm mạnh của nó là kể chuyện nhiều cảnh, không phải hiệu quả chi phí cho video một người nói.

**Nếu đội ngũ bạn không có năng lực kỹ thuật**: chưa nên dùng. Đây không phải sản phẩm "tải về là dùng", bạn phải cấu hình khoá API của ba nhà, chỉnh YAML, đọc hiểu logic nối tiếp của 13 agent, và tự tìm lỗi trong mã khi có sự cố.

**Nếu bạn chỉ muốn dò thử**: bắt đầu từ `idea2video` + `num_candidates: 1` + 480p 5 giây, ép chi phí xuống mức thấp nhất, chạy thông một lượt trước khi bàn tới sản xuất.

**Một phán đoán chung tôi muốn trao bạn**: điều dự án này thực sự dạy chúng ta không phải là "AI đã quay được video", mà là **khi các model nền đều biến thành API, hào phòng thủ của ứng dụng AI chuyển sang "quy trình bạn tổ chức tốt đến đâu"**.

Model là của nhà cung cấp, bạn đổi được. Quy trình là của bạn, không ai đổi thay.

**Công ty bạn hiện có bao nhiêu quy trình mà người khác không lấy và không thay thế được?** Nếu câu trả lời khiến bạn không thoải mái, thì có lẽ điều đó còn đáng suy nghĩ hơn cả chuyện có nên dùng ViMax hay không.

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
