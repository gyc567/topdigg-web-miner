---
title: "Hướng dẫn cho người mới: Cài miễn phí Skill tạo chuyển động cơ thể — 200 preset + checklist 6 bước xuất BVH"
date: "2027-01-02"
description: "Không cần motion capture hay mô hình video: Ajian Motion tạo animation khung xương có thể chỉnh sửa bằng bộ điều khiển code — 200 preset, tái tạo từ key pose, xuất JSON/BVH. Checklist 6 bước và lưu ý giấy phép. Đã đọc repo và test local thật: xuống cầu thang 379 frame/6,30 giây/51 khớp, xuất cả JSON và BVH."
author: "ERIC"
tags:
  - Ajian Motion
  - Character Animation
  - BVH
  - AI Skill
  - Procedural Animation
categories:
  - Công cụ AI
  - Hướng dẫn
---

Kết luận trước: tôi đã **cài và test local thật** — Skill và engine đặt cách ly, tạo một chuyển động xuống cầu thang và xuất JSON lẫn BVH. Số liệu phân biệt rõ: test local, đọc repo, tác giả công bố. Lưu checklist này:

![Ảnh bìa Ajian Motion](/images/ajian-motion-tutorial-guide/cover.jpg)

**Checklist 6 bước**
1. Xem trước: 48 ví dụ nổi bật trong viewer offline — 08 chạy phối hợp, 12 quay lại vẫy tay, 35 bảy nhát chém cổ tay.
2. Chọn preset: 200 chuyển động toàn thân, gồm 36 leo cầu thang, 37 cua nước rút, 38 nhảy qua vật cản, 65 parkour liên tục, kèm JSON và BVH.
3. Tạo lại bằng tham số: đổi seed, tốc độ, góc cua.
4. Đặt hàng một câu: thời lượng, tay nào, vẫy mấy lần, chân cố định hay không.
5. Tái tạo từ key pose: cấp 7, 13 hoặc 21 pose, nhận chuyển động chân không trượt.
6. Xuất và kiểm tra: JSON vào viewer, BVH vào phần mềm animation, chạy checker tích hợp.

## Đây là gì

Ajian Motion là engine animation cơ thể procedural mã nguồn mở, tạo 2026-12-24; khi đọc có 1.252 star, 137 fork, giấy phép MIT, bản 6.5. Bộ điều khiển code tính chuyển động khung xương, xuất 51 khớp dạng JSON/BVH cho mọi rig humanoid tương thích. Nhận định của tôi: mô hình video xuất pixel, sửa một frame phải tạo lại; công cụ này xuất dữ liệu khung xương chỉnh tiếp được trong Blender/Unity.

![Từ key pose đến chuyển động](/images/ajian-motion-tutorial-guide/workflow.jpg)

## Ba cách dùng

Dùng preset sẵn; tạo theo tham số (đi/chạy/sprint theo đường cong, cử chỉ theo mốc thời gian); tái tạo từ key pose. Có thêm hành động theo yêu cầu như xách vali, xô, thùng, xúc đất.

## Môi trường và giấy phép

Python 3.10/3.11 với NumPy/SciPy; tái tạo pose cần thêm Node.js. Engine và dữ liệu tạo ra theo MIT. Nhưng nhân vật demo Ajian AC02 có điều khoản phi thương mại riêng — dùng thương mại hãy retarget sang nhân vật bạn có quyền. Giới hạn (tác giả nêu; lưu ý checker giả định mặt phẳng tôi đã gặp khi test, xem dưới): chỉ dữ liệu chuyển động, không lip sync/biểu cảm mặt, tiếp xúc tay-vật có thể cần sửa tay, chuyển VRM còn thử nghiệm.

## Test thật: xuống cầu thang 379 frame

Skill đặt trong thư mục Skill local, engine cách ly khoảng 92MB; gói素材 lớn và nhân vật demo không cài. Quét trước khi cài: không thấy secret hardcode, gửi dữ liệu ra ngoài hay script nguy hiểm. Dùng preset stairFlow, tay thả tự nhiên, seed mới 731: tạo 379 frame, 6,30 giây, 60fps, 51 khớp; xuất JSON 709KB và BVH 573KB. Tôi render khung xương 720x720 xem từng frame: dáng đi và chuyển trọng tâm mạch lạc, không giật hay lật khớp.

![Khung xương xuống cầu thang: 379 frame, 51 khớp](/images/ajian-motion-tutorial-guide/test-contact.png)

Checker tích hợp không xanh hết: pop, ngón tay, ngã, tải, độ bám đạt 5 mục; hai cảnh báo. Tại 3,77 giây gót chân phải trượt 23,4cm — lỗi thật, cần khóa chân quanh frame đó. Chân thấp hơn y=0 tới 112,2cm là báo nhầm do giả định mặt phẳng khi xuống cầu thang, tác giả đã ghi rõ. Nhận định: tạo → kiểm tra →xác định frame lỗi → chỉnh tham số tạo lại, vòng lặp khép kín nên dùng được trong sản xuất.

![Xuất dữ liệu khung xương](/images/ajian-motion-tutorial-guide/export.jpg)

## Thử ngay

Phân tích và cài đặt https://github.com/Ajian-Motion/ajian-motion

Nguồn: https://github.com/Ajian-Motion/ajian-motion (đã đọc; dữ liệu test local ở trên).
