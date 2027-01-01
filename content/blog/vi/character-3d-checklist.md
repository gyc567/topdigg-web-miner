---
title: "Một tranh nhân vật thành nhân vật 3D cử động được: qua 7 mục kiểm tra trước khi dựng mô hình"
date: "2027-01-01"
description: "Sau khi thật sự cài skill character-3d và render thử bằng Blender để kiểm chứng môi trường, đây là checklist 7 mục trước khi dựng mô hình: khóa ảnh mặt trước làm chuẩn, bổ sung ba góc nhìn, tỷ lệ trước chi tiết, so sánh từng bộ phận, kiểm tra xuyên mô hình, mô hình tĩnh đạt mới rigging."
author: "ERIC"
tags:
  - character-3d
  - Blender
  - dựng mô hình 3D
  - tranh nhân vật sang 3D
  - công cụ AI
  - rigging
categories:
  - Công cụ AI
  - Dựng mô hình 3D
---

![Một tranh nhân vật thành nhân vật 3D cử động được: checklist 7 mục trước khi dựng mô hình](/images/character-3d-checklist/cover.jpg)

Trước hết nói rõ tôi đã thử thực tế đến đâu để tránh hiểu lầm. Ngày 2027-01-01, tôi thật sự cài skill character-3d vào máy này, thật sự cài Blender và thật sự render một ảnh để kiểm chứng môi trường. Nhưng tranh nhân vật vẫn chưa đến tay tôi, nên **mô hình chưa được dựng, càng chưa gắn xương**. Bài này là hướng dẫn kèm phân tích thực tế: tôi đã kiểm chứng toolchain giúp bạn và sắp xếp lại workflow, bạn cầm checklist là có thể bắt tay làm. Hãy lưu checklist dùng ngay này trước:

**Checklist 7 mục trước khi biến tranh nhân vật thành 3D**

1. Khóa một ảnh mặt trước duy nhất làm chuẩn: chỉ một ảnh mặt trước là tiêu chuẩn cao nhất. Khuôn mặt, kiểu tóc, trang phục theo nó; khi các góc khác xung đột với nó thì sửa các ảnh khác, không sửa ảnh chuẩn.
2. Bổ sung ba góc nhìn và nhiều góc của đầu: mặt bên, mặt sau mà tranh gốc không vẽ đều là suy đoán. Liệt kê từng mục vào "bảng chi tiết suy đoán" và ghi rõ, không được giả vờ tranh gốc đã có.
3. Tỷ lệ và hình khối lớn trước, chi tiết sau: tỷ lệ đầu-thân, chiều rộng vai, chiều dài chân phải khớp đường nét tranh gốc trước. Hình khối lớn sai thì chi tiết làm tinh đến đâu cũng sai.
4. Mỗi bộ phận render nhiều góc để so sánh: mặt, lọn tóc, trang phục, giày từng bộ phận xuất ảnh render mặt trước/bên/sau, chồng đường cong của tranh gốc lên để so đường nét, lệch là sửa ngay.
5. Kiểm tra xuyên mô hình và cảm giác nhựa: quần áo có xuyên vào cơ thể, tóc có xuyên vào vai không; chất liệu có giống nhựa rẻ tiền không, cứu bằng độ nhám và lớp sáng tối.
6. Mô hình tĩnh chưa đạt thì không rigging: mô hình tư thế đứng được duyệt xong mới làm xương và rigging biểu cảm; đảo ngược thứ tự thì chi phí sửa lại tăng gấp đôi.
7. Sau rigging, qua demo nhỏ trước: chớp mắt, mỉm cười, vẫy tay, bộ ba này chạy thông rồi mới nói đến đi lại, nhảy múa và bàn giao FBX/GLB/VRM.

## Trước hết là thực tế: máy này đã chạy đến đâu

Không nói suông, đưa số trước. 122 file của repo character-3d đã cài vào máy, hash khớp từng file với upstream, quét bảo mật sạch: không có khóa hardcode, không rò rỉ dữ liệu, không script từ xa. Phân cấp cũng rõ: phương pháp và script dựng mô hình, sửa lại, rigging dùng trực tiếp được; công cụ lọn tóc HairMesh cần Blender 5.1 trở lên, plugin VRM, Hunyuan3D, mô hình nền có giấy phép cần xác nhận riêng, tôi ghi là chờ kích hoạt, không giả vờ đã mở.

Blender làm tôi kẹt một chỗ, đáng để bạn tránh: máy này ban đầu chưa cài Blender, nguồn tải chính thức trả thẳng 403 cho máy này. Cuối cùng tôi cài bản 5.3.1 qua mirror chính thức, hash file khớp giá trị kiểm tra chính thức, cài cách ly, không sửa hệ thống. Việc đầu tiên sau khi cài không phải dựng mô hình mà là kiểm tra khói (smoke test): dựng một cảnh ở chế độ không giao diện, renderer Cycles chạy CPU lấy mẫu thấp, 640×480, 16 mẫu, 13,08 giây ra ảnh. Ra được ảnh thì môi trường mới coi như thông.

Một sai lệch nói trước: render thời gian thực EEVEE không chạy được trên máy này, thiếu thư viện đồ họa, tiến trình thoát ngay. Vì vậy tuyến xem trước của tôi là Cycles CPU lấy mẫu thấp. Máy 4 nhân, 7GB RAM, không card đồ họa, render dự kiến chậm — điều này quyết định ảnh so sánh từng bộ phận sau này phải khống chế kích thước, xuất theo đợt, chứ không phải một ảnh chờ nửa tiếng. Máy bạn có GPU rời thì bỏ qua đoạn này.

## Phương pháp này thực ra giải quyết vấn đề gì

Nhiều người tưởng tranh nhân vật sang 3D là "tạo một chạm". Đọc xong sổ tay của skill này, phán đoán của tôi ngược lại: nó giải quyết "sau khi tạo thì kiểm duyệt và sửa thế nào". Trên thị trường không thiếu công cụ ảnh sang 3D một chạm, mô hình ra nhìn mặt trước giống, mặt bên sụp, mặt sau bịa, tóc bết thành một cục, quần áo xuyên vào cơ thể, đem gắn xương động vào là vỡ. character-3d định vị là đưa cho Agent một sổ tay hướng dẫn dựng mô hình kèm script, làm nhân vật phong cách anime **chỉnh sửa được** trong Blender — trọng tâm là ba chữ chỉnh sửa được: bộ phận tách riêng, tỷ lệ điều chỉnh được, chất liệu sửa được, cuối cùng gắn được xương và biểu cảm, xuất được FBX, GLB, VRM sang engine khác dùng.

Phương pháp luận của nó tôi tóm thành bốn câu. Thứ nhất, một ảnh mặt trước duy nhất làm chuẩn. Khi tranh gốc chỉ có một mặt trước, giữ chết ảnh đó, mặt bên và mặt sau bổ sung đều là suy đoán, ghi rõ, khi kiểm duyệt không được lấy ảnh suy đoán làm tiêu chuẩn để sửa mặt trước. Thứ hai, đường cong tranh gốc chồng lên mô hình xám. Dựng mô hình xám trước, chồng đường nét tranh gốc lên ảnh render để so, chỗ nào lồi chỗ nào lõm nhìn là thấy, không dựa vào cảm giác. Thứ ba, mô hình tĩnh chưa đạt không rigging. Mô hình đứng yên đã xấu, gắn xương chỉ động xấu hơn. Thứ tư, ảnh quan trọng trình bày kịp thời. Hoàn thành một bộ phận là render nhiều góc, thay vì làm xong hết mới phát hiện mặt sai.

Logic này cùng một quy tắc với cách tôi làm video: tư thế quan trọng duyệt khung tĩnh trước, khung tĩnh không đọc được thì động cũng không cứu nổi. Dựng mô hình cũng vậy.

![Từ tranh nhân vật đến mô hình xám rồi rigging: ba giai đoạn, mô hình tĩnh đạt mới vào xương](/images/character-3d-checklist/workflow.jpg)

## Làm theo: workflow đầy đủ tách cho bạn

Bước một, chuẩn bị tranh nhân vật. Ảnh mặt trước toàn thân là tốt nhất, có mặt bên mặt sau thì đưa kèm. Không có thì theo mục 2 của checklist bổ sung ba góc nhìn, chi tiết suy đoán lập bảng: tóc mặt sau thu thế nào, lưng áo có họa tiết không, gót giày cao bao nhiêu — những thứ tranh gốc không nói, ghi rõ là suy đoán, để chủ nhân vật xác nhận, đừng tự quyết.

Bước hai, dựng môi trường. Blender 5.1 trở lên, Python 3.10 trở lên. Cài xong chạy render kiểm tra khói trước, đừng đợi dựng một nửa mới phát hiện renderer không khởi động được. Nguồn chính thức không tải được thì qua mirror chính thức, kiểm tra hash, chỗ này tôi đã dẫm hố giúp bạn rồi.

Bước ba, tỷ lệ hình khối lớn cộng mô hình xám. Căn tỷ lệ đầu-thân, chiều rộng vai, vòng eo, chiều dài chân theo tranh gốc, giai đoạn mô hình xám chỉ nhìn đường nét không nhìn chất liệu. Chồng đường cong tranh gốc lên, đường nét lệch bao nhiêu sửa bấy nhiêu.

Bước bốn, dựng và kiểm duyệt từng bộ phận. Thứ tự đề xuất: mặt, kiểu tóc và lọn tóc, trang phục, phụ kiện và giày. Hoàn thành một bộ phận, render ba góc trước, bên, sau, so đường nét với tranh gốc, kiểm tra ba việc: tỷ lệ đúng không, có xuyên mô hình không, chất liệu có cảm giác nhựa không. Lọn tóc là chỗ dễ hỏng nhất, bết thành mũ bảo hiểm hay từng sợi rõ ràng, khác biệt nằm ở sự kiên nhẫn ở bước này.

![Kiểm duyệt từng bộ phận: kiểu tóc, mặt, trang phục, giày tách riêng kiểm tra tỷ lệ và xuyên mô hình](/images/character-3d-checklist/parts-check.jpg)

Bước năm, kiểm duyệt tĩnh. Render toàn thân tư thế đứng nhiều góc, đặt cạnh tranh gốc mà xem. Khuôn mặt, kiểu tóc, trang phục, đặc điểm nhân vật bốn thứ khớp mới sang bước tiếp. Không khớp thì quay lại sửa bộ phận, đừng trông chờ rigging và hoạt hình che xấu.

Bước sáu, rigging xương và biểu cảm. Gắn xong làm demo nhỏ trước: chớp mắt, mỉm cười, vẫy tay. Ba động tác lần lượt kiểm tra mí mắt, khóe miệng, khớp vai tay, chạy thông rồi mới làm động tác phức tạp. Cuối cùng xuất FBX, GLB hoặc VRM, bàn giao file dự án Blender đầy đủ, bộ phận và chất liệu đều chỉnh sửa được, không phải một cục lưới chết.

## Chi phí và điểm yếu, nói rõ với góc nhìn chủ doanh nghiệp

Chi phí của tuyến này không ở tiền, ở thời gian. Bản thân skill mã nguồn mở MPL-2.0, Blender miễn phí, chạy local không tốn một đồng tính toán. Nhưng so sánh render từng bộ phận là việc chậm: trên máy không GPU, mỗi ảnh xem trước đều phải chờ, bộ phận càng nhiều, góc càng nhiều, chờ càng lâu. Có GPU rời sẽ nhanh hơn một bậc độ lớn. Người muốn mô hình một chạm tự động hoàn toàn, bộ này không hợp; người muốn nhân vật dùng lâu dài, sửa được, gắn xương được, vào engine được, kỷ luật kiểm duyệt này chính là giá trị.

Thêm hai nhắc nhở trung thực. Một là giới hạn thông tin của một tranh nhân vật: mặt sau mãi là suy đoán, suy hợp lý đến đâu cũng không phải tranh gốc, khi bàn giao phải ghi rõ, trước khi dùng thương mại để bên giữ bản quyền xác nhận. Hai là phần gated tôi chưa kích hoạt: HairMesh, plugin VRM, Hunyuan3D những thứ này, đợi thật sự dựng mô hình dùng đến mục nào mới kiểm chứng từng mục, không thổi phồng trước.

## Một câu có thể bắt tay ngay

Muốn thử, ném câu này cho Agent của bạn, nó sẽ tự kiểm toán, cài đặt, cấu hình môi trường:

```
Phân tích và cài đặt https://github.com/CheshireMew/character-3d
```

Cài xong kiểm chứng hai việc: chạy một lần render kiểm tra khói Blender xác nhận môi trường thông; gửi tranh nhân vật cho nó, để nó khóa ảnh mặt trước làm chuẩn, bổ sung ba góc nhìn, liệt kê bảng chi tiết suy đoán cho bạn xác nhận, rồi mới dựng mô hình. Lưu checklist 7 mục ở đầu, trước khi dựng mô hình tick từng mục, tránh được nhiều đường vòng sửa lại.

Đây là bài đầu tiên trong series "tranh nhân vật sang 3D thực tế" của tôi: toolchain đã kiểm chứng thông. Tập sau tranh nhân vật đến nơi, tôi sẽ dựng thật, đăng ảnh so sánh render từng bộ phận và quá trình sửa lại, sổ giờ công cũng tính cho bạn xem.

Bài gốc đăng trên X: https://x.com/i/article/2138767673924239361
