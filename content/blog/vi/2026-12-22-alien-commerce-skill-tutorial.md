---
title: "Hướng dẫn chi tiết cho người mới bắt đầu: Cài miễn phí một Skill bán hàng bằng người ngoài hành tinh, dùng cốt truyện 49 giây để bán hàng ngay trong câu chuyện"
date: "2026-12-22"
description: "Trên WeChat Channels (视频号) gần đây xuất hiện một hình thức bán hàng mới: một người ngoài hành tinh cãi nhau với một người Trái Đất, cãi qua cãi lại thì hàng đã bán xong. Bài viết này sắp xếp Skill alien-commerce do @EricBlock2100 công khai thành một hướng dẫn cho người chưa có kinh nghiệm: phân tích từng đoạn cấu trúc 6 phần của video mẫu 49 giây (sản phẩm mãi đến giây thứ 26, tức 53% thời lượng, mới xuất hiện), đưa ra bộ lọc chọn sản phẩm 5 tiêu chí, cách cài bằng một câu prompt, prompt ảnh ba góc nhìn nhân vật, mẫu kịch bản thoại 49 giây, tiền tố phong cách, quy trình tạo video bằng LibTV / Jimeng (即梦), tái sử dụng giọng nói, bộ ba việc khi dựng và đăng, cùng ba chỉ số để đánh giá lại, kèm ví dụ chạy thật với chổi phủi bụi tĩnh điện và góc nhìn của chủ doanh nghiệp về chi phí, thời điểm và rủi ro. Các con số doanh số và chi phí trong bài đều là tác giả tự công bố hoặc được thuật lại, chưa được kiểm chứng độc lập."
author: "瑞哥观势"
tags:
  - Bán hàng bằng AI
  - Video AI
  - Agent Skill
  - alien-commerce
  - WeChat Channels
  - Bán hàng bằng cốt truyện
  - Prompt
categories:
  - Công cụ AI
keywords:
  - "bán hàng bằng người ngoài hành tinh"
  - "alien-commerce"
  - "bán hàng bằng cốt truyện AI"
  - "bán hàng WeChat Channels"
  - "prompt video AI"
  - "LibTV"
  - "Jimeng"
  - "bộ lọc chọn sản phẩm"
source:
  original:
    name: "EricBlock2100（X）"
    url: "https://x.com/EricBlock2100/status/2132509568328401384"
---

# Hướng dẫn chi tiết cho người mới bắt đầu: Cài miễn phí một Skill bán hàng bằng người ngoài hành tinh, dùng cốt truyện 49 giây để bán hàng ngay trong câu chuyện

**Kết luận trước:** cốt lõi của kiểu bán hàng bằng người ngoài hành tinh không nằm ở người ngoài hành tinh, mà ở một công thức cốt truyện có cấu trúc cực kỳ gọn gàng: **mở đầu bằng xung đột → thu nhỏ để lộ ra chỗ bẩn (hai lần) → sản phẩm xuất hiện ở giữa kèm cảnh quay thực tế → đối chiếu bên trong → kết thúc bằng nhiều tình huống.** Sản phẩm chỉ xuất hiện sau khi người xem đã đồng ý rằng "cách làm cũ có vấn đề"; trong video mẫu là giây thứ 26, ở mốc 53% thời lượng. Bài viết này trình bày đầy đủ công thức, bộ lọc chọn sản phẩm, toàn bộ mẫu prompt và danh sách những lỗi dễ mắc, người mới hoàn toàn có thể làm theo để ra được video đầu tiên.

> Bài gốc: [bài dài trên X của @EricBlock2100 "零基础保姆级教程｜0 元装一个外星人带货 Skill：49 秒剧情，把货卖进故事里"](https://x.com/EricBlock2100/status/2132509568328401384) (15/12/2026). Bài này được sắp xếp và viết lại dựa trên bài gốc; các bước, prompt và cấu trúc đều khớp với bài gốc. Các prompt và mẫu kịch bản được giữ nguyên bằng tiếng Trung như bản gốc để có thể sao chép và dùng ngay.

---

## 1. Đây là gì: người ngoài hành tinh cãi nhau với người Trái Đất, cãi qua cãi lại thì bán được hàng

Gần đây trên WeChat Channels (视频号) xuất hiện một hình thức bán hàng mới: một người ngoài hành tinh cãi nhau với một người Trái Đất, cãi qua cãi lại thì hàng đã bán xong.

Ngày 14/12/2026, 理想de梁 @XLiang5699 đăng một bài và công khai toàn bộ prompt ([bài gốc](https://x.com/XLiang5699/status/2132443993099395094)). Theo lời anh ấy: làm video bằng AI không khó đến thế, chỉ cần mở LibTV hoặc Jimeng, từ văn bản ra ảnh, từ ảnh ra video, còn prompt video có thể nhờ GPT viết. Trong bài trước mà anh ấy trích dẫn có nói rằng một video hai phút đã bán được hơn 40.000 sản phẩm, doanh thu 850.000 nhân dân tệ. **Xin nói rõ trước: đây là lời tác giả tự công bố, dữ liệu hậu trường chưa được kiểm chứng độc lập, mọi người tự cân nhắc các con số.**

Nhưng bản thân cách làm là thật, và cấu trúc cực kỳ gọn gàng. Tác giả bài gốc đã tải video mẫu 49 giây đó về, chép lại từng khung hình, rồi tìm các hướng dẫn cùng loại trên mạng và các quy định tuân thủ của WeChat Channels, để làm thành một Skill: **alien-commerce (bán hàng bằng cốt truyện khoa học thường thức với người ngoài hành tinh)**.

**Trước hết hãy nói rõ học cái gì: học cấu trúc, không sao chép lớp vỏ.** Đừng bê nguyên người ngoài hành tinh màu tím và lời thoại gốc trong video mẫu. Những tài khoản làm nên chuyện sẽ đăng ký bản quyền cho nhân vật, đụng phải là rắc rối. Nhân vật tự thiết kế, lời thoại tự viết, còn công thức thì dùng chung được.

---

## 2. Phân tích video mẫu: 49 giây, 6 đoạn, sản phẩm mãi đến giây thứ 26 mới xuất hiện

Video mẫu bán một khối mút rửa bát màu tím, nhân vật là một sĩ quan vệ sinh ngoài hành tinh và một bà nội trợ Trái Đất. Số liệu thực đo: **49,27 giây, khung dọc 1080×1920.**

| Đoạn | Thời gian | Nội dung |
|---|---|---|
| ① Mở đầu bằng xung đột | 0–5 giây | Người ngoài hành tinh vỗ vào tay bà nội trợ để dừng lại, câu đầu tiên là câu phủ định |
| ② Thu nhỏ lần thứ nhất | 6–16 giây | Đi vào thế giới vi mô bên trong miếng cước thép, chỗ bẩn hiện rõ thành hình |
| ③ Thu nhỏ lần thứ hai | 17–25 giây | Bà nội trợ đổi sang miếng mút thường để cứu vãn, lại bị phủ định, lại vào thế giới vi mô |
| ④ Sản phẩm xuất hiện + demo thực tế | 26–35 giây | Người ngoài hành tinh giơ khối mút tím, chuyển sang cảnh quay thực tế cầm trên tay |
| ⑤ Đối chiếu cấu trúc ở cấp vi mô | 36–40 giây | Đi vào bên trong khối mút, nước chảy rửa sạch, đối chiếu với chỗ bẩn trước đó |
| ⑥ Kết thúc bằng nhiều tình huống | 41–49 giây | Bóp cho bật lại, so sánh nửa sạch nửa bẩn, lau các kẽ, rồi tung khối mút lên và dừng hình |

**① 0–5 giây, mở đầu bằng xung đột.** Bà nội trợ đang vất vả dùng miếng cước thép cọ đáy nồi cháy đen, người ngoài hành tinh đột ngột xuất hiện và vỗ vào tay bà để dừng lại. Câu thoại đầu tiên đã là câu phủ định: "Cọ cọ cọ, cách chị cọ nồi bao nhiêu năm nay sai hết rồi." Bà nội trợ lập tức phản bác: "Nhà nào cũng cọ như thế này, dựa vào đâu mà nói tôi sai?"

Câu phản bác này là linh hồn của cả video. Trong lòng người xem cũng đang nghĩ đúng câu đó, và người Trái Đất chính là người nói thay cho khán giả. **Cái móc câu không phải là giới thiệu sản phẩm, mà là phán rằng người xem đang làm sai.**

**② 6–16 giây, thu nhỏ lần thứ nhất.** Cận cảnh đôi tay đầy dầu mỡ và đáy nồi bị cào xước, sau đó hai người thu nhỏ lại, đi vào thế giới vi mô bên trong miếng cước thép: các kẽ giữa sợi kim loại kẹt đầy cặn dầu, lá rau, vụn cơm thừa, người ngoài hành tinh khều lên một cục bẩn, bà nội trợ bịt mũi miệng.

**③ 17–25 giây, thu nhỏ lần thứ hai.** Bà nội trợ đổi sang miếng mút thường để cứu vãn, người ngoài hành tinh lại phủ định lần nữa, rồi lại đi vào bên trong miếng mút: trong các lỗ là nước dầu đục ngầu nhỏ giọt và cặn bẩn mốc meo. Hai lần phủ định đẩy tình huống đến chỗ "hết cách rồi", nhờ vậy sản phẩm xuất hiện không bị đột ngột.

**④ 26–35 giây, sản phẩm xuất hiện kèm demo thực tế.** Bà nội trợ dang tay hỏi, người ngoài hành tinh giơ khối mút tím, ống kính chuyển sang cảnh quay thực tế: tay cầm khối mút lau đáy nồi cháy đen, vết bẩn bong ra từng mảng, xả nước xong thì sáng bóng. Lưu ý, **sản phẩm xuất hiện lần đầu ở giây thứ 26, tức 53% thời lượng.** Quá sớm thì thành quảng cáo, quá muộn thì người xem đã bỏ đi, vị trí này đã được tính toán.

**⑤ 36–40 giây, đối chiếu cấu trúc ở cấp vi mô.** Đi vào mạng lưới sợi lập thể bên trong khối mút, dòng nước cuốn trôi chất bẩn, mạng lưới trong suốt. Hai cảnh vi mô trước đó bẩn bao nhiêu thì cảnh này sạch bấy nhiêu, sự đối chiếu được đẩy lên tối đa.

**⑥ 41–49 giây, kết thúc bằng nhiều tình huống.** Bóp rồi thấy bật lại, so sánh nửa đã rửa sạch, dùng cạnh khối mút lau kẽ bếp và lưới lọc máy hút mùi, cuối cùng tung khối mút lên và dừng hình, kết lại bằng một câu "Mấy món đồ cũ kỹ trong nhà thật sự nên thay rồi." Không hô khẩu hiệu, không ép mua, lý do mua hàng để dành cho liên kết sản phẩm.

**Công thức trong một câu: mở đầu bằng xung đột → thu nhỏ để lộ ra chỗ bẩn (hai lần) → sản phẩm xuất hiện ở giữa kèm cảnh quay thực tế → đối chiếu bên trong → kết thúc bằng nhiều tình huống.**

Ba vai, mỗi vai lo một việc: **người ngoài hành tinh** tạo cảm giác uy tín và giữ chân người xem bằng sự tò mò, **người Trái Đất** hỏi thay khán giả những câu hỏi ngây ngô, **thế giới vi mô** đưa những nỗi đau không nhìn thấy lên màn hình.

---

## 3. Qua bộ lọc chọn sản phẩm trước: không phải món hàng nào cũng áp dụng được

Đây là phần tác giả bài gốc bổ sung thêm, cũng là chỗ dễ thất bại nhất. Cách làm với người ngoài hành tinh không phải vạn năng. Sản phẩm phải đồng thời thỏa mãn năm điều:

1. **Nỗi đau có thể quay bằng cách thu nhỏ.** Cấu trúc bên trong của công cụ cũ có thể biến thành thế giới vi mô: kẽ miếng cước thép, lỗ miếng mút, mảng bám răng, dầu trên da đầu, bụi trong lưới lọc. Không quay được thì đừng cố áp dụng.
2. **Có một "cách làm cũ" rõ ràng để đóng vai phản diện.** Xung đột đến từ sự so sánh cũ và mới, không có phản diện thì không có cốt truyện.
3. **Demo có thể kiểm chứng bằng cảnh quay thực tế.** Lau một cái là sạch, xả một cái là trong. Những công dụng chỉ được thổi phồng bằng lời thoại thì vừa không quay được vừa dễ vi phạm quy định.
4. **Giá thấp, dùng hằng ngày với tần suất cao.** Video mẫu bán món giá 18,9 nhân dân tệ. Vào dịp mua sắm cuối năm và các đợt khuyến mãi lớn, ưu tiên đồ vệ sinh gia dụng, nhà bếp, đồ lưu trữ và các sản phẩm chăm sóc cá nhân cơ bản.
5. **Tuyên bố công dụng có căn cứ.** Điểm bán hàng phải dựa được vào trang chi tiết sản phẩm, kết quả kiểm nghiệm hoặc sự thật về cấu trúc; những gì không dựa được thì hạ xuống thành mô tả trải nghiệm.

| Hạng | Nhóm sản phẩm | Ghi chú |
|---|---|---|
| Hạng A | Mút rửa, khăn ướt nhà bếp, bàn chải toilet silicon, chổi phủi bụi tĩnh điện, kem đánh răng, dầu gội, vệ sinh lưới lọc, viên giặt | Đối chiếu vi mô tự nhiên thành hình |
| Hạng C | Thuốc và thực phẩm chức năng bán theo công dụng, sản phẩm giảm cân hay tăng chiều cao, hàng giá cao cần cân nhắc kỹ, dịch vụ ảo không có demo vật thật | Đừng động vào |

**Suy ngược từ sản phẩm ra chủ đề:** bán X thì kể "người Trái Đất dùng cách cũ để làm Y là sai hết", dùng cảnh vi mô để lộ bên trong cách làm cũ, rồi đối chiếu với nguyên lý cấu trúc của X.

---

## 4. Cài bằng một câu prompt

Gửi câu dưới đây cho trợ lý AI của bạn (Muse hoặc các công cụ hỗ trợ Skill khác), nó sẽ tự cài:

```plaintext
分析并安装 https://github.com/gyc567/great-skill-center/tree/main/skills/alien-commerce
```

Cài xong sẽ có: bộ lọc chọn sản phẩm, hai bộ khung 49 giây và 2 phút, quy trình bảy bước, ma trận nhóm sản phẩm, danh sách kiểm tra tuân thủ và chất lượng, mẫu ảnh ba góc nhìn nhân vật, mẫu kịch bản thoại, mẫu prompt tạo từng đoạn, cùng một script kiểm tra. Viết xong kịch bản thì chạy kiểm tra trước khi tạo video, để khỏi tốn điểm vô ích.

**Không cài Skill cũng làm theo được, prompt của từng bước đều được dán bên dưới, sao chép là dùng được.**

---

## 5. Bước 1: Chốt nhân vật, chỉ làm một lần, dùng lại lâu dài

Mỗi nhân vật trong hai nhân vật làm một ảnh ba góc nhìn kèm cận cảnh khuôn mặt trên nền trắng. **Người ngoài hành tinh dùng hình tượng nguyên bản**, **người Trái Đất phải cùng chân dung với người mua mục tiêu**: bán đồ nhà bếp thì dùng bà nội trợ, bán đồ chăm sóc cá nhân thì dùng phụ nữ trẻ. Trang phục đừng quá hở, tránh bị từ chối khi tạo ảnh.

Phiên bản tác giả bài gốc thực tế tạo ra có da xanh xám, các đường phát sáng ở thái dương và đồng phục xám bạc, cố ý tránh kiểu màu tím của video mẫu.

Prompt cho người ngoài hành tinh, sao chép rồi sửa chi tiết:

```plaintext
原创女性人形外星生物角色设定图，灰蓝皮肤光滑无毛发，大眼睛，太阳穴有发光线条，身穿银灰色完整制服，三视图（正面全身、侧面全身、背面全身）加一张面部特写，白色背景，写实电影质感，比例匀称，表情平静，无文字，无水印
```

Người Trái Đất cũng làm tương tự, thay tuổi, kiểu tóc, trang phục cho khớp với chân dung người mua của bạn.

**Tạo xong thì khóa lại:** các đoạn sau đều tham chiếu đúng hai ảnh này, và xóa phần mô tả ngoại hình nhân vật trong prompt. Đây là lỗi mà các hướng dẫn công khai nhắc đi nhắc lại: mô tả ngoại hình xung đột với ảnh tham chiếu, mô hình không biết nên nghe theo cái nào.

---

## 6. Bước 2: Viết lời thoại trước, rồi mới viết hình ảnh

Ba quy tắc sắt cho lời thoại:

- Câu ngắn, khẩu ngữ, có qua có lại;
- Người ngoài hành tinh nói câu phủ định và câu giải thích nguyên lý, người Trái Đất nói câu phản bác và câu hỏi;
- Cấm giọng quảng cáo và các từ ngữ tuyệt đối hóa.

Thời lượng tính chính xác theo **4 chữ Hán là 1 giây**, tính trước rồi mới tạo, nếu không lời thoại và hình ảnh sẽ mãi không khớp.

Mẫu kịch bản 49 giây như sau, điền sản phẩm của bạn vào trong ngoặc vuông:

```plaintext
【00:00-00:06 冲突开场】
【画面】[场景]里地球人正用[旧工具一]费力[干活]，外星人突然出现一把拍停，两人面对面争执
【台词】外星人：[拟声词重复]！你这么多年[干活]的方法全是错的！地球人：都这样[干]的，凭什么说我错？

【00:06-00:17 旧工具一痛点】
【画面】特写[脏手/刮花表面]，两人缩小进入[旧工具一]内部微观世界，[脏东西具象化]，地球人捂住口鼻
【台词】外星人：看看你的[手/表面]就知道了。[旧工具一][缺点一]不说，[缺点二]根本解决不了，缝里全卡着[脏东西]。

【00:17-00:26 旧工具二痛点】
【画面】地球人换[旧工具二]，两人再次缩小进入其内部，[内部脏象]，地球人捏紧鼻子
【台词】地球人：那我换[旧工具二]总行了吧？外星人：[旧工具二]更糟，里面全成了藏污纳垢的脏窝。

【00:26-00:36 产品引入与演示】
【画面】地球人摊手发问，外星人举起[产品]，切入实拍手拿[产品]演示，[效果]后露出干净状态
【台词】地球人：那就没有别的办法了？外星人：换这个[产品]，它[结构原理卖点]，轻轻一[动作]就把[脏东西]整片带下来了。

【00:36-00:41 结构与易清洗】
【画面】实拍手持特写，两人进入[产品]内部微观世界，水流冲净，内部透亮
【台词】外星人：它是[结构]，冲一冲就透亮干净，不卡渣，干得特别快。

【00:41-00:50 多场景与总结】
【画面】半边对比，处理[死角一]和[死角二]，最后抛起[产品]定格
【台词】外星人：[死角]这些卫生死角全都能轻松处理，家里那些老家伙真该换了。
```

Tác giả bài gốc đã chạy thật mẫu này một lần với **chổi phủi bụi tĩnh điện** (bản tổng vệ sinh dịp cuối năm): phản diện là chổi lông gà và khăn khô, thế giới bẩn vi mô là những cục bụi bay lên rồi rơi lại trong sợi vải, cảnh vi mô của sản phẩm là tĩnh điện hút bụi thành cục, còn cảnh quay thực tế là lau rèm sáo một cái thì bụi gom thành cục. **50 giây, 190 chữ lời thoại, tốc độ trung bình 3,8 chữ mỗi giây, script kiểm tra đạt toàn bộ, vị trí sản phẩm xuất hiện là 52%.**

Nếu muốn làm bản dài 2 phút, bộ khung giữ nguyên, chèn hai ba lượt hỏi đáp giải thích khoa học thường thức vào giữa đoạn nỗi đau và đoạn sản phẩm, nói nguyên lý thật chứ không nói ngụy khoa học, và chia prompt tạo video thành từng đoạn 15 giây. Tài khoản ví dụ trong hướng dẫn công khai đi theo bản dài, doanh số gian hàng của họ cũng là do tác giả thuật lại, chưa kiểm chứng.

---

## 7. Bước 3: Tạo video, chọn một trong hai: LibTV hoặc Jimeng

Thêm tiền tố phong cách vào đầu prompt của mỗi đoạn thì hình ảnh mới có cảm giác quay phim thực tế như điện ảnh:

```plaintext
禁止背景音乐，禁止字幕，100%电影实拍原生画面，严禁任何3D或CG塑料感。使用ARRI Alexa 65摄影机搭配50mm电影定焦镜头，光圈f/1.8。极度写实的手持摄影风格，轻微自然晃动。竖屏9:16。地球人=@地球人三视图，外星人=@外星人三视图，产品=@产品图。
```

**Không để AI tự tạo phụ đề**, vì tỷ lệ sai chữ tiếng Trung quá cao; hãy thêm sau bằng tính năng nhận dạng giọng nói của Jianying (剪映).

**Hướng LibTV:** tạo canvas mới, đặt hai ảnh ba góc nhìn vào node ảnh, khoanh vùng và kéo dây để tạo node tạo video, dùng @ để gắn nhân vật, dán prompt từng đoạn. Độ phân giải thì thử sai ở 480p trước, chốt bản cuối rồi mới nâng lên. Hướng dẫn công khai nhắc hai cái bẫy: từ đoạn thứ hai trở đi chú ý chọn mô hình, mô hình giá cao mặc định làm điểm tụt rất nhanh; mỗi node đoạn mới thì liên kết @ sẽ bị mất, phải gắn lại.

**Hướng Jimeng:** dùng văn bản ra ảnh để chốt nhân vật, rồi tạo từng đoạn bằng ảnh ra video, dùng ảnh tham chiếu cộng từ mô tả cố định để khóa tính nhất quán.

**Tham khảo chi phí** (theo cách tính của tác giả hướng dẫn công khai, lấy giá hiện hành của nền tảng làm chuẩn): LibTV tốn khoảng 60 điểm cho một đoạn 15 giây, gói tháng 0,04 nhân dân tệ một điểm, tức một đoạn khoảng 2,4 tệ, 1 phút khoảng 9,6 tệ. Chi phí tạo một video 49 giây khoảng 8 tệ, chưa tính các lần thử sai tạo lại. So với thuê người dựng phim, chính cơ cấu chi phí này là lý do nó có thể đăng mỗi ngày.

**Giọng nói chỉ tách một lần:** đoạn đầu tiên tạo bằng mô hình có giọng tốt, dùng Jianying tách giọng người, cắt mỗi nhân vật một câu rồi xuất ra, tải lại vào công cụ tạo video để gắn. Sau đó mỗi đoạn cùng người cùng giọng, toàn bộ tài khoản thống nhất chất giọng.

**Sau khi tạo xong mỗi đoạn, lập tức trích khung hình để xem bốn thứ:** mặt bị lệch, tay dị dạng, sản phẩm biến dạng, chữ bị lỗi. Dính một lỗi thì chỉ tạo lại đoạn đó, đừng làm lại cả video.

---

## 8. Bước 4: Dựng, đăng và đánh giá lại

**Dựng:** ghép các đoạn theo thứ tự, cắt khoảng dừng ở cuối đoạn, nếu nói chậm thì tăng tốc 1,1 đến 1,2 lần, thêm phụ đề nhận dạng kèm bóng đổ, hạ nhỏ nhạc nền. Ảnh bìa dùng khung hình xung đột cộng ảnh sản phẩm lớn cộng một tiêu đề dạng phủ định, ví dụ "Cọ nồi bao nhiêu năm nay, sai hết rồi".

**Bộ ba việc khi đăng, không được bỏ việc nào:**

1. **Tích chọn khai báo nội dung do AI tạo, thêm nhãn AI vào hình ảnh.** 《人工智能生成合成内容标识办法》 (Biện pháp ghi nhãn nội dung tổng hợp do AI tạo) có hiệu lực từ ngày 1/9/2025, WeChat Channels yêu cầu nội dung do AI tạo và nội dung diễn xuất theo cốt truyện phải được ghi nhãn rõ ràng. Không tích thì bị hạn chế phân phối, lại còn vi phạm.
2. **Giá và quy cách khớp với liên kết sản phẩm.** Những gì video nói và những gì liên kết bán phải khớp nhau, không dùng cách nói không thể chứng minh.
3. **Từ ngữ về công dụng phải có căn cứ mới viết.** Sự thật về cấu trúc và hiệu quả quay thực tế thì viết được; tỷ lệ tẩy bẩn, tỷ lệ diệt khuẩn, làm trắng, chống rụng tóc cần căn cứ kiểm nghiệm; các loại nói chữa bệnh, trị dứt điểm thì tuyệt đối không viết. Không phóng đại hiệu quả demo, quay thực tế lau mấy lần thì đúng mấy lần.

**Đánh giá lại chỉ xem ba con số:** tỷ lệ giữ chân 3 giây để xem cái móc câu, tỷ lệ xem hết ở mốc 25 giây để xem đoạn vi mô có đủ gây tò mò không, tỷ lệ nhấp vào liên kết sản phẩm để xem demo có đủ đáng tin không. Rớt ở đoạn nỗi đau là cảnh vi mô chưa đủ bẩn, rớt ở đoạn sản phẩm là xuất hiện quá muộn hoặc demo giống quảng cáo.

---

## 9. Góc nhìn của chủ doanh nghiệp: việc này có đáng làm không?

**Đáng để kiểm chứng với chi phí nhỏ, không đáng để dốc toàn lực ngay từ đầu.**

Ba lý do:

1. **Cơ cấu chi phí hợp lý.** Một video 49 giây tốn chi phí tạo từ vài tệ đến hơn mười tệ, mỗi ngày một video, chi phí thử sai một tháng vài trăm tệ, ra được một video viral là hoàn vốn.
2. **Dịp mua sắm cuối năm là cửa sổ thời cơ.** Đồ vệ sinh gia dụng, đồ lưu trữ nhà bếp có nhu cầu mạnh nhất vào các đợt khuyến mãi lớn, còn cốt truyện người ngoài hành tinh vừa đúng là hình thức mới, nền tảng thường ưu ái lưu lượng cho hình thức mới.
3. **Tài sản dùng lại được.** Một khi nhân vật, giọng nói, cấu trúc đã được khóa, đổi sản phẩm chỉ là đổi thế giới vi mô và lời thoại, chi phí biên cực thấp.

Rủi ro cũng có ba:

1. **Con số doanh số chưa được kiểm chứng.** Đừng lập ngân sách theo con số 850.000 tệ, hãy ra quyết định dựa trên tỷ lệ nhấp liên kết sản phẩm của chính mình.
2. **Sự đồng nhất sẽ đến rất nhanh.** Khi nhiều người làm, thế giới vi mô và lời thoại phải liên tục đổi mới; sản xuất hàng loạt kiểu thay vỏ rồi đăng lên nhiều tài khoản sẽ bị đánh giá là chất lượng thấp.
3. **Ranh giới tuân thủ đang siết lại.** Nhãn AI và cách diễn đạt tuyên bố phải làm đúng ngay từ ngày đầu tiên.

**Đề xuất:** trước tiên dùng một sản phẩm hạng A để thực sự làm ra một video, đo tỷ lệ giữ chân 3 giây và lượt nhấp liên kết sản phẩm; dữ liệu vượt ngưỡng thì mới đăng mỗi ngày, không vượt thì đổi sản phẩm, đổi móc câu, đừng cố đấm ăn xôi.

---

## 10. Nguồn và ghi chú

- Nguyên mẫu cấu trúc đến từ bài đăng công khai và video mẫu của 理想de梁 @XLiang5699 (https://x.com/XLiang5699/status/2132443993099395094);
- Quy trình bản dài, tái sử dụng giọng nói và cách tính chi phí tham khảo hướng dẫn công khai 《外星人科普视频带货实操教程》 (https://haowenji.com/articles/x-2127999811144273920);
- Bộ lọc chọn sản phẩm, ma trận nhóm sản phẩm, script kiểm tra và ví dụ chổi phủi bụi tĩnh điện là phần tác giả bài gốc bổ sung;
- Mã nguồn Skill: https://github.com/gyc567/great-skill-center/tree/main/skills/alien-commerce
- Bài gốc: https://x.com/EricBlock2100/status/2132509568328401384
- Các con số doanh số và chi phí trong bài đều là tác giả tự công bố hoặc được thuật lại, chưa được kiểm chứng độc lập.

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
