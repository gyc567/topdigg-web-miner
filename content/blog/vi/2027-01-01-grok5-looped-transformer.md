---
title: 'Grok 5 nhỏ hơn nhưng mạnh hơn: lợi ích hiệu năng tính toán chuyển từ mua thêm GPU sang tận dụng tối đa GPU đã có'
date: "2027-01-01"
description: 'Grok 5 dùng transformer lặp (looped transformer) 1.8 nghìn tỉ tham số, nhỏ hơn thế hệ trước 2.1 nghìn tỉ, nhưng lại vượt mọi mô hình công khai trên các benchmark kỹ thuật thực tế. Thay đổi thật sự không nằm ở số tham số mà nằm ở hạ tầng huấn luyện C++ tự phát triển của SpaceX và động cơ suy luận (inference engine) viết thuần CUDA/PTX: mỗi GPU cho ra nhiều token hơn 5 lần, đường ống dữ liệu nhanh hơn 10 lần, các thí nghiệm tinh chỉnh có giám sát (SFT) rút xuống còn 30 phút. Ý nghĩa với chủ doanh nghiệp là phần hiệu năng tính toán tăng thêm không còn đến chủ yếu từ việc mua thêm GPU, mà từ việc tận dụng tối đa GPU đã có để tạo ra nhiều sản phẩm hiệu quả hơn.'
author: "ERIC"
tags:
  - Grok 5
  - xAI
  - transformer lặp
  - hiệu năng tính toán
  - động cơ suy luận
  - học tăng cường
  - hạ tầng AI
categories:
  - Phân tích AI
  - Hạ tầng AI
  - Quan sát Ngành
keywords:
  - Grok 5
  - Transformer lặp
  - Hạ tầng huấn luyện C++
  - Động cơ suy luận
  - Khung rollout RL
  - Chi phí token mỗi tác vụ
  - Hạ tầng AI
---

# Grok 5 nhỏ hơn nhưng mạnh hơn: lợi ích hiệu năng tính toán chuyển từ mua thêm GPU sang tận dụng tối đa GPU đã có

## Kết luận trước

Nói thẳng: điều đáng để chủ doanh nghiệp quan tâm nhất ở Grok 5 không phải là nó lại ghi thêm bao nhiêu điểm, mà là **nguồn của phần hiệu năng tính toán tăng thêm đã thay đổi**.

Số tham số của mô hình giảm từ 2.1 nghìn tỉ ở Grok 4.7 thế hệ trước xuống còn 1.8 nghìn tỉ, quá trình huấn luyện lại dùng 220.000 GPU trong 11 ngày, và mô hình vẫn vượt mọi mô hình công khai trên các benchmark kỹ thuật thực tế. Thứ giúp nó đạt được điều đó là ba thứ tự phát triển: hạ tầng huấn luyện C++, hạ tầng học tăng cường (RL) được viết lại, và động cơ suy luận (inference engine) viết thuần CUDA kèm inline PTX. Hiệu quả rất rõ ràng: số token mỗi GPU phục vụ bằng 5 lần Grok 4.7, đường ống dữ liệu nhanh hơn 10 lần, và phần lớn các thí nghiệm tinh chỉnh có giám sát (SFT) với quy mô huấn luyện đầy đủ chưa tới 30 phút.

Nói theo cách chủ doanh nghiệp dễ hiểu: **suốt hai năm qua, phần năng lực AI tăng thêm chủ yếu đến từ việc mua thêm GPU và thêm người, nhưng từ nay điều đó sẽ đến nhiều hơn từ việc tận dụng tối đa cùng số GPU đó để tạo ra nhiều sản phẩm hiệu quả hơn.** Điều này cùng lúc làm thay đổi hai bảng số: bảng chi phí mua sắm của bạn, và bảng lựa chọn nhà cung cấp của bạn.

## Một: Theo lời chính thức, lần này thực sự đổi cái gì

| Hạng mục | Con số chính thức |
| --- | --- |
| Quy mô tham số | 1.8 nghìn tỉ, thế hệ trước Grok 4.7 là 2.1 nghìn tỉ |
| Kiến trúc | transformer lặp (looped transformer), một số lớp tham gia tính toán lặp lại để đổi lấy độ sâu tính toán hiệu dụng lớn hơn |
| Dữ liệu huấn luyện | 100 nghìn tỉ token |
| Quy mô huấn luyện | 220.000 GPU NVIDIA, thiết kế theo rack GB300 NVL72, 11 ngày |
| Hiệu suất công suất rack | Rack định mức 136 kW, trong suốt quá trình huấn luyện trung vị đạt 86%, thế hệ mô hình kế tiếp đã đạt 91% |
| Đường ống dữ liệu | Chuyển dữ liệu thô thành dữ liệu huấn luyện chất lượng cao, nhanh hơn trước 10 lần |
| Đường ống dữ liệu chuyên biệt | Các đường ống chuyên biệt như mã nguồn chạy khoảng 8 giờ, có thể kiểm chứng toàn bộ thay đổi dữ liệu qua đêm |
| Tinh chỉnh có giám sát (SFT) | Phần lớn thí nghiệm với quy mô huấn luyện đầy đủ chưa tới 30 phút |
| Sản lượng suy luận | Số token mỗi GPU phục vụ bằng 5 lần Grok 4.7 |
| Định giá | Đầu vào 2 USD/M token, đầu ra 6 USD/M, cache 0.2 USD/M; giảm 50% trong thời gian beta; 1M ngữ cảnh dài tính giá gấp 3 lần sau khi beta kết thúc |

Hạ tầng học tăng cường (RL) đi kèm cũng được viết lại: khung rollout trung tâm có thể bao phủ nhiều loại tác vụ, có thể cập nhật nóng cấu hình và tỷ lệ pha trộn dữ liệu mà không làm gián đoạn các rollout đang chạy, và dùng ảnh chụp máy ảo để hỗ trợ rollout của agent có thể khôi phục. Chính thức đặc biệt nhắc một điểm ngược đời: áp thẳng công thức không lặp lên mô hình lặp sẽ khiến quá trình tối ưu chậm đi, bởi phương sai gradient cao của học tăng cường không khớp với độ sâu tính toán hiệu dụng lớn hơn; chỉ sau khi điều chỉnh công thức, đường cong phần thưởng của mô hình lặp mới leo lên nhanh hơn. Cuối cùng, học tăng cường dạng lặp được mở rộng tới hàng chục triệu rollout, mỗi rollout nhiều nhất vài triệu token.

Còn một điều dễ bị bỏ qua nhưng hữu ích nhất với chủ doanh nghiệp: chính thức nói rằng **cùng một động cơ suy luận (inference engine) phục vụ đồng thời cho rollout học tăng cường, bộ chấm điểm, mô hình giáo viên tinh chỉnh có giám sát và suy luận trực tuyến**, nhằm giữ cho các giá trị số giữa huấn luyện và dịch vụ sản xuất luôn khớp nhau.

## Hai: Nhìn từ góc nhìn của chủ doanh nghiệp, ba nhận định

**Thứ nhất, quy mô tham số không còn là biến đại xấp xỉ đáng tin cậy của năng lực.** 1.8 nghìn tỉ đánh bại 2.1 nghìn tỉ cho thấy cùng một lượng tham số nhưng đổi kiến trúc, đổi công thức huấn luyện vẫn có thể đẩy chất lượng lên. Từ nay khi xem bảng xếp hạng mô hình, đừng còn lấy số tham số làm chỉ số đầu tiên nữa.

**Thứ hai, bảng chi phí mua sắm hiệu năng tính toán của bạn phải tính lại, vì mẫu số vẫn đang tăng.** Ở dòng chi phí mỗi tác vụ, chính thức đưa ra số liệu sau:

| Tác vụ | So sánh chi phí |
| --- | --- |
| Lập trình CodeBench 4.1 | Claude Opus 5.6 khoảng $15.62, Grok 5 Beta khoảng $4.27 |
| Công việc tri thức Artificial Analysis Briefcase | Fable 5.2 khoảng $59.95, Opus 5.6 khoảng $22.29, GPT-6.3 Astra khoảng $17.58, Grok 5 Beta khoảng $7.93 |
| Hỏi đáp tài liệu doanh nghiệp Databricks OfficeQA Pro V2 | Fable 5.2 khoảng $8, Gemini 4 Neon khoảng $5, Grok 5 Beta khoảng $3.13 |

Bộ số liệu này có nghĩa là: **cùng một tác vụ, chi phí mỗi tác vụ khi dùng các mô hình khác nhau có thể chênh nhau từ 4 đến 7 lần.** Nếu khâu chọn mô hình chỉ nhìn xem mô hình nào thông minh hơn mà không tính đơn giá, thì ngân sách của bạn đã bị tính sai ngay từ đầu.

**Thứ ba, "huấn luyện và suy luận cùng một nguồn" từ nay là ngưỡng cứng, không còn là điểm cộng.** Nếu hạ tầng huấn luyện và hạ tầng suy luận trực tuyến của một công ty là cùng một bộ, thì hành vi bạn thấy khi đưa lên vận hành chính là mục tiêu mà quá trình huấn luyện đã tối ưu, không có chuyện "điểm đánh giá rất cao, sang môi trường thật lại đổi chất". Điều này sau này đáng để hỏi thẳng nhà cung cấp.

Xin thêm một câu để các bạn tự trả lời: liệu bộ kỹ thuật này có sao chép được không? Các đội đầu ngành có thể hút cạn lợi ích hiệu năng tính toán, nhưng đội quy mô vừa và nhỏ thì không có 220.000 GPU. Với phần lớn chủ doanh nghiệp, cơ hội không nằm ở chỗ tự xây mô hình, mà nằm ở chỗ **trở thành bên có nhu cầu tính toán thực, có dữ liệu, có kịch bản sử dụng thực tế**. Ở vòng tiếp theo ai kéo được đường cong chi phí xuống, sẽ không phải là người mua được tấm GPU lớn hơn, mà là người giúp bạn dùng hết cỡ tấm GPU đang có.

## Ba: Chủ doanh nghiệp nên làm gì tiếp theo, ba việc

1. **Đổi tiêu chí chọn mô hình.** Từ "số tham số, thứ hạng trên bảng xếp hạng" chuyển sang "chi phí mỗi tác vụ của đúng dòng sản phẩm của tôi + tỷ lệ đạt trên bộ tác vụ riêng của tôi", và hãy tính lại bằng dữ liệu của chính bạn, đừng kết luận thẳng từ bảng so sánh của hãng.
2. **Kiểm kê xem dữ liệu chiếm bao nhiêu thời gian trong tài sản hiệu năng tính toán của bạn.** Nếu trong quá trình huấn luyện hoặc xử lý hàng loạt của bạn, hơn một nửa thời gian là chờ dữ liệu, chờ làm sạch, chờ gán nhãn, thì chuyện "đường ống dữ liệu nhanh hơn 10 lần" chính là tiền nằm sẵn cho bạn. Đồng tiền nên chi trước có khi không phải mua GPU, mà là sửa lại đường ống dữ liệu.
3. **Hỏi nhà cung cấp ba câu.** Hạ tầng huấn luyện và hạ tầng suy luận có phải cùng một bộ không? Ngữ cảnh dài và số request đồng thời đỉnh được tính giá thế nào? Khi xảy ra sự cố thì ai chịu trách nhiệm, có đền không?

## Bốn: Những cái bẫy bắt buộc phải biết

• **Mọi con số đều theo cách đo của chính hãng.** Chính thức tự ghi rõ các đánh giá nội bộ "không thể so sánh giữa các công ty"; bảng so sánh chi phí dùng giá beta giảm 50% và ngữ cảnh tiêu chuẩn, còn ngữ cảnh dài sau beta vẫn phải trả gấp 3 lần.

• **Vẫn đang ở beta, và phải được duyệt đăng ký.** Model card và chi tiết đầy đủ của đánh giá an toàn, chính thức nói sẽ công bố sau.

• **"Vượt mọi mô hình công khai" là tự đánh giá.** Đối chiếu là chính các benchmark kỹ thuật thực tế của SpaceX và Tesla, bên ngoài không thể tái lập.

• **220.000 GPU trong 11 ngày là quy mô của họ, không phải hệ quy chiếu của bạn.** Cái đáng học là tư duy "tận dụng tối đa GPU đã có", chứ không phải con số cỡ này.

• **Hạ tầng suy luận do tự phát triển, viết thuần CUDA kèm inline PTX.** Nếu nghiệp vụ của bạn phụ thuộc vào toán tử tùy biến hoặc plugin, tính tương thích và chi phí chuyển đổi phải tính riêng, không thể chỉ nhìn API có dễ dùng hay không.

## Tổng kết

Lần này Grok 5 phát ra một tín hiệu rất rõ: **số tham số có thể nhỏ lại, năng lực có thể không đổi hoặc thậm chí mạnh hơn, khoảng cách đến từ việc tận dụng phần cứng sạch hơn.**

Với chủ doanh nghiệp, câu này có hai tầng nghĩa. Ngắn hạn, khâu chọn mô hình phải tính theo chi phí mỗi tác vụ chứ không phải theo thứ hạng; dài hạn, đừng trông đợi "thế hệ mô hình sau sẽ tự cứu mình", vì phần tăng thêm biên của thế hệ sau không còn nằm ở bản thân mô hình, mà nằm ở việc ai dùng cùng lượng hiệu năng tính toán đó đầy hơn.

Xin hỏi bạn hai câu: đội ngũ của bạn hiện đang mua thêm GPU, hay đang dùng hết cỡ những GPU đã có? Nếu là trường hợp sau mà bạn không nhận ra, thì bạn đã bỏ lỡ lợi ích của vòng này. Thứ hai, nếu năm sau cần mở rộng hiệu năng tính toán, bạn sẽ ký thêm một đơn lớn hơn trước, hay sẽ sửa đường ống dữ liệu của tài sản hiện có trước?

*Bài viết này dựa trên trang phát hành chính thức của SpaceX Super Intelligence (ngày 31/12/2026) và các bài báo tiếng Trung đầu tháng 1/2027. Mọi số liệu là theo cách công ty công bố; giá nêu trong bài là giá beta và giá cuối cùng có thể khác.*
