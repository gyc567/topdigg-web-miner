---
title: 'Lớp thực thi của dựng mô hình 3D bị AI nuốt hết, chỉ còn lại kiểm nghiệm'
date: "2026-12-23"
description: 'Bob là một công cụ dựng mô hình và kết xuất 3D được thiết kế cho AI agent: một tệp nhị phân tĩnh 1.16MB, không phụ thuộc, dựng mô hình trong vài mili giây, 5 ngày sau khi ra mắt đã gom được 3284 sao. Thứ đáng giá không phải là tốc độ, mà là cách nó biến «hình học này có đúng không» thành một biên nhận mà agent đọc hiểu được. Bài viết này đi từ mã nguồn, phương pháp benchmark và các giới hạn đã biết, để phân tích việc lớp thực thi của dựng mô hình 3D bị agent nuốt hết, cũng như chủ doanh nghiệp nên dùng nó ở ô nào.'
author: "ERIC"
tags:
  - Bob
  - AI Agent
  - Mô hình 3D
  - Mã nguồn mở
  - Rattle
  - Blender
  - AI thân thể
categories:
  - Phân tích chuyên sâu
  - AI Agent
  - Mã nguồn mở
  - Mô hình 3D
keywords:
  - Bob 3D Engine
  - AI Agent 3D Modeling
  - Rattle Language
  - Sculta
  - Blender Alternative
  - Watertight Mesh
  - Procedural Modeling
  - CPU Path Tracer
---

# Lớp thực thi của dựng mô hình 3D bị AI nuốt hết, chỉ còn lại kiểm nghiệm

## Kết luận trước

Lớp thực thi của món kỹ năng chuyên môn «dựng mô hình 3D» đang được AI tiếp quản. Đã có một mẫu mã nguồn mở nặng 1.16MB: Bob, một công cụ dựng mô hình và kết xuất được thiết kế riêng cho AI agent, 5 ngày sau khi ra mắt đã gom được 3284 sao, còn thời gian dựng mô hình chỉ mất vài mili giây.

Nhưng nó không phải là bản thay thế cho Blender: chỉ chạy native trên x86-64 Linux và không đọc được tệp .blend.

Điều thực sự đáng để chủ doanh nghiệp học theo là thiết kế thứ hai: biến «hình học này rốt cuộc có đúng không» thành một biên nhận mà agent đọc hiểu được.

## Một: Nó thực sự đã làm gì

Bob được viết bằng một ngôn ngữ tên là Rattle, lõi là phép toán boolean CSG (cây BSP) kết hợp hàn đỉnh và vá đường seam hình chữ T, mục tiêu là để kết quả luôn là manifold kín.

**Số liệu đo thực tế (benchmark đi kèm kho mã, bob 1.1.1 / sculta 0.4.8-dev / Blender 4.0.2, 2026-12-22, máy 4 nhân dùng chung)**

| Chỉ số | Bob | Sculta | Blender |
| --- | --- | --- | --- |
| Toàn bộ quy trình (khởi động, dựng mô hình, lưu GLB) | 3.36 ms | 6.16 ms | 644 ms (chậm hơn 192 lần) |
| Chỉ tính bước dựng mô hình | 1.13 ms | 2.66 ms (chậm hơn 2.4 lần) | 30.0 ms (chậm hơn 27 lần) |
| Bộ nhớ đỉnh | 1.93 MB | 5.88 MB | 219 MB (113 lần) |
| Khởi động lạnh | 1.11 ms | 1.86 ms | 424 ms |
| Kích thước tệp thực thi | 1.16 MB | 4.06 MB | 149 MB, cộng thêm 467 MB thư viện động |
| Quy mô mã nguồn | 70 từ | 70 từ | 719 từ (gồm cả phần mã phụ trợ nó cần) |
| Thể khép kín | 32/32 | 32/32 | 32/32 |

**Những con số này phải tính cả phần hao hụt, và chính đội ngũ phát triển cũng nói rõ**: máy thì dùng chung nên thời gian tuyệt đối có nhiễu; đây là bộ linh kiện kiểm thử riêng của Bob, nhỏ và nhanh, thời gian khởi động của Blender chiếm phần lớn con số của nó; trên 31 chi tiết, chậm trung bình 192 lần, nhanh nhất là 403 lần, nhưng có một món (chess_pawn) mà Bob còn dựng mô hình chậm hơn Blender; tỷ lệ khớp khối lượng là Blender 29/32, Sculta 31/32.

Vì vậy, cách nói chính xác là: trên cùng loại chi tiết nhỏ, Bob đã nén thời gian «dựng mô hình» xuống mức mili giây, tiện thể cắt luôn chi phí cố định cho bước khởi động kết xuất. Nó không làm Blender chạy nhanh hơn, mà làm cho việc «dựng mô hình trước, rồi mới quyết định có kết xuất hay không» gần như không tốn kém gì.

## Hai: Thiết kế thực sự đáng giá: biên nhận kiểm nghiệm cho agent

Sau mỗi khi dựng xong một chi tiết, Bob trả về một dòng kết quả mà máy đọc được:

```
- plate: F=196 WT=ok g=1 vol=2.886 bbox=[-2,-1,-0.2]..[2,1,0.2]
```

F là số mặt, WT là có khép kín hay không, g là genus của hình học (ly có quai là 1), vol là thể tích, bbox là kích thước. Nếu có lỗ hổng, nó báo ra số cạnh biên, số cạnh không đơn vị và tọa độ của lỗ hở đầu tiên; nó còn gọi tên cảnh báo: «hai chi tiết gần như chạm vào nhau, khe hở 0.0055, dùng add() để nối lại hoặc dời ra xa».

Vì sao điều này đáng giá: AI viết code thì tự sửa được lỗi của mình, nhưng lỗi phổ biến nhất khi AI làm hình học chính là «hở ra một chút không khép kín» và «hai chi tiết áp vào nhau nhưng chưa thực sự nối được». Hai lỗi này nhìn ảnh kết xuất bằng mắt thì không bao giờ phát hiện được, còn máy thì phán đoán được. Bob hàn tiêu chí vào trong engine, agent đọc xong biên nhận thì tự sửa, tự chạy lại một vòng, khép thành một vòng lặp.

Những tiêu chí này cũng không phải nghĩ ra theo cảm tính. Hàm lõi của Bob đi kèm **hợp đồng**, được trình biên dịch **chứng minh** đúng ngay lúc build: thư mục kernel trong kho mã có bản chứng minh đầy đủ; ý tưởng của phép kiểm tra is_closed là sắp xếp các cạnh tam giác rồi đòi khóa tăng nghiêm ngặt và không trùng lặp, sau đó xác nhận mỗi cạnh đều có một cạnh đối hướng, cặp đôi khớp nghĩa là khép kín, `bazel build //kernel` có mã thoát là 0.

Tác giả đồng thời viết thẳng vào README một câu: mới chỉ phần kernel là có chứng minh, các phần mã còn lại trong src thì chưa. Câu này đáng giá hơn bất kỳ lời quảng cáo nào, vì nó cho bạn biết ranh giới tin được nằm ở đâu.

## Ba: Điều này có nghĩa là gì với chủ doanh nghiệp

**Một, cơ cấu chi phí sụp xuống, mảng kinh doanh biến thể lần đầu tiên mới tính ra lời.** Trước đây, «một sản phẩm ra 20 biến thể màu và kích thước» đòi phải lên lịch trình, đi tìm nhà thầu ngoài; giờ viết 20 đoạn script là xong, ở chế độ hàng loạt của MCP, 20 biến thể tiết kiệm khoảng 70% token so với 20 lần gọi riêng lẻ. Ảnh sản phẩm thương mại điện tử, biến thể bao bì, mẫu in 3D, nguyên mẫu game, tài sản huấn luyện cho AI thân thể — tất cả rơi vào cùng một ô.

Nên câu hỏi của bạn không phải là «có nên dùng 3D AI không», mà là «mắt xích nào của tôi dày đặc hình học và nhiều biến thể».

**Hai, thứ khan hiếm chuyển từ «biết dùng Blender» sang «biết kiểm nghiệm».** Sau khi lớp thực thi giao hết cho agent, giá trị của đội ngũ chuyển sang: đặt tiêu chuẩn (thế nào mới coi là đạt), đọc biên nhận (WT, g, vol phải hiểu thế nào), và cân đo (biến thể này có đáng kết xuất hay không). Không biết viết code không sao; không biết kiểm nghiệm thì mới bị agent lừa.

**Ba, đây không phải việc riêng của ngành 3D.** Bob đặt ra cấu trúc chung mà mọi phần mềm chuyên ngành đều có: một lĩnh vực có thể viết kịch bản, cộng thêm một giao diện tiêu chí để AI đọc. Ai làm ra giao diện tiêu chí trước thì người đó giao lớp thực thi đi trước. CAD, EDA, pháp lý, tài chính — kịch bản đều giống nhau.

## Bốn: Hướng dẫn: chạy được trong một ngày (kèm kiểm nghiệm)

**Môi trường**: Thuận nhất là Linux x86-64, một tệp nhị phân tĩnh 1,163,344 byte, không thư viện động, không tệp dữ liệu; bộ nhớ đỉnh khi dựng mô hình trung bình khoảng 1.99 MB. macOS và Windows thì chạy bản Linux qua Docker hoặc WSL; Apple Silicon bắt buộc phải tắt Rosetta trong Docker, nếu không phần vát mép sẽ tính sai và phần khoét lỗ sẽ treo.

**Cài đặt**

```sh
curl -fsSL https://raw.githubusercontent.com/bndrwe/bob/main/tools/install.sh | sh
```

Cũng có thể tải trực tiếp tệp nhị phân bản release rồi kiểm tra:

```sh
curl -LO https://github.com/bndrwe/bob/releases/latest/download/bob-linux-x86_64
curl -LO https://github.com/bndrwe/bob/releases/latest/download/SHA256SUMS
sha256sum -c SHA256SUMS && chmod +x bob-linux-x86_64
```

**Ví dụ tối thiểu** (cách viết trong spec chính thức, lưu thành table.pipe)

```
_leg = cyl(0.03, 0.72, z0=0)
table = box(1.2, 0.8, 0.04, z0=0.7) | bevel(vertical, 0.05, segs=6)
  | add(_leg, at=[(x,y,0) for x in (-0.5,0.5) for y in (-0.3,0.3)]) | mat("walnut")
light("area", at=(-2,-3,4), look=(0,0,0), power=600, size=1)
camera((2,-2.5,1.8), (0,0,0.4), fov=35)
```

**Kiểm nghiệm**: `bob eval table.pipe` trả về từng dòng F, WT, g, vol, bbox cho từng chi tiết, có lỗi thì gọi tên luôn.

**Xuất ảnh và xuất mô hình**: `bob eval table.pipe --render table.png --out table.glb`; `--preview` chỉ kiểm tra mà không kết xuất; `--scene` xuất toàn bộ chi tiết chứ không chỉ chi tiết cuối cùng.

**Kết nối vào Claude Code hoặc Cursor**

```sh
claude mcp add -s user bob -- python3 ~/.local/bin/bob-mcp.py
```

**Những điểm cần lưu ý mà FAQ chính thức đã nêu**: cyl(1,2) có z trải từ -1 đến 1 chứ không phải 0 đến 2; lưỡi cắt bắt buộc phải xuyên qua, nếu không sẽ còn sót lại một lớp vỏ; hai khối chỉ tiếp xúc dọc một cạnh thì không tính là khép kín, phải chồng lấn thật sự; khoang rỗng phải khoét sau khi đã gắn quai; một chi tiết chỉ có một vật liệu, thêm bản b vào sẽ làm mất vật liệu, nếu khác màu hãy tách thành hai chi tiết rồi mới xuất; không đọc được .blend, GLB, 3MF, STEP; GLB không kèm UV, nếu cần thì chạy tools/glb_uv.py để bổ sung.

## Năm: Những điểm cần lưu ý

• Mới chỉ 5 ngày tuổi. Kho mã được tạo ngày 2026-12-18, với 988 lần commit, release mới nhất là v1.1.1. Một tác giả đứng sau 663 commit; người thứ hai là một tài khoản AI tên claude, với 142 commit.

• Chỉ hỗ trợ native x86-64 Linux. Bản Metal cho Apple Silicon được chính dự án ghi chú là chưa được xác minh.

• Benchmark dùng các chi tiết nhỏ của chính nhóm và một máy dùng chung, nên thời gian khởi động của Blender chiếm phần lớn các con số. Riêng bước dựng mô hình, hệ số nhanh hơn chỉ hơn 20 lần.

• Chứng minh hình thức chỉ bao phủ phần lõi, phần mã nguồn còn lại thì không có.

• Kết xuất là dò tia theo đường trên CPU, một khung hình tĩnh 1280×720 mất từ vài giây đến vài phút, trần một ảnh là 8192×4096.

## Tổng kết

Lớp thực thi của dựng mô hình 3D đã bị AI nuốt hết, và một mẫu mã nguồn mở nặng 1.16MB đã nằm ngay trước mắt bạn. 5 ngày 3284 sao, cho thấy thị trường đang rất khan hiếm.

Nhưng thứ thực sự có giá trị là nó đã biến «hình học này có đúng không» thành thứ mà máy kiểm được và agent đọc được. Bạn có thể mang nguyên cách này về áp dụng cho công việc của mình: trước khi giao lớp thực thi cho AI, hãy biến tiêu chuẩn kiểm nghiệm thành một biên nhận mà máy đọc được.

Hỏi bạn một câu: nếu ngày mai đội của bạn bắt đầu dùng agent để đưa ra phương án, tiêu chuẩn kiểm nghiệm của bạn có viết ra được ngay lúc này không? Chỉ khi viết được thì bạn mới dám buông tay; không viết được thì agent càng chăm chỉ, sai càng nhiều.

Cụ thể hơn: trong công việc của bạn, khâu nào là «hình học dày đặc và biến thể nhiều»? Chi phí của khâu đó, ngay hôm nay bạn đã có thể tính lại.

*Bài viết này được biên soạn dựa trên mã nguồn, tệp benchmark chính thức và FAQ chính thức của kho mã nguồn mở Bob (2026-12-22 v1.1.1). Bản dịch tiếng Trung của tài liệu đi kèm kho mã cũng đã được đồng bộ xuất bản trên kho mã của trang này.*
