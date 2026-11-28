---
title: "Một dự án mã nguồn mở 572 sao biến việc \"giải thích một cỗ máy\" thành mã có thể sao chép"
date: "2026-11-29"
description: "inkworks-skill là một dự án mã nguồn mở 572 sao theo giấy phép MIT, trông bề ngoài giống một công cụ dựng 3D nhưng thực ra nó bàn giao một cơ chế kiểm chứng độ tin cậy cho sản xuất nội dung. Sản phẩm của nó không phải mô hình 3D, cũng không phải video, mà là một bản giải thích có thể được máy kiểm tra. Bài viết bóc lớp ba triết lý thiết kế (một biến dẫn động duy nhất, pha phải trung thực, vẽ chứ không phải render), đi qua từng bước dựng một cơ cấu hoàn chỉnh, rồi trình bày kết quả tự kiểm thử thực tế của tác giả: ba cơ cấu đều all checks passed, CI chính thức xanh, và hai lỗi nhỏ có thật. Thông điệp cho ông chủ: điều đáng chép không phải là 3D, mà là việc biến quy tắc thành thứ máy kiểm tra được."
author: "瑞哥观势"
tags:
  - phân tích dự án mã nguồn mở
  - công cụ AI
  - trực quan hóa 3D
  - kỹ thuật phần mềm
  - kiểm thử tự động
  - sản xuất nội dung
categories:
  - Công cụ AI
keywords:
  - "inkworks-skill"
  - "three.js"
  - "trực quan hóa 3D"
  - "biến dẫn động"
  - "ranh giới pha"
  - "kinh học đóng"
  - "sản phẩm kiểm soát"
  - "bản vẽ kỹ thuật"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---
# Một dự án mã nguồn mở 572 sao biến việc "giải thích một cỗ máy" thành mã có thể sao chép

**Kết luận trước:** dự án này (`Moh4696/inkworks-skill`, giấy phép MIT, 572 sao) trông bề ngoài là một "công cụ dựng 3D", nhưng thực ra nó bàn giao **một cơ chế kiểm chứng độ tin cậy cho việc sản xuất nội dung**.

Sản phẩm của nó không phải mô hình, cũng không phải video, mà là **một lời giải thích có thể được máy kiểm tra**. Bạn yêu cầu AI vẽ một chiếc động cơ, nó trả lại không phải một tệp render, mà là một bản vẽ kỹ thuật: một góc dẫn động quyết định tất cả, mỗi pha đều ghi rõ "bước này đang làm gì", mỗi chi tiết đều có nhãn bóng gọn đánh số, các con số trên đồng hồ thay đổi theo thao tác của bạn, và ở tốc độ chậm 1/60 bạn nhìn rõ piston di chuyển thế nào.

Với một ông chủ, điều này đáng giá hơn nhiều so với "AI có thể tạo ra video". Bởi vì **công cụ tạo được video thì có rất nhiều, còn công cụ bảo đảm "giải thích đúng" thì gần như không có.**

Tôi sẽ tháo rời bộ máy này, trình bày lại một đường đi có thể chạy được ngay, đồng thời đưa ra những gì tôi đã tự kiểm thử và kết quả thật.

---

## Một: Dự án này thực ra bàn giao cái gì

### 1.1 Định vị trong một câu

> Một **Skill** (gói kỹ năng) dành cho các Agent viết mã AI, biến việc "giải thích một cỗ máy hoạt động thế nào" thành một trang bản vẽ kỹ thuật 3D có thể tạm dừng, chạy từng bước, kéo thả và xoay vòng.

Nó không phải SaaS, không phải ứng dụng web, không có đăng ký đăng nhập, mở ra là một trang. Cách cài đặt:

```bash
npx skills add Moh4696/inkworks-skill
```

Hoặc nếu không dùng Node:

```bash
curl -fsSL https://raw.githubusercontent.com/Moh4696/inkworks-skill/main/install.sh | bash
```

Tác giả (exploraX) viết trong README rất tiết chế: lệnh này dùng CLI `npx skills` (cần Node 22.20+), và sau khi cài **phải mở một Agent session mới** thì mới có hiệu lực.

### 1.2 Luận điểm cốt lõi: mọi thứ đều là mã, không có tệp mô hình

Câu này là chìa khóa để hiểu toàn bộ dự án:

> **Everything is code: three.js parts built from primitives, closed-form kinematics, no model files and no generated video.**

Nói rõ hơn:

- **Các chi tiết được dựng bằng mã**, không phải export từ phần mềm dựng 3D. Thân máy, piston, trục khuỷu, trục cam của động cơ đều được ghép trong mã từ các hình học cơ bản của three.js (hình trụ, hộp, hình cầu).
- **Chuyển động được giải bằng công thức đóng**, không phải hoạt ảnh khung hình. Bạn đưa vào một góc, hàm tính thẳng ra vị trí của từng chi tiết.
- **Không có tệp mô hình, cũng không có video được sinh ra**. Vì vậy toàn bộ kho lưu trữ chỉ 3.5 MB.

Điểm này quyết định trực tiếp giá trị thương mại của dự án: **một trang giải thích 3D, từ mã đến khi lên mạng, toàn bộ quy trình đều kiểm soát được, tái lập được, so sánh được.** Còn mọi phương án kiểu "tải lên một tệp mô hình, AI giúp render" thì không thể làm được điều đó.

### 1.3 Trong kho lưu trữ có gì

```text
SKILL.md                 Điểm vào: quy trình + 7 luật bất di bất dịch (tất cả là quy tắc cứng)
kit/                     Một trang web hoàn chỉnh, không cần bước build, three.js đã tích hợp sẵn
  js/kit.js              Lớp render: vật liệu hoạt hình + nét mực viền + đường khuất + kính + dòng hạt
  js/sheet.js            Lớp trang: DOM, trạng thái, vòng lặp chính, hai bố cục, điều khiển, đồng hồ, biểu đồ, nhãn
  js/mechanisms/         Mỗi cỗ máy một tệp
    starter.js           Cơ cấu tối giản hoàn chỉnh (tay đòn trục lắc), mọi trường đều có chú thích
    engine.js            Động cơ 4 xy-lăng thẳng hàng 4 kỳ: 4 bản sao kèm lệch pha, cơ cấu van, tia lửa, khí, nhiệt
    pump.js              Bơm tay bơm xe đạp: gioăng cup, van một chiều hình cầu, ống mềm, bánh xe, đồng hồ áp suất
  tools/smoke.py         Hai bố cục × ba kích thước màn hình, bấm hết mọi điều khiển, có lỗi trang là fail
  tools/shoot.py         Chụp màn hình không cần đầu trình duyệt
  tools/record.py        Quay phim giải thích 60fps chính xác từng khung hình (đồng hồ ảo + con trỏ được vẽ)
  tools/engine_sound.py  Tổng hợp âm thanh động cơ từ trạng thái từng khung hình của phim
scripts/new_project.py   Giàn dựng: một lệnh để mở dự án mới
references/              4 bài tham khảo: API cơ cấu, quy chuẩn thị giác, hướng dẫn quay, ghi chép sự cố
```

Quy mô mã lõi: **2.699 dòng** (1.811 dòng JS, 640 dòng Python, 248 dòng tài liệu tham khảo), cộng thêm bản three.js r169 tích hợp sẵn.

### 1.4 Ba cơ cấu, ba mức độ khó

| Cơ cấu | Tệp | Số dòng | Thể hiện điều gì |
| --- | --- | --- | --- |
| `starter.js` | Tay đòn trục lắc | 113 | Mẫu tối giản hoàn chỉnh, mọi trường đều có chú thích, dự án mới bắt đầu từ đây |
| `engine.js` | Động cơ 4 xy-lăng thẳng hàng 4 kỳ | 426 | Nhiều bản sao + lệch pha, cơ cấu van, tia lửa, khí đổi màu theo kỳ, nhiệt thải khí, dây định phân, biểu đồ chu trình P-V |
| `pump.js` | Bơm tay bơm xe đạp | 330 | Ranh giới pha di chuyển theo trạng thái, trạng thái bên trong cơ cấu, nút hành động tùy chỉnh |

**Ba cơ cấu này có thang độ khó, không phải để bù cho đủ.** `starter` là để bạn sửa, `engine` là để bạn chép cấu trúc, `pump` là để bạn chép "logic động".

---

## Hai: Ý tưởng cốt lõi: ba triết lý thiết kế

### Triết lý một: **Một biến dẫn động điều khiển tất cả**

Đây là quyết định kỹ thuật cứng nhất của cả dự án, và cũng là gốc rễ để nó đạt được độ "chính xác".

Nguyên văn quy tắc của tác giả:

> **One driver variable. Everything on screen comes from `state.theta`. Play, step, scrub, the recorder and the sound track only ever move theta. No wall-clock animation inside `pose()`, apart from smoothing that uses `dt`.**

Dịch ra nói đời thường: **mọi thứ trên màn hình chuyển động, truy ngược về gốc chỉ có một con số duy nhất, góc dẫn động `theta`.**

Vì sao điều này đáng được tách ra nói riêng?

Bởi vì nó là **ranh giới nước** giữa "kéo được" và "chỉ xem được". Rất nhiều trang 3D trông như cũng kéo được, nhưng chỉ cần bạn kéo thanh thời gian ngược lại thì hình ảnh liền lung lay, bởi vì hoạt ảnh được viết bằng `setInterval` hoặc cộng dồn từng khung hình, khiến trạng thái bị dính chặt vào lịch sử phát.

Cách làm của Inkworks là: **vị trí của mọi chi tiết là một hàm thuần túy của `theta`.**

```javascript
// Tay đòn trục lắc: vị trí thanh trượt = lời giải đóng theo góc
const slideX = (a) => R * Math.cos(a * D2R)
                  + Math.sqrt(L * L - (R * Math.sin(a * D2R)) ** 2);
```

Công thức này có nghĩa là: với một góc bất kỳ, vị trí được xác định duy nhất. Nên:

- Kéo thanh thời gian = đặt thẳng `theta` bằng một giá trị nào đó
- Phát chậm = mỗi khung hình chỉ đẩy `theta` tiến một chút
- Chạy từng bước = `theta` nhảy tới ranh giới pha kế tiếp
- Quay phim = dùng đồng hồ ảo để đẩy `theta` chính xác

**Bốn kiểu tương tác, một bộ toán học.** Đây là chỗ tôi cho là đáng học nhất của cả dự án.

Tác giả còn bổ sung một quy định cứng trong SKILL.md:

> "Nếu bạn không viết được vị trí của một chi tiết dưới dạng hàm của góc, thì trang đó không kéo được, không chạy từng bước được."

Câu này biến "có tương tác được hay không" thành một **ràng buộc kỹ thuật có thể kiểm tra**, thay vì cảm nhận bằng mắt.

### Triết lý hai: **Pha phải trung thực, không được bịa**

Rất nhiều trực quan hóa kiểu giải thích hay lười: cắt cứng một vòng lặp thành bốn đoạn, mỗi đoạn ghép một đoạn lời dẫn. Nhìn thì rất giốn, nhưng **đó là giả**.

Quy tắc của Inkworks:

> **Phases are honest. Phase boundaries come from the physics. If they move (the pump's delivery starts later as the tyre fills), compute them in `bounds(state)`; never fake a fixed split.**

Xem ví dụ bơm tay là hiểu ngay:

```javascript
function openAngle(tyre) {          // Van một chiều mở ra khi nào
  const pt = tyre + 1;
  const hOpen = VMAX / pt - DEAD;
  if (hOpen <= 0.002) return 359.5;
  return 360 - Math.acos(...) / D2R;
}
```

Điểm bắt đầu của pha "xả khí" của bơm tay phụ thuộc vào **lúc áp suất trong xi-lanh vượt quá áp suất lốp**. Lốp càng cứng thì điểm bắt đầu pha càng lùi, và pha đó càng dài.

Vì thế tác giả viết ranh giới pha thành một **hàm tính lại ở mỗi khung hình**:

```javascript
bounds: (s) => [0, 180, openAngle(s.mech.tyre ?? TYRE_START)],
```

Hậu quả là gì? **Biểu đồ, bảng pha và nút chạy từng bước luôn khớp nhau.** Vì chúng đọc cùng một nguồn.

Trong ghi chép sự cố, tác giả viết câu này, tôi cho là câu dạy dỗ hay nhất toàn bài:

> "Tính `bounds(state)` cho từng khung hình giúp biểu đồ, bảng pha và nút chạy từng bước luôn nhất quán, và cái dải đỏ di chuyển đó là khoảnh khắc dạy học hay nhất của cả trang."

**Nói cách khác: dự án này biến "đúng" thành "đẹp mắt khi xem".** Người dùng tăng tốc bơm, tận mắt thấy pha "xả khí" bị nén lại, đó vừa là vật lý thật, vừa là một màn trình diễn hay.

### Triết lý ba: **Đây là bản vẽ, không phải hình render**

Quy tắc này mang tính thẩm mỹ, nhưng đằng sau là kỹ thuật.

> **Drawing, not render. Light greys, ink outlines, flat toon light, no shadows, no environment maps, no post effects.**

Các thông số cụ thể (tôi đã đối chiếu trong `references/look.md`, tất cả đều khớp với mã):

| Mục | Giá trị |
| --- | --- |
| Màu nền giấy | `#f8f9fb`, lưới xanh xám nhạt hai lớp 20px / 100px |
| Màu mực | `#161b26` |
| Vật liệu | `MeshToonMaterial`, ramp ba bậc `[150, 205, 255]`, lấy mẫu lân cận gần nhất |
| Ánh sáng | Ánh bán cầu 1.5 + một đèn song song 2.2, **không bóng đổ, không môi trường, không hậu kỳ** |
| Nét viền | Ngưỡng cạnh đặc trưng 30 độ + nét viền hằng số theo pixel |
| Bốn màu pha | Xanh `#2f7de1` / nâu `#d98e04` / đỏ `#e5482f` / xám `#7b8494` |

Ràng buộc cốt lõi chỉ có một: **cùng một sắc độ luôn mang cùng một ý nghĩa trên toàn trang.** Khí trong 3D, đường cong trong biểu đồ, chấm nhỏ trong danh sách, nền nhãn, số đọc trên đồng hồ, tất cả đều dùng bốn màu này và ngữ nghĩa phải nhất quán.

Còn một chi tiết tôi rất thích:

> "Trên nền giấy trắng, bất cứ thứ gì tối hơn `#8f98a7` đều sẽ bị đọc thành một cục đen."

Đây không phải ám ảnh thẩm mỹ, mà là kỹ thuật khả năng đọc. Tác giả đã ghi lại bằng chứng cụ thể trong ghi chép sự cố: lốp xe ban đầu dùng `#59606e`, kết quả là đen sì trong toàn trang, chiếm hẳn màn hình.

### Triết lý bổ sung (tôi cho là nên tách riêng): **Hành vi thật đặt lên hàng đầu**

> **Real behaviour. Use the real mechanism: real firing order, real valve timing, real check valve logic. Simplify numbers, never the logic, and say so in the text when you round.**

Thứ tự đốt của động cơ 4 xy-lăng thẳng hàng là **1-3-4-2**, viết cứng trong mã:

```javascript
const OFFSET = [0, 540, 180, 360];   // Vị trí trong chu trình 720 độ -> thứ tự đốt 1-3-4-2
```

Và từ ảnh chụp sơ đồ đốt ta thấy bốn xy-lăng có sự phân bố hành trình hoàn toàn đúng với động cơ 4 xy-lăng thật.

**Đây là cổng kiểm đầu tiên để đánh giá một nội dung giải thích có đáng tin hay không.** Rất nhiều nội dung giải thích cơ khí do AI sinh ra có hoạt ảnh đúng, cấu trúc sai, thứ tự đốt bịa. Inkworks quy định rõ: **số liệu có thể đơn giản hóa, logic thì không được, và đã đơn giản hóa thì phải nói ra trong lời dẫn.**

## Ba: Tổng kết: sáu nhận điểm có thể mang về dùng ngay

### Nhận điểm 1: **"Một biến dẫn động" là nền móng của mọi trực quan hóa có tương tác**

Không chỉ 3D. Bất kỳ hoạt ảnh nào có thanh thời gian, bất kỳ biểu đồ nào kéo được, bất kỳ trực quan hóa nào cần tái lập chính xác, đều áp dụng được điều này:

**Hãy biểu diễn toàn bộ trạng thái dưới dạng hàm thuần túy của một biến.** Chừng nào bạn làm được, phát, tạm dừng, chạy từng bước, kéo, tua tốc độ, ghi hình, kiểm thử đều là những thứ miễn phí.

Ngược lại, nếu không làm được, bạn sẽ bị buộc phải dùng các bản vá kiểu "ghi thêm dấu thời gian", "ghi lại khung hình chính", "lưu một chuỗi ảnh chụp trạng thái", và cuối cùng hệ thống trở nên không thể kiểm thử cũng không thể tái lập.

**Giá trị của điều này với công ty bạn:** nếu trong sản phẩm của bạn có bất kỳ trang hoặc tính năng mang tính "trình diễn" nào, hãy tái cấu trúc nó một lần theo hướng này, khả năng gỡ lỗi tương tác sẽ lập tức lên một bậc.

### Nhận điểm 2: **Dùng "ranh giới pha là hàm" thay cho "pha là hằng số"**

Đây là hệ quả trực tiếp của điều trên, nhưng đáng nói riêng, vì nó giải quyết được một loại **lỗi nội dung** đặc biệt phổ biến.

Rất nhiều nội dung giải thích mắc một lỗi: cắt cứng một quá trình liên tục thành mấy đoạn cố định, rồi ghép lời dẫn cho từng đoạn. Cách làm của Inkworks là: **biến ranh giới pha thành một hàm được tính theo trạng thái.**

Áp vào việc của bạn thì sao:

- "Bước thứ mấy" của một quy trình hướng dẫn người dùng, không nên là hằng số viết cứng, mà nên tính ra từ trạng thái hiện tại của người dùng;
- "Kết luận" của một báo cáo tài chính, không nên điền theo mẫu, mà nên tính ra từ số liệu trong tháng;
- Các bậc phân loại của một bảng giá, không nên do tùy tiện quyết, mà nên tính ra từ mức sử dụng thực tế.

**Chỉ cần ranh giới được tính ra, lời giải thích của bạn sẽ không bao giờ rơi rệt khỏi hiện thực.**

### Nhận điểm 3: **"Có tương tác" không phải là thêm một con trượt, mà là mọi tương tác đều thay đổi cùng một sự thật**

Tôi đã tự chạy bài kiểm thử khói của dự án (chi tiết ở phần sau), từng mục mà nó kiểm tra đều thể hiện đúng tư tưởng này: phát có thật sự đẩy `theta` tiến không, nút chạy từng bước có thật sự đổi pha không, con trượt có thật sự đổi tốc độ không, bấm mục trong danh sách pha có thật sự tới đúng chỗ không, công tắc bật tắt lớp có thật sự đổi trạng thái không, kéo biểu đồ có thật sự kéo `theta` về đúng vị trí không.

**Nói ngược lại: rất nhiều sản phẩm có "tương tác" giả.** Con trượt kéo được, nhưng kéo xong dữ liệu không đổi; thanh bước bấm được, nhưng bấm xong trạng thái không cập nhật; bộ lọc chọn được, nhưng kết quả đã được viết cứng từ trước.

**Điều này đắt, vì nó là ranh giới giữa "có thể tin" và "không thể tin".**

### Nhận điểm 4: **Dùng giàn dựng + mẫu tối giản hoàn chỉnh để hạ ngưỡng "làm một thứ mới từ số không"**

Tác giả cung cấp sẵn một lệnh:

```bash
python3 scripts/new_project.py ~/how-a-lock-works --name lock --from starter --layout figure
```

Việc nó làm: sao chép toàn bộ kit, sao `starter.js` thành cơ cấu mới của bạn, đổi `id`, đổi `data-mechanism` trong `index.html`, và chuyển hai ví dụ còn lại vào thư mục `examples/` làm tài liệu tham khảo.

**Đây không phải một script, đây là một thiết kế tổ chức kiểu "đồng nghiệp mới chỉ cần sửa một tệp ở pull request đầu tiên".**

Giá trị đối với bạn: nếu đội của bạn phải làm mười loại trang tương tự (mười bản đề xuất, mười trang demo sản phẩm, mười trang tùy chỉnh cho khách hàng), **bạn nên làm "một kit + N tệp dữ liệu", chứ không phải "N bản mỗi bản viết riêng".**

### Quan điểm 5: **Kiểm thử phải kiểm tra "trạng thái có thật sự thay đổi không", chứ không phải "phần tử có được vẽ ra không"**

Bài kiểm thử khói của dự án trông như thế này:

```python
t0 = ev(f"{S}.theta"); pg.wait_for_timeout(500)
check("plays", ev(f"{S}.theta") != t0)          # Phát có thật sự tiến không
...
check("input raises rate", ev(f"{S}.rate") > r0 + 1e-6)   # Con trượt có thật sự tăng tốc không
...
check("toggle casing", ev(f"{S}.layers['casing']") != before)  # Lớp có thật sự đổi không
...
check("chart scrub", 0.6 < frac < 0.95, f"at {frac:.2f} of the cycle")  # Kéo có thật sự định vị không
```

**Chú ý mục cuối**: nó không kiểm tra "phần tử biểu đồ có tồn tại không", mà kiểm tra "sau khi kéo, `theta` có thật sự rơi vào khoảng 60% đến 95% của chu trình hay không". **Khẳng định hành vi, không phải pixel.**

Điểm này tôi phải nhấn mạnh, vì nó là **lý do rất nhiều công ty làm bài kiểm thử không có giá trị**: họ kiểm tra "trên trang có một nút", chứ không kiểm tra "bấm nút thì việc thật sự xảy ra".

### Quan điểm 6: **Ghi chép sự cố đáng giá hơn tài liệu**

Kho lưu trữ này có 4 bài trong `references/`, trong đó `lessons.md` chỉ 33 dòng, nhưng mỗi dòng đều là một lần lỗi thật:

| Lỗi đã dính | Cách sửa |
| --- | --- |
| Khung nhãn chồng lên bảng | Sắp lại mỗi khung hình: chiếu điểm neo, sắp theo x, chia hai cột trái phải, đẩy ra bằng khoảng cách cố định |
| Mô hình bị bảng bên cạnh che khuất | Dùng `camera.setViewOffset` để đưa nó vào giữa "vùng tự do", khoảng cách tính theo vùng tự do chứ không theo cửa sổ |
| Chi tiết chạy ra ngoài khung ở cuối hành trình | `view.box` phải bao phủ **toàn bộ hành trình**, và phải xem ảnh chụp ở **hai đầu** hành trình, không chỉ điểm đầu |
| Bấm ngược "bước trước" thì nhảy tới trước 540 độ | `jumpTo(target, dir)` bắt buộc có tham số hướng |
| Khi tạm dừng hạt bay lung lay, khi kéo thì chạy ngược | Hạt tiến theo lượng `theta` **đã dịch chuyển**, không theo thời gian thực |
| Chi tiết màu tối biến thành hố đen | Trên nền giấy trắng không được tối hơn `#8f98a7` |
| Tia lửa biến mất trên nền giấy trắng | Dùng pha trộn thường thay vì pha trộn cộng |
| Nhãn đài phun không bấm được trên điện thoại | Cuộn phần tử vào khung nhìn trước khi thao tác |
| rAF đóng băng dưới đồng hồ ảo | Vòng thăm dò phải dùng `polling=100`, không được đợi rAF |

**Chín dòng này, mỗi dòng đều là "làm ra rồi thấy sai, quay lại sửa".** Cái này hữu ích hơn bất kỳ hướng dẫn nào.

---

## Bốn: Hướng dẫn chi tiết: chạy thử từ con số không

### 4.1 Cài đặt

**Cách một: một dòng lệnh (cần Node 22.20+)**

```bash
npx skills add Moh4696/inkworks-skill
```

Cài xong **mở một Agent session mới**.

**Cách hai: không dùng Node**

```bash
curl -fsSL https://raw.githubusercontent.com/Moh4696/inkworks-skill/main/install.sh | bash
```

Nó clone kho về `~/.inkworks-skill`, rồi tạo liên kết mềm vào mọi Agent mà nó tìm thấy. Chạy lại một lần là cập nhật, `--uninstall` để gỡ.

**Cách ba: plugin cho Claude Code / Codex**

```bash
/plugin marketplace add Moh4696/inkworks-skill
/plugin install inkworks-skill@inkworks-skill
```

```bash
codex plugin marketplace add Moh4696/inkworks-skill
codex plugin add inkworks-skill@inkworks-skill
```

### 4.2 Chuẩn bị môi trường

**Chạy trang web**: một trình duyệt + Python 3. Chỉ vậy thôi.

```bash
python3 kit/serve.py 9081
# http://localhost:9081/?m=engine
# http://localhost:9081/?m=pump&layout=sheet
# http://localhost:9081/?m=starter
```

**Chạy bộ công cụ** (chụp màn hình, quay phim, kiểm thử khói):

```bash
pip install -r requirements.txt
python -m playwright install webkit
```

Trong `requirements.txt` chỉ có ba thứ: `playwright>=1.45`, `numpy>=1.24`, `scipy>=1.10`. Quay phim còn cần ffmpeg.

> Lưu ý: Skill này **không đóng gói bất kỳ phụ thuộc nào ngoài `requirements.txt`**, và cũng không cần bước build. three.js r169 được tích hợp sẵn trong `kit/vendor/three/`.

### 4.3 Mở một dự án mới

```bash
python3 scripts/new_project.py ~/how-a-lock-works --name lock --from starter --layout figure
```

Rồi:

```bash
python3 ~/how-a-lock-works/serve.py 9081
```

**Bạn chỉ cần sửa đúng một tệp**: `js/mechanisms/lock.js`.

### 4.4 Các bước đầy đủ để viết một cơ cấu

Trong SKILL.md tác giả đưa ra quy trình 8 bước, tôi tách theo thứ tự:

**Bước 1: Chốt cỗ máy trước đã.** Trước khi viết mã, xác định sáu điều:

| Cần chốt | Ví dụ (bơm tay) |
| --- | --- |
| Nó là gì | Bơm tay bơm xe đạp |
| Cho ai xem | Người muốn hiểu vì sao bơm tay không bơm được |
| **Biến đơn lẻ nào điều khiển nó** | Hành trình tay bơm (`theta` = 0~360 độ) |
| Có bao nhiêu đơn vị lặp | 1 (động cơ là 4 xy-lăng) |
| Một vòng lặp có mấy pha | 3 (hút / nén / xả) |
| Người đọc điều khiển được gì | Tốc độ bơm |

Tác giả thêm một câu rất đắn:

> "Nếu người dùng có tài liệu tham khảo, hãy hỏi nó trông như thế nào, để trang này khác biệt rõ rệt với nó."

**Bước 2: Viết động học.** Chỉ viết hàm đóng của góc: vị trí, hành trình van, áp suất, thể tích. Trạng thái có tính chất tích luỹ (áp suất lốp, nhiệt) đặt vào `state.mech`, **chỉ tiến khi góc tiến**.

**Bước 3: Dựng chi tiết.** Dùng `kit.part()` cho vật thể, `kit.ghost()` cho vỏ đường khuất, `M.glass` cho ống trong suốt, `kit.stream()` cho chất lỏng. Tuân thủ nghiêm bảng vật liệu trong `references/look.md`.

**Bước 4: Viết chữ.** Mỗi pha: một tiêu đề lớn + một từ gọi tắt + hai ba câu giải thích thành lời, nói rõ cái gì đang chuyển động, nó tác động thế nào lên chất lỏng hoặc tải, và vì sao điều đó quan trọng. Nhãn từ 8 đến 14 cái, số đọc thời gian thực từ 3 đến 5 cái.

Yêu cầu văn phong của tác giả rất cụ thể:

> "Viết cho một đứa trẻ 14 tuổi tò mò."

Kèm một lệnh cấm xuyên suốt cả kho: **không được dùng dấu gạch dài ở bất cứ đâu.** Tôi đã quét `grep` toàn bộ kho, quả thật không có một cái nào.

**Bước 5: Bố cục.** Đặt `view.target`, `view.dir`, `view.box` (**hộp bao quanh toàn hành trình**), rồi chỉnh `radius`, `radiusFigure`, `radiusCompact` cho tới khi cả hai đầu hành trình đều không tràn khung.

**Bước 6: Kiểm tra.**

```bash
python3 kit/tools/smoke.py --url "http://localhost:9081/?m=lock"
```

Chỉ khi tất cả đều qua mới coi là đạt. Rồi dùng `shoot.py` chụp một ảnh ở ba kích thước 1440x900, 1280x720, 390x844 với hai bố cục, **rồi tự mắt nhìn**. Tác giả nhấn mạnh:

> "Nhìn cả hai đầu hành trình, không chỉ điểm đầu."

**Bước 7: Quay phim (tùy chọn).**

```bash
python3 kit/tools/record.py out.mp4 \
  --plan kit/tools/clips/pump_figure.py \
  --url "http://localhost:9081/?m=pump"
```

**Bước 8: Thêm âm thanh (tùy chọn).**

```bash
python3 kit/tools/record.py x --plan kit/tools/clips/engine_sheet.py \
  --url "http://localhost:9081/?m=engine" --dry --log out/state.json
python3 kit/tools/engine_sound.py out/state.json out/engine.mp4 out/engine-sound.mp4
```

Nguyên lý rất hay: **trạng thái trang dưới đồng hồ ảo là xác định**, nên cùng một lần chạy dry cho ra trạng thái chính xác từng khung hình của video, và âm thanh được tính ra từ trạng thái đó. Cao độ âm thanh động cơ đi theo tốc độ quay (`firing rate = rpm / 30 Hz`), cộng hưởng khí thải ở 75/155/330/720/1650/2600 Hz.

Tác giả còn khuyên: **quay xong dùng `ffmpeg ... showspectrumpic` xem phổ tần rồi mới bàn giao.**

### 4.5 Chọn bố cục nào

| Bố cục | Bên trong có gì | Phù hợp |
| --- | --- | --- |
| `sheet` | Khung vẽ + chữ phân vùng, tiêu đề, bảng pha (kèm số đọc thời gian thực), đồng hồ, con trượt điều khiển, nút phát chậm, biểu đồ chu trình x-y, nút chạy, thanh tiêu đề, biểu đồ chu kỳ kéo được | Trang cho người đọc tự khám phá |
| `figure` | Cỗ máy đặt riêng trên thẻ bo góc, nhãn hai bên, nhãn số hiệu đơn vị (đường gạch nối), dòng trạng thái, một thanh điều khiển tinh gọn | Nhúng, đăng bài, cắt thành phim ngắn |

Cả hai bố cục **luôn luôn dùng được**, thêm `?layout=` vào URL là đổi. Lời khuyên của tác giả: khi trình bày cho người dùng thì cứ hiện cả hai.

Dòng trạng thái trong bố cục `figure` ghi là `Shown at 1/60 speed · running`, nghĩa là ** nó nói rõ với người đọc rằng "cái bạn đang xem không phải tốc độ thật"**. Chi tiết này rất chuyên nghiệp, vì tốc độ chính là thứ dễ bị hiểu sai nhất trong video giải thích.

### 4.6 Tra cứu nhanh phím tắt và URL

| Thao tác | Hiệu ứng |
| --- | --- |
| Phím cách | Phát / tạm dừng |
| Phím mũi tên trái phải | Pha trước / pha sau |
| `?m=engine` | Đổi cơ cấu |
| `?layout=figure` | Đổi bố cục |

Trong console có `window.__sheet`, gồm `state`, `model`, `mech`, `kit`, `api`, `setFocus`, `jumpTo`, `setPlaying`, `layout`, dùng cho chụp màn hình theo kịch bản, bộ ghi hình và gỡ lỗi.

---

## Năm: Kết quả tôi tự kiểm thử (đây là phần nên bị chất vấn nhất của bài viết, nên tôi tự chứng minh trước)

Mọi nội dung phía trên đều đến từ đọc tài liệu và đọc mã. **Phần dưới đây là tôi tự chạy ra.**

### 5.1 Môi trường và vài gặp khó

Máy của tôi chạy `pip install playwright` thì dính môi trường PEP 668 externally-managed, không cài được. Tôi tạo một venv để giải quyết:

```bash
python3 -m venv /tmp/inkvenv
/tmp/inkvenv/bin/pip install playwright
```

Phiên bản trình duyệt cũng không khớp (Playwright cần 1255, cache cục bộ là 1243), liên kết mềm sang là xong.

### 5.2 Kiểm thử khói cho ba cơ cấu, đều qua

```bash
python3 kit/tools/smoke.py --browser chromium --url "http://localhost:9081/?m=engine" --sizes 1440x900,390x844
```

Kết quả:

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

Ba cơ cấu `engine`, `pump`, `starter`, hai bố cục, nhiều kích thước, **đều `all checks passed`**. Trong đó nút `action 'Let air out'` của `pump` và pha nhảy trong bố cục `figure` cũng đều qua.

### 5.3 Đối chiếu từng ảnh chụp màn hình

Tôi chụp 4 ảnh (engine và pump, mỗi cái hai bố cục), rồi dùng mô hình thị giác đối chiếu từng ảnh:

**Bố cục sheet của engine**:

- Tiêu đề `How a **car engine** turns fuel into motion`, chú thích nghiêng màu đỏ nằm đúng vị trí
- Bảng pha bên trái hiện `01 Intake` / `"suck"`, kèm đủ bốn đoạn lời dẫn
- Số đọc thời gian thực: `Crank angle: 104° of 720°`, `Intake valve: open 100%`, `Exhaust valve: shut`, `Spark: off`, `Cylinder pressure: 0.4 bar`
- Đồng hồ: `1210 RPM`, ga `15%`, phát chậm `1/60 speed`
- 12 nhãn bóng gọn đánh số đều đúng đối tượng: buji lửa, van nạp trên trục cam, van xả, piston, tay biên, trục khuỷu, bánh đà, dây định phân, bướm ga, c manifolds nạp, c manifolds xả
- Sơ đồ đốt ở đáy: sự phân bố hành trình của bốn xy-lăng **đúng là 1-3-4-2**

**Bố cục figure của pump**:

- Dòng trạng thái `Shown at 1/2 speed · running`, chip pha hiện `Squeeze`
- 11 nhãn số: tay bơm, thanh piston, thân bơm, gioăng cup, cửa nạp, van một chiều, ống mềm, đồng hồ áp suất, van kiểu Pháp, lốp xe, bàn đạp
- Thanh điều khiển ở đáy: nút chạy, tốc độ `1/4` `1/2` `1x`, con trượt `Pumping speed`, số đọc `48/min`, nút `Let air out`, dòng `Drag to orbit`

### 5.4 Quay phim cũng chạy thông

```bash
python3 kit/tools/record.py /tmp/inkclip --plan kit/tools/clips/pump_figure.py \
  --url "http://localhost:9081/?m=pump" --frames-every 30
```

Kết quả:

```text
plan: 44.4s, 2665 frames
   40.0s  2400 frames  (261s real)  rate 82 focus 1 slow 4 playing true
wrote /tmp/inkclip2: 2666 frames, 44.43s
no page errors
```

**Chính xác từng khung hình, tái lập được, không lỗi trang.** Bộ thiết kế đồng hồ ảo quả thật hiệu quả.

### 5.5 CI chính thức thì xanh, nhưng chạy check.mjs ở máy thì đỏ, chỗ này phải nói rõ

Lần đầu tôi chạy `node tests/check.mjs` thì nhận `not ok - 8 problem(s)`, cả 8 tệp JS đều báo lỗi phân tích ESM.

**Đây không phải lỗi của kho lưu trữ, mà là vấn đề môi trường máy tôi.** Trong `/tmp/package.json` của tôi có `"type": "commonjs"`, và Node quy tắc tìm file từ thư mục cha ra đã chạm phải nó.

Tôi chạy lại trong thư mục sạch (`~/inkclean`):

```text
ok - 1 skills load, 5 manifests agree, 16 scripts parse
```

**exit 0, tất cả đều qua.** Hai lần chạy của GitHub Actions chính thức cũng đều là `success`. Nên bản thân kho lưu trữ không có vấn đề.

Câu chuyện nhỏ này thực ra khá có giáo dục: **cùng một script kiểm tra, trong thư mục bị nhiễm thì đỏ, trong thư mục sạch thì xanh.** Nếu đội của bạn có cổng kiểm soát CI, hãy chạy cổng đó trong môi trường sạch.

### 5.6 Hai lỗi nhỏ có thật mà tôi tự phát hiện khi kiểm thử

Không phùi và cũng không mổ xẻ:

1. **Trong bố cục figure của bơm tay, đường gạch nối của nhãn "cửa nạp" rất dài**, điểm đích nằm bên phải khung hình, hơi xa so với thân bơm, người đọc phải ngẩn ra một chút mới biết nó nối với ống nào.
2. **Chữ màu nhạt ở một số bảng hơi nhạt** (ví dụ tiêu đề nhỏ `SHOW`, số đọc `48/min` ở đáy), trên màn hình độ sáng thấp sẽ hơi khó đọc.

Cả hai đều không ảnh hưởng chức năng, thuộc loại "dùng được nhưng còn có thể tốt hơn".

---

## Sáu: Nhận định dành cho ông chủ: nên chép gì, đừng chép gì

### Ba thứ đáng chép

**Một, tư tưởng "một biến dẫn động" có thể áp vào bất kỳ quy trình AI nào của công ty bạn.**

Không cần phải là 3D. Hệ thống báo giá, hệ thống chạy quảng cáo, Agent chăm sóc khách hàng, hệ thống báo cáo của công ty, chỉ cần có "nhiều nguồn dữ liệu cùng mô tả một sự việc" thì bạn nên hỏi một câu: **có thể hội tụ về một nguồn sự thật duy nhất, mọi khung nhìn khác đều là hàm thuần túy của nó không?**

Bây giờ khả năng cao vấn đề của bạn không phải "AI không làm được", mà là "AI làm xong bạn không biết nó đã làm đến đâu". Câu trả lời của dự án này là: **hãy làm cho trạng thái có thể được khẳng định.**

**Hai, "pha là hàm, không phải hằng số" là một nguyên tắc phổ quát cho mặt nội dung.**

Trang hướng dẫn sản phẩm, kịch bản chốt chặn, quy trình onboarding của bạn, bất cứ chỗ nào viết cứng một con số hay một bước nào đó, đều nên đổi thành tính ra từ trạng thái thực tế. Thứ viết cứng sớm muộn cũng bị hiện thực vả mặt.

**Ba, mục "tôi đã tự kiểm thử cái gì" bản thân nó đáng giá hơn cả kỹ thuật.**

Chú ý ba thứ tôi dùng ở trên mà README không có: đối chiếu từng ảnh chụp màn hình, gặp khó CI xanh nhưng chạy local thì đỏ, và hai lỗi nhỏ có thật. **Một bài viết chỉ lặp lại README thì không có giá trị, một bài viết nói rõ "tôi đã tự chạy một lượt, kết quả ra sao, chỗ nào có bẫy" mới có giá trị.**

Tiện thể nói thêm, tác giả công khai trong `PROMPT.md` cách mình làm: Claude Opus 5.5 trong Claude Code, hai ngày làm xong từ số không, đồng thời công khai toàn bộ prompt để tái lập. **Đây là cách làm việc đáng học nhất của các dự án AI thời nay: mở cả prompt lẫn quy trình, để người khác tái lập trực tiếp.**

### Ba thứ đừng chép

**Một, đừng chép quy mô của nó.** Nó chỉ có 2.699 dòng mã, 3.5 MB, hai commit (một tác giả), đây là **rất nhỏ**. Đừng bị "572 sao" dọa, cũng đừng coi nó là "dự án lớn". Nó nhỏ, nên đọc hết được, nên chép được.

**Hai, đừng coi nó là "công cụ dựng 3D" để đi mua.** Nó không sinh mô hình, không làm vật liệu texture, không làm hoạt ảnh nhân vật. Nếu việc bạn cần là trưng bày sản phẩm 3D, dự án này không giúp được. **Giá trị của nó nằm ở "giải thích rõ một cơ chế", không nằm ở "làm ra 3D đẹp".**

**Ba, đừng trông chờ nó cho ra video một cú.** Quay phim là bước tùy chọn, cần Playwright + ffmpeg, cần viết tệp plan, một đoạn 44 giây chạy mất hơn 4 phút với phần mềm render. **Nó là công cụ "nâng chất lượng nội dung giải thích", không phải công cụ "nâng năng suất".**

### Nhắc thêm một cái bẫy

Dự án này **chỉ có 2 commit, 0 issue, tác giả phát triển một mình, lên mạng chưa đầy một tuần** (kho lưu trữ tạo ngày 25 tháng 11 năm 2026, lần đẩy cuối cùng cũng trong ngày đó).

Không phải nói nó không tốt, **mà là nó chưa được thời gian kiểm chứng.** 572 sao là gom được trong bốn ngày (giống chaojifeng 111 sao, tốc độ lan truyền của cộng đồng này đáng kinh ngạc).

**Bạn nên chép tư tưởng của nó, không nên phụ thuộc vào mã của nó.** Tư tưởng không lỗi thời, mã thì có.

---

## Bảy: Lời cuối

Điều khiến tôi khâm phục nhất ở dự án này không phải là "vẽ được động cơ bằng three.js", mà là **nó viết "giải thích đúng" thành thứ có thể kiểm tra**.

Một góc dẫn động quyết định tất cả, nên kéo thì chính xác. Ranh giới pha được tính ra, nên biểu đồ và lời dẫn không đánh nhau. Kiểm thử khẳng định sự thay đổi của trạng thái, nên hồi quy bị bắt. Ghi chép sự cố được đưa vào kho lưu trữ, nên người sau không phải dính lại lần nữa.

**Nó không hứa "làm ra cái gì cũng đúng", nó hứa "làm sai sẽ bị bắt".** Hai điều đó khác nhau trên phương diện thương mại nhiều hơn là khác nhau về kỹ thuật.

Quay lại góc nhìn của ông chủ:

> **Sản phẩm của bạn có được giải thích rõ hay không, phụ thuộc vào việc bạn có một "nguồn sự thật duy nhất" hay không.** Có, thì nó có thể được kéo, được chạy từng bước, được kiểm thử, và khi có lỗi thì định vị được chính xác bước nào hỏng. Không có, thì mọi video giải thích, demo sản phẩm, slide bán hàng của bạn đều chỉ là đoán.

Còn một động tác của tác giả mà có lẽ bạn cũng muốn chép: ông đặt song song trong kho lưu trữ hai dự án anh em cùng tác giả (`open-3d-skills` 547 sao, `cinematic-skill` 1127 sao), tạo thành một dòng sản phẩm "giải thích 3D". **Đào sâu một hướng đi được đến cùng, đáng giá hơn là làm đại để mọi thứ qua loa một lượt.**

---

**Địa chỉ dự án**: GitHub `Moh4696/inkworks-skill` (giấy phép MIT)

**Một câu cho ông chủ**: đừng vội mua công cụ 3D. Hãy nghĩ trước xem sản phẩm của bạn có một "nguồn sự thật duy nhất" hay không. Có thì chuyện giải thích là bài toán kỹ thuật; không có thì bổ sung cái đó trước, rồi hãy nói chuyện 3D.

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
