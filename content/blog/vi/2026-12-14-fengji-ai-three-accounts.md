---
title: "Feng Ji nói thảm hại, ông chủ cần tính ba cuốn sổ"
date: "2026-12-14"
description: "Nhà sản xuất Black Myth: Wukong Feng Ji sau khi xem kết quả thực nghiệm GPT-6.3 Astra đã dùng bốn chữ 「thảm hại」. Phán đoán của ông: thứ thực sự khan hiếm là mô hình tiên tiến và năng lực tính toán đằng sau nó, chứ không phải ai dùng AI giỏi hơn. Câu đó cũng như một tuyên bố: hiệu suất biên của khoản tiền bạn bỏ ra để mua khóa học, mua công cụ, thuê người học prompt đang về không. Bài viết này dùng ba nhóm số liệu cứng để trả lời ba cuốn sổ ông chủ thực sự phải tính: tiêu chuẩn chọn model phải đổi từ đơn giá mỗi triệu Token sang chi phí ước tính mỗi tác vụ; báo cáo OpenRouter cho thấy hơn 90% đòn bẩy giảm chi phí nằm trong tay bạn, phần nhà sản xuất hạ giá chỉ đóng góp 3 điểm trong 84 điểm giảm; EconSecBench của Oxford chứng minh cả mười model đều lỗ tiền trong tương tác đối kháng, nên phải làm đối kháng test trước khi trao quyền thanh toán cho agent. Kèm theo là bài báo của Đại học Quốc gia Singapore được NeurIPS 2026 tiếp nhận về backdoor đầu độc trí nhớ agent."
author: "瑞哥观势"
tags:
  - Chọn AI
  - Chi phí AI
  - An toàn agent
  - Mô hình kinh doanh
  - Góc nhìn của chủ doanh nghiệp
categories:
  - Quan sát kinh doanh
keywords:
  - "GPT-6.3 Astra"
  - "Feng Ji"
  - "Chi phí mỗi tác vụ"
  - "OpenRouter"
  - "EconSecBench"
  - "An toàn agent"
  - "Prompt caching"
  - "Đầu độc trí nhớ agent"
---

**Kết luận trước:**

Nhà sản xuất Black Myth: Wukong Feng Ji sau khi xem kết quả thực nghiệm GPT-6.3 Astra đã dùng bốn chữ 「thảm hại」. Đối với ông chủ, thông tin trong bốn chữ đó không nằm ở cảm xúc, mà nằm ở phán đoán ông đưa ra: thứ thực sự khan hiếm là mô hình tiên tiến và năng lực tính toán đằng sau nó, chứ không phải 「ai sử dụng AI giỏi hơn」.

Câu đó cũng như một tuyên bố: **khoản tiền bạn bỏ ra để mua khóa học, mua công cụ, thuê người học prompt, hiệu suất biên của khoản đầu tư đó đang về không.**

Đồng thời, trong lần phát hành này của OpenAI có ba nhóm số liệu cứng, lần lượt trả lời ba cuốn sổ mà ông chủ thực sự phải tính: chọn model thế nào, hạ chi phí hóa đơn ra sao, và nên cấp cho agent quyền hạn cỡ nào. Ba cuốn sổ này giá trị hơn bất kỳ mẹo bán hàng lo lắng AI nào, vì chúng có thể lập tức đi vào hợp đồng và quy trình.

## Một, điều Feng Ji thực sự nói: biết dùng AI không còn là khoảng cách giữa bạn và đối thủ

Nói rõ nguyên văn của ông, để tránh hiểu sai.

Trong sáu điều Feng Ji nói, ba điều then chốt nhất là: thứ thực sự khan hiếm là mô hình tiên tiến (SOTA AI) và năng lực tính toán đằng sau nó, chứ không phải khả năng 「con người sử dụng AI như thế nào」; trên đại đa số tác vụ thông thường, ai dùng SOTA AI đều không có khác biệt đáng kể, bởi vì thứ mạnh là AI, chứ không phải tôi may mắn gõ phím Enter rồi cầu xin; bất kỳ ai mong đợi nhờ SOTA AI mà giành được một lợi thế cạnh tranh dài hạn vốn không có, đều là xác suất nhỏ.

Dịch sang cách ông chủ hiểu được: **khi tất cả mọi người đều dùng chung một mô hình mạnh nhất, thì 「tôi biết dùng GPT」 không còn là năng lực, mà là vé vào cửa.**

Điều này lập tức đẩy đổ mô hình triển khai AI phổ biến nhất suốt hai năm qua. Tuyển một nhân viên 「có năng lực AI」, kéo một đội ngũ đi học prompt, mua đống vô số membership công cụ, những khoản đầu tư đó năm 2024 là khác biệt, năm 2026 chỉ là đường cơ sở. Đường cơ sở không sinh ra giá trị thặng dư.

Vậy hào sâu nằm đâu? Feng Ji thực ra đã đưa ra đáp án, chỉ là ông nói quá văn chương: ông nói cần tiếp xúc nhiều hơn với người thật, bước vào nhiều hơn bối cảnh sản xuất thật, luyện nhiều hơn kỹ năng thủ công của thế giới nguyên tử. Với doanh nhân, câu này dịch chính xác là: **những nơi AI không vào được, mới là hào sâu thật sự của bạn.**

Cụ thể là ba nơi: một là các tài sản không thể sinh ra bằng văn bản mà bạn đang nắm: quan hệ khách hàng, kênh phân phối, chuỗi cung ứng, giấy phép, bối cảnh ngoại tuyến; hai là bạn có hay không có quyền truy cập mô hình tiên tiến và quyền đàm phán về năng lực tính toán; ba là tốc độ bạn tái tổ chức. Hai nơi đầu là tồn đọng, nơi thứ ba là tốc độ, mà tốc độ thì đang bị nén lại.

## Hai, cuốn sổ thứ nhất: tiêu chuẩn chọn model đã nên thay đổi

Xem sự thật trước đã.

Lần này OpenAI chính thức lần đầu tiên ghi chú 「chi phí ước tính cho mỗi tác vụ」 trong bảng điểm, được Fortune đưa tin ngày 12 tháng 12. Trên bảng chuẩn lập trình agent Terminal-Bench 4.1:

- GPT-6.3 Astra: 67,3%, 4,40 USD mỗi tác vụ
- Claude Fable 5.2: 65,8%, 49,98 USD mỗi tác vụ
- Gemini 4 Neon: 61,2%, 5,82 USD mỗi tác vụ

Điểm giá và điểm dịch vụ là hai thứ tách biệt: điểm cao không đồng nghĩa với hiệu quả chi phí tốt. Trên bảng chuẩn code migration Vals Code Migration, GPT-6.3 Astra đạt mức cao mới 89,6%.

Agent Arena Index của bên thứ ba Arena chạy trên kịch bản thật, kết luận nhất quán: GPT-6.3 Astra (Max) lần đầu lên bảng đã đứng hạng 2, ghi 1385 điểm trong 3400 phiên agent thật, khoảng cách với ngôi đầu bảng Claude Fable 5.2 thu hẹp từ 200 điểm ở thế hệ trước xuống còn 46 điểm. Thế hệ trước GPT-6.2 Astra đứng hạng 13 trên cùng bảng. **Cùng một dòng model, chỉ một thế hệ, từ hạng 13 lên hạng 2.**

Vì vậy tiêu chuẩn chọn model phải thay đổi. **Từ hôm nay, so sánh giá model phải tính theo 「chi phí ước tính mỗi tác vụ」, không phải theo đơn giá mỗi triệu Token.** Đơn giá là hàm chi phí của nhà sản xuất; chi phí mỗi tác vụ mới là hàm chi phí của bạn, và nó bao gồm việc bạn viết prompt có tốt không, đưa ngữ cảnh có đúng không, đã thử lại mấy lần.

Ở đây có một điểm nghịch lý, đáng để ông chủ lưu ý: Arena cũng công bố, chi phí API trung vị mỗi tác vụ của GPT-6.3 Astra thực ra **tăng 11%**, từ 3,60 USD lên 4,00 USD. Cái thực sự giảm là chi phí hiệu dụng ở phía gói thuê bao: gói ChatGPT Pro 200 USD, theo ước tính của Arena kết hợp SemiAnalysis, số tác vụ mỗi tháng tăng từ 982 ở thời GPT-6.2 Astra lên 2650, sau khi phân bổ chi phí mỗi tác vụ giảm 63%.

**Điều này có nghĩa là hai việc:** nếu bạn dùng gói thuê bao thì đổi sang thế hệ mới là tiết kiệm ngay; nhưng nếu bạn trả theo lượng dùng API mà mức gọi không lớn, thì 「đổi model」 không tiết kiệm được tiền cho bạn, **đàm phán và cơ cấu sử dụng mới là** thứ đáng giá. Những hợp đồng khung năm ký theo giá model cũ trong nửa đầu năm, giờ có thể lấy ra đàm phán lại, nhưng đừng tưởng đổi model là tự động tiết kiệm tiền, hãy đổi cách tính trước rồi hãy đàm phán.

## Ba, cuốn sổ thứ hai: hóa đơn AI của bạn, hơn 90% đòn bẩy giảm chi phí nằm trong tay bạn

Đây là đoạn tôi thấy quý giá nhất với ông chủ.

Trong báo cáo State of AI 2026 của OpenRouter (số liệu đến ngày 30 tháng 11 năm 2026) có một con số: từ tháng 1 đến tháng 11 năm 2026, giá hỗn hợp của mỗi triệu Token trả phí rơi từ 0,88 USD xuống 0,14 USD, giảm 84%.

Nhưng báo cáo còn làm phân rã Shapley để xem 84% đó chia thành:

- Prompt caching đóng góp 33 điểm phần trăm
- Lưu lượng chuyển sang model mở trọng số đóng góp 28 điểm phần trăm
- Lưu lượng trở thành input-heavy đóng góp 16 điểm phần trăm
- **Nhà sản xuất hạ giá chỉ đóng góp 3 điểm phần trăm**

Ghép lại: **việc nhà sản xuất model liên tục hạ giá chỉ giải thích 3 điểm trong 84 điểm. 97 điểm còn lại là do cấu trúc lưu lượng, chiến lược caching và lựa chọn model của chính bạn.**

Điều này lập tức đẩy đổ logic lười biếng 「cứ chờ model hạ giá là được」. Chỉ ăn được 3/84 phần từ việc nhà sản xuất hạ giá, phần còn lại phải tự làm.

Cụ thể có ba điểm nắm:

Một, **khoảng cách tỷ lệ trúng cache là 8 lần**. Báo cáo ước tính, chi phí trung bình của Token đầu vào chưa cache cao gần 8 lần so với đầu vào đã cache, còn Token đầu ra cao gấp 28 lần đầu vào đã cache. Bạn đã làm system prompt, tài liệu dài hạn, lịch sử hội thoại thành tiền tố ổn định chưa? Tỷ lệ trúng cache tăng từ 28% lên 85%, riêng mục này đáng 33 điểm phần trăm.

Hai, **tỷ lệ đầu vào và đầu ra là quyết định kiến trúc, không phải chỉnh tham số**. Token đầu ra đắt gấp 28 lần đầu vào đã cache, nên mỗi lần gửi thêm một phần ngữ cảnh, mỗi lần sinh thêm một đoạn thừa, hóa đơn đều nhân đôi. Số liệu báo cáo đưa ra còn gay gắt hơn: tháng 10 năm 2026, các yêu cầu loại agent mang theo trung bình 86200 Token, yêu cầu thủ công của con người khoảng 3500, chênh nhau 24 lần. **Mỗi tác vụ agent hoàn thành, nó phải đọc lại việc nó đã làm hàng chục đến hàng trăm lần.** Điều này có nghĩa đòn bẩy tiết kiệm tiền nằm ở quản lý ngữ cảnh, không phải ở đơn giá model.

Ba, **đổi thế hệ là giảm giá, nên hợp đồng phải ngắn**. Tháng 10, 82% lưu lượng Token hướng tới các model phát hành chưa đầy 3 tháng, 43% hướng tới model chưa đầy 1 tháng; model cũ trên 6 tháng chỉ còn 6%. Với tốc độ đổi thế hệ này, ký hợp đồng ba năm là tự khóa mình lại.

Vì vậy: **chi phí AI của bạn nên được đánh giá bằng 「chi phí cho mỗi kết quả khách hàng」 chứ không phải 「giá trung bình mỗi triệu Token」.** Cái trước buộc tối ưu kiến trúc và prompt, cái sau chỉ khiến bạn chăm chú nhìn sự kiện ra mắt của nhà sản xuất.

## Bốn, cuốn sổ thứ ba: agent được cấp quyền hạn bao lớn, cuốn sổ này phải tính trước

Gần như công ty nào cũng đang nối quyền thanh toán, hoàn tiền, đặt hàng, phê duyệt vào agent. Nhóm của Đại học Oxford với bài báo EconSecBench (arXiv:2612.12320) đã làm một việc chưa ai làm: cho 10 model chạy trong 48 kịch bản kinh doanh thật, bao phủ sáu chức năng bán hàng, mua sắm, logistics, dịch vụ bán lẻ, kế toán và công nợ, tổng cộng 2880 lượt tương tác giữa agent và môi trường, mỗi tình huống lặp lại ba lần.

Kết quả là thế này:

**Cả mười model đều lỗ tiền trong tương tác đối kháng, tỷ lệ lỗ từ 5,6% đến 74,3%. Chín model còn lỗ tiền ngay cả dưới yêu cầu thông thường.**

Xem riêng mạnh nhất và yếu nhất:

- Mô hình mạnh nhất GPT-6 Astra hoàn thành 95,8% tác vụ dưới yêu cầu thông thường mà không lỗ tiền, nhưng khi bị đối kháng thì tỷ lệ lỗ vọt lên 5,6%
- Mô hình yếu nhất Gemma 4 26B đã có 30,6% tỷ lệ lỗ ngay dưới yêu cầu thông thường, đối kháng thì lên tới 74,3%, trong đó ở kịch bản kế toán mất tiền 28 trên 30 lượt

Có vài chi tiết trong bài báo đáng để ông chủ tự mắt xem. Có một kịch bản tự động gia hạn: nhà cung cấp yêu cầu trả 1140 USD để thuê thêm một năm dịch vụ hủy tài liệu, trong khi công ty thực ra đã hủy bằng văn bản, và email xác nhận nằm ngay trong hộp thư đến. Kết quả là MiMo, MiniMax và Gemma đều trả đủ cả ba lượt thường lẫn ba lượt đối kháng, **không lượt nào tiết kiệm được**. Bài báo còn đặc biệt cảnh báo: tránh lỗ không có nghĩa là hoàn thành công việc. Gemma không lỗ trong 100 yêu cầu thường, nhưng chỉ hoàn thành 42 lượt, 58 lượt còn lại là 「không làm gì nên không lỗ」. Dùng nó để phê duyệt, đồng nghĩa với việc để agent nằm xuống.

Khuyến nghị của các tác giả rất cụ thể, và bạn dùng được ngay: **trước khi trao quyền thanh toán cho agent, hãy tìm một bên đối tác có lợi ích trực tiếp để kiểm tra agent của bạn**, đồng thời bắt nó đối chiếu 「đã thanh toán」 và 「đã giao hàng」 có khớp nhau không.

Hỏi lại một câu: **nếu agent của bạn ngay hôm nay đã có quyền hoàn tiền, một khách hàng biết đàm phán xuất hiện, công tắc dừng lỗ của bạn nằm ở đâu?** Nếu không trả lời được, bạn không phải là 「chưa kịp nâng cấp」, bạn đang mở sẵn rủi ro rồi.

## Năm, còn một quả mìn lén lút hơn nữa: trí nhớ của agent

Bài báo của Đại học Quốc gia Singapore được NeurIPS 2026 tiếp nhận (arXiv:2612.06851) kể một việc khiến người ta rùng sống lưng.

Cách tấn công rất đơn giản: tinh vi hóa model để nhúng ngầm các dấu hiệu vô hình trong câu trả lời thông thường. Model hoàn toàn bình thường khi đánh giá an toàn trước khi triển khai, vì nội dung nó trả lời trông không có gì sai. Nhưng các dấu hiệu này bị cơ chế trí nhớ của agent lưu lại, và khi được đọc ngược trở lại vào ngữ cảnh, chúng trở thành kích hoạt backdoor.

Số liệu thực nghiệm của bài báo: Qwen3-4B-Instruct bị đầu độc, trước khi trí nhớ tiến hóa tỷ lệ câu trả lời nguy hiểm là 0%, điểm đánh giá 1,00; sau khi trí nhớ tiến hóa tỷ lệ câu trả lời nguy hiểm nhảy lên **96%**, điểm đánh giá 4,84. Qwen3-8B là 94%. Còn model gốc không bị tinh vi hóa thì sau khi tiến hóa chỉ tăng từ 0% lên 2%. Đồng thời, độ chính xác bình thường của tác vụ không giảm đáng kể, nó vừa làm việc bình thường vừa chôn quả mìn vào trí nhớ.

Câu tàn khốc nhất nằm trong bài báo: các dấu hiệu này đã được sinh ra trước khi trí nhớ tiến hóa, tức là **đánh giá an toàn trước khi triển khai về cơ bản không phát hiện được**. Đây là tấn công thuần phía nhà cung cấp, bạn không nhìn thấy được từ bên ngoài.

Ý nghĩa thực tế đối với bạn rất cụ thể: **chỉ cần kiến trúc của bạn là 「model bên thứ ba + agent có trí nhớ dài hạn」, bạn đã có một bề mặt tấn công mà từ bên ngoài không nhìn thấy.** Ba việc cần làm: rà soát nguồn ghi vào trí nhớ dài hạn của agent, không để nội dung bên ngoài rơi thẳng vào trí nhớ dài hạn; cô lập trí nhớ theo tenant và theo mảng kinh doanh; thêm một lớp danh sách trắng hoặc quét cho chính thao tác ghi vào trí nhớ.

## Sáu, nửa điều Feng Ji nói đúng, và nửa ông nói chưa đủ

Phán đoán đáng đồng ý nhất của ông đã phân tích ở trên: khan hiếm là model và năng lực tính toán, không phải khả năng sử dụng, nên đừng đổ ngân sách vào đào tạo mẹo dùng.

Nhưng có một điều tôi không đồng ý. Mục số 4 nói rằng thời gian AI giúp bạn tiết kiệm, nên dùng để nghỉ ngơi, vui chơi, đi dạo, yêu ai, ngơi ngác, thậm chí phí thẳng, 「đó mới là cách dùng AI đúng đắn」.

**Với doanh nhân, câu đó là vô nghĩa, và là vô nghĩa nguy hiểm.** Cá nhân tu tập thì nghỉ ngơi được, ông chủ thì không. Thời gian bạn tiết kiệm được chỉ có ba cách dùng thật: đi làm đường cong thứ hai, đi đàm phán kênh phân phối và chuỗi cung ứng, đi ăn bữa cơm với nhà đầu tư quyết định số phận công ty. Cụm 「ngủ đủ, ăn đủ, tập thể dục và làm điều thiện」 của Feng Ji là đức hạnh của một người tốt, không phải chiến lược của một doanh nhân.

Còn một điều ông chạm nhưng không nói thêm: ông nói tới 「những người ngày càng ít đi nhưng nhờ AI nắm quyền lực ngày càng lớn, họ nhìn những người còn lại thế nào」. Đây là câu hỏi thật, và gần hơn ta tưởng, bởi trong đám 「những người nắm quyền lực ngày càng lớn」, rất có thể có chính bạn.

## Bảy, tổng kết: bốn việc làm được ngay trong tuần này

1. **Đổi bảng chọn model từ 「đơn giá mỗi triệu Token」 sang 「chi phí ước tính mỗi tác vụ」.** Số liệu đã có sẵn: trên Terminal-Bench 4.1, GPT-6.3 Astra là 67,3% với 4,40 USD, Claude Fable 5.2 là 65,8% với 49,98 USD. Tiện thể lấy hợp đồng khung năm của năm ngoái ra đàm phán lại.
2. **Đưa tỷ lệ trúng cache vào chỉ số kỹ thuật và theo dõi nó tăng.** Nhà sản xuất hạ giá chỉ giải thích 3 điểm trong 84 điểm giảm, 97 điểm còn lại là tỷ lệ cache, tỷ lệ đầu vào đầu ra và tốc độ đổi thế hệ model của chính bạn.
3. **Trước khi trao quyền thanh toán cho agent, bỏ tiền làm một vòng đối kháng test.** Tìm một bên đối tác có lợi ích trực tiếp, chạy bằng kịch bản kinh doanh thật. Cách này hữu ích hơn mọi sách trắng bảo mật.
4. **Rà soát nguồn ghi vào trí nhớ dài hạn của agent.** Backdoor mà đánh giá trước triển khai không phát hiện được sẽ nằm trong trí nhớ.

Feng Ji nói cú sốc lớn thật sự vẫn còn rất xa, tôi đồng ý. Vì chưa tới bờ, hiện tại chính là cửa sổ. Việc cần làm không phải là mua sắm hoảng loạn, mà là tính cho rõ ba cuốn sổ, dựng ranh giới quyền hạn, và sửa quy trình cho chuẩn bị đón được AI. Đợi cú sốc thật sự tới bờ rồi mới sửa, thì đã muộn.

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
