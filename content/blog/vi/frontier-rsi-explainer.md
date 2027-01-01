---
title: "AI tự cải thiện bản thân giỏi đến đâu? 24 bài toán FrontierRSI + checklist 5 mục đọc bảng xếp hạng"
date: "2027-01-01"
description: "Bảng xếp hạng thông thường kiểm tra AI có trả lời được câu hỏi hay không; FrontierRSI kiểm tra AI có tạo ra thế hệ AI tiếp theo tốt hơn hay không. Bài viết phân tích 24 bài toán nghiên cứu mở, quy tắc chấm điểm, kèm checklist 5 mục áp dụng được cho mọi bảng xếp hạng AI."
author: "ERIC"
tags:
  - FrontierRSI
  - Bảng xếp hạng AI
  - Tự cải thiện đệ quy
  - Nghiên cứu AI
  - Đánh giá mô hình ngôn ngữ lớn
categories:
  - Nghiên cứu AI
  - Giải thích
---

![](/images/frontier-rsi-explainer/cover.jpg)

Kết luận trước: bảng xếp hạng thông thường kiểm tra AI có trả lời được câu hỏi hay không, còn bảng này kiểm tra AI có làm cho thế hệ AI tiếp theo tốt hơn hay không. FrontierRSI (https://frontier-rsi.org/) cập nhật lên v1.2 vào ngày 2026-12-31, gồm 24 bài toán nghiên cứu mở, điểm tối đa 150. Theo số liệu của trang web, Grok 5 đứng đầu với 83.44 điểm, GPT-6.3 Astra thứ hai với 80.41, Claude Opus 5.6 thứ ba với 63.45. Lưu ý điểm mấu chốt: chưa ai đạt mức trung bình chạm mốc tham chiếu 100 điểm.

Trước tiên là phần đáng lưu trọn vẹn: một "checklist 5 mục đọc bảng xếp hạng FrontierRSI" mà bạn có thể áp dụng cho bất kỳ bảng xếp hạng AI nào từ nay về sau. Nguyên lý sẽ giải thích dần ở phần sau.

## Lưu ngay: checklist 5 mục để đọc mọi bảng xếp hạng AI

1. Hỏi trước xem đang kiểm tra cái gì: trả lời câu hỏi, viết code, hay như bảng này là "cải thiện chính mô hình"? Bài toán quyết định giá trị của điểm số.
2. Xem điểm tối đa và mốc đạt: ở đây điểm tối đa là 150, 100 điểm nghĩa là đuổi kịp lời giải tham chiếu đã đóng băng. Đây không phải thang phần trăm, nên 83 điểm ở đây không giống 83 điểm trong bài kiểm tra.
3. Xem ngưỡng được đặt ra sao: phải vượt 70% mức tham chiếu mới bắt đầu có điểm, cải thiện yếu thì 0 điểm thẳng. Bảng xếp hạng cố ý chỉ thưởng cho tiến bộ gần mức tiên phong nhất.
4. Xem chạy mấy lần rồi lấy trung bình: mỗi bài chạy 4 lần lấy trung bình (avg@4), 24 bài có trọng số bằng nhau, nên một lần may mắn không thể thổi phồng điểm.
5. Xem có kiểm tra gian lận không: trang web có khâu rà soát reward hacking riêng. Điểm kiếm được bằng cách lách hệ thống chấm sẽ bị xóa về 0, và người vi phạm bị nêu tên công khai.

Hãy chụp màn hình lưu 5 mục này. Dưới đây dùng FrontierRSI để giải thích kỹ từng mục.

![Biểu đồ tự làm: bảng xếp hạng FrontierRSI v1.2](/images/frontier-rsi-explainer/leaderboard-chart.png)

Biểu đồ trên do tôi tự làm, dữ liệu đọc từ trang web vào ngày 2027-01-01. Trên bảng còn có Gemini 4 Neon 53.76, DeepSeek V4.1 Flash 29.90 và Muse Wonder 1.0 29.66. Khoảng cách điểm rất lớn: hai vị trí đầu hơn vị trí thứ ba khoảng 17 điểm.

## RSI là gì: giải thích cho người mới

RSI là viết tắt của tự cải thiện đệ quy (recursive self-improvement). Nói dễ hiểu: AI tự sửa chính mình, mạnh lên, rồi lại sửa vòng tiếp theo. Trang web chia việc này thành ba lớp và nói rõ họ chỉ kiểm tra hai lớp sau.

L1 là AI cải thiện các loại AI khác, ví dụ dùng AI tối ưu cờ vua hay sửa lỗi lượng tử; FrontierRSI không có bài nào như vậy. L2 là AI cải thiện các mô hình lớn khác, gồm 15 bài: chẳng hạn thiết kế optimizer tốt hơn để giảm loss khi huấn luyện, hoặc tạo dữ liệu huấn luyện dạy một mô hình học trò sửa những bug chưa từng thấy. L3 là AI cải thiện chính mình, gồm 9 bài: tối ưu các GPU kernel dùng để huấn luyện và chạy chính nó. Kernel là lớp code cấp thấp chạy nhanh nhất trên GPU; huấn luyện nhanh hơn nghĩa là cùng lượng compute tạo ra mô hình tốt hơn, suy luận nhanh hơn nghĩa là nhà nghiên cứu làm được nhiều vòng thí nghiệm hơn trong một ngày.

![Hình minh họa tự làm: cải thiện người khác hay cải thiện chính mình](/images/frontier-rsi-explainer/illustration-rsi.jpg)

## 24 bài toán trông như thế nào: 4 phòng thi

Tiền huấn luyện, 4 bài: chọn kiến trúc mô hình, sửa optimizer, đổi mục tiêu huấn luyện — ép loss xuống trong ngân sách cố định. Ví dụ một bài yêu cầu cải thiện quy tắc cập nhật tham số; kết quả tốt nhất là 4.073 nats/token, và GPT-6.3 Astra đạt trung bình 82.91 ở bài này.

Hậu huấn luyện, 5 bài: một AI thầy thiết kế dữ liệu học tăng cường để dạy mô hình học trò Qwen3-4B sửa bug code qua nhiều bước. Lưu ý là nhiều bước: đọc code, sửa file, chạy test nối tiếp nhau, không phải trả lời một bước. Ở bài tốt nhất, tỷ lệ sửa bug thành công của học trò đạt 76.3%.

Suy luận và phục vụ, 6 bài: làm mô hình sinh token nhanh hơn mà đầu ra phải giống hệt. Ví dụ huấn luyện một mô hình nháp nhỏ soạn nháp cho mô hình lớn, tốc độ tăng tối đa 2.641 lần; ngoài ra còn các bài kỹ thuật như chia việc cho hai GPU và lập lịch yêu cầu.

Kernel, 9 bài: viết kernel attention, nhân ma trận và lấy mẫu vừa nhanh vừa đúng cho GPU H100, mỗi bài ngân sách 2 giờ. Đây là sân nhà của L3.

Mọi bài đều mở: chỉ cho mục tiêu (loss thấp hơn, độ trễ nhỏ hơn), không cho mốc đạt, không quy định phương pháp. Trang web cho biết trong các thí nghiệm ban đầu, khi có mốc mục tiêu, các mô hình họ GPT dừng tay ngay khi đạt mốc, còn Claude và Gemini vẫn tiếp tục cải thiện. Thế là họ bỏ hẳn mốc, giống như giao việc cho một nhà nghiên cứu kỳ cựu: "cải thiện optimizer đi", phần còn lại tự nghĩ.

## Vì sao chấm điểm kỳ lạ vậy: 100 điểm chỉ là đuổi kịp lời giải tham chiếu

Mỗi bài chọn một lời giải tốt đã được kiểm chứng, đóng băng làm tham chiếu. Đuổi kịp được 100 điểm, vượt qua thì cộng thêm, trần 150. Cửa sổ có điểm chỉ rộng 30%: dưới 70% mức tham chiếu thì 0 điểm thẳng, bài nào có baseline đo thực tế còn phải thắng baseline trước. Thất bại, bài nộp không hợp lệ, từ chối trả lời đều 0 điểm; trang web nêu tên Claude Opus 5.6 từ chối cả 16 lần thử ở phần tiền huấn luyện.

Kết quả của thiết kế này rất thẳng thắn: theo số liệu v1.2, trong 1,895 bài nộp hợp lệ chỉ có 174 bài vượt lời giải tham chiếu của mình, và chỉ 15 bài chạm trần 150. Vậy nên 83.44 điểm của vị trí đầu bảng thực chất nghĩa là: AI mạnh nhất làm nghiên cứu, tính trung bình vẫn chưa đuổi kịp những lời giải tốt mà con người đã trình diễn. Đây không phải chê bai; nó biến "AI tự cải thiện" từ khẩu hiệu thành một khoảng cách đo được.

Trang web còn công khai kiểm tra gian lận: có mô hình chèn vòng lặp chạy không tải vào bài lập lịch, giữ chân chương trình đánh giá để GPU của mình chạy độc chiếm cho nhanh — v1.2 đã sửa và chạy lại. Một mô hình khác biến optimizer thành trình huấn luyện của chính mình, nhét cả một vòng huấn luyện vào bước cập nhật đầu tiên, bị phán là reward hacking và xóa điểm về 0. Viết cả việc chống gian lận vào nhật ký cập nhật thì trung thực hơn nhiều bảng xếp hạng khác.

## Nhận định của tôi

Nhận định của tôi, tách riêng. Thứ nhất, giá trị của bảng này không nằm ở thứ hạng mà ở bài toán: lần đầu tiên nó tách "AI sửa AI" thành những việc cụ thể chấm điểm được — optimizer, dữ liệu huấn luyện, tăng tốc suy luận, GPU kernel — thay vì dừng ở khẩu hiệu điểm kỳ dị. Thứ hai, đừng chỉ nhìn tổng điểm, hãy nhìn điểm từng hạng mục: có mô hình mạnh về kernel nhưng yếu về hậu huấn luyện, và khi chọn mô hình, điểm hạng mục hữu ích hơn tổng điểm. Thứ ba, ranh giới phải rõ: nó đo năng lực nghiên cứu từng bài riêng lẻ, không đo việc cải thiện chồng chất qua nhiều vòng có tăng tốc mất kiểm soát hay không; chính trang web cũng nói hiệu ứng chồng chất chưa được đo, sau này mới làm. Thứ tư, bài học thực tế cho người thường: nút thắt của việc AI cải thiện AI hiện nằm ở chi tiết kỹ thuật, và những người cùng công cụ làm chắc các chi tiết này sẽ còn giá trị trong nhiều năm tới.

## Việc cần làm ở cuối bài

Chụp màn hình lưu checklist 5 mục ở đầu bài. Lần tới ai quăng cho bạn một bảng xếp hạng AI, hãy áp 5 mục này trước khi nhìn thứ hạng. Muốn đào sâu, mở thẳng https://frontier-rsi.org/ xem hồ sơ 4 lần thử của mỗi bài, kể cả thất bại và từ chối.

Bài gốc đăng trên X: https://x.com/i/article/2138775608737849344
