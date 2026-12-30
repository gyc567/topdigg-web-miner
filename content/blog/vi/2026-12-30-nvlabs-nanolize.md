---
title: "Code càng viết càng phình, Agent càng đọc càng tốn: NVIDIA mở mã nguồn nanolize để viết lại kho mã cho nhỏ"
date: "2026-12-30"
description: "Phòng nghiên cứu của NVIDIA mở mã nguồn nanolize với khẩu hiệu Start nano. Stay nano. Bài viết nhìn từ góc AI Builder: cách nó tách việc viết lại khỏi việc nghiệm thu, cách nano-coding viết code gọn ngay từ lượt đầu, cách Nano Code2Video biến một brief bằng chữ thành phim, và đối chiếu tỷ lệ rút gọn, các kiểm tra đã đóng băng cùng cách tính chi phí phim trong bài báo và README."
author: "瑞哥观势"
tags:
  - nanolize
  - NVIDIA
  - coding agent
  - token efficiency
  - Code2Video
  - rút gọn mã
  - harness engineering
categories:
  - Mã nguồn mở
keywords:
  - "nanolize"
  - "NVlabs nanolize"
  - "Start nano Stay nano"
  - "nano-coding"
  - "Nano Code2Video"
  - "giảm token mã nguồn"
  - "viết lại giữ hành vi"
source:
  original:
    name: "NVlabs/nanolize (GitHub)"
    url: "https://github.com/NVlabs/nanolize"
---

AI viết code ngày càng nhanh, và tác dụng phụ cũng ngày càng rõ: kho mã ngày càng phình.

Tính năng tùy chọn, lớp tương thích, và những trừu tượng dựng sẵn “phòng khi sau này cần” chồng lên nhau từng lớp. Người đọc thấy mệt. Agent đọc thì tốn hơn. Mỗi lần hiểu, mỗi lần sửa, mỗi lần chạy, nó lại phải nuốt đống nhiễu cấu trúc đó vào ngữ cảnh.

[NVlabs/nanolize](https://github.com/NVlabs/nanolize), do phòng nghiên cứu của NVIDIA mở mã nguồn, có một khẩu hiệu ngắn: **Start nano. Stay nano.** Viết nhỏ ngay từ dòng đầu, và giữ nhỏ sau khi viết xong.

Tính đến 23:20 ngày 2026-12-30 (giờ Bắc Kinh), kho này có khoảng 4.602 sao và 375 fork, giấy phép Apache-2.0. GitHub ghi thời điểm tạo là 00:03 ngày 2026-12-05 (giờ Bắc Kinh), và commit mới nhất lúc 12:00 ngày 2026-12-30 (giờ Bắc Kinh). Đây không phải thêm một công cụ chỉ nén số dòng. Đây là một quy trình rút gọn mã có bằng chứng, dành cho coding agent.

## 1. Bối cảnh và giới thiệu dự án

Mô tả kho mã viết: Start nano. Stay nano. Nano code2video. Trang dự án là [trang dự án nanolize](https://nvlabs.github.io/nanolize/). Báo cáo kỹ thuật là [Nanolize Code with Agents](https://arxiv.org/abs/2612.10354) trên arXiv, công bố ngày 2026-12-07. Tác giả bài báo gồm Yukang Chen, Song Han và những người khác.

README chia kho mã thành bốn phần:

| Vị trí | Vai trò |
| --- | --- |
| `nano-skill/SKILL.md` | Quy tắc lập trình chung, giúp Agent viết code gọn ngay từ lượt đầu |
| `nanolize/` | Lõi Python, CLI, máy chủ MCP và quy trình plugin để rút gọn một kho mã đã có |
| `nano-code2video/skill/` | Hướng dẫn render và công cụ thu hình, giúp một Agent viết code để dựng cảnh 3D, chuyển camera và đồng bộ âm thanh |
| `nano-code2video/harness/` | Điều phối nhiều Agent, dựng cảnh Blender trên cụm GPU và kiểm tra phim thành phẩm |

Một câu để nắm dự án: **người đọc tiếp theo của code ngày càng là Agent; sự phình cấu trúc của kho mã trở thành chi phí token cho mỗi lần hiểu, sửa và chạy về sau.**

## 2. Ghi chú đối chiếu hai nguồn

Các con số và cơ chế then chốt trong bài được đối chiếu với ba nguồn gốc:

- Bản sao cục bộ nhánh main của [NVlabs/nanolize](https://github.com/NVlabs/nanolize), commit `8e7d3a8` (12:00 ngày 2026-12-30, giờ Bắc Kinh), gồm README, `nano-skill/SKILL.md`, sổ tay tiếng Trung `docs/manual.zh-CN.md`, tài liệu chế độ sản phẩm và ghi chú giới hạn của harness.
- Siêu dữ liệu kho mã do GitHub API trả về: sao, fork, giấy phép, thời điểm tạo và lần đẩy gần nhất.
- Tóm tắt arXiv của [Nanolize Code with Agents](https://arxiv.org/abs/2612.10354).

Tóm tắt bài báo và tổng số trong README khớp với nhau: 715 kiểm tra trên 9 kho mã, cộng 603 kiểm tra trên 14 kho mã, bằng 1.318/1.318 mà README ghi. Các tỷ lệ, số tiền và cách tính bên dưới theo các nguồn này. Chi phí ước tính không được viết như hóa đơn thực tế.

## 3. Cái phình không phải số dòng, mà là cấu trúc

Báo cáo kỹ thuật nói thẳng vấn đề: các thư viện mã nguồn mở hiện đại tích lũy nhiều năm tính năng tùy chọn, lớp tương thích và trừu tượng nằm rải rác, còn code do Agent viết làm sự tăng trưởng đó nhanh hơn.

Sự phình này làm tăng tải nhận thức, và biến trực tiếp thành chi phí token cao hơn khi coding agent hiểu, sửa và chạy code. **Chỉ nén số dòng thì không bỏ được đống tạp chất cấu trúc này.**

Vì vậy nanolize không đo số dòng vật lý. Sổ tay tiếng Trung ghi rằng khối lượng code được đếm bằng cùng một bộ tách token cố định, trên tổng token của mã nguồn cộng cấu hình, còn số dòng vật lý chỉ để tham khảo. Token ở đây là kích thước tĩnh của kho mã, không phải lượng vào ra của một lần gọi mô hình. Bộ từ vựng cố định được phát hành cùng kho mã và được kiểm theo SHA-256 trước khi dùng. Nếu từ vựng thiếu hoặc bị sửa, công cụ báo lỗi rõ ràng và không đổi quy tắc đếm.

Với AI Builder, sự phân biệt này quan trọng. Bảo Agent viết ít hơn vài dòng không có nghĩa Agent tiếp theo nhận kho mã sẽ tốn ít token hơn. Thứ thật sự đắt là trừu tượng nằm rải rác, lớp bọc chỉ có một nơi gọi, và mã tương thích không ai dám xóa.

## 4. Một kho mã, ba việc

Chính kho mã chia đường đi thành ba.

- **nano-skill**: kỹ năng nano-coding dùng chung, giúp Agent viết code gọn ngay từ lượt đầu. Chỉ cần chép vào thư mục kỹ năng, không cần tiến trình thường trú.
- **nanolize**: viết lại một kho mã đã tồn tại, và xác minh những hành vi bạn chọn giữ lại.
- **Nano Code2Video**: biến một brief bằng chữ thành phim. Một Agent dùng kỹ năng nano-code2video để viết cảnh 3D, chuyển động camera và âm thanh. Harness nhiều Agent điều phối việc dựng, so sánh các cảnh quay và render bằng Blender trên cụm Slurm.

Hai việc đầu khớp với hai nửa khẩu hiệu. Start nano là đừng để code mới phình ngay từ đầu. Stay nano là kho mã cũ có thể được viết lại về dạng gọn, và phải chứng minh hành vi vẫn còn. Việc thứ ba là nơi trưng bày phương pháp: tạo video bằng code. README nói theo cách từ `apollo_11.md` đến `apollo_11.mp4`.

## 5. Start nano: đừng viết phình ngay lượt đầu

nano-coding tự định vị là chế độ kỹ thuật gọn luôn bật, cho lập trình hằng ngày, kho mã làm mới, sửa tính năng và tái cấu trúc. Nó yêu cầu quyết định kích thước và độ rõ của code trước dòng đầu tiên: giải bài bằng thiết kế hoàn chỉnh nhỏ nhất, cấu trúc module phẳng và cấu trúc dữ liệu tối thiểu, rồi dừng khi đã xác minh xong.

Vài quy tắc đáng lấy luôn:

- Khoanh vùng ảnh hưởng trước, đừng đi vòng những thư mục không liên quan. Khi sửa kho mã có sẵn, giữ các lớp, giao diện và quy ước của nó.
- Chỉ làm phạm vi được yêu cầu. Một yêu cầu mơ hồ chỉ nhận phần lõi nhỏ nhất chạy được.
- Thứ tự tái sử dụng là: bỏ phạm vi không được yêu cầu, dùng lại code sẵn có trong kho, rồi thư viện chuẩn hoặc khả năng có sẵn của nền tảng, rồi gói đã cài trong môi trường, cuối cùng mới viết lượng code trực tiếp tối thiểu.
- Trước khi có nơi gọi thứ hai, đừng đưa vào lớp, lớp bọc, factory, sổ đăng ký chuỗi hay bộ chuyển DTO chỉ phục vụ một nơi gọi.
- Dự án mới giữ phẳng, độ sâu không quá 1. Bắt đầu từ 1 đến 3 tệp gắn kết, chỉ tách ở ranh giới trạng thái thật, lưu trữ hoặc phần cứng, hoặc CLI/UI tùy chọn.
- Sửa một lần, kiểm một lần, rồi dừng. Chỉ thêm một bài kiểm thử nhỏ hoặc một khẳng định cho logic mới không tầm thường.

Kỹ năng nano-code2video áp dụng cùng nguyên tắc cho video thủ tục: hướng tới số token code `cl100k_base` nhỏ nhất vẫn render đúng video đã khai báo, đạt được trong ít lượt Agent, đồng thời không hạ chất lượng hình và tiếng, không cắt thông số trong brief, và không dùng kiểu nén giả làm token phình thêm.

Nó còn có một nhận định về cấu trúc chi phí: **trong quỹ đạo nhiều lượt, hơn 95% tổng token đến từ số lượt nhân với kích thước ngữ cảnh, chứ không phải từ chính phần code được xuất ra.** Viết bớt một ít code thì có ích. Đi vòng ít hơn thì có ích hơn.

## 6. Stay nano: viết lại và nghiệm thu phải tách nhau

Thiết kế đáng học nhất của nanolize là tách “viết lại” khỏi “xác minh”.

Quy trình chung là: chọn phạm vi tính năng trước, rồi viết lại độc lập theo hợp đồng tính năng. Giữ toàn bộ tính năng và bỏ một phần tính năng đi cùng một luồng thực thi.

Agent thực hiện bắt đầu từ ngữ cảnh mới và không gian làm việc trống. Nó nhận hợp đồng của các tính năng đã chọn và gói tri thức riêng, không nhận bài kiểm thử gốc hay lịch sử Git. Nhưng từ lần gọi đầu, nó được xem, ở chế độ chỉ đọc, mã nguồn sản xuất của tính năng mình phụ trách, các tính năng mà chúng phụ thuộc, và các tính năng cấp trên. Sổ tay nói rõ: kiểm tra đạt nghĩa là hành vi được giữ, không phải “không xem bản gốc mà vẫn làm đúng”. Báo cáo bàn giao còn ghi mỗi lần gọi đã mượn bao nhiêu tệp, mở bao nhiêu tệp, và mã bàn giao trùng với bản gốc theo từng dòng bao nhiêu.

Nghiệm thu nằm ở phía kia. Bài kiểm thử và đầu ra nền trên kho gốc được tăng cường và đóng băng thành kiểm tra hành vi, trước khi thử bất kỳ mã mới nào. Bên xác minh độc lập giữ các kiểm tra gốc đó.

Còn một quy tắc cứng: **tính năng đi trước khối lượng code.** Mục tiêu mềm ban đầu là 50% tổng token mã nguồn cộng cấu hình của bản gốc, nhưng khi sửa một hồi quy đã xác nhận thì được tăng code cục bộ. Sau khi toàn bộ nghiệm thu hành vi đạt, quy trình không tiếp tục cắt tính năng chỉ để ép về lại 50%. Sau khi gửi, mọi tính năng đã chọn đều là yêu cầu phải đạt. Không được tiếp tục xóa tính năng vì khối lượng code chưa đạt mục tiêu.

Luồng mặc định chọn phần lõi cùng các phụ thuộc cần thiết. “Tính năng lõi / toàn bộ tính năng” chỉ là lối tắt; người dùng vẫn có thể thêm hoặc bỏ từng tính năng không thuộc phần nền. Code được viết trong worktree cách ly, còn checkout và nhánh ban đầu của bạn không đổi. Mặc định, trạng thái chạy nằm trong `nanolize-runs/` cạnh checkout.

Sổ tay còn kẻ một ranh giới: một tập kiểm thử hữu hạn đạt không có nghĩa đã chứng minh mọi tính năng tương đương.

## 7. Đọc mẫu số cùng với con số

Tổng kết trong README là: nanolize đã viết lại 23 kho mã, trải trên Python, C++, C, Rust, Go, JavaScript và TypeScript.

| Phạm vi | Kết quả |
| --- | --- |
| 9 benchmark Python trên kho mã đầy đủ | Trung bình ít hơn 45,3% token |
| 14 kho mã đa ngôn ngữ | Trung bình ít hơn 58,8% token mã nguồn |
| Kiểm tra hành vi đã đóng băng | 1.318/1.318 đạt |

Tóm tắt bài báo tách hai nhóm này: trên chín kho mã nguồn mở, gồm Detectron2, kích thước code đo bằng token giảm trung bình 45,3%, và cả 715 kiểm tra hành vi đã đóng băng đều đạt; trên 14 kho mã khác trải 7 ngôn ngữ, gồm C, C++, Rust và Go, kích thước code giảm trung bình 58,8%, và cả 603 kiểm tra đã đóng băng đều đạt.

Gần với việc dùng hằng ngày hơn là con số phía sau: trên các tác vụ hiểu Detectron2 riêng, Agent dùng bản viết lại tốn ít hơn **36,5%** token so với bản gốc.

Phía Code2Video, 23 cặp so sánh video thủ tục đặt cạnh nhau, không dùng và có dùng nano-code2video, trung bình code nhỏ hơn **51,4%**, token phiên ít hơn **68,7%**, và chi phí thấp hơn **53,2%**.

Các con số này cho thấy việc rút gọn có thể đi cùng các kiểm tra đã đóng băng. Chúng không cho thấy mọi kho mã đều có thể cắt một nửa mà không rủi ro. Báo cáo cuối liệt kê riêng bản gốc đầy đủ, lượng ước tính của phạm vi đã chọn trên bản gốc, và lượng đo được sau khi viết lại. Việc thu hẹp phạm vi và việc rút gọn khi viết lại được báo cáo riêng, hai tỷ lệ phần trăm không được cộng vào nhau.

## 8. Làm phim bằng code thì hóa đơn không hề nano

Bảng phim của Nano Code2Video rất hợp để hạ nhiệt. Các số được chép từ bảng gốc trong README.

| Phim | Độ dài | Agents | Tokens (M) | Chi phí mô hình (API) | Giờ GPU |
| --- | --- | --- | --- | --- | --- |
| Apollo 11 Extended | 422s | 14.458 | 25.501 | $15.585,39 | 715,43 |
| Apollo 11 | 232s | 14.271 | 23.381 | $14.660,39 | 500,43 |
| Concorde Chases the Sun | 199s | 9.799 | 18.566 | $12.890,68 | 494,32 |
| The Rooftop Pear Tree | 30s | 4.681 | 13.913 | $8.534,10 | 590,60 |
| Robot Badminton | 30s | 3.261 | 8.176 | $5.169,18 | 588,38 |
| Rally in the Rain | 40s | 515 | 6.281 | $4.518,60 | 731,30 |
| Flight over the Pyramids | 29s | 821 | 3.214 | $2.013,30 | 379,53 |
| Space Elevator | 28s | 1.103 | 1.833 | $1.211,43 | 39,44 |
| Nano Interstellar | 30s | 761 | 1.039 | $703,72 | 25,40 |
| The Last Bowl | 30s | 364 | 1.088 | $691,30 | 41,18 |
| Relay Station | 15s | 172 | 598 | $376,60 | 22,81 |
| The Watchmaker | 15s | 181 | 548 | $358,44 | 25,08 |

README giải thích cách tính: các số bao phủ cả lần sản xuất, gồm các phiên hỗ trợ. Một lần sản xuất có thể trải nhiều lần chạy và chỉnh sửa thủ công. Agents đếm các phiên có ghi nhận mức dùng. Chi phí mô hình là ước tính theo mức giá lịch sử và không gồm phí GPU. Giờ GPU đếm dung lượng được cấp, gồm cả thời gian rảnh giữa các lần render. Bản dựng đã công bố có thể cần tài nguyên ngoài và công sức người ngoài một lần chạy.

Vì vậy đừng đọc bảng này như giá niêm yết để tạo một video. Nó cho thấy chuyện khác: khi nhiều Agent làm phim dài, chi phí và chi phí điều phối tăng nhanh. Rút gọn code và giảm số lượt mới là chỗ phương pháp có ý nghĩa.

Luồng của harness là: brief thành yêu cầu cảnh quay, rồi thành mã Python có thể sửa, tệp cảnh Blender và các khung đã render. Bộ lập lịch ghi phiên bản nào của mỗi cảnh đã được duyệt và phiên bản nào vào trang trại render. Người duyệt mới so sánh ảnh ứng viên mà không thấy tác giả hay mã của họ.

Hiện nó là bản research preview v0.1.0. Ví dụ đầy đủ cần một nút có bốn GPU CUDA và các phiên mô hình trả phí. Có thể thử đường ống trên CPU trước mà không tiêu tín dụng mô hình, nhưng bài kiểm tra khói trên CPU vẫn cần cấp phát Slurm. Tài liệu giới hạn ghi rằng cùng một thiết lập vẫn có thể cho kết quả khác nhau, và không bảo đảm độ chân thực như ảnh chụp. Việc xác minh đầu cuối bằng phiên thật cho đúng bản xem trước công khai này vẫn chưa hoàn tất.

## 9. Hướng dẫn chi tiết: bắt đầu thế nào

**Đường 1: chỉ cài kỹ năng, viết nhỏ từ lượt đầu.** Từ thư mục gốc của kho mã, chép các kỹ năng cần dùng vào thư mục kỹ năng của Agent. Cả hai đều không cần tiến trình thường trú.

```bash
mkdir -p ~/.claude/skills/nano-coding
cp nano-skill/SKILL.md ~/.claude/skills/nano-coding/

mkdir -p ~/.claude/skills/nano-code2video
cp -R nano-code2video/skill/. ~/.claude/skills/nano-code2video/
```

Codex dùng `~/.codex/skills/`. Gemini / Antigravity dùng `~/.gemini/antigravity/skills/` hoặc `~/.gemini/skills/`. Cursor dùng `~/.cursor/skills/`.

**Đường 2: dùng nanolize để rút gọn kho mã đã có.** Cần Python 3.11+ và Git. Trên Linux, trình chạy của Claude Code và Antigravity mặc định dùng bubblewrap.

```bash
uv tool install --python 3.12 git+https://github.com/NVlabs/nanolize.git
claude plugin marketplace add https://github.com/NVlabs/nanolize.git && claude plugin install nanolize@nanolize
nanolize doctor path/to/repo
```

Sau đó hướng Agent tới một Git checkout sạch:

```text
/nanolize:nanolize path/to/repo
/nanolize:nanolize path/to/repo scope=all unattended=on
/nanolize:nanolize path/to/repo product=video
```

Lệnh thứ nhất mở bộ chọn tính năng tương tác. Lệnh thứ hai viết lại toàn kho mà không cần người trực. Lệnh thứ ba dành cho kho Code2Video, lấy video và âm thanh đã render làm chuẩn.

**Đường 3: chế độ sản phẩm video.** Mặc định `accept=visual` yêu cầu hình so với bản gốc không vượt một giới hạn cố định, và âm thanh, cấu trúc luồng cùng thời gian phải giống từng bit. Mặc định `sizes=one` chỉ xác minh một kích thước bàn giao. `accept=exact` yêu cầu phim giống từng khung. `sizes=all` khai báo mọi kích thước mà tài liệu nêu. Chế độ sản phẩm không chọn phạm vi tính năng và không có bước xác nhận gửi. Phạm vi chính là các tệp mà lần render đọc. Phần trợ giúp, lỗi khi tham số sai, kích thước không được khai báo và nền tảng khác nằm ngoài phần được bảo đảm.

**Đường 4: sản xuất trên cụm.** Harness cần Linux, Slurm, lưu trữ dùng chung và Blender. Chạy bài kiểm tra khói trên CPU trước, đợi nhật ký hiện `SMOKE PASS`. Ví dụ nhỏ nhất, The Marble, là một cảnh bốn giây trong đó viên bi thủy tinh lăn qua mặt bàn và dừng trước một cuốn sách, đầu ra 960 × 540. Chạy lệnh `supply` được in ra sẽ xin nút bốn GPU và bắt đầu các phiên mô hình trả phí.

Plugin Codex, Antigravity CLI và mọi máy khách MCP (`nanolize serve`) cũng có lối vào. Không có uv thì có thể cài bằng pipx hoặc venv.

## 10. Triết lý thiết kế

Tôi rút bốn ý từ thiết kế này, dành cho người đang viết code bằng Agent.

1. **Nhỏ là chi phí phía sau, không phải thẩm mỹ.** Code ngắn mà khó sửa thì không có ý nghĩa. Điều đáng theo đuổi là Agent tiếp theo tốn ít hơn bao nhiêu token để hiểu, sửa đúng và chạy được.
2. **Đừng giao việc sinh mã và việc nghiệm thu cho cùng một vai.** Agent viết lại có thể xem mã nguồn sản xuất, nhưng bài kiểm thử và nền được bên xác minh độc lập đóng băng. Đạt nghĩa là hành vi vẫn còn.
3. **Tính năng đi trước tỷ lệ.** 50% chỉ là mục tiêu mềm. Token tiết kiệm không có ý nghĩa nếu hành vi không được giữ.
4. **Lượt đi tốn hơn phần xuất ra.** Trong quỹ đạo nhiều lượt, phần lớn token dùng để mang ngữ cảnh đi lại, không phải cho vài dòng cuối cùng được viết ra.

## 11. Vài nhận định độc lập

1. **Xu hướng mặc định của code do Agent viết là thêm lớp, không phải bớt lớp.** Nó rất giỏi thêm một adapter, một mục cấu hình, một nhánh tương thích. Nếu không có ràng buộc “xong thì dừng” và “đừng dựng giàn cho một nơi gọi”, kho mã sẽ phình lên trong lúc trông rất chăm chỉ.
2. **Công cụ rút gọn mà không chứng minh được hành vi thì chỉ là nén.** nanolize đóng băng kiểm tra trước khi có mã mới. Thứ tự này đáng tin hơn việc viết lại rồi mới bổ sung kiểm thử.
3. **Giá trị của Code2Video không chỉ là phim đẹp.** Nó biến câu “code đã làm xong việc chưa” thành sản phẩm có thể render và so từng khung. Với Builder, đó là định nghĩa hoàn thành cứng hơn nghiệm thu bằng lời.
4. **Đừng coi bản xem trước nghiên cứu là dây chuyền sản xuất.** Chính harness liệt kê các vấn đề đã biết về hình, việc chấm và lập lịch, và nói cùng thiết lập vẫn có thể cho kết quả thay đổi. Có thể học cách chia việc và chuỗi bằng chứng của nó, nhưng đừng lấy bảng phim để hứa chi phí bàn giao và chất lượng hình.

## 12. Đánh giá chung và đối tượng phù hợp

Giá trị nằm ở chỗ nó đưa “làm code nhỏ lại” từ sở thích phong cách thành một quy trình kỹ thuật có thể chọn phạm vi, đóng băng nghiệm thu và báo cáo cách tính. Giới hạn cũng rõ: kiểm tra đã đóng băng không phải bằng chứng mọi tính năng tương đương; chế độ sản phẩm không bảo đảm hành vi ngoài phim đã render; harness phụ thuộc cụm máy, mô hình trả phí và GPU, và vẫn là bản xem trước nghiên cứu.

Phù hợp hơn với những người sau:

- Lập trình viên đã dùng Claude Code, Codex, Cursor hoặc Antigravity, và kho mã bắt đầu bị Agent sửa đi sửa lại.
- AI Builder muốn chặn Agent thiết kế quá mức ngay từ lượt đầu.
- Người tạo video thủ tục bằng code, và quan tâm kích thước code, token phiên và nghiệm thu render.
- Nhóm cần đánh giá liệu kho mã cũ có thể được viết lại nhỏ hơn trong khi vẫn giữ hành vi đã chỉ định.

Không nên lấy “trung bình giảm 45,3%” làm kỳ vọng cho kho mã của chính mình. Cũng không nên, khi không có Slurm và GPU, coi quy trình sản xuất đầy đủ là trình tạo video dùng ngay.

## Kết: nhỏ, để Agent tiếp theo còn đi được

nanolize không hứa rằng code càng ngắn càng tốt. Nó hứa một việc khác: trong phạm vi hành vi bạn chọn giữ, bỏ phần phình cấu trúc, và dùng các kiểm tra đã đóng băng để chứng minh hành vi vẫn còn.

Trong thời Agent, người đọc code ngày càng là Agent tiếp theo. Kho mã phình thêm một phần, mỗi lần hiểu, sửa và chạy về sau lại phải trả. Start nano là đừng chôn khoản này ngay từ ngày đầu. Stay nano là khoản đã chôn vẫn có thể được viết lại, dưới ràng buộc của bằng chứng.

Trong kho mã của bạn lúc này, bao nhiêu code là chính tính năng, và bao nhiêu chỉ khiến Agent tiếp theo đi vòng thêm? Bạn muốn rút gọn loại nào trước?

Tài liệu tham khảo: [NVlabs/nanolize](https://github.com/NVlabs/nanolize); báo cáo kỹ thuật [Nanolize Code with Agents](https://arxiv.org/abs/2612.10354); [trang dự án nanolize](https://nvlabs.github.io/nanolize/); [tài liệu](https://nvlabs.github.io/nanolize/doc).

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
