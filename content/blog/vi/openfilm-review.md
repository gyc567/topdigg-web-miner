---
title: "Đánh giá OpenFilm: Render đoạn mẫu 6 giây trong 28 giây, kèm checklist 7 mục trước khi bắt đầu"
date: "2027-01-01"
description: "OpenFilm không phải mô hình tạo video, mà là trình biên tập và định dạng dự án cho phép AI và con người cùng chỉnh sửa một dự án. Tôi đã kiểm tra phiên bản cố định 0.6.1 ở máy local, render đoạn mẫu 6 giây, kèm checklist 7 mục và mẫu dự án tối thiểu."
author: "ERIC"
tags:
  - OpenFilm
  - Sản xuất video AI
  - Hoạt hình bằng code
  - Công cụ mã nguồn mở
categories:
  - Công cụ AI
  - Sản xuất video
---

![](/images/openfilm-review/cover.jpg)

Báo cáo kết quả kiểm tra trước, không vòng vo. Ngày 2027-01-01, tôi đã thực sự cài OpenFilm vào máy này (npm, cố định phiên bản 0.6.1, cài xong trong 50 giây), thực sự viết một dự án tối thiểu, và thực sự render ra một file MP4 dài 6 giây, 1920×1080, 30 khung hình/giây: thời gian render là 28 giây, trên một máy không có GPU, hoàn toàn do CPU vẽ. Tuyến local miễn phí từ đầu đến cuối và không cần bất kỳ API Key nào.

Bài viết này cho bạn ba thứ có thể sao chép dùng ngay: checklist 7 mục trước khi bắt đầu, cấu trúc file đầy đủ của dự án tối thiểu, và những cái bẫy tôi đã gặp khi kiểm tra. Hãy chụp màn hình lưu checklist trước:

**Checklist 7 mục trước khi bắt đầu với OpenFilm**

1. Trước hết hãy phân biệt nó là gì: không phải mô hình tạo video, mà là "Agent + trình biên tập + định dạng dự án". Khung hình do code vẽ, không phải do mô hình quay xổ số.
2. Cài đặt cố định phiên bản: nhà phát triển khuyến nghị dùng npx lấy bản mới nhất; lời khuyên của tôi là cố định đúng số phiên bản, kiểm toán trước khi nâng cấp, đừng để công cụ tự cập nhật chính nó.
3. Một bộ phim chỉ là một thư mục: film.html là dòng thời gian, mỗi cảnh là một trang web, tài nguyên đặt trong assets/. Dự án có thể đưa vào Git, sao chép và sao lưu.
4. Trang cảnh chỉ tuân theo một quy tắc: khung hình chỉ phụ thuộc vào thời gian t. Cùng một giây luôn vẽ ra cùng một khung hình, không tự phát hoạt hình, không dùng số ngẫu nhiên để lấp liếm.
5. Sửa xong kiểm tra trước rồi mới render: chạy kiểm tra định dạng trước, đạt rồi mới render. Kiểm tra chỉ mất 0,8 giây; render sai một khung hình rồi làm lại tốn đến hàng phút.
6. Đừng bật các trình kết nối vội: nó kèm thư mục khoảng 191 plugin, fal, ElevenLabs, Doubao đều cần Key và tốn phí. Tuyến local không cần đến, cứ để tắt.
7. Không được ghi đè phần con người đã sửa: dòng thời gian được chỉnh trong trình biên tập nằm trong overrides. Trước khi sửa file, Agent phải đọc phiên bản hiện tại và chỉ sửa phần mình cần sửa.

## Nó thực sự giải quyết vấn đề gì?

Người làm video AI đều hiểu nỗi đau này: với đoạn phim do Agent tạo ra, bạn muốn đổi vị trí phụ đề hay dịch nhịp nửa giây, hoặc phải tạo lại toàn bộ (quay xổ số lại, kết quả còn khác), hoặc vào phần mềm dựng phim ghép lại từ đầu. Tạo và biên tập là hai hệ thống, ở giữa nối cứng bằng file xuất ra.

Ý tưởng của OpenFilm là phá bỏ bức tường đó. Một bộ phim là một thư mục: film.html viết dòng thời gian — rãnh nào đặt đoạn nào, bắt đầu từ giây thứ mấy, cắt đoạn nào; mỗi cảnh là một trang web, trong code có hàm frame(t), truyền vào giây thứ mấy thì vẽ ra khung hình của giây đó. AI sửa code, con người mở trình biên tập Studio kéo dòng thời gian, cả hai cùng sửa một bộ file. Các điều chỉnh con người làm trong trình biên tập được ghi vào overrides, không bị vòng sửa tiếp theo của AI cuốn trôi.

Điều này không trùng với các công cụ tôi từng kiểm tra. HyperFrames là bộ render hiệu ứng động, giải quyết "code thành MP4"; loại như explainer-video là dây chuyền sản xuất, giải quyết "một chạm thành phim"; OpenFilm giải quyết "người và máy cùng sửa một dự án". Nói theo góc nhìn của ông chủ: thứ nó bán không phải khả năng tạo nội dung, mà là chi phí sửa chữa. Phim sửa mười lần, lần thứ mười vẫn là bộ phim đó, không cần quay xổ số lại.

![Người và AI cùng sửa một bộ file](/images/openfilm-review/img1.jpg)

## Tôi đã kiểm tra những gì, số liệu đều ở đây

Cài đặt: npm cố định phiên bản 0.6.1, cài cách ly với --ignore-scripts, 50 giây, dung lượng sau cài 293MB. Có một cái bẫy nói trước: phiên bản ghi trong kho mã là 0.6.4, nhưng bản mới nhất trên npm chỉ phát hành đến 0.6.1, cài theo số phiên bản trong kho mã sẽ báo lỗi ngay. Trước khi cố định phiên bản, hãy kiểm tra registry thực tế có gì.

Một lệnh kiểm tra môi trường nói rõ tất cả: Node v24.22.1, ffmpeg 9.1 đều có, trình duyệt là Chromium nhưng không có GPU, dùng render phần mềm SwiftShader, chính nó đã cảnh báo "không có chip đồ họa, xem và render đều chậm". Cảnh báo này là thật, thời gian render phía sau là bằng chứng.

Dự án mẫu tôi chỉ viết hai file. film.html hơn mười dòng: khai báo khung vẽ 1920×1080, một rãnh đặt một trang cảnh, cắt từ 0 đến 6 giây. Trong trang cảnh, frame(t) làm ba việc: tiêu đề mờ dần hiện lên và nổi lên trong 1,2 giây, phụ đề xuất hiện sau 0,8 giây, một chấm xanh huỳnh quang quay quanh quỹ đạo elip. Tất cả đều tính từ t, không bộ đếm thời gian, không vòng lặp hoạt hình.

Kiểm tra định dạng đạt trong 0,8 giây. Render 180 khung hình mất 28 giây, trung bình mỗi khung 0,16 giây. Thành phẩm đã kiểm tra bằng ffprobe: h264, 1920×1080, 30 khung hình/giây, đúng 6.000 giây, trích khung kiểm tra bằng mắt thấy vị trí tiêu đề và chấm tròn đều đúng. Máy không GPU với tốc độ này, làm phim 60 giây render khoảng 5 phút, chấp nhận được; có GPU rời sẽ nhanh hơn nhiều (câu này là suy đoán, tôi chưa kiểm tra).

Mặt bảo mật tôi cũng đã kiểm tra: bản cài đặt đã quét, không có khóa bí mật hardcode, không thực thi script từ xa qua ống dẫn, các lệnh gọi tiến trình con chỉ là việc bình thường gọi ffmpeg và trình duyệt. Khi khởi động nó kiểm tra một lần phiên bản mới nhất trên npm, thất bại thì im lặng — dự án nhạy cảm cứ ngắt mạng mà chạy. Trình kết nối, xuất bản, chia sẻ cộng đồng, kéo skill từ xa tôi đều để tắt không bật, lần đầu dùng thật sẽ xác nhận từng mục về chi phí và đường ra của dữ liệu.

![Đoạn mẫu 6 giây render trong 28 giây](/images/openfilm-review/img2.jpg)

## Dự án tối thiểu, bản sao chép nguyên mẫu

Muốn tự thử, file viết như sau. Trước hết tạo thư mục, rồi film.html:

```html
<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1920, height=1080">
</head>
<body>
<section>
<iframe src="title.html#t=0,6"></iframe>
</section>
</body>
</html>
```

section là rãnh, iframe là đoạn phim, #t=0,6 là số giây cắt. Khung xương của trang cảnh title.html:

```html
<script type="module">
window.film = {
  duration: 6,
  frame(t) {
    // Chỉ dùng t để tính khung hình: vị trí, độ trong suốt, màu sắc đều là hàm của t
  }
};
</script>
```

Sau đó hai lệnh: trước hết `openfilm film look --check` kiểm tra định dạng, rồi `openfilm film render --fps 30` xuất phim, MP4 sẽ nằm trong thư mục dự án. Muốn xem giây nào đó trông ra sao, `openfilm film look` kèm số giây sẽ xuất trực tiếp ảnh khung hình, không cần render toàn bộ.

Vài kinh nghiệm từ kiểm tra thực tế: một là mỗi cảnh một trang, đừng nhồi năm màn kịch vào một trang, tách ra mới cắt tỉa thay thế riêng được; hai là âm thanh không vào trang cảnh, lồng tiếng và nhạc đều là đoạn audio trong film.html, vị trí căn theo điểm bắt đầu của cảnh; ba là video dọc không cần làm lại dự án, tạo một dòng thời gian 9:16 đặt cạnh bản ngang, dùng chung tài nguyên.

## Chi phí và điểm yếu, nói rõ theo góc nhìn ông chủ

Bài toán tiền rất dễ tính: mã nguồn mở MIT, tuyến local 0 đồng, không cần Key. Chi phí nằm ở máy móc và thời gian: không GPU render chậm, hình ảnh phức tạp (3D, hạt) chi phí mỗi khung tăng lên, phim 60 giây có thể từ 5 phút thành nửa tiếng, đây là tôi suy ra từ thời gian mỗi khung, chưa kiểm tra cảnh phức tạp. Lần chạy đầu tiên phải tải khoảng 100MB Chromium, máy tôi đã có bộ nhớ đệm nên không kích hoạt, máy mới hãy dự trù lần tải này.

Điểm yếu cũng nói thẳng. Thứ nhất, nó không tạo tài nguyên: khung hình hoặc do code vẽ, hoặc bạn nạp ảnh và video vào. Muốn cảnh do AI tạo, phải bật trình kết nối nối fal, Doubao, đó là tuyến trả phí, lần này tôi không bật cũng không kiểm tra. Thứ hai, trình biên tập Studio tôi chưa kiểm tra — máy này không có giao diện đồ họa, việc người và máy cùng sửa tôi chỉ xác minh được ở tầng file, cảm giác dùng trình biên tập ra sao, đợi tôi chạy trên Mac rồi báo. Thứ ba, phiên bản còn sớm, 0.6.x, chuyện số phiên bản kho mã và npm không khớp sẽ còn xảy ra, cố định phiên bản là thói quen giữ mạng.

Phù hợp với ai: làm hoạt hình bằng code, phim ngắn trực quan hóa dữ liệu, demo sản phẩm, phim của đội nhóm cần sửa đi sửa lại. Không phù hợp với ai: người muốn một câu nói tạo ra video người thật, đó là việc của mô hình tạo nội dung, đừng ép nó vào.

## Một câu có thể bắt tay làm ngay

Ném câu này cho Agent của bạn, nó sẽ tự kiểm toán, cài cố định phiên bản, chạy đoạn mẫu xác minh:

> Phân tích và cài đặt https://github.com/openfilm/openfilm

Cài xong trước hết làm hai việc: chạy `openfilm doctor` xem nó báo thiếu gì; theo dự án tối thiểu ở trên render một đoạn mẫu 6 giây và bấm giờ. Cả hai đều đạt, rồi mới chuyển các trang cảnh thật của bạn vào. Chụp màn hình lưu checklist 7 mục ở đầu bài, trước khi bắt đầu đánh dấu từng mục.

Đây là loạt bài "kiểm tra thực tế công cụ video AI" của tôi: tập trước kiểm tra hoạt hình bằng code, tập này OpenFilm bổ sung phần người và máy cùng sửa. Tập sau tôi dự định mở trình biên tập Studio trên Mac thực sự sửa một đoạn phim, xác minh overrides rốt cuộc có mất hay không, sửa xong sẽ đăng quá trình lên.

Bài gốc đăng trên X: https://x.com/i/article/2138768173662978048
