---
title: "Bảo đao chưa cùn, nhưng thời đại không còn dùng đao: Năm 2026 của kỹ sư kernel DeepSeek và bài học cho mọi AI Builder"
date: "2026-12-30"
description: "Bản tổng kết năm 2026 của kỹ sư kernel tầng thấp tại DeepSeek, Lưu Thắng Dữ, gây bão: nửa đầu năm anh đưa mức sử dụng kernel Attention trên nền tảng Huawei lên trên 98%, nửa cuối năm anh tự tay dạy AI viết kernel. Dựa trên 6 ý chính do MadōFish🐟 (@Felixfisher20) tóm lược, bài viết nhìn từ góc độ AI Builder để phân tích 'tự cách mạng', vì sao 'thuyết ngủ dài' không đúng với người làm mô hình, sự áp đảo kép về trí tuệ và năng lượng, triển vọng 2027, cùng 4 nhận định riêng."
author: "瑞哥观势"
tags:
  - DeepSeek
  - AI Infra
  - Tối ưu kernel
  - Thuyết ngủ dài
  - Tự cải tiến đệ quy
  - AI Builder
  - AI và nghề nghiệp
categories:
  - Góc nhìn AI
keywords:
  - "kỹ sư kernel DeepSeek"
  - "Lưu Thắng Dữ tổng kết 2026"
  - "AI Infra"
  - "thuyết ngủ dài"
  - "tự cải tiến đệ quy"
  - "kernel Attention Huawei"
source:
  original:
    name: "MadōFish🐟 (@Felixfisher20, X)"
    url: "https://x.com/Felixfisher20/status/2137785201833234442"
---

Trong những ngày cuối cùng của năm 2026, một bản tổng kết cuối năm lan rộng khắp cộng đồng AI nói tiếng Trung.

Tác giả là Lưu Thắng Dữ (刘胜与), kỹ sư kernel tầng thấp tại DeepSeek. Bài viết có tựa đề *Trên cánh đồng bao la này, giữa những con sóng của thời đại này*. Không ra mắt mô hình mới, không có ảnh chụp benchmark, nhưng nhiều lập trình viên đọc xong đã lặng đi.

Lý do rất đơn giản: đây là một người đã rèn một nghề đến gần giới hạn, tự kể lại việc mình từng ngày dạy AI học chính nghề đó, rồi nhìn nó thay thế mình.

MadōFish🐟 (@Felixfisher20) đã chắt lọc bản tổng kết này thành sáu ý. Đọc lại nguyên văn theo sáu ý đó, tôi càng thấy nó không chỉ nói về số phận của một kỹ sư kernel, mà là cùng một câu hỏi mà mọi người kiếm sống bằng kỹ năng chuyên môn vào cuối năm 2026, kể cả những AI Builder như chúng ta, đều phải đối mặt.

## 1. Mùa hè đứng trên đỉnh

Hãy bắt đầu từ nửa đầu năm.

Lưu Thắng Dữ nói rằng trong nửa đầu năm 2026, trình độ viết kernel của anh đã "gần như đạt đỉnh". Vừa phụ trách kernel Core Attention trên nền tảng NVIDIA, anh vừa tối ưu kernel Attention trên nền tảng Huawei lên mức sử dụng đơn vị tensor trên 98%.

Ai từng làm tối ưu tầng thấp đều hiểu 98% nghĩa là gì: phần cứng gần như chu kỳ nào cũng làm việc thật, không còn bao nhiêu thời gian chạy không để vắt thêm.

Anh ví mình khi đó như sống trong một căn nhà gỗ, ngoài cửa sổ là cánh đồng bao la, lúa mì vàng óng chín rộ trải đến tận chân trời, mặc anh tha hồ gặt hái.

Sau đó công ty nhận về rất nhiều card Huawei, và cả nhóm đã tự tay tối ưu kernel trên đó lên MFU trên 95%. Mỗi khi có người báo một con số hiệu năng mới, cả phòng đều dừng việc đang làm và cùng reo lên.

Anh nhớ lại đó là mùa hè đẹp nhất kể từ khi đi làm. Khi ấy AI Agent còn yếu, chỉ làm được một số việc bên ngoài, thời gian trôi còn chậm: một kernel có thể thiết kế một ngày, viết một ngày, chỉnh nửa ngày, rồi tối ưu thêm hai ba ngày.

**Đó là thời hoàng kim cuối cùng của việc viết tay kernel tầng thấp, và những người ở trong đó đã lờ mờ biết trước kết cục.**

## 2. Sóng thần nhấn chìm phần ngoài trước, rồi đến phần lõi

Nửa cuối năm, bức tranh thay đổi.

AI trước hết dần đảm nhận các công việc bên ngoài của việc phát triển kernel, rồi từng bước thấm vào phần thiết kế và viết kernel cốt lõi nhất.

Điểm này đáng để mọi người dừng lại suy nghĩ. Tối ưu kernel từng được xem là một trong những công việc khó bị thay thế nhất: nó đòi hỏi bạn cùng lúc hiểu cấu trúc mô hình, tập lệnh phần cứng, trình biên dịch và các tầng bộ nhớ, dựa trên rất nhiều thí nghiệm thủ công và trực giác.

Khi AI có thể tiếp quản cả tầng này, nhận định "công nghệ đủ tầng thấp, đủ hardcore nên an toàn" đã không còn đứng vững.

Lời của Lưu Thắng Dữ rất giàu hình ảnh: cánh đồng yên bình bị con nước sâu không thấy đáy nuốt chửng, căn nhà gỗ vẫn còn đứng đó, nhưng đã chìm dưới mặt biển, cùng với kỹ năng và ký ức tinh chỉnh kernel thủ công của anh trong thời trước AI, bị chôn vùi dưới lớp bùn của đáy biển.

Rồi đến câu được chia sẻ đi chia sẻ lại: **"Có lẽ bảo đao của tôi vẫn chưa cùn, nhưng người của thời đại này đã không còn dùng đao nữa."**

Cái sắc của câu này nằm ở chỗ, nó không nói bạn yếu đi, mà nói cả bộ kỹ năng bạn giỏi đã bị thay thế hoàn toàn.

## 3. Tự tay dạy AI thay thế chính mình

Phần mâu thuẫn nhất nằm ở đây.

Lưu Thắng Dữ nói, dù biết làm vậy sẽ đẩy nhanh việc mình thất nghiệp, nhưng để thu hẹp khoảng cách giữa mô hình nội địa và các mô hình hàng đầu, anh vẫn nỗ lực dạy mô hình cách viết kernel: xem quỹ đạo, tạo dữ liệu, trau chuốt skill, đưa ra phản hồi.

Anh đưa toàn bộ những gì học được cả đời vào mô hình DeepSeek, nâng cao đáng kể năng lực AI Infra của nó. Rồi anh nói thêm: "Đến ngày mô hình DeepSeek thực sự luyện thành bản lĩnh viết kernel, tôi cũng gần như đến lúc về với đất."

Lựa chọn của anh, theo lời chính anh, là tự cách mạng:

> Tôi đương nhiên hy vọng mình không bị cách mạng, nhưng nếu nhất định phải bị cách mạng, tôi hy vọng người cách mạng tôi chính là tôi.

Đọc đến đây, tôi nghĩ đến công việc hằng ngày của một AI Builder.

Về bản chất, việc chúng ta làm mỗi ngày cũng là như vậy: tách phán đoán, quy trình và kinh nghiệm của mình thành prompt, thành skill, thành bộ đánh giá và dữ liệu phản hồi, rồi giao cho Agent thực thi. Mỗi lần giao một việc cho AI là một lần chúng ta "tách" mình ra khỏi việc đó.

Khác biệt chỉ là, có người bị tách ra một cách bị động, có người chủ động đưa mình lên một tầng cao hơn.

**Thay vì giữ một nghề rồi sẽ bị học mất, hãy trở thành người định nghĩa "thế nào là tốt".**

## 4. Vì sao "thuyết ngủ dài" không đúng với người làm mô hình

Cuối năm, giới AI lan truyền một cách nói nửa đùa: "thuyết ngủ dài".

Ý là, mô hình cứ một thời gian lại đổi một thế hệ, đoạn code bạn thức đêm viết hôm nay, phần tối ưu bạn tỉ mẩn làm, ít lâu sau mô hình mới chỉ mất mười phút là làm lại, còn tốt hơn. Vậy chi bằng nằm yên ngủ một giấc, chờ mô hình mạnh lên rồi tính.

Với nhiều người ở tầng ứng dụng, cách nói này nghe quả thật nhàn nhã. Nhưng Lưu Thắng Dữ nói, anh không thể ngủ dài.

Lý do của anh rất then chốt: nhiều việc anh đang làm, như bảo trì thường ngày thư viện kernel, dạy AI viết kernel, trong vài tháng sẽ mất ý nghĩa và được mô hình lúc đó giải quyết dễ dàng. **Nhưng điểm đặc biệt của những việc này là: nếu bây giờ không làm, thì "mô hình lúc đó" sẽ không đến.**

Anh gọi hiệu ứng đệ quy này là một sức mạnh buộc mình phải tỉnh táo, và nói "ngủ dài" với anh giống như tự sát mãn tính.

Điều này thực ra vạch ra một ranh giới rất rõ:

- Nếu công việc của bạn chỉ là **sử dụng** năng lực của mô hình, thì chờ đợi quả thật có thể tiết kiệm rất nhiều lao động lặp lại.
- Nếu công việc của bạn là **tạo ra** năng lực của mô hình thế hệ tiếp theo, như tạo dữ liệu, viết đánh giá, trau chuốt phản hồi, tối ưu hạ tầng, thì hôm nay bạn dừng lại, mô hình ngày mai sẽ thiếu một mảnh.

Với AI Builder, xác định mình đứng ở phía nào quan trọng hơn tranh luận có nên nằm yên hay không.

Quan điểm của tôi là: có thể "ngủ dài" với những khâu thực thi chỉ lặp lại thủ công mà không tích lũy gì; không thể dừng với những thứ sẽ lắng đọng thành tài sản, như sự hiểu biết của bạn về một lĩnh vực, dữ liệu thật và phản hồi bạn tích lũy, niềm tin giữa bạn và người dùng.

## 5. Sự áp đảo kép về trí tuệ và năng lượng

Lưu Thắng Dữ tóm tắt lợi thế của AI so với con người thành hai điểm: trí tuệ và năng lượng.

Về trí tuệ, AI có khả năng suy luận rất mạnh và tốc độ hiểu thông tin rất nhanh. Anh đặc biệt nhắc đến tốc độ Prefill, cho rằng điều này rất quan trọng với sự cộng tác đa tác tử và tương tác với thế giới vật lý. Hơn nữa, chỉ cần các hãng mô hình nền tảng muốn, họ có thể huấn luyện riêng cho một nhiệm vụ cụ thể, đến mức anh cảm thấy logic nền tảng của nhiều công việc trong tương lai chính là tạo dữ liệu.

Về năng lượng, AI có thể xuất lệnh với tốc độ 300 token mỗi giây, có thể mở hàng trăm đến hàng nghìn tác tử con cùng cộng tác, có thể làm việc không nghỉ ngày đêm, và có thể điều khiển công suất từ kilowatt đến megawatt.

Anh dùng một câu rất hình ảnh: **"Một ngày của Agent, một năm của trần gian."**

Anh cũng cảm thán, còn ai nhớ DeepSeek-V3.2 mới chỉ là chuyện của một năm trước.

Sự so sánh này gợi mở trực tiếp cho người làm sản phẩm: khi tốc độ thực thi và mức độ song song không còn là nút thắt, giá trị của con người sẽ ngày càng tập trung vào một số ít khâu, như đặt đúng câu hỏi, định nghĩa tiêu chí nghiệm thu, đánh giá kết quả có đáng tin hay không, và chịu trách nhiệm về kết quả.

## 6. Triển vọng 2027: xe tải hạng nặng, AI hiện thân và bánh đà RSI

Về năm 2027, Lưu Thắng Dữ đưa ra ba nhận định.

Thứ nhất, AI sẽ như xe tải hạng nặng, tiếp tục cán qua từng ngành, nhào nặn chúng thành hình dáng mới.

Thứ hai, cùng với sự phát triển của AI hiện thân (embodied AI), AI sẽ dần bước vào thế giới vật lý.

Thứ ba, bánh đà RSI (tự cải tiến đệ quy) sẽ tiếp tục quay, dần tách con người ra khỏi chuỗi tiến hóa của AI. Theo cách nói của anh, ở đâu có con người, ở đó sẽ trở thành nút thắt của tốc độ tiến hóa.

Cuối cùng anh dự đoán, AI cuối năm 2027 sẽ mạnh đến mức chúng ta khó mà tưởng tượng.

Cần nói rõ, đây là nhận định cá nhân của một kỹ sư tuyến đầu, không phải lộ trình do bất kỳ công ty nào công bố. Nhưng chuỗi logic của nó rất rõ: nếu AI đã có thể tham gia cải thiện nền tảng tầng thấp mà chính nó chạy trên đó, như kernel và hạ tầng, thì tốc độ tự cải tiến chỉ có thể nhanh hơn.

## 7. Trật tự hỗn loạn, tương lai mờ mịt

Nguyên văn còn có một đoạn quan sát về cục diện ngành, giọng điệu không hề nhẹ nhàng.

Anh viết rằng trật tự thế giới dần trở nên hỗn loạn trong sự phát triển nhanh chóng của AI: Anthropic mở rộng phạm vi hạn chế tri thức từ Trung Quốc ra toàn nhân loại, Google sau thời gian dài im ắng đã trở lại nhóm dẫn đầu, OpenAI có vẻ trung lập nhưng cũng liên tục nâng cao năng lực mô hình, các mô hình nội địa vẫn đang gắng sức đuổi theo, cố giữ khoảng cách năng lực từ vài tháng đến nửa năm.

Dưới sự hỗn loạn là những dòng chảy ngầm: nhiều ngành đã chịu tác động, hoặc im lặng vì sắp chịu tác động; khoảng cách Mỹ - Trung ngày càng rộng, thiếu hụt năng lực tính toán ngày càng rõ; mỗi hãng mô hình nền tảng đều muốn ngồi ghế đầu.

Về hình thái xã hội tương lai, có người chủ trương một dạng kiểm soát mạnh, có người chủ trương chủ nghĩa cộng sản, có người cổ vũ thu nhập cơ bản toàn dân, nhưng theo anh, các phương án này đều có vấn đề kép về tính hợp lý và tính khả thi.

Thái độ của chính anh rất chừng mực: anh thừa nhận hiểu biết về chính trị học, kinh tế học và khoa học xã hội không nhiều, không đủ để đánh giá hình thái nào phù hợp hơn. Anh chỉ ôm một ý nghĩ mộc mạc, **hy vọng năng lực mô hình không ngừng nâng cao có thể thực sự chuyển hóa thành sự tiến bộ về chất lượng cuộc sống của người dân**. Anh nói, đó cũng là lý do anh chọn ở lại DeepSeek.

## 8. Bốn nhận định riêng của tôi

Đọc xong bản tổng kết này và phần tóm lược của @Felixfisher20, tôi có bốn suy nghĩ riêng.

1. **"Tầng thấp" không còn là hào lũy, "vòng khép kín" mới là.** Một lĩnh vực hardcore như kernel mà AI cũng có thể bước vào, cho thấy độ sâu của một kỹ năng đơn lẻ khó bảo vệ một người lâu dài. Vị trí vững hơn là nắm trọn vòng khép kín từ định nghĩa vấn đề, dữ liệu, đánh giá đến phản hồi.
2. **Biến kinh nghiệm thành tài sản có thể tái sử dụng.** Việc Lưu Thắng Dữ xem quỹ đạo, tạo dữ liệu, trau chuốt skill, đưa phản hồi, về bản chất là làm hiện rõ kinh nghiệm ngầm. Với Builder, đây cũng là công việc đáng đầu tư nhất: kinh nghiệm chỉ nằm trong đầu sẽ mất giá cùng vị trí công việc; nếu trở thành dữ liệu, skill và tiêu chuẩn đánh giá, nó sẽ tiếp tục tạo ra giá trị.
3. **Phân biệt "có thể chờ" và "không thể dừng".** Dùng "thuyết ngủ dài" để kiểm tra danh sách công việc của mình: việc nào chờ mô hình mạnh hơn rồi làm thì lợi hơn, việc nào hôm nay không làm thì tương lai sẽ không đến. Chuyển thời gian từ nhóm đầu sang nhóm sau.
4. **Giữ lại phán đoán và trách nhiệm của con người.** Một ngày của Agent, một năm của trần gian; tốc độ càng nhanh, sai lầm bị khuếch đại càng nhanh. Ai định nghĩa mục tiêu, ai nghiệm thu, ai chịu hậu quả, những câu hỏi này sẽ không biến mất vì mô hình mạnh lên.

## Kết: Tiến về phía trước là điều chắc chắn

Ở cuối nguyên văn, Lưu Thắng Dữ nói, thời thế thay đổi quá nhanh, nhanh đến mức anh không nhìn rõ cả cục diện nửa năm sau. Nhưng anh tin AI sẽ tiếp tục phát triển, tiến bộ khoa học kỹ thuật là xu thế lịch sử không thể ngăn cản. Vì vậy dù tương lai còn chưa rõ, anh chỉ có thể chạy về phía trước trong bóng tối, vừa đi vừa dò đường.

Tôi rất thích câu cuối: "Tiến về phía trước là điều chắc chắn, còn tương lai có đẹp như giấc mơ hay không, là tùy ở chính tôi, và ở quý vị đang đọc bài này."

Bảo đao chưa cùn, nhưng thời đại không còn dùng đao. Đây không phải một câu nói chán nản, mà là một lời nhắc: thứ đáng rèn luyện nhất, có lẽ không còn là thanh đao trong tay, mà là năng lực phán đoán để quyết định dùng công cụ gì, giải quyết vấn đề gì, và mang thành quả đến cho ai.

Bạn nghĩ sao? Trong công việc của bạn, phần nào bạn đã bắt đầu "tự tay dạy AI", và phần nào bạn thấy vẫn đáng giữ lại? Hãy chia sẻ trong phần bình luận.

Nguồn cảm hứng: phần tóm lược của MadōFish🐟 (@Felixfisher20) về bản tổng kết năm 2026 của kỹ sư kernel DeepSeek Lưu Thắng Dữ (https://x.com/Felixfisher20/status/2137785201833234442); Lưu Thắng Dữ, *Tổng kết năm 2026 của tôi —— Trên cánh đồng bao la này, giữa những con sóng của thời đại này* (Zhihu, 2026-12-27).

---

Tôi đã biến việc triển khai AI cho doanh nghiệp thành sản phẩm của riêng mình: **KumoAI trung tâm văn phòng AI cấp doanh nghiệp**.

Kiến thức, dữ liệu kinh doanh và dữ liệu khách hàng của doanh nghiệp được giữ tại chỗ, triển khai riêng tư, dữ liệu không rời khỏi doanh nghiệp. Đây không phải thêm một công cụ chat, mà là một hệ thống nhân viên số liên tục tiến hóa và tối ưu theo quy mô kinh doanh: tài liệu đưa vào là có thể được tìm kiếm và gọi lên; nhân viên dùng càng nhiều, AI càng hiểu cách diễn đạt và cách vận hành của công ty; kinh nghiệm từ "nằm trong đầu một ai đó" trở thành "mọc trong hệ thống".

Trang web: kumolabsai.com

---

Trong thời đại nhịp số nhanh, tôi vẫn tin vào sức mạnh của những kết nối trực tiếp, trong không gian nhỏ và mật độ cao.

Tôi đang kiến tạo một hội nhóm chủ doanh nghiệp "đã bong bóng", với trọng tâm là:

🔹 Toàn nền thương mại điện tử: livestream trong nước, thương mại điện tử xuyên biên giới và ươm tạo dự án ra quốc tế

🔹 Đầu tư mạo hiểm và đầu tư công nghiệp: kết nối nguồn lực tài chính ngân hàng, gọi vốn và M&A doanh nghiệp

🔹 Hệ sinh thái nội dung: tổ chức MCN, ma trận KOL và tích hợp thương hiệu

🔹 Xây dựng tổ chức: lắp đặt đội ngũ cốt lõi, tìm kiếm lãnh đạo cấp cao

**【Hội gặp mặt trực tiếp của tôi】**

Không tổ chức đại hội, chỉ tổ chức "hội nhỏ".

✅ Hội nhóm cố vấn nhà khởi nghiệp: phân tích sâu các bài toán kinh doanh

✅ Bữa cơm kín của các chủ doanh nghiệp: kết nối những tâm hồn cùng tần số, thậm chí giải quyết cả những việc lớn trong đời (hội nhóm người độc thân chất lượng cao)

✅ Hội thảo ngành: tập trung vào một mảng cụ thể, thúc đẩy hợp tác thực chất

**Tiêu chí tuyển chọn:**

Chỉ mời những nhà sáng lập và đối tác đã có kết quả, có ranh giới rõ ràng và có tư duy dài hạn.

Thời gian quý giá, chỉ dành cho những người thực sự có giá trị.
