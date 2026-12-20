---
title: "JEPA thật sự đã được giải quyết? Thứ sếp thật sự nên nhìn là chi phí"
date: "2026-12-20"
description: "Sinh viên tiến sĩ năm nhất của Đại học Triệu Châu, Tôn Tuẫn Hàm, ngày 13 tháng 12 đăng bài trên X tuyên bố đã hoàn toàn giải quyết JEPA, LeCun để lại một biểu tượng mắt, cộng đồng Trung Quốc chế giễu suốt một tuần. Bài viết này đối chiếu số liệu thật của hai luận án INTACT (arXiv:2607.26056) và SADL (arXiv:2611.21596): tỷ lệ sụp đổ giảm từ 50% xuống 0%, độ trễ lập kế hoạch bị nén từ 1,48 giây xuống 4,8 mili giây, tỷ lệ thành công không tìm kiếm là 95,61%, đồng thời chỉ ra vì sao tuyên bố "giải quyết hoàn toàn" không đứng vững (mã nguồn và trọng số của luận án tới nay chưa công khai, JEPA là một hướng kỹ thuật chứ không phải một bài toán có đáp án, LLM và mô hình thế giới vốn đã chia vai trò). Kết luận thật sự là: chi phí để máy học thế giới vật lý có thể đã giảm khoảng một bậc độ lớn; việc chủ doanh nghiệp nên làm là phân rã cơ cấu chi phí AI của mình, và xây dựng một bộ đánh giá độc lập."
author: "瑞哥观势"
tags:
  - Trí tuệ nhúng
  - Mô hình thế giới
  - JEPA
  - Robot
  - AI giảm chi phí tăng hiệu quả
  - Quan sát ngành
categories:
  - Phân tích chuyên sâu ngành AI
keywords:
  - "JEPA"
  - "INTACT"
  - "SADL"
  - "Mô hình thế giới"
  - "Sụp đổ biểu diễn"
  - "Yann LeCun"
  - "Trí tuệ nhúng"
  - "Chi phí dữ liệu robot"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

**Kết luận trước:**

Tối ngày 13 tháng 12, Tôn Tuẫn Hàm, sinh viên tiến sĩ năm nhất của Đại học Triệu Châu, đăng ba dòng lên X, nói rằng mình "đã hoàn toàn giải quyết JEPA", và nói thêm "LLM thật sự đã đi sai hướng". LeCun để lại một biểu tượng 👀 mang tính như một lượt thích. Sự việc này bị cộng đồng Trung Quốc chế giễu suốt trọn một tuần.

**Phán đoán của tôi là: người bị chế giễu và người được ca ngợi, cùng bỏ sót một điều quan trọng nhất.**

Thứ đáng để chủ doanh nghiệp quan tâm không phải là "một sinh viên tiến sĩ năm nhất có thật sự giải quyết JEPA hay không", mà là **một sự thay đổi về cơ cấu chi phí** mà sự việc này để lộ: cách máy móc có được kỹ năng vật lý, có thể đang chuyển từ "đổ dữ liệu" sang "đổ cơ chế".

Và **đừng vội đứng về phe nào, bởi tính đến hôm nay (ngày 20 tháng 12), bài luận án, bộ mã nguồn, các trọng số, chưa có cái nào được công khai cả.**

Hãy đặt sự thật quan trọng nhất này lên trước: **không có luận án thì không có cách tái lập; không có cách tái lập thì "giải quyết hoàn toàn" chỉ là một tính từ.** Đây không phải là dội nước, đây là quy tắc của khoa học.

---

**Một. Rốt cuộc anh ấy đã làm gì? Thực ra có thứ thật**

Hãy đặt trước ra những thành quả đã có và kiểm chứng được. Hai phần này là năng lực thật, không phải từ khóa nóng.

**Phần thứ nhất: để robot bớt "thử sai trong đầu"**

Cách thế giới thống truyền cũ cho robot ra quyết định là thế này: trong đầu mô phỏng trước 9000 chuỗi hành động ứng viên, dự đoán hậu quả của từng chuỗi, rồi chọn chuỗi tốt nhất.

**INTACT của Tôn Tuẫn Hàm đưa việc này sang giai đoạn huấn luyện.** Model học "thế giới thay đổi thế nào" đồng thời cũng học luôn "mục tiêu ứng với hành động nào", lúc suy luận thì trả lời thẳng, không tìm kiếm.

Số liệu (arXiv:2607.26056, tác giả chính Tôn Tuẫn Hàm, bản v2 cập nhật ngày 3 tháng 12):

• Bốn nhiệm vụ điều khiển thị giác (PushT, Cube, Reacher, TwoRoom), chỉ cần 1 epoch huấn luyện end-to-end
• Điều khiển trực tiếp không tìm kiếm, tỷ lệ thành công trung bình macro **95,61%**
• Thời gian lập kế hoạch cho một lần giảm từ khoảng 1,48 giây của CEM xuống **3,9 đến 4,8 mili giây**, nhanh hơn khoảng **300 lần**
• Thêm kiểm chứng cục bộ (chỉ dùng 384 ứng viên thay vì 9000), tỷ lệ thành công tăng lên **96,58%**
• Thí nghiệm cắt bỏ (ablation) cho thấy: chỉ làm giám sát cục bộ hoặc chỉ làm giám sát mục tiêu đều không đạt hiệu quả bằng cấu trúc dùng chung

**Có một chi tiết bắt buộc phải nói, vì đó là câu đắt giá nhất cả bài: thứ INTACT huấn luyện ra không chỉ là "con robot biết cử động", mà còn là một bộ mã hóa tốt hơn.** Thí nghiệm cắt bỏ trong luận án phát hiện rằng, ngay cả khi bỏ hẳn module đọc hành động của INTACT đi và quay về tìm kiếm mù bằng CEM thuần, **bộ mã hóa đã được huấn luyện liên hợp vẫn mạnh hơn hẳn bộ mã hóa chỉ dự đoán tiến với đơn thuần**.

Nói bằng tiếng Việt dễ hiểu: **nó không chỉ khiến robot chạy nhanh hơn, mà còn khiến máy "nhìn rõ hơn" rồi.**

**Phần thứ hai: để model đừng "lười" lúc huấn luyện**

JEPA có một căn bệnh mãn tính tên là **sụp đổ biểu diễn (representation collapse)**. Model sẽ phát hiện ra một cách sống tiện lười: bất kể nhìn thấy gì, cũng mã hóa thành gần giống nhau, như vậy dự đoán luôn chính xác, nhưng chẳng học được gì cả. Giống như hai bài thi mà điền toàn chữ C, điểm rất cao, nhưng coi như chưa thi.

**Cách làm của SADL (arXiv:2611.21596, gửi ngày 16 tháng 11, 49 trang) rất khéo.** Nó dịch vấn đề này thành bài toán cung cầu:

• **Cầu**: các đặc trưng giàu đa dạng đến mức nào mà phần xử lý sau đó của model cần
• **Cung**: bộ mã hóa hiện tại thực tế cung cấp được đặc trưng giàu đa dạng đến mức nào
• **Chỉ khi nguồn cung không theo kịp nhu cầu mới thêm ràng buộc bổ sung cho bộ mã hóa**, khi đã theo kịp thì hình phạt trở về 0

Kết quả:

• Dưới 10 seed ngẫu nhiên, tỷ lệ sụp đổ giảm từ **50% xuống 0%**
• Sau khi huấn luyện 1 epoch, hạng hiệu dụng của bộ mã hóa bằng **3,4 đến 6,4 lần** so với baseline
• Sai số dự đoán trong không gian tiềm ẩn giảm xuống còn **1/20 đến 1/303** so với baseline
• **Không thêm bất kỳ mạng phụ trợ nào, không thêm tham số huấn luyện được, không thay đổi kiến trúc**, trọng số hàm lỗi vẫn ổn định qua nhiều bậc độ lớn
• Kết hợp với INTACT (bốn nhiệm vụ, 1 epoch, 3 seeds), tỷ lệ thành công điều khiển trực tiếp trung bình tăng từ **28,2% lên 95,6%**
• Trên các tập dữ liệu ImageNet-100, ImageNet-LT, Galaxy10, Imagenette, độ chính xác và độ ổn định xuyên seed cũng đều được cải thiện đồng nhất

**Nhưng có một số liệu hơi rút ruột mà nhiều người không nhắc tới: trong phụ lục của luận án, thí nghiệm phân loại CIFAR-10, sau khi thêm SADL thì độ chính xác ở epoch thứ 1 cao hơn khoảng 1,83 điểm phần trăm, đến epoch thứ 100 khoảng cách thu hẹp còn 0,026 điểm phần trăm.**

Nói cách khác, **ưu thế của SADL chủ yếu nằm ở "học nhanh hơn", chứ không phải "học được nhiều hơn về cuối".** Đây là hai việc không phải là một.

---

**Hai. Vì sao tuyên bố "giải quyết hoàn toàn JEPA" không đứng vững**

Ba lý do, xếp theo mức độ nặng.

**Lý do thứ nhất: JEPA không phải một bài toán, mà là cả một vùng bài toán.**

JEPA (Joint Embedding Predictive Architecture, kiến trúc dự đoán trên không gian nhúng chung) là hướng kiến trúc do LeCun đề xuất năm 2022, nó bao trùm học biểu diễn, ổn định huấn luyện, hợp nhất đa phương thức, chuyển đổi xuyên nhiệm vụ, lập kế hoạch dài hạn, khả năng mở rộng quy mô...

**Ví dụ: nói "giải quyết hoàn toàn lái xe tự động" và nói "giải quyết hoàn toàn JEPA" là cùng một kiểu văn phong.** Ai cũng từng làm chuyện đó, nhưng không ai dám nói "hoàn toàn".

Hơn nữa, trên chính hướng đó, chính nhóm của LeCun đã nộp khá nhiều bài: LeJEPA (chuẩn hóa SIGReg), LeWM (khoảng 15 triệu tham số, vài giờ trên một card, số siêu tham số của hàm lỗi giảm từ 6 xuống 1, lập kế hoạch nhanh nhất tới 48 lần), Drive vs Decay (NeurIPS 2026, lý thuyết động lực huấn luyện), Platonic Reasoning (mô hình JEPA văn bản 109 triệu tham số, thắng Llama-3-70B và Qwen2.5-72B trong bài test căn chỉnh hình ảnh văn bản, lượng dữ liệu huấn luyện chỉ bằng khoảng 1/42 của đối phương).

**INTACT và SADL của Tôn Tuẫn Hàm là đi tiếp trên tuyến này, không phải từ hư không khai sáng một thế giới mới.** Nói "giải quyết hai bài toán khó nhất trong họ JEPA" là chính xác; nói "giải quyết JEPA" là biến một hướng kỹ thuật thành một bài toán có đáp án đúng duy nhất.

**Lý do thứ hai: chuỗi bằng chứng có một mắt xích bị đứt.**

Tôi đã rà toàn bộ các kênh công khai: tính đến ngày 16 tháng 12, luận án mới, kho mã nguồn chính thức và trọng số model tương ứng với tuyên bố "giải quyết hoàn toàn", **đều chưa được công khai cả**. Trên GitHub của tác giả, thứ được cập nhật gần nhất vẫn là bộ đánh giá CLEAR-LeWM ngày 4 tháng 12; trên Hugging Face chỉ có trọng số SADL từ trước đó.

Những thành quả có thể kiểm chứng hiện tại chính là hai luận án INTACT và SADL, **đã công khai từ trước**.

**Chúng chứng minh "giải quyết sụp đổ biểu diễn của JEPA" và "giải quyết hiệu quả lập kế hoạch của JEPA", nhưng không chứng minh "thời đại đa phương thức đã tới".** Giữa hai điều đó còn ba cửa ải: mở rộng quy mô model, hợp nhất xuyên phương thức, tổng quát hóa trong môi trường phức tạp, chưa vạch nào được kiểm chứng.

**Lý do thứ ba: luận điểm "LLM đi sai hướng" vốn đã không đứng vững.**

Tôn Tuẫn Hàm nói: "cuộc cách mạng AI thật sự sắp tới, mô hình ngôn ngữ lớn thật sự đã đi sai hướng".

Nhưng thực tế trong ngành là: **hai tuyến này vốn dĩ không xung đột.** Bạn nói với robot "lấy hộp sữa mua hôm qua trong tủ lạnh ra", mô hình ngôn ngữ lớn phụ trách hiểu chỉ thị và chia nhỏ nhiệm vụ, mô hình thế giới phụ trách đánh giá hộp sữa ở đâu và dự đoán hậu quả của hành động, hệ thống điều khiển phụ trách thực thi. Đây đã là kiến trúc tiêu chuẩn của ngành.

Có lý do thuyết phục hơn là một hiện tượng mà luận án **V-JEPA-LM** (ngày 13 tháng 11) phát hiện: **bên trong mô hình thị giác thực ra đã chứa thông tin về tốc độ vật thể, hướng chuyển động, thay đổi theo thời gian, nhưng mô hình ngôn ngữ đứng sau lại trả lời loại câu hỏi này ở mức gần như đoán ngẫu nhiên.**

Thông tin đã nằm trong model rồi, chỉ là chưa được khai thác. **Đây không phải "LLM đi sai hướng", mà là "phân công chưa tốt".**

Hơn nữa, chính LeCun đã rời Meta vào cuối năm 2025 để lập AMI Labs làm mô hình thế giới. **Một người đã dùng hành động để đặt cược, bị tuyên bố cao tay của người khác lay động, rồi nói "chúng ta cứ chờ xem" — chính phản ứng đó đã là đánh giá trung tính nhất rồi.**

---
---

**III. Vậy thì điều đó thực sự có ý nghĩa gì với ông chủ?**

Tôi sẽ chia thành ba tầng, càng xuống càng thực tế.

**Tầng một (mọi người): tin này không ảnh hưởng đến bất kỳ quyết định mua sắm nào của bạn trong năm nay.**

Không có mã nguồn mở, không có trọng số mô hình, không có bài báo tái lập được, thì không có đối tượng kỹ thuật nào để đánh giá. **Bất kỳ ai đang điều chỉnh việc mua sắm AI hay đường lối kỹ thuật chỉ vì "JEPA đã được giải quyết" thì đang ra quyết định dựa trên bài trending.**

**Tầng hai (người phụ trách kỹ thuật): bài tập đáng sao chép thực sự là "đổi cơ chế lấy dữ liệu".**

Đây là phần tôi thấy có giá trị thương mại nhất trong sự kiện lần này, giá trị nhiều hơn bản thân JEPA rất nhiều.

Hãy xem hai nhóm số liệu này:

• **Mô hình cũ**: huấn luyện robot cần 16000 vòng mô phỏng + video thao tác thực tế do con người thu thập. Meta đã dùng 100 triệu giờ video internet cho V-JEPA 2, nhưng dữ liệu thao tác robot vẫn phải dựa vào các bộ dữ liệu như DROID, mà chi phí thu thập một lô dữ liệu thì cực kỳ cao: phải di chuyển cánh tay robot, dựng camera, hiệu chỉnh, điều khiển từ xa, đồng thời phải căn chính hình ảnh với hành động một cách chặt chẽ.

• **Mô hình mới**: INTACT dùng **16000 vòng mô phỏng**, đưa "thử-sai" vào giai đoạn huấn luyện; công trình mới đang được đồn là **18 triệu tham số, hơn mười mấy quỹ đạo mô phỏng**.

**Lưu ý rằng tôi nói "đồn" là vì những con số này đến từ ảnh chụp màn hình trong nhóm chat và các lời kể lại từ bên thứ ba, ngay khi bài báo công bố chúng sẽ bị đính chính hoặc lật đổ. Nhưng hướng đi thì đã rõ.**

**Lời nói với ông chủ là: cơ cấu chi phí của ngành robot có thể chuyển từ "chi phí dữ liệu" sang "chi phí cơ chế".**

Nếu bạn đang làm về robot, tự động hóa hay sản xuất thông minh, thì thay đổi này quyết định tiền đầu tư của bạn trong ba năm tới nên dồn vào đâu: **giá trị của việc tiếp tục đốt tiền thu thập dữ liệu sẽ giảm, còn lợi nhuận từ việc đổ tiền vào "làm cho chỉ với ít dữ liệu cũng học được" sẽ tăng lên.**

Ở đây có một câu hỏi ngược, đáng để bạn tự hỏi tối nay: **trong công việc bạn đang làm, bao nhiêu phần là đang trả tiền cho "việc thu thập dữ liệu", và bao nhiêu phần là đang trả tiền cho "việc có được phán đoán"?** Phần trước đang mất giá.

**Tầng ba (ông chủ, điều tôi muốn nói nhất): đây là đường ngầm lớn nhất của ngành AI trong hai năm tới.**

Trong ba năm qua, ngành AI chỉ có một logic tăng trưởng: **nhiều dữ liệu hơn, mô hình lớn hơn, GPU đắt hơn, suy luận dài hơn, nhiều Token hơn.** Logic này cực kỳ thành công, thành công đến mức tạo ra quán tính nhận thức, khiến con người không còn nhìn biến số thứ hai.

Bây giờ biến số thứ hai bắt đầu lộ ra: **bản thân cách thức có được trí tuệ, có thể được thiết kế để rẻ hơn.**

Nếu bạn không tin, hãy xem một con số trong tuyến của LeCun: **mô hình JEPA văn bản 109 triệu tham số đã thắng Llama-3-70B và Qwen2.5-72B trong bài kiểm tra căn chỉnh văn bản-hình ảnh, với lượng dữ liệu huấn luyện chỉ khoảng 1/42 của đối thủ.** Đây là chính nhóm của LeCun công bố.

**Đây không phải là để phủ nhận mô hình lớn. Đây là để nói rằng: khi bản thân "cơ chế học" có thể được tối ưu hoá, thì lợi ích biên của quy mô mô hình phải được tính lại.**

**Ý nghĩa thực sự của sự kiện này đối với ông chủ là quyền đàm phán AI của bạn sẽ thay đổi.** Hôm nay khi bạn mua năng lực AI, bản chất là bạn đang thuê dữ liệu và sức tính toán của người khác. **Nếu tầng cơ chế bắt đầu có giá trị, điều đó có nghĩa là "mô hình nhỏ thông minh hơn + dữ liệu ít hơn" sẽ bắt đầu xói mòn lợi thế của "mô hình lớn + dữ liệu khổng lồ".**

**Bạn nên làm gì? Ba việc cụ thể:**

**Một, hãy phân rã cấu trúc chi phí AI của bạn.** Những đồng tiền nào dùng để "nuôi dữ liệu", cái nào dùng để "mua suy luận", cái nào dùng để "chờ kết quả".**Trong hai năm tới, loại thứ nhất sẽ bị nén lại.**

**Hai, trong công việc của bạn có phần nào "bắt buộc phải học từ lượng mẫu khổng lồ" không?** Nhận diện ý định khách hàng, kiểm duyệt nội dung, phát hiện bất thường, gợi ý cá nhân hóa — **chính là những phần có chi phí dữ liệu cao nhất, cũng dễ bị cơ chế mới tấn công nhất.** Đáng để bạn tự thử một thí nghiệm quy mô nhỏ trên dữ liệu của mình: với mô hình nhỏ hơn + một ít mẫu tuyển chọn, có đạt được hiệu quả như hiện tại không?

**Ba, hãy bắt đầu xây dựng bộ đánh giá của riêng bạn.** Điểm gai góc nhất trong sự kiện lần này là: **một ngành không có bộ đánh giá độc lập chỉ có thể dựa vào chủ đề nóng để phân biệt thật giả.** Nếu trong công ty bạn có bất kỳ năng lực AI nào là quan trọng, nên có một bộ đánh giá riêng, không phụ thuộc nhà cung cấp, và có thể đo lường được. **Có nó, bất kỳ tuyên bố nào của bất kỳ ai, trong vòng 24 giờ bạn đều phân biệt được thật giả.**

**Đó mới là ý nghĩa thực sự của "cuộc cách mạng AI đang đến" đối với người chủ: không phải là có thêm một mô hình mới, mà là năng lực phán đoán bản thân đã trở thành tài sản.**

---

**Bốn, ba lời nhắc cuối cùng**

**Một, đừng coi "dám công bố" là "có năng lực".** Điều đáng học nhất trong sự kiện lần này không phải công nghệ, mà là **chiến lược phát hành**: ba dòng chữ, không bằng chứng, không rủi ro, tối đa hóa độ lan tỏa. **Bộ kỹ thuật này có tỷ lệ hiệu quả chi phí cao đến mức khó chịu. Là người chủ, bạn cần tách những người trong đội ngũ thích làm thế ra khỏi những người thực sự làm việc.** (Tiện thể, cái meme "Gia Hào" mà cộng đồng Trung Quốc dùng để chế giễu ông ta, bản chất là mượn mố cũ của một sinh viên cử nhân bàng khoa Thiên Chí khác đã xuất hiện vào tháng 9 năm nay, không liên quan gì đến bản thân ông ta.)

**Hai, hãy chờ bài báo.** Khi bài báo ra, chỉ cần xem ba con số: **có mã nguồn tái lập độc lập không, quy mô có mở rộng được không, có tổng quát hóa trong môi trường thực không.** Qua cả ba cửa rồi hãy bàn đến "thời đại đa phương thức".**Bây giờ tranh luận, là tranh luận về một thứ chưa có hình hài.**

**Ba, đừng dùng "LLM đã chết" để ra quyết định đầu tư và tuyển dụng.** "Mô hình ngôn ngữ lớn đi sai đường" và "mô hình thế giới đi đúng đường" hoàn toàn có thể cùng đúng. **Tương lai là phân công, không phải thay người.** Bạn cần tuyển người biết nối hai thứ này lại với nhau, chứ không phải người đặt cược vào một bên.

**Tổng kết:**

Tuần này cộng đồng Trung Quốc chế giễu dữ dội, LeCun nhìn mà im lặng, còn thay đổi đáng lẽ phải xảy ra lại nằm trong những con số của hai bài báo, không nằm ở chủ đề nóng.

**Một mô hình thế giới 15 triệu tham số có thể đưa tỷ lệ sụp đổ từ 50% xuống 0% chỉ sau 1 epoch; một giao diện hoạch định hành động có thể nén 1,48 giây xuống 4,8 mili giây.**

**Hai điều này không nói rằng "JEPA đã được giải quyết", mà nói rằng "chi phí để dạy máy học về thế giới vật lý có thể đã thấp hơn một bậc so với hôm qua".**

**Với bạn, biến số thực sự của năm 2027 không phải là mô hình mạnh đến đâu, mà là cùng một năng lực thì phải bỏ bao nhiêu tiền mới có được. Và quyền định giá biến số đó đang chuyển từ tay các nhà cung cấp mô hình sang tay những "đội ngũ hiểu cơ chế".**

**Đội ngũ của bạn hiện đang chờ một mô hình mạnh hơn tiếp theo, hay đang nghiên cứu cách dùng mô hình nhỏ hơn để làm được điều tương tự?**
**Khoảng cách giữa hai việc này chính là khoảng cách về hiệu suất của công ty bạn trong năm tới.**

---

Eric|瑞哥
Quảng Đông, Thâm Uyên

✅Cựu kiến trúc sư IBM｜Đồng tác viên cuốn sách blockchain "Blockchain Core Technologies and Applications"
Kho mã nguồn kỹ thuật:https://github.com/gyc567
Trang web cá nhân:www.topdigg.com
💼Cựu CTO của một công ty quản lý tài sản tại Singapore
👉Chủ vận hành kênh WeChat chính thức「瑞哥观势」
💎Tập trung vào: làm giàu và giữ gìn tài sản
🎯Tập trung vào nhóm chủ doanh nghiệp: dùng AI để giảm chi phí và nâng cao hiệu quả
WeChat:360369487

---

**🏢 Triển khai AI cho doanh nghiệp: phát triển kho tri thức KumoAI theo yêu cầu**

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
