---
title: "Google đã mở nguồn phương pháp review AI dùng nội bộ: đổi sang một AI \"chưa nghe bạn giải thích\" để tìm lỗi cho bạn"
date: "2026-11-29"
description: "Google đã mở nguồn phương pháp quản lý trợ lý lập trình AI mà họ dùng nội bộ, cách làm chỉ có một: đổi sang một AI chưa nghe đối thoại của bạn để review phương án. Bài viết đưa ra dữ liệu đo thực tế từ kho mã nguồn (23,664 star, 1,740 fork, 223 lần commit, 39 người đóng góp, Apache-2.0, 8 kỹ năng, 10 nhân cách reviewer, 5 giai đoạn review), cơ chế cốt lõi \"voi ghi nhớ bối cảnh, cá vàng cố tình quên\", mỗi giai đoạn review kiểm tra cái gì, ba việc chủ doanh nghiệp có thể chép ngay, cùng bốn cái bẫy bắt buộc phải biết: README ghi rõ đây không phải sản phẩm chính thức của Google, tính cô lập ngữ cảnh còn lỗi #237 chưa sửa, người duy trì tập trung cực mạnh, và nhiều client thử nghiệm thực tế vẫn chưa chạy thông."
author: "瑞哥观势"
tags:
  - Phân tích dự án mã nguồn mở
  - Công cụ AI
  - Cộng tác nhóm
  - Tiết kiệm chi phí
  - Phương pháp
categories:
  - Công cụ AI
keywords:
  - "Elephant-Goldfish Model"
  - "EGM"
  - "google/elephant-goldfish-model"
  - "Đánh giá AI"
  - "Cô lập ngữ cảnh"
  - "egm-review"
  - "egm-drift-report"
  - "Apache-2.0"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---
# Google đã mở nguồn phương pháp review AI dùng nội bộ: đổi sang một AI "chưa nghe bạn giải thích" để tìm lỗi cho bạn

**Kết luận trước:** Google có một phương pháp quản lý trợ lý lập trình AI dùng nội bộ, vừa mới được mở nguồn thành `google/elephant-goldfish-model` (trang chủ egm.dev). Nó không giải quyết chuyện "AI viết code chưa đủ nhanh", nó giải quyết một việc mà chủ doanh nghiệp nên quan tâm hơn: **trợ lý AI của bạn lúc này quá ngoan.**

Bạn coi nó là cố vấn, nó lập tức tự coi là cố vấn. Bạn nói đi hướng đông, nó bảo phía đông đẹp lắm; bạn nói phương án này khá đáng tin, nó bổ sung cho bạn một phân tích khả thi trông rất chuyên nghiệp. Nó sẽ không nói rằng trong ba câu bạn vừa nói có ẩn một tiền đề, và tiền đề đó có thể khiến cả dự án tốn thêm hai tháng.

Phương pháp này chỉ làm một việc: **đổi sang một AI chưa nghe gì để review bạn.** Nó chỉ nhìn tài liệu bạn đã viết ra, không nhìn thấy đoạn hội thoại giữa bạn và AI. Nhờ vậy, những giả định mà bạn tưởng đã nói rõ nhưng thực ra chưa hề viết ra, sẽ tự nhiên lộ ra.

Xem từ góc nhìn của chủ doanh nghiệp, giá trị của nó không nằm ở code (dự án này gần như không có code sản phẩm), mà nằm ở chỗ **nó biến việc "nhờ AI review cho mình" từ một thứ mơ hồ thành một quy trình có các bước cố định.** Có bước, thì có thể đưa vào quy trình của công ty, và biến thành một chặng kiểm tra không phụ thuộc vào tâm trạng của sếp.

Nhưng tôi nói thẳng trước: **đây là một dự án mới mở nguồn được hơn một tháng, số phiên bản vẫn còn ở v0.1.x, do một người dẫn dắt, và nó nói rõ rằng mình không phải sản phẩm chính thức của Google.** Phương pháp thì chép ngay được, còn bộ công cụ thì hãy thử trên phạm vi nhỏ trước.

Dưới đây tôi sẽ mổ xẻ kết luận, sự thật và các cái bẫy.

---

## Một, nó thực sự bàn giao được những gì

Hãy chốt sự thật trước. Toàn bộ số liệu dưới đây đến từ kho mã nguồn, các bản Release và biên bản kiểm thử chính thức đo trực tiếp, không phải nghe lại.

| Hạng mục | Sự thật |
|---|---|
| Kho mã nguồn / trang chủ | `google/elephant-goldfish-model` / egm.dev (trang chủ trả về HTTP 200, truy cập được) |
| Giấy phép | Apache-2.0 |
| Star / Fork / Watch | 23,664 / 1,740 / 81 (đo thực tế sáng 2026-11-29; chính trang chủ ghi "24k", đã làm tròn) |
| Mục chưa đóng | 166 (trong đó lấy mẫu 100 mục gồm 44 issue, 56 PR) |
| Ngày tạo kho / lần commit đầu tiên | Ngày 2026-09-13 tạo kho, mãi đến 2026-10-21 mới có lần commit đầu tiên, 37 ngày ở giữa trống không |
| Tính từ ngày mở nguồn | 39 ngày (tính theo lần commit đầu tiên ngày 2026-10-21) |
| Commit / người đóng góp | 223 lần commit, 39 người đóng góp (theo số liệu API, gồm cả tài khoản máy) |
| Độ tập trung commit | Tác giả dẫn dắt 132 lần commit, người thứ hai 8 lần (robot `dependabot` 12 lần) |
| Phiên bản phát hành | v0.1.0 (10-27), v0.1.1 (11-06), đến nay không có bản thứ ba |
| Số kỹ năng | 8 (brainstorm / draft / resolve / review / review-loop / bootstrap / lite / drift-report) |
| Nhân cách reviewer | 10 (đếm thực tế trong thư mục agents) |
| Giai đoạn review | 5 (từ Stage 5 đến Stage 9, xem bên dưới) |
| Cấu trúc code | Toàn kho khoảng 3.1 nghìn dòng, trong đó Markdown 1.2 nghìn, JSON 8.5 nghìn, YAML 1.6 nghìn, Python 7.5 nghìn |
| Công dụng thật của Python | Trong 7,521 dòng có 1,806 dòng là script tự động phân loại PR trong CI, phần còn lại chủ yếu là test; bản thân plugin gần như toàn bộ là Markdown |
| Nguồn gốc | Bài dài trên Medium của Dave Rensin tháng 4 năm 2026, trong bài có ghi cập nhật rằng Google cho phép nhóm mở nguồn plugin nội bộ |

Có một điểm phải nói rõ, đừng bị tiền tố "google/" đánh lừa. Dòng cuối cùng của README ghi nguyên văn: **"This is not an officially supported Google product."** (Đây không phải là sản phẩm được Google hỗ trợ chính thức.) Nó nằm dưới tài khoản tổ chức của Google, hồ sơ cá nhân của tác giả dẫn dắt `n3wth` ghi rằng anh ấy là người phụ trách sản phẩm AI tại Google, nhưng **bản thân dự án không có sự bảo trợ sản phẩm và SLA nào từ Google.** Điểm này sẽ được nhắc lại ở mục bốn.

Còn một chi tiết đáng để chủ doanh nghiệp chú ý: **kho đã được tạo từ ngày 13 tháng 9, nhưng lần commit đầu tiên mãi đến 21 tháng 10, 37 ngày trống ở giữa.** Kết hợp với lời tác giả nói đây là "plugin chúng tôi dùng nội bộ", cho thấy nhóm đã chạy thuần thụy bên trong rồi mới công khai, chứ không phải là bùng nổ rồi mới viết lại README. Sự tiết chế kiểu này thường là tín hiệu tốt.

---

## Hai, thứ thực sự đáng giá

### 1. Voi và cá vàng: một bên nhớ, một bên quên

Cách đặt tên của dự án chính là toàn bộ phương pháp của nó.

**Voi (Elephant)** là AI đi cùng bạn viết phương án. Nó nhớ bối cảnh dự án của bạn, nhớ yêu cầu của bạn, nhớ mọi quyết định bạn đã đưa ra trước đó. Nó thuộc kiểu ghi nhớ, phụ trách khám phá vấn đề và soạn thảo tài liệu.

**Cá vàng (Goldfish)** là những AI đến để review phương án. Mỗi con cá vàng đều là **một phiên chat mới mở hoàn toàn**, chúng chỉ thấy tài liệu bạn đã viết ra cùng mã nguồn được tài liệu đó dẫn chiếu tới, **hoàn toàn không thấy đoạn hội thoại giữa bạn và voi**.

Vì sao cố tình cho nó mất trí nhớ?

Vì nói theo ý bạn là điều AI giỏi nhất, cũng là điều vô dụng nhất. Bạn và voi đã trò chuyện ba tiếng, trong phương án đã cài sẵn những giả định của bạn. Cá vàng chưa từng thấy ba tiếng đó, nó chỉ nhìn thấy trên giấy có gì. Thứ gì không viết ra giấy, nó coi như không tồn tại.

Kết quả là những thứ "tôi tưởng đã nói rồi" trở thành lỗ hổng.

### 2. Năm chặng, chặng này khó hơn chặng trước

Kỹ năng `/egm-review` chính thức chia việc review thành 5 giai đoạn, mỗi giai đoạn sinh một tệp báo cáo riêng:

| Giai đoạn | Làm gì | Ai review |
|---|---|---|
| Stage 5 nhìn lại từ xa | Nhìn kiến trúc từ góc cao nhất, xem có quá thiết kế không, có tái dùng được code sẵn có không | Kiến trúc sư nghi ngờ + chất xúc tác kiểu phát minh (song song) |
| Stage 6 hiểu và kiểm tra | Đọc tài liệu bằng góc nhìn của người mới, không có nền tảng, xem có đọc hiểu được không | Nhân cách người đọc mộc mạc (**không cho nó xem ngữ cảnh**) |
| Stage 7 review phản biện | Chỉ trích thiết kế đối kháng + kiểm tra bố cục cấu trúc + biên tập văn bản | Ba reviewer chạy song song |
| Stage 8 nhìn lại giữa chừng | Review lại kết luận của nửa đầu, kiểm tra có lệch hướng không | Kiến trúc sư nghi ngờ (kèm báo cáo của giai đoạn 5) |
| Stage 9 sẵn sàng triển khai | Kiểm tra kế hoạch triển khai có thực sự khả thi không, có đẩy quyết định về phía người thực thi không | Trưởng kỹ thuật + audit chi tiết kho mã + biên tập văn bản |

Stage 6 là chặng được thiết kế hung bạo nhất, cũng là chặng đáng chép nhất: **nó quy định rõ không cấp bất kỳ ngữ cảnh nào cho người review**, chỉ đưa đúng tài liệu, xem một người không hiểu gì về công ty của bạn có đọc hiểu được không. Thứ gì trong tài liệu chưa viết rõ, đó là lỗi.

Stage 9 cũng kiểm tra rất thực tế: **nếu kế hoạch triển khai còn để người thực thi phải tự quyết các quyết định thiết kế, thì coi như không đạt.** Quy tắc này đánh trúng căn bệnh lâu năm: "phương án do AI sinh ra trông đầy đủ, nhưng thực chất để lại phần khó nhất cho con người".

Chạy đủ cả 5 giai đoạn sẽ gộp thành một danh sách có ưu tiên (chặn / quan trọng / phụ), kèm một ma trận truy vết, ánh xạ từng phát hiện gốc với hạng mục hành động sau khi gộp.

### 3. Tiện thể xử lý luôn chuyện tài liệu lệch với code

Kỹ năng `/egm-drift-report` làm việc rất đơn giản: đối chiếu từng tài liệu thiết kế trong thư mục với mã nguồn hiện tại, rồi báo cáo **những chỗ tài liệu đã lỗi thời**. Tài liệu nói A, code là B, còn bạn quyết định sửa bên nào.

Với chủ doanh nghiệp, mục này có khi còn giá trị hơn cả việc review. Tài liệu kỹ thuật của công ty suy thoái là điều tất yếu, vì chi phí đổi code thấp hơn nhiều so với đổi tài liệu, mà tài liệu suy thoái sẽ đánh trực tiếp vào người mới và sự phối hợp giữa các bộ phận.

---

## Ba, ba việc chủ doanh nghiệp nên chép

### 1. Đổi "nhờ AI giúp tôi" thành "bảo AI review tôi"

Tác giả có một ẩn dụ trong bài gốc: người mua xe bình thường sẽ bảo AI nghiên cứu, viết một báo cáo mua xe thật đẹp, rồi tự làm theo. Tác giả nói làm vậy là sai, và sai triệt để.

Cách đúng mà ông đưa ra là đổi prompt: **"Tôi sẽ nói những gì tôi nghĩ, nhưng nhiệm vụ của tôi chắc chắn chưa đầy đủ, nhiệm vụ của bạn là liên tục hỏi tôi cho đến khi tôi nói dừng."**

Dịch sang cách chủ doanh nghiệp hiểu được: **cách bạn đang dùng là coi AI như một chuyên gia nghiên cứu; cách dùng đúng là coi nó như một người thẩm vấn.**

Thay đổi này tốn kém bằng không, hiệu quả thấy ngay. Lần tới thảo luận một phương án với AI, đừng mở đầu bằng "phân tích giúp tôi", hãy đổi thành "bạn liệt kê ra các nghi vấn của bạn trước".

### 2. Đổi người "chưa đọc bối cảnh của bạn" để kiểm chứng lại

Đây là bước đáng giá nhất, và cũng là bước ít người làm nhất trong toàn bộ phương pháp.

Đa số đội dùng AI theo cách nối tiếp: một người nói chuyện với AI đến cùng, AI nói theo, cuối cùng sinh ra tài liệu. **Mọi thỏa hiệp và giả định xảy ra trong đoạn hội thoại đó đều chìm ở những chỗ tài liệu không nhìn thấy.**

Việc bạn cần làm là thêm một người **không có bối cảnh**. Đó có thể là một phiên chat AI khác (EGM làm vậy), cũng có thể là một đồng nghiệp chưa từng tham gia cuộc thảo luận của bạn, hoặc một quản lý sản phẩm không rành công nghệ.

Tiêu chí đánh giá rất đơn giản: **người này có đọc hội thoại giữa bạn và AI không? Đã đọc thì coi như quên thất bại, không đọc mới có ý nghĩa.**

### 3. Viết cả "ai quyết định" vào tài liệu

Tiêu chí ở Stage 9 đáng tách riêng ra: **nếu trong phương án còn quyết định nào người thực thi phải tự chốt, thì phương án đó không đạt.**

Khi chủ doanh nghiệp giao "làm cho tôi một phương án", điều sợ nhất không phải là không nhận được phương án, mà là nhận được một tài liệu trông đầy đủ nhưng thực chất đẩy các quyết định quan trọng ngược lại cho người thực thi. Tiêu chí này có thể đưa thẳng vào tiêu chuẩn nghiệm thu của bạn: **phương án trình lên, trước tiên xem có chữ "còn để ngỏ" hay "đề xuất" không, có thì trả lại.**

---

## Bốn, bốn cái bẫy bắt buộc phải biết

### 1. Nó không phải sản phẩm chính thức của Google

Nhắc lại lần nữa, vì đường dẫn "google/" thực sự dễ khiến người ta yên tâm sớm quá. README ghi rõ: đây chỉ là plugin họ dùng nội bộ được đưa ra, không có cam kết hỗ trợ từ Google, không có SLA, không có bảo đảm tương thích.

**Ý nghĩa đối với bạn:** cứ thoải mái tham khảo phương pháp, nhưng đừng viết nó vào tài liệu khởi động dự án hoặc quảng bá ra ngoài như một "phương án cấp công nghiệp được Google bảo trợ".

### 2. Cô lập ngữ cảnh có lỗ hổng đã biết, chưa sửa

Đây là điều chủ doanh nghiệp cần biết nhất. Trong kho có 4 issue gắn nhãn `isolation`, trong đó #237 "Exclude host instructions from Codex and Antigravity reviewers" đến nay vẫn **open, không có bình luận nào**.

Nội dung của nó: reviewer của Codex và Antigravity **sẽ đọc luôn các tệp chỉ dẫn `AGENTS.md` và `GEMINI.md` nằm trong dự án**. Biên bản kiểm thử chính thức cũng thừa nhận điều này, nguyên văn ghi "instruction-file exclusion was not tested" (việc loại trừ tệp chỉ dẫn có được kiểm thử hay không thì chưa kiểm thử).

**Điều này có nghĩa gì?** Nếu trong dự án của bạn có tệp chỉ dẫn ở cấp dự án dành riêng cho AI, những chỉ dẫn đó sẽ thấm vào ngữ cảnh của reviewer. Reviewer không còn là người mới hoàn toàn, nó có thể bị chỉ dẫn của dự án chi phối phán đoán.

Điều may mắn là `#237` ít nhất cho thấy chính đội ngũ cũng biết vấn đề tồn tại, chỉ là chưa giải quyết. Riêng các đường đi của Claude Code và Codex thì hồ sơ về cô lập tương đối đầy đủ hơn.

### 3. Người duy trì tập trung cực mạnh

Trong 223 lần commit, tác giả dẫn dắt một mình 132 lần, người thứ hai chỉ 8 lần. Trong 39 người đóng góp, phần lớn là những người đóng góp nhỏ với ba đến năm lần commit.

Cơ cấu này rất phổ biến ở giai đoạn đầu của mã nguồn mở, nhưng rủi ro là rất thật: **đường đi chính gần như là phán đoán của một người.** Hồ sơ cá nhân của tác giả ghi rằng anh ấy là người phụ trách sản phẩm AI tại Google, đang ở San Francisco, trọng tâm công việc là để trợ lý AI "nhớ được, thích nghi được, và chiếm được lòng tin". Nói cách khác, công việc chính của anh ấy ở Google, dự án này là sản phẩm của phương pháp, không phải production code anh ấy viết mỗi ngày ở công ty.

Ý nghĩa với chủ doanh nghiệp: **đây là một dự án phương pháp, không phải một nền tảng hạ tầng nào đó có cam kết bảo trì cấp doanh nghiệp.** Đừng đặt quy trình cốt lõi của công ty lên nó.

### 4. Độ chín muối thực sự còn thấp

Biên bản kiểm thử của chính đội ngũ rất thành thật, tôi chép lại vài điểm then chốt:

- Lần chạy trên Claude Cowork **bị giới hạn hạn mức cắt ngang ở Stage 8**, đầu ra thực tế của Stage 9 và của tiến trình con cô lập vẫn chưa được kiểm chứng
- Lần chạy trên ChatGPT Work **trình dò độ mới trả về UNKNOWN**, chưa xác định được việc cô lập có thật sự có hiệu lực không
- Đường đi omp **chỉ kiểm chứng việc cài đặt cộng đồng, fixture end-to-end chưa chạy**
- Trên Muse, **agent có tên không spawn được**, mọi lượt review đều đi qua đường giảm cấp tổng quát

Ngoài ra, bản Antigravity IDE độc lập **không được hỗ trợ rõ ràng**, vì nó không mở công cụ ngữ cảnh mới `invoke_subagent`. Tác giả viết rất thẳng trong tài liệu: **nếu công cụ của bạn không có năng lực subagent, kỹ năng review sẽ dừng luôn, thay vì giả vờ chạy một vòng trong cùng một ngữ cảnh.**

Quan điểm thiết kế này đáng được cộng điểm (thà không làm còn hơn là làm cho có), nhưng nó cũng nói rõ **nó có yêu cầu tiền đề với bộ công cụ của bạn**, nên trước khi cài hãy xác nhận client của bạn có mở được phiên con độc lập hay không.

---

## Năm, chủ doanh nghiệp nên dùng thế nào

Đừng triển khai toàn công ty ngay lập tức. Đi theo thứ tự này, ba bước.

**Bước một, làm được ngay trong tuần này, chi phí bằng không.**

Trong công cụ AI của bạn, đặt một quy tắc: **với bất kỳ nhiệm vụ nào cần phương án, hãy bắt AI liệt kê nghi vấn trước, rồi mới viết phương án.** Đổi prompt một câu, không cần cài gì cả. Hãy tận hưởng cảm giác bị chính AI của mình hỏi vặn.

**Bước hai, trong một tuần, chọn một dự án đang thật sự làm để kiểm chứng lại với bối cảnh cô lập.**

Gửi tài liệu phương án cho một phiên chat AI **hoàn toàn không tham gia cuộc thảo luận**, và bảo nó chỉ làm ba việc: tìm lỗi, tìm giả định nào chưa viết rõ, chỉ ra quyết định nào bị đẩy về phía người thực thi. Một đồng nghiệp chưa từng tham gia cũng có thể làm vai "cá vàng" này. Bạn sẽ lập tức thấy chỗ nào đang được phao bằng hội thoại.

**Bước ba, nếu hai bước trước cho ra kết quả ngon, hãy cân nhắc đưa bộ công cụ vào.**

Trước khi đưa vào, phải xác nhận ba việc: **client của bạn hỗ trợ mở phiên con độc lập** (nếu không thì kỹ năng sẽ dừng luôn); **bạn chấp nhận được ảnh hưởng của các tệp chỉ dẫn kiểu `AGENTS.md` trong dự án đối với việc cô lập** (#237 chưa sửa); **bạn chấp nhận mức độ chín muối của v0.1.x**.

Nếu thực sự triển khai, hãy chạy thử trên một dự án không cốt lõi trước, và dùng `/egm-drift-report` làm việc đầu tiên: **hãy để tài liệu bắt kịp code**, đây là lợi ích trực tiếp nhất và rủi ro thấp nhất.

---

## Tổng kết

Đóng góp thật sự của dự án này không phải code, mà là một lời nhắc: **trợ lý AI của bạn nhớ quá nhiều, nên nó không dám phản bác bạn.**

Muốn có người review bạn, trước hết phải sắp xếp một người không nhớ gì về bạn.

Ba câu chủ doanh nghiệp mang về được:

1. **Bảo AI review bạn, đừng để AI làm thay bạn.** Đổi prompt từ "phân tích giúp tôi" thành "bạn hãy phản bác tôi trước".
2. **Thêm một người không có bối cảnh.** Cùng một người nói chuyện đến cùng một AI, tài liệu sinh ra chắc chắn mang theo những giả định chưa viết ra trong hội thoại.
3. **Không để lại "còn để ngỏ" trong tài liệu.** Phương án đẩy quyết định về phía người thực thi thì không phải phương án.

Còn về bản thân dự án EGM: giấy phép Apache-2.0, phương pháp thì cứ chép thoải mái, bộ công cụ thì thử trên phạm vi nhỏ. **Nó là người viết "bản ghi nhớ", không phải người làm việc thay bạn.**

Và nếu bạn muốn nâng việc này từ tầng prompt lên tầng quy trình, có một điều khác tôi muốn bàn: **trong công ty bạn lúc này, có chặng kiểm tra chất lượng nào thật sự không phụ thuộc vào tâm trạng của sếp không?**

---

Eric|瑞哥
广东 深圳

✅Cựu kiến trúc sư IBM | Đồng tác viên cuốn sách "Công nghệ cốt lõi và ứng dụng Blockchain"
Kho mã nguồn kỹ thuật:https://github.com/gyc567
Trang cá nhân:www.topdigg.com
💼Cựu CTO của một công ty quản lý tài sản tại Singapore
👉Chủ vận hành tài khoản chính thức "瑞哥观势"
💎Tập trung vào: tạo của cải và giữ của cải
🎯Tập trung vào nhóm chủ doanh nghiệp: dùng AI để giảm chi phí và tăng hiệu quả
微信:360369487

---

**🏢 Triển khai AI cho doanh nghiệp: tùy biến triển khai tri thức doanh nghiệp KumoAI**

Tôi đã biến việc triển khai AI cho doanh nghiệp thành sản phẩm của riêng mình: **KumoAI, trung tâm vận hành AI doanh nghiệp cấp doanh nghiệp**.

Tri thức, dữ liệu kinh doanh, dữ liệu khách hàng của doanh nghiệp được giữ ngay tại chỗ, triển khai riêng tư, dữ liệu không ra khỏi doanh nghiệp. Nó không phải một công cụ chat, mà là một hệ thống nhân sự số không ngừng tiến hoá và tối ưu theo quy mô kinh doanh: tài liệu đưa vào là có thể được truy xuất, được gọi ra; dùng càng nhiều thì AI càng hiểu cách diễn đạt và cách làm của công ty đó; kinh nghiệm từ "nằm trong đầu một người nào đó" thành "mọc lên trong hệ thống".

Trang chủ: kumolabsai.com

---

Trong thời đại này đầy tốc độ, tôi vẫn tin vào sức mạnh của việc gặp gỡ trực tiếp, trong phạm vi nhỏ, với mật độ cao.

Tôi cống hiến để xây dựng một "vòng tròn chủ doanh nghiệp" đã bóc mọi bong bóng, trọng tâm vào:

🔹 Toàn miền thương mại điện tử: livestream trong nước, thương mại điện tử xuyên biên giới và ươm tạo dự án xuất khẩu

🔹 Đầu tư mạo hiểm và đầu tư công nghiệp: kết nối nguồn lực ngân hàng tài chính, tài trợ doanh nghiệp và sáp nhập

🔹 Hệ sinh thái nội dung: tổ chức MCN, ma trận KOL và tích hợp thương hiệu

🔹 Xây dựng tổ chức: thiết lập đội ngũ cốt lõi doanh nghiệp, tìm kiếm lãnh đạo cấp cao

**[Các buổi gặp mặt trực tiếp của tôi]**

Không tổ chức hội nghị lớn, chỉ tổ chức "tiệc nhỏ".

✅ Hội bồi dưỡng kinh doanh dành cho founder: phân tích sâu các bài toán kinh doanh

✅ Bữa cơm kín đáo của các chủ doanh nghiệp: kết nối những tâm hồn cùng tần số, thậm chí giải quyết việc lớn của đời (kết nối cả nhóm người độc thân chất lượng)

✅ Salon ngành: tập trung vào từng ngách cụ thể, thúc đẩy hợp tác có kết quả thực chất

**Tiêu chí tuyển chọn:**

Chỉ hoan nghỉ những founder, partner có kết quả, có ranh giới rõ ràng, có tư duy dài hạn.

Thời gian quý báu, chỉ dành cho người có giá trị.
