---
title: "Biến video lời dẫn thành dây chuyền: ba triết lý thiết kế đắt giá nhất ẩn trong Skill mã nguồn mở này"
date: "2026-11-29"
description: "Dự án mã nguồn mở mileson/chaojifeng-video-content-creator (MIT, 111 sao) trông như một công cụ làm video AI, nhưng thực ra nó bàn giao một hệ thống cổng kiểm soát giai đoạn cho quy trình sản xuất video: 9 giai đoạn, 26 tệp bắt buộc và hàng chục bước kiểm tra bằng máy. Với một ông chủ, điều này đáng giá hơn 148 hiệu ứng chuyển động, vì hiệu ứng thì lỗi thời còn tiêu chuẩn bàn giao thì có thể sao chép. Bài viết bóc lớp ba triết lý thiết kế, sáu bài học chuyển giao được và một hướng dẫn chạy được từ đầu."
author: "瑞哥观势"
tags:
  - phân tích dự án mã nguồn mở
  - công cụ AI
  - sản xuất video
  - quy trình kiểm soát chất lượng
  - tự động hóa nội dung
  - sản xuất nội dung
categories:
  - Công cụ AI
keywords:
  - "chaojifeng-video-content-creator"
  - "dự án mã nguồn mở"
  - "cổng kiểm soát giai đoạn"
  - "sản xuất video"
  - "ASR"
  - "hiệu ứng GSAP"
  - "phân cảnh video"
  - "kiểm soát chất lượng"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---
# Biến video lời dẫn thành dây chuyền: ba triết lý thiết kế đắt giá nhất ẩn trong Skill mã nguồn mở này

**Kết luận trước:** dự án này (`mileson/chaojifeng-video-content-creator`, giấy phép MIT, 111 sao) trên bề mặt là một "công cụ làm video AI", nhưng thực chất nó bàn giao là **một hệ thống cổng kiểm soát cho việc sản xuất video**.

Nó không sinh video, không sinh ảnh bìa, thậm chí không phụ trách đăng tải. Nó làm một việc đối lập hơn nhiều: **rã "một video lời dẫn có bàn giao được hay không" thành 9 giai đoạn, 26 tệp phải tồn tại, hàng chục bước kiểm tra bằng máy bắt buộc phải đạt.**

Với một ông chủ, điều này đáng giá hơn 148 hiệu ứng chuyển động rất nhiều. Bởi hiệu ứng sẽ lỗi thời, sẽ bị phiên bản tiếp theo của Remotion, Runway hay CapCut xoá mất. Còn việc "một đội dựa vào điều gì để dám nói rằng mình đã bàn giao một video" thì có thể sao chép đi.

Dưới đây tôi sẽ mổ xẻ các triết lý thiết kế của nó, rồi đưa cho bạn một hướng dẫn có thể chạy được ngay.

---

## Một: Giới thiệu dự án: nó thực chất là gì

### 1.1 Định vị trong một câu

> Một **Skill** (gói kỹ năng) dành cho Agent mã hóa AI, đưa video lời dẫn tiếng Trung từ khâu chọn đề tài đến gói phát hành, đi qua 9 giai đoạn, mỗi giai đoạn có một "sản phẩm kiểm soát".

Hiểu đúng định vị này là điều mấu chốt. Nó không phải SaaS, không phải công cụ CLI, không phải ứng dụng web. Bạn không thể mở trình duyệt bấm hai cái là có video hoàn chỉnh. Cách dùng là:

1. Cài vào Agent của bạn (Claude Code, Codex, Cursor hoặc bất kỳ môi trường nào hỗ trợ Agent Skills);
2. Nói với nó bằng ngôn ngữ tự nhiên rằng bạn muốn video gì;
3. Nó sinh ra một đống tệp trên đĩa, mỗi bước đều có sản phẩm rõ ràng và bước kiểm tra rõ ràng.

### 1.2 Nó làm gì và không làm gì

Tác giả làm một việc trong README mà tôi rất ngưỡng mộ: **tự nguyện vạch rõ ranh giới.**

**Bốn việc nó làm:**

| Công đoạn | Sản phẩm cụ thể |
| --- | --- |
| Lập kế hoạch | Câu chủ đề, danh sách khảo sát, BRIEF, lời dẫn, phân cảnh A/B-Roll, danh sách tư liệu và kiểm toán |
| Làm sạch | Chép lời trên đám mây hoặc cục bộ, loại bỏ từ đệm/câu lặp/ngừng dài, cắt theo từ, hiệu đính phụ đề, kiểm tra chất lượng âm thanh trước khi render |
| Hiệu ứng | 148 hiệu ứng HTML/GSAP, đặt nhịp theo dấu thời gian thực của phụ đề, kênh chồng Hyperframes và kiểm tra bằng cách lấy khung hình |
| Phát hành | Video hoàn chỉnh, phụ đề SRT/ASS, văn bản phát hành, tự kiểm tra giới hạn lưu lượng và rủi ro, kiểm tra che địa chỉ trong ghi hình màn hình |

**Ba việc nó không làm:**

- Không chứa mô hình sinh video (không có Runway, không có giao diện Sora)
- Không chứa bộ sinh ảnh bìa
- Không chứa bàn giao vận hành phát hành

Và tác giả viết một câu rất tiết chế: **"Chế độ tự động không bao gồm phát hành ra bên ngoài."**

Câu này nặng hơn vẻ ngoài của nó. Phần lớn công cụ "tạo video một chạm" trên thị trường mặc định sẽ "tạo xong tiện tay đăng luôn". Dự án này cứ giữ nguyên cánh cổng xác nhận của con người ở giữa ranh giới "tạo" và "phát hành".

### 1.3 Cấu trúc kho lưu trữ

```text
SKILL.md                 Điểm vào: bản đồ giai đoạn, cổng kiểm soát, hợp đồng kỹ thuật (252 dòng, toàn quy tắc cứng)
references/              17 hướng dẫn thao tác theo từng giai đoạn (đều viết bằng tiếng Trung)
templates/               Mẫu sản phẩm BRIEF, SCRIPT, STORYBOARD và các mẫu khác
data/                    Quy tắc làm sạch, từ khóa nóng, phong cách phụ đề, cấu hình ASR, ca ghi hình màn hình
scripts/                 Chép lời, dựng cắt, kiểm tra âm thanh (Python 3, thuần thư viện chuẩn)
assets/style_library/    Thư viện hiệu ứng: registry.json + 148 snippet + 148 trang xem trước
examples/                Toàn bộ sản phẩm theo giai đoạn của một video hướng dẫn dài 43 giây
```

Phụ thuộc cũng bị ép xuống mức tối thiểu: **Python 3 + FFmpeg**, các script chỉ dùng thư viện chuẩn. Hyperframes (Node 22+) chỉ cần khi làm kênh chồng hiệu ứng. Chép lời trên đám mây là tuỳ chọn, không cài vẫn làm được lập kế hoạch, làm sạch và phụ đề.

---

## Hai: Ý tưởng cốt lõi: ba triết lý thiết kế

Đây là phần tôi cho là đắt giá nhất của toàn bài. Tác giả không viết chúng thành triết lý, mà viết thành các mục kiểm tra có thể thực thi, nhưng bộ xương bên trong là triết lý.

### Triết lý một: **Mỗi giai đoạn phải để lại một "sản phẩm kiểm soát", không có sản phẩm nghĩa là chưa xong**

Đây là cơ chế cốt lõi nhất của dự án, và cũng là cơ chế dễ bị bỏ qua nhất.

Tác giả quy định cho mỗi giai đoạn những tệp bắt buộc phải tồn tại:

| Giai đoạn | Làm gì | Sản phẩm kiểm soát |
| --- | --- | --- |
| 0 Chọn đề tài | Câu chủ đề một dòng, đối tượng, nền tảng, thời điểm phát hành | `topic-brief.md` |
| 1 Khảo sát | Luận điểm, nguồn, video tham khảo, tư liệu ứng viên | `research.md` |
| 2 Chiến lược | Thông điệp cốt lõi, vòng cung tự sự, thời lượng, chiến lược mở đầu, tỉ lệ khung hình | `BRIEF.md` |
| 3 Lời dẫn | Lời dẫn đọc được, ghi rõ trạng thái đã đọc | `SCRIPT.md` |
| 4 Phân cảnh | Cảnh quay A/B-Roll, gắn mẫu hiệu ứng | `STORYBOARD.md`, `BROLL-STYLE.md` |
| 5 Tư liệu | Ghi hình màn hình, ảnh chụp, ảnh AI, tư liệu hiệu ứng | `ASSET-LIST.md`, `ASSET-AUDIT.md` |
| 6 Làm sạch | Chép lời, loại từ đệm, kiểm tra chất lượng âm thanh sau cắt | `transcript.normalized.json`, `subtitle_plan.json`, `edit_decisions.json` |
| 7 Dựng thô có hiệu ứng | Nhịp hiệu ứng và kênh chồng dựa trên phụ đề | `EFFECT-BEATS.md`, `broll-overlay/`, `rough-cut/` |
| 8 Phát hành | Phụ đề, video hoàn chỉnh, gói phát hành và kiểm chứng | `publish/v00N/` |

**Vì sao điều này quan trọng hơn nhiều so với "có một hàm thực hiện tính năng này"?**

Vì nó tách "đã từng nói trong cuộc trò chuyện" khỏi "thực sự đã làm xong".

Một Agent rất dễ liệt kê cho bạn một đống kế hoạch thật đẹp trong cuộc trò chuyện rồi không có gì tiếp theo. Khi mỗi giai đoạn đều có một tệp bắt buộc phải nằm trên đĩa, "đã làm chưa" trở thành một sự thật có thể kiểm tra, thay vì một lời hứa phải tin tưởng.

Còn nặng hơn nữa, tác giả thêm một quy tắc: **"Chừng nào sản phẩm bàn giao của bất kỳ giai đoạn nào chưa xuất hiện thì không đi sang giai đoạn sau; khi làm lại (ví dụ cắt bổ sung) thì đi lại từ giai đoạn của nó, các giai đoạn phía sau (dò thời gian hiệu ứng, gói phát hành) sinh lại theo."**

Quy tắc này bịt kín loại hỏng phổ biến nhất: "tôi sửa một câu phụ đề nhưng hiệu ứng vẫn xếp theo dò thời gian cũ".

Tác giả còn đưa cơ chế này xuống thành kỷ luật thư mục:

- Thư mục giai đoạn chỉ đặt **ở cấp trên cùng** sản phẩm bàn giao của giai đoạn;
- Tài liệu trung gian khi thực thi nằm trong `work/` của giai đoạn đó;
- Bằng chứng nghiệm thu nằm trong `checks/` của giai đoạn đó;
- Bản bàn giao nằm trong `publish/v00N/`.

Ông ấy còn quy định "số tệp ở cấp trên cùng của thư mục giai đoạn có trần kỳ vọng", với lý do viết rất thẳng:

> "Mở thư mục giai đoạn ra, thứ đầu tiên mắt thấy phải là sản phẩm bàn giao, chứ không phải mấy chục tệp trung gian."

Đây không phải ám ảnh sạch. Đây là **để người tiếp nhận tiếp theo (hoặc Agent của phiên làm việc kế tiếp) biết trạng thái dự án trong 5 giây**.

### Triết lý hai: **Dấu thời gian thực là nguồn sự thật duy nhất, ý định của AI không tính**

Đây chính là ranh giới phân cách dự án này với đại đa số công cụ video AI trên thị trường.

Nó có một ràng buộc thứ tự rõ ràng đến mức cứng nhắc:

> **Giai đoạn 6 làm sạch phải đi trước giai đoạn 7 đặt nhịp hiệu ứng. Không dùng từ đệm chưa làm sạch, câu lặp hoặc bản quay lại thất bại để sinh `EFFECT-BEATS.md`.**

Nói bằng lời thường: **bạn quay xong lời dẫn, việc đầu tiên không phải thêm hiệu ứng, mà là làm cho lời nói thật gọn.**

Vì sao? Vì bảng nhịp hiệu ứng được xếp theo dấu thời gian phụ đề. Nếu bạn xếp hiệu ứng trước rồi làm sạch lời dẫn sau, thì sau khi làm sạch, mọi hiệu ứng sẽ lệch nửa giây đến một giây, và trông như "hiệu ứng không khớp với lời nói".

Và tác giả không dừng ở "thứ tự đúng là được", ông ấy quy định thêm: **bảng nhịp chỉ được sinh từ dấu thời gian thực của phụ đề đã làm sạch**, không phải thời lượng ước tính, không phải số chữ trong kịch bản chia cho tốc độ nói.

Đó là lý do trong `STORYBOARD.md` vừa có cột "thời lượng ước tính" vừa có cột "dấu thời gian thực", và cột sau phải được điền sau giai đoạn 6.

Tác giả còn viết một câu tôi cho là rất tỉnh táo:

> "Một từ lời dẫn thật bị xoá khỏi phụ đề cũng phải bị xoá khỏi âm thanh và hình bằng dấu thời gian theo từ; chỉ lỗi ASR, dấu câu, hoa thường, khoảng trắng và tên riêng mới được chỉ sửa trong phụ đề."

Mở rộng câu này ra, vì **nhiều công cụ video AI thất bại đúng chỗ này**: chúng xoá từ đệm khỏi văn bản phụ đề nhưng âm thanh vẫn còn vang. Khán giả nghe rõ một người "ừm, cái là, tức là" kéo dài ba giây, trong khi phụ đề sạch bong.

### Triết lý ba: **Tính xác thực của bàn giao do máy kiểm tra quyết định, không phải do tuyên bố tự khen của Agent**

Phần cứng nhất của dự án là chỗ tách "tôi nói tôi đã làm xong" khỏi "thực sự đã làm xong".

Hãy xem ba ví dụ.

**Ví dụ một: kiểm tra chất lượng âm thanh tại điểm cắt (`spoken_audio_qc.py`)**

Làm sạch lời dẫn tất yếu phải cắt một nhát giữa câu. Điểm cắt rơi đúng vào đầu hoặc cuối chữ thì khán giả nghe ra ngay tiếng bị bể. Script này trước khi render:

1. Giải mã âm thanh, tính bao hình RMS theo bước 10ms;
2. Kiểm tra từng điểm nối giữa hai đoạn giữ lại liền kề;
3. Nếu hai bên điểm nối vẫn còn năng lượng giọng nói (có thể đã cắt vào đầu hoặc cuối chữ), hoặc còn dư im lặng quá ngân sách dừng, thì đánh dấu "cần nghe lại";
4. Xuất ra `audio-qc.json`, `waveform-report.html` với một ảnh bao hình cho mỗi điểm cắt, và bảng nghe lại `review-template.json`.

**Còn mục nào có `fix` hoặc chưa điền, script sẽ chặn ở cổng kiểm soát và không cho render.** Trừ khi bạn chủ động thêm `--allow-unverified-audio-qc` để bỏ qua, và khi đó phần mô tả bàn giao bắt buộc phải ghi rõ "kiểm tra chất lượng âm thanh chưa hoàn tất".

**Ví dụ hai: cổng kiểm soát lời nói bị giấu (`hidden_speech_review.md`)**

Trước khi render, so sánh "văn bản ASR theo từ còn giữ lại" với "văn bản phụ đề cuối cùng". Bất kỳ lời dẫn thật nào bị giấu đi phải được `word_cut_ranges` bao phủ, nếu không thì dừng render và xuất báo cáo thẩm định.

**Ví dụ ba: nghiệm thu hai chiều cho cả che thiếu lẫn che thừa**

Chỉ cần trong video có ghi hình màn hình thì bắt buộc phải chạy kiểm toán che địa chỉ. Mà tiêu chuẩn nghiệm thu của bản kiểm toán này là hai chiều:

> Với mỗi ứng viên địa chỉ, đối chiếu khung hình trước, khung hình đầu, khung hình giữa, khung hình cuối và khung hình sau của khoảng che **và mỗi mặt nạ phải đối chiếu đồng thời ít nhất một mẫu âm tính không nên che**; kiểm tra xem mặt nạ có còn che trang sau khi địa chỉ đã biến mất không.

Trong nhật ký kinh nghiệm tác giả còn ghi lại một lần hỏng thật: mặt nạ phía trên che liên tục từ đầu phim khoảng 5 phút, biến 20 giây nội dung trang ở giữa thành vạch đen.

> "Che thừa cũng tính là thất bại."

Còn một chi tiết tôi rất thích: tác giả yêu cầu "kiểm tra mẫu và liệt kê các khoảng đã kiểm, không giả vờ là kiểm tra toàn bộ phim", đồng thời "quét tự động pass không thay thế được kiểm tra bằng mắt".

---

## Ba: Tổng kết: sáu quan điểm có thể chép lại nguyên vẹn

Ngoài ba triết lý trên, tôi đã tổng hợp các kinh nghiệm rải rác trong 17 tài liệu và thư mục `data/`, và rút ra sáu điều có giá trị chuyển giao nhất:

### Quan điểm 1: **Dấu thời gian ASR "không tin đâu cả ba chỗ", sóng âm mới là nguồn chứng cứ thứ hai**

Trong `references/cleanup-and-subtitles.md`, tác giả viết lại một đoạn kinh nghiệm rất thực chiến:

> **Không tin dấu thời gian ASR ở ba chỗ**:
> 1. **Không tin điểm bắt đầu của từ sau một đoạn dừng dài**: mlx-whisper/FunASR nuốt phần im lặng trước từ vào khoảng của từ, làm điểm bắt đầu trôi về trước có hệ thống 0.3-0.6 giây.
> 2. **Không tin khoảng của từ ở gần chỗ vấp**: chữ lặp do vấp bị ASR khử trùng lặp ở tầng văn bản ("làm... làm xong" -> một chữ "làm"), so khớp văn bản và bảng từ khoá đều không phát hiện được.
> 3. **Không tin điểm kết thúc của từ ở câu cuối**: điểm kết thúc từ cuối phim cũng trôi (thực đo "tạm biệt" trôi 0.33 giây).

Nên ông yêu cầu: khi khoảng nghỉo trước từ của ASR vượt quá 0.3 giây, phải dùng bao hình RMS để tìm điểm phát âm thật.

**Đây không phải ám ảnh sạch, đây là bù sai số có đo được.** Bất kỳ ai làm cắt video tự động sớm muộn cũng sẽ va vào đúng ba điều này.

### Quan điểm 2: **Độ tương đồng âm thanh không đáng tin cho việc cắt lời nói, bắt buộc phải kiểm tra lại bằng ASR cục bộ**

Số liệu tác giả đo được:

> Độ tương đồng cosin của chỗ vấp thật "làm|làm" là 0.906, còn hai chữ khác nhau "vậy|làm" cũng 0.926.

Nói cách khác, **dùng độ tương đồng phổ để đoán chỗ vấp tức là tung đồng xu**. Cách đúng là: cắt riêng âm thanh cụm âm trước cộng trừ 0.3 giây để chép lại, chỉ khi chữ cuối giống chữ đầu sau đoạn im lặng thì mới tính là vấp thật.

Tác giả còn thêm một lệnh cấm:

> "Không dùng độ tương đồng âm thanh thay cho bước này."

Và ghi rõ kết quả thực đo: trong 2 ứng viên có 1 thật 1 giả, thiếu bước kiểm tra lại sẽ cắt nhầm.

### Quan điểm 3: **Quy tắc làm sạch phải chia ba cấp, không được xoá cứng theo từ khoá**

Tác giả chia quy tắc từ đệm thành ba loại, đây là thiết kế thực dụng nhất trong toàn bộ bộ tài liệu:
| Loại | Ví dụ | Tiêu chí |
| --- | --- | --- |
| `safe_to_mark` | ừm, ờ, à, ờ ạ | Chỉ xoá khi không mang ngữ nghĩa **và** điểm cắt tự nhiên |
| `discourse_markers_review` | cái kia, cái này, tức là, rồi, nên, thực ra | Phải xem 1-2 câu trước sau, **không được xoá cứng theo từ khoá** |
| `X thì` | hôm nay thì, rồi thì | Chỉ xoá khi là từ đệm thuần; "nếu thì như vậy" thể hiện giả định điều kiện, **phải giữ lại** |

Đi kèm là nguyên tắc "xoá trước giữ sau": khi người nói lặp lại, thường nên giữ bản đầy đủ hơn ở phía sau.

Cùng với đó là ba mức cường độ cắt: `conservative` (chỉ xoá thời gian chờ dài và lặp lại hoàn toàn), `standard` (xoá thêm từ đệm rõ ràng), `aggressive` (nén nhịp mạnh cho video ngắn, **phải thẩm định khi có thể mất ngữ nghĩa**).

### Quan điểm 4: **Ngoài làm sạch theo hướng tích cực, còn phải làm một lần "kiểm toán ngược"**

Sau một lần làm lại và điều tra nguyên nhân, tác giả thêm một quy tắc tên là "kiểm toán lần hai các từ vụn":

> Một video v1 sau khi bàn giao phải làm lại và điều tra. Con người vẫn chỉ ra 5 chỗ từ vụn cỡ một hai chữ (thói quen "cái kia", cách mở đầu thất bại "cần dùng", chữ vụn "tôi, được", cả nhóm nói lại "thực ra vẫn" "muốn dùng tốt"), **toàn bộ đều bị ASR nuốt vào khoảng của từ dài, làm sạch theo hướng tích cực không phát hiện được**.

Cách giải quyết gồm bốn bước:

1. **Chép lại ASR lần hai trên bản thành phẩm**: chép lại toàn bộ bản thành phẩm đã làm sạch, đọc lại từng câu, các từ vụn sẽ lộ ra qua cách câu bị ngắt quãn như "tôi cần dùng chắc chắn là" hay "tôi, được, tôi vừa nói";
2. **Quét hai tín hiệu**: quét trên bản chép lời gốc các mẫu "văn bản chuẩn hoá của hai từ liền kề lặp lại" và "khoảng của từ bất thường";
3. **Kiểm tra lại bằng ASR trong cửa sổ cục bộ**: chép lại riêng từng ứng viên cộng trừ 1 giây;
4. **Quét chi tiết bằng RMS 10ms để chốt biên** + **kiểm tra trước khi ghép các điểm cắt**.

Tác giả ghi lại số liệu lợi ích của quy tắc này:

> "Thực đo 5 điểm cắt sau khi kiểm tra trước đều đạt, thành phẩm về sau không phải làm lại lần nào."

**Làm sạch theo hướng tích cực dựa vào quy tắc, kiểm toán ngược dựa vào bất thường.** Làm cả hai chiều mới gọi là đầy đủ.

### Quan điểm 5: **Phía nội dung cũng có một cổng hai lớp: liên hệ với tác giả + giá trị cho người đọc**

Điều này không liên quan gì đến kỹ thuật video, nhưng tôi cho đây là thiết kế bị đánh giá thấp nhất của dự án.

Tác giả yêu cầu phần viết mới và viết lại có nội dung phải được kiểm tra **hai lần ở hai thời điểm**, cả hai lần đều phải đạt mới đi tiếp:

**Trước khi sáng tác**, trả lời hai câu:

1. Nội dung này có liên quan gì đến **tác giả**? (sản phẩm, Skill, dự án, trường hợp thực hành, vấn đề đã gặp, quan sát xung quanh của tác giả, cùng tư liệu hỗ trợ)
2. Nội dung này có liên quan gì đến **người đọc**? (người đọc mục tiêu là ai, bối cảnh nào, xem xong nhận được gì)

**Sau khi có bản nháp**, đối chiếu lại với nội dung thực tế:

1. Nếu đổi người kể, nội dung này sẽ mất đi đóng góp cụ thể nào?
2. Nếu xoá phần giới thiệu sản phẩm, câu quảng cáo và lớp việc cảm xúc, người đọc còn lại được gì?

Tác giả cấm dùng các lý do sau làm căn cứ đạt: "chủ đề đang nóng", "tác giả quan tâm AI", "hợp định vị tài khoản", "có ích", "gây cộng hưởng", "nâng cao hiệu suất".

Ông cũng cấm suy diễn:

> "Không suy diễn từ chữ ký tác giả, phong cách tài khoản hay sự tồn tại của tệp dự án để nói về trải nghiệm cá nhân, quyền sở hữu sản phẩm, thành tích hay cảm xúc."

Và câu cứng nhất:

> "Khi vẫn thiếu căn cứ quan trọng thì nêu rõ chỗ thiếu, giữ trạng thái chưa đạt, **không gọi bản nháp là bản hoàn thành**, không tiếp tục dựa vào nó để bàn giao hay phát hành."

**Bộ này ứng với ba căn bệnh phổ biến nhất của các kênh nội dung AI trong nước: giới thiệu sản phẩm đóng vai trò quan điểm, đoạn nêu đau điểm luôn hỏi ba lần, và kết bài luôn là "bạn nghĩ sao".** Tác giả dùng bốn câu hỏi để lọc sạch cả ba.

### Quan điểm 6: **Ngôn ngữ hình ảnh và ngôn ngữ bố cục là hai thứ khác nhau**

Tác giả dịch từ đặc tả storyboard của HyperFrames ra một "tra cứu nhanh ngữ pháp camera", và ngay từ đầu đã chỉ ra:

> **Phân cảnh là cảnh quay (Shot), không phải bố cục trang (Layout)**
> Khi viết mô tả hình ảnh, hãy dùng ngôn ngữ hình ảnh (đẩy, kéo, xoay, di chuyển, lấy nét), đừng viết kiểu ngôn ngữ bố cục web như "bên trái đặt một thẻ, bên phải đặt chữ".

Ông ấy đưa ra sáu cỡ cảnh (cận cảnh cực đại, cận cảnh, trung cảnh, toàn cảnh, qua vai, góc Hà Lan) cùng một gợi ý tỉ lệ rất thực dụng:

> Với video giới thiệu sản phẩm, tỉ lệ nên là: **cận cảnh và cận cảnh cực đại 60% / trung cảnh 20% / toàn cảnh 10% / còn lại 10%**. Toàn cảnh là cảnh định không phải phái, nó là mặc định.

Kèm theo là một ngưỡng dưới định lượng cho chuyển động hay bị bỏ qua:

> Dịch chuyển >= 30px, thay đổi thu phóng >= 0.05, thay đổi độ trong suốt >= 0.5.
> **Hiệu ứng "thở" dao động 1-2px trong video tức là đứng yên, không tính là chuyển động.**

Cũng trong đó là cách tuyên bố nhịp: sau khi xếp xong phân cảnh, viết một chuỗi nhịp, ví dụ `nhanh-nhanh-chậm-nhanh-chuyển cảnh-ổn định`, và quy tắc "cảnh mở đầu là cảnh táo bạo nhất của cả phim, không phải cảnh dịu dàng nhất".

---

## Bốn: Hướng dẫn chi tiết: chạy một video từ đầu

Dưới đây là lộ trình thao tác có thể làm theo.

### 4.1 Cài đặt

**Cách một: một dòng lệnh**

```bash
npx skills add mileson/chaojifeng-video-content-creator
```

**Cách hai: thủ công**

```bash
git clone https://github.com/mileson/chaojifeng-video-content-creator.git
```

Đưa thư mục vào thư mục skills của Agent, **giữ nguyên tên thư mục là `chaojifeng-video-content-creator`** (tên Skill và tên thư mục phải khớp).

**Chuẩn bị môi trường:**

```bash
# Bắt buộc
python3 --version      # Python 3
ffmpeg -version        # FFmpeg và ffprobe phải nằm trong PATH
ffprobe -version

# Tuỳ chọn: chỉ cần khi làm kênh chồng hiệu ứng
node --version         # Node.js 22+
npx hyperframes --help

# Tuỳ chọn: chép lời trên đám mây
export VOLCENGINE_API_KEY=xxxx
```

> Lưu ý: các script **không tự động nạp `.env`**. Hãy viết đúng theo `.env.example` rồi dùng `set -a; source .env; set +a` để nhập.
> Chép lời trên đám mây có hai chế độ: `vc-url` cần địa chỉ audio truy cập được từ công, `bigmodel-flash` có thể tải thẳng file cục bộ.

### 4.2 Điểm vào: bốn loại điểm khởi đầu thường gặp

Đây là thiết kế thực dụng nhất của Skill này: **bạn có thể vào bất kỳ giai đoạn nào, không bắt buộc đi từ đầu.**

| Bạn đang có | Vào từ đâu | Sản phẩm chính |
| --- | --- | --- |
| Một đề tài hoặc ý tưởng mơ hồ | Giai đoạn 0-2 | `topic-brief.md`, `research.md`, `BRIEF.md` |
| Đề tài + tư liệu nền | Giai đoạn 2-4 | `BRIEF.md`, `SCRIPT.md`, `STORYBOARD.md` |
| Một bản lời dẫn | Giai đoạn 4 | `STORYBOARD.md`, `BROLL-STYLE.md`, `ASSET-LIST.md` |
| Video lời dẫn đã quay | Giai đoạn 6 (làm hiệu ứng thì vào tiếp 7) | Chép lời, `subtitle_plan.json`, `edit_decisions.json` |
| Một bản dựng thô hoặc thành phẩm | Giai đoạn 8 | Phụ đề, ảnh bìa, gói phát hành |

Cách nói chuyện với nó cũng rất tự nhiên:

```text
Dùng chaojifeng-video-content-creator giúp tôi làm một video giới thiệu sản phẩm 3 phút:
trước tiên viết câu chủ đề và danh sách khảo sát, rồi viết lời dẫn và phân cảnh.
```

```text
Đây là video lời dẫn đã quay ~/Videos/raw.mp4. Chép lời rồi bỏ từ đệm và câu lặp,
sau đó xếp nhịp hiệu ứng theo phụ đề.
```

```text
~/Videos/raw.mp4 video này, đi chế độ tự động.
```

### 4.3 Giai đoạn 0-2: bộ ba lập kế hoạch

**Giai đoạn 0** viết `topic-brief.md`, trọng tâm là bài kiểm tra chủ đề một dòng:

> "Video thuoc loai [the loai] ve [chu de] danh cho [doi tuong], xem xong nho [mot dieu]."

Nếu không viết được thì hãy bổ sung đối tượng, chủ đề, và điều cần nhớ.

**Giai đoạn 1** viết `research.md`, bắt buộc phải có: luận điểm cốt lõi (mỗi luận điểm kèm nguồn), con số có thể trích dẫn (ghi rõ giá trị chính xác, đơn vị và ngày), cách diễn đạt đối chiếu, tư liệu ứng viên, **các khẳng định chưa được kiểm chứng**.

Tác giả có một quy định cứng:

> "Khi liên quan đến các sự thật kỹ thuật ngoài dự án, hãy xem bằng chứng cục bộ trước; khi bằng chứng về thư viện, framework, API, CLI còn thiếu, hãy tra tài liệu chính thức hoặc nguồn gốc, **không viết số phiên bản, tham số và giá trị mặc định theo trí nhớ**."

**Giai đoạn 2** viết `BRIEF.md`, chốt 9 mục. Bắt buộc điền 4 mục: thông điệp cốt lõi (Message), vòng cung tự sự, đối tượng, loại video; chiến lược móc cũng bắt buộc. Các mục tuỳ chọn (phong cách nhịp, mật độ lời dẫn) khi thiếu thì AI có thể quyết, nhưng phải ghi `决策人: AI`.

Viết xong BRIEF còn phải qua một bài "kiểm tra một câu":

> "Video này khác các video cùng chủ đề của người khác ở chỗ nào?"

### 4.4 Giai đoạn 3-5: kịch bản, phân cảnh, tư liệu

**Quy tắc cho lời dẫn ở giai đoạn 3 rất cụ thể:**

- Một dòng một hơi thở, thường không quá 20 chữ;
- Ghi chú quay/dựng không đọc lên được đặt trong ngoặc vuông dấu học kín;
- 3-5 giây đầu phải giữ chân người xem: nghịch lý, khẳng định mạnh, kết quả cụ thể hoặc con số rõ ràng. **Tránh "xin chào các bạn, hôm nay chúng ta cùng tìm hiểu"**;
- Trong 5-30 giây sau móc đầu, sắp xếp đoạn cộng hưởng đau điểm;
- CTA chỉ giữ một hành động chính;
- Bắt buộc ghi trạng thái đã đọc bằng một trong ba mã: `AI-draft` (bản nháp của AI), `dang-hieu-chinh` (đang hiệu chỉnh lời nói), `da-doc-chot` (tác giả đã tự đọc và chốt).

Tác giả đưa cho đoạn cộng hưởng đau điểm một bộ bốn món:

1. **Tái hiện cảnh ngữ cảnh ở ngôi thứ hai**: "Bạn có thấy tình huống này không: hỏi AI trong trang web, copy ra, dán vào trình biên tập, chạy thử, báo lỗi, rồi lại dán ngược vào hỏi tiếp";
2. **Nói ra chi tiết mà người kia chưa nói ra** (nước đi mạnh nhất về độ cộng hưởng);
3. **Hỏi liên tiếp tăng dần**: 2-3 câu hỏi liền nhau, từ nhẹ đến nặng;
4. **Định lượng cái giá**: "Một lần 2 tệ, một ngày 30 lần, một tháng là hết một chiếc iPhone".

Hai luật cứng: **đau điểm phải cụ thể đến mức kiểm chứng được** ("hiệu suất thấp", "rất phiền" là lời nói rỗng); **đau điểm phải chọn của đối tượng mục tiêu, không phải của bạn**.

**Phân cảnh ở giai đoạn 4** phải dùng ngôn ngữ hình ảnh, và mỗi cảnh phải trả lời "trong 3-5 giây này khán giả nên chú ý điều gì, cảm nhận điều gì". Các cột bắt buộc: số cảnh, đoạn, lời thoại, loại (A-ROLL/B-ROLL), cỡ cảnh và chuyển động, mô tả hình ảnh, chiến lược tư liệu, mẫu B-Roll, prompt hình/video, SFX, tệp tư liệu, thời lượng ước tính, dấu thời gian thực, trạng thái, **mục đích của cảnh này**.

Chỉ tiêu cứng:

- Mục tiêu độ phủ B-Roll tối thiểu 40%;
- Đoạn A-Roll liên tiếp dài nhất mặc định không quá 20 giây;
- Cảnh chứng minh, số liệu, thao tác sản phẩm **phải** dùng ghi hình màn hình thật hoặc ảnh chụp thật.

**Tư liệu ở giai đoạn 5** cần lập `ASSET-LIST.md`, mỗi dòng tư liệu ánh xạ về số cảnh, và kèm `assets/ASSET-AUDIT.md` để kiểm toán.

### 4.5 Giai đoạn 6: làm sạch (đoạn cứng nhất của cả dây chuyền)

**Bước một: chép lời và chuẩn hoá**

```bash
python3 scripts/normalize_asr_result.py \
  --input aroll/transcript.raw.json \
  --output aroll/transcript.normalized.json \
  --provider volcengine
```

Định dạng đích là `{duration, segments:[{start, end, text, words}]}`. **Ưu tiên dùng dấu thời gian theo từ để làm sạch và dựng lại phụ đề.**

Nếu dịch vụ ASR của bạn hỗ trợ từ khóa nóng, hãy xuất trước:

```bash
python3 scripts/export_hotwords.py --output aroll/hotwords.txt
```

**Bước hai: viết kế hoạch làm sạch**

Sao chép mẫu rồi điền:

```bash
cp templates/SUBTITLE-PLAN.template.json aroll/subtitle_plan.json
```

Các trường cốt lõi:

```json
{
  "global_replacements": [{"from": "Paisen", "to": "Python", "reason": "ASR ghi sai do phi van âm"}],
  "word_cut_ranges": [{"start": 12.34, "end": 12.72, "text": "um", "reason": "từ đệm không mang ngĩa"}],
  "event_overrides": [{"range_start": 30.0, "range_end": 34.2, "parts": [{"text": "Câu 1"}, {"text": "Câu 2"}]}],
  "review_required": [{"range": "45.20-48.10", "text": "nội dung đều xoá", "reason": "có thể ảnh hưởng ngĩa"}]
}
```

**Bước ba: kiểm tra lại bằng sóng âm (bắt buộc)**

Đây là phần có giá trị nhất trong kinh nghiệm của tác giả, trọng tâm là "không tin ASR ở ba chỗ":

1. Trích xuất wav mono 16k, tính bao hình RMS với hop 10ms;
2. Dựng lại bản đồ im lặng của cả phim bằng **khoảng nghỉo đo từ sóng âm** (không phải khoảng nghỉo của ASR);
3. Siết theo `pause_budget`: khoảng dừng thật giữa câu > 0.5s mới siết về khoảng 0.28s (trước 0.10 / sau 0.15); **khoảng dừng tự nhiên 0.3-0.5s thì giữ nguyên**;
4. Với đoạn trình diễn im lặng, trước tiên kiểm tra chuyển động hình theo QA ghi hình màn hình;
5. Quét từng từ có khoảng bất thường, làm phát hiện cụm âm kép ở chỗ vấp, **bắt buộc phải qua kiểm tra lại bằng ASR cục bộ**;
6. Chạy kiểm toán điểm cắt trước khi render.

Có một điểm ngược đời, tác giả nhấn mạnh riêng:

> Bản cắt thủ công tinh chế vẫn giữ lại 24 khoảng dừng dài 0.27-0.63s, **không phải thấy im lặng là cắt**.

**Bước bốn: render bản đã làm sạch**

```bash
python3 scripts/render_from_transcript.py \
  --video raw.mp4 \
  --transcript aroll/transcript.normalized.json \
  --subtitle-plan aroll/subtitle_plan.json \
  --work-dir aroll \
  --output aroll/cleaned-aroll.mp4 \
  --window 0:<tong thoi luong>:full \
  --mode standard
```

Khi không truyền `--style` thì tự động dùng kiểu mặc định bo góc màu cam. Nếu đã có SRT và chỉ muốn dựng lại phong cách, hãy đi qua điểm vào chính thức:

```bash
python3 scripts/render_from_transcript.py \
  --srt-input aroll/subtitle.srt \
  --ass-output aroll/subtitle.ass
```

**Bước năm: kiểm tra chất lượng âm thanh tại điểm cắt**

Tự động được gọi trong chế độ `standard` và `aggressive`. Chạy riêng:

```bash
python3 scripts/spoken_audio_qc.py analyze \
  --input raw.mp4 \
  --timeline aroll/edit_decisions.json \
  --transcript aroll/transcript.normalized.json \
  --stage pre-render \
  --output-dir aroll/checks/spoken-audio-qc
```

Xuất ra `audio-qc.json`, `waveform-report.html`, `review-template.json`. Nghe lại thủ công từng điểm cắt bị đánh dấu (trước và sau mỗi điểm 1 giây), điền kết luận vào `review-template.json`, rồi chạy lại kèm `--audio-qc-review`. Chừng nào còn mục nào có `fix` hoặc chưa điền, script sẽ chặn ở cổng kiểm soát.

### 4.6 Giai đoạn 7: hiệu ứng

**Ba tầng lập kế hoạch** (không phải trải kín cả phim bằng một loại thẻ):

| Tầng | Vai trò |
| --- | --- |
| Tầng khung | Tiêu đề cố định, tiến độ bước, HUD chương, thanh tiến trình |
| Tầng nhịp | Nhấn mạnh trọng điểm 3-8 giây, phục vụ móc đầu/đau điểm/so sánh/tính tiền/tổng kết/CTA |
| Tầng vật chứa | Cửa sổ, hình trong hình điện thoại, bảng điều khiển, vùng trình diễn |
| Nhịp chuyển cảnh | Chuyển chương, mặc định không quá một lần mỗi 20 giây |
| Đầu cuối/thẻ sản phẩm | Bức tường tác phẩm của tác giả hoặc thẻ sản phẩm, không đặt mã QR, địa chỉ website, dẫn dắt cứng |

Mật độ nhịp mặc định một nhịp mỗi 10-20 giây.

**Thứ tự sinh `EFFECT-BEATS.md`:**

1. Xác định dò thời gian của thành phẩm (ưu tiên SRT do người dùng cung cấp, nếu không thì dùng bản chép lời của dự án);
2. Dùng văn bản lời thoại, từ khoá và ngữ nghĩa để ánh xạ các đoạn phụ đề thật về số cảnh, **khi lời nói thực tế khác kịch bản thì lấy phụ đề thật làm chuẩn**;
3. `B-Roll 模式` đã có thì dùng thẳng làm `mode_id`, không chọn lại;
4. Đoạn chưa gắn thì đọc `narrative-index.md` để chọn mode theo ý đồ tự sự;
5. Tách các nhịp thành các ô có thể điền (tiêu đề, từ khoá, con số, bước, hai bên so sánh, CTA, tệp tư liệu);
6. **Đọc snippet và thay văn bản trình diễn bằng nội dung thật của video này** (không tái dùng nguyên văn ví dụ);
7. Ghi tầng, kiểm tra mật độ, kiểm tra che lấn nhau.

Kỷ luật render: **trước tiên chụp snapshot từng nhịp, lấy 2-3 khoảnh khắc then chốt để mắt kiểm tra, khi tất cả đều đạt mới render toàn phim và ghép.**

### 4.7 Giai đoạn 8: phát hành

Năm chế độ phát hành:

| Chế độ | Dùng khi | Đầu ra |
| --- | --- | --- |
| `subtitle-only` | Chỉ cần phụ đề | Tệp phụ đề, tuỳ chọn MP4 phụ đề nén |
| `cover-metadata` | Mặc định | MP4 kèm siêu dữ liệu attached picture |
| `first-frame` | Khung hình đầu tiên chính là ảnh bìa | Ảnh bìa nén vào khung đầu |
| `intro` | Giữ lại thẻ đầu phim | MP4 kèm đoạn đầu |
| `package-only` | Phần cắt đã xác nhận, chỉ render lại phần bọc ngoài | Tái dùng biên của `edit_decisions.json` |

Mặc định dùng `cover-metadata`: khi trình phát mở lên sẽ có ảnh bìa, nhưng lúc phát thực sự bắt đầu từ khung hình video thật.

Cấu trúc thư mục phát hành:

```text
<thu muc du an>/chi tiet sua video/publish/v001/
├── final.mp4
├── final.srt
├── final.ass
├── edit_decisions.json
├── hidden_speech_review.md / .json
├── checks/screen_review.json
├── review_draft.md
├── transcript.raw.json / transcript.normalized.json
├── check_first_frame.png
├── check_subtitle_frame.png
├── check_cover_attachment.png
└── publish-notes.md
```

Thư mục gốc bàn giao đồng thời:

- Tệp video hoàn chỉnh `【成片】<主题名>.mp4` (trùng **SHA-256** với thành phẩm trong gói phiên bản)
- Tệp phụ đề `【逐字稿】<主题名>.srt` (toàn bộ lời dẫn tương ứng dò thời gian của thành phẩm cuối)
- Thư mục ảnh bìa `封面图/` với các tệp `<主题名>_3x4.png` / `_4x3.png` / `_16x9.png`
- Tệp văn bản phát hành `【发布文案】<主题名>.md`

### 4.8 Chế độ tự động (với video đã có)

Từ khoá kích hoạt: "tự động cắt toàn bộ", "video này, đi chế độ tự động". Thực hiện lần lượt:

1. **Cắt và phụ đề**
2. **Tiêu đề, nội dung và nhãn theo từng nền tảng**
3. **Ảnh bìa**
4. **Tổng hợp tài liệu phát hành**

Quy tắc then chốt:

- AI tự chọn tiêu đề, nội dung, nhãn và ảnh bìa hoàn chỉnh, **giữ lại các ứng viên và lý do lựa chọn, nhưng không biến việc chọn thành bài toán phải làm trước cho người dùng**;
- Nội dung người dùng đã chốt rõ ràng được ưu tiên; lựa chọn của AI được ghi là `source: ai`, phê duyệt ảnh bìa được ghi là `ai_checked`, **không ghi thành người dùng đã xác nhận**;
- Mặc định tỉ lệ 3:4 làm bản chính, 4:3 và 16:9 làm bản dẫn xuất;
- Mặc định chuẩn bị văn bản cho Xiaohongshu, Douyin, Kuaishou, WeChat Channels, Bilibili, YouTube, **nhưng điều đó không có nghĩa là đã được phép phát hành**;
- Nhãn phải đối chiếu ngày bắt đầu và kết thúc, thời gian cập nhật và điều kiện tham gia, **không nói độ nóng của chủ đề là đã có lưu lượng hoặc đủ điều kiện nhận thưởng**;
- Khi thiếu năng lực sinh ảnh bìa, sinh ảnh, đặt tiêu đề, **bàn giao theo quy tắc giảm cấp và ghi rõ chỗ thiếu**, không tự động cài plugin thay thế.

---

## Năm: Thư viện hiệu ứng tích hợp

Trong `assets/style_library/` có **148 hiệu ứng gốc chạy cục bộ**, mỗi hiệu ứng là một đoạn "cấu trúc CSS + HTML + hoạt ảnh GSAP" tự chứa, đặt thẳng vào kênh chồng Hyperframes:

| Nhóm | Số lượng |
| --- | --- |
| Nhịp | 70 |
| Lớp công cụ | 23 |
| Vật chứa | 18 |
| Chuyển cảnh | 13 |
| Đầu cuối | 13 |
| Khung | 7 |
| Thẻ sản phẩm | 4 |

Ngoài ra còn một bản chụp cố định của [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft): 152 thẻ công thức Remotion, 209 kiểu. Trang chọn thống nhất `gallery.html` tổng hợp 300 thẻ công thức và 357 kiểu, có thể tìm theo nhóm và từ khoá.

Tiêu chuẩn "dùng được" của tác giả rất nghiêm:

> "Video nguồn trong Gallery chỉ chứng minh công thức đó có bản xem trước công khai, **không đồng nghĩa với đã render được trên máy này**. Chưa có hiện thực cục bộ và xác minh bằng cách lấy khung hình thì đừng đánh dấu công thức Remotion là `local-ready`."

Quy tắc này tách "có bản xem trước" khỏi "dùng được", tránh rất nhiều trường hợp "trông như chạy được, vừa tay là hỏng".

Sau khi sửa hiệu ứng cần dựng lại và kiểm tra:

```bash
python3 assets/style_library/scripts/build_effects_gallery.py build
python3 assets/style_library/scripts/build_effects_gallery.py refresh
python3 assets/style_library/scripts/build_effects_gallery.py validate
```

---

## Sáu: Nhận định cho ông chủ: nên chép gì, đừng chép gì

### Ba điều đáng chép

**Một, cơ chế "giai đoạn + sản phẩm kiểm soát" có thể áp vào bất kỳ dây chuyền công việc AI nào của công ty bạn.**

Không cần là video. Agent chăm sóc khách hàng, Agent bán hàng, Agent nội dung của công ty đều dùng được mô hình này: mỗi giai đoạn quy định một sản phẩm bắt buộc phải nằm trên đĩa, sản phẩm chưa ra thì không đi tiếp. Nỗi khó của bạn lúc này nhiều khả năng không phải "AI không làm được" mà là "AI làm xong rồi mà bạn không biết nó có thực sự làm xong hay không".

**Hai, "dấu thời gian thực quan trọng hơn mọi ý định" là một nguyên tắc phổ quát.**

Trong bất kỳ dây chuyền nào do AI dẫn dắt, chỉ cần tồn tại hai nguồn dữ liệu là "kế hoạch" và "thực tế", chúng chắc chắn sẽ không khớp, và phía dưới chắc chắn sẽ dùng nhầm cái sai. Dự án này mã hoá cứng việc đó vào quy trình bằng quy tắc "giai đoạn 6 đi trước giai đoạn 7".

**Ba, bốn câu hỏi "liên hệ với tác giả + giá trị cho người đọc" có thể đổi thành bảng duyệt nội dung của công ty bạn.**

Đặc biệt là câu thứ hai, "nếu xoá phần giới thiệu sản phẩm và câu quảng cáo, người đọc còn lại được gì", câu hỏi này lọc được 60% bài viết trong kênh nội dung của bạn.

### Ba điều đừng chép

**Một, đừng chép quy mô của nó.** 148 hiệu ứng, 17 tài liệu, với nhà sáng tạo cá nhân là tài sản, với công ty là gánh nặng. Nếu bạn chỉ làm 3-5 video, cứ chạy thông suốt phần thân chính "giai đoạn 0 đến 8 + cổng kiểm soát làm sạch", thư viện hiệu ứng cắt bớt theo nhu cầu.

**Hai, đừng coi "không tin ASR ở ba chỗ" là chi tiết kỹ thuật để bỏ qua.** Đây là phần đắt giá nhất của dự án, và cũng là phần dễ bị bỏ qua nhất. 99% số người làm cắt video bằng AI viết quy tắc làm sạch vào prompt rồi bảo mô hình tự phán đoán, rồi phát hiện "mô hình xoá nhầm". Còn dự án này rã việc làm sạch thành: quy tắc đánh dấu ứng viên, sóng âm chốt biên, ASR cục bộ chốt thật giả, kiểm tra ghép nối trước để quyết định cho đi. **Bốn bước này mới là nơi chất lượng nằm.**

**Ba, đừng trông nó làm thay bạn phần ảnh bìa và phát hành.** Chính tác giả nói rõ, hai phần này không nằm trong Skill này mà phải dựa vào môi trường chạy. Vì vậy nó là công cụ "làm cho nội dung thật chắc", không phải công cụ "một chạm ra video".

### Nhắc thêm một cái bẫy

Trong SKILL.md của dự án này có rất nhiều từ ngữ cứng như "không được bỏ qua", "bắt buộc kiểm tra lại", "mặc định không được", **đây không phải sự cẩn trọng thái quá do AI ảo giác, mà là tác giả đổi bằng những lần làm lại thật.** Ví dụ dòng trong nhật ký kinh nghiệm:

> Một video lời dẫn ghi hình màn hình dài khoảng 2 phút, bản đã làm sạch vẫn bị người ta cắt thêm 12 chỗ tổng cộng 16.7 giây (từ 117.8 giây xuống 100.7 giây).

Và:

> Cắt lại hoàn toàn theo chế độ tự động, từ 117.8 giây xuống 101.1 giây, lệch với bản cắt thủ công tinh chế ở 100.7 giây là **0.4%**; cả 17 chỗ sai lệch đều không quá 0.36 giây, thuộc khác biệt khẩu vị về ngân sách dừng, không có cắt sót cũng không có cắt nhầm.

0.4% độ lệch. Con số đằng sau đó là hàng chục lần đo thực tế.

---

## Bảy: Cuối cùng

Điều tôi khâm phục nhất ở dự án này không phải kỹ thuật, mà là **nó đã viết "bàn giao trung thực" thành cơ chế.**

Nó lặp đi lặp lại cùng một điều: AI nói nó đã làm xong thì không tính, phải có tệp; trong tệp có nội dung tương ứng thì mới tính; thứ trong tệp phải được máy kiểm tra rồi mới tính; phần máy không kiểm được (ví dụ liên hệ với tác giả, giá trị cho người đọc) thì làm kiểm tra hai lớp thật lòng, thiếu bằng chứng thì đánh dấu "chưa đạt", **không gọi bản nháp là bản hoàn thành**.

Tác giả thậm chí quy định trong "báo cáo cuối" phải có một mục:

> **"Những phần tôi chưa xác minh"**, ví dụ lời dẫn chưa được bản thân đọc, thời lượng vẫn là ước tính, video AI chưa sinh, tệp đính kèm ảnh bìa chưa kiểm tra, MP4 cuối chưa xem thử ngẫu nhiên.

Riêng mục này, cộng lại 148 hiệu ứng trong Skill này, vẫn đáng chép vào công ty bạn hơn.

---

**Địa chỉ dự án**: GitHub `mileson/chaojifeng-video-content-creator` (giấy phép MIT)

**Một câu cho ông chủ**: ở mảng video, đừng vội mua công cụ, hãy dựng cổng kiểm soát của chính mình trước. Công cụ sẽ thay đổi, tiêu chuẩn phán đoán thì không.

---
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

**🏢 AI cho doanh nghiệp: KumoAI, triển khai kho tri thức theo yêu cầu**

Tôi đã biến việc triển khai AI cho doanh nghiệp thành một sản phẩm thật: **KumoAI, trung tâm làm việc AI cấp doanh nghiệp**.

Kiến thức, dữ liệu nghiệp vụ và dữ liệu khách hàng của doanh nghiệp nằm ngay tại chỗ, triển khai riêng tư, dữ liệu không rời khỏi doanh nghiệp. Đây không phải một công cụ chat, mà là hệ thống nhân số số hóa tiếp tục tiến hóa và tối ưu theo quy mô kinh doanh: tài liệu đặt vào là tìm kiếm và gọi được, dùng càng nhiều AI càng hiểu đúng tiêu chuẩn và cách làm của doanh nghiệp, kinh nghiệm không còn nằm trong đầu một người mà trở thành năng lực của cả tổ chức.

Website: kumolabsai.com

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
