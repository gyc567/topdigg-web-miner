---
title: "Viết video bằng Rust: fframes nhanh hơn Remotion 30 lần, nhưng hào lũy thật sự không phải là tốc độ"
date: "2026-12-18"
description: "fframes là một framework kết xuất video bằng mã Rust, có 7286 sao trên GitHub, và theo đo chính thức nhanh hơn Remotion từ 17 đến 30 lần. Bài viết phân tích pipeline kết xuất cây SVG của nó, bộ nhớ đệm băm tại thời điểm biên dịch, cửa sổ xem trước gốc và kênh JSON ghi chú của AI, đồng thời kiểm chứng những chỗ mà bài benchmark chính thức phải tính thêm bớt (bài test áp lực vẽ đè SVG với 99.000 hình tròn chồng lấn, và dòng GPU còn đến từ một máy khác), rồi đưa ra tám cái bẫy và một bộ hướng dẫn khởi đầu có thể tái lập ngay."
author: "瑞哥观势"
tags:
  - Dự án mã nguồn mở
  - Rust
  - Video AI
  - Sinh video
  - Remotion
  - Giảm chi phí, tăng hiệu quả
categories:
  - Phân tích chuyên sâu công cụ AI
keywords:
  - "fframes"
  - "Kết xuất video bằng Rust"
  - "Remotion"
  - "macro svgr"
  - "compile-time-svgtree"
  - "Duyệt video bằng AI"
  - "Xem trước thời gian thực"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

**Kết luận trước:**

Ngày 16 tháng 12 năm 2026, một framework Rust có tên fframes phát hành phiên bản v1.5.0 và đã có 7286 sao trên GitHub. Nó làm đúng một việc: kết xuất video bằng mã Rust.

Câu đầu tiên trong README chính thức là «Video vibe coding framework that is actually fast», và trong bài so sánh tự đo của chính tác giả, nó nhanh hơn Remotion **từ 17 đến 30 lần**.

Nhưng điều tôi muốn nói với bạn không phải con số nhân đó. Điều thực sự thú vị của dự án này là nó **về mặt kiến trúc không được thiết kế để cho người viết video, mà được thiết kế để cho các AI agent viết video**.

Trong tệp skill của nó có ghi rõ: không được dùng Python, shell hay script ffmpeg để cắt phim, ghép nối, tốc độ đổi hay tô màu, cũng không được dùng script để sinh ra mã Rust hay bảng dữ liệu. Toàn bộ timeline, đường cong animation và vị trí audio track phải được viết trong mã Rust.

Nói bằng tiếng Việt dễ hiểu: **framework khác coi mã nguồn là tờ giấy nháp, còn fframes coi Rust crate là nguồn sự thật duy nhất của video**.

Điều này có ý nghĩa gì với bạn? Nghĩa là một video do AI agent viết ra không phải «một đoạn tư liệu có thể phát», mà là **một chương trình có thể được con người review và có thể bị trả lại để viết lại**. Đây là hai loại tư liệu sản xuất hoàn toàn khác nhau.

**Một sự thật ngược đời**: Remotion thuộc hệ sinh thái React, hệ sinh thái trưởng thành, dễ tuyển người; fframes là Rust, đường học dốc hơn nhiều. Nhưng nếu điểm đau của bạn hiện tại là «cùng một mẫu video, mỗi tuần phải ra 30 phiên bản khác nhau về lời thoại», thì thứ bạn thiếu không phải là hệ sinh thái, mà là **tốc độ kết xuất và khả năng lặp lại nhanh**. Remotion cũng làm được cái trước, nhưng mỗi lần sửa một câu thoại đều phải khởi động lại trình duyệt để kết xuất lại, vòng lặp lặp lại của agent sẽ bị kéo lê thê.

---

**Một. Nó thực sự hoạt động như thế nào**

Khái niệm lõi của fframes chỉ có một: **mỗi khung hình trả về một cây SVG**.

Bạn hiện thực một trait `Video`, nói cho framework biết chiều rộng, chiều cao và số khung hình, rồi viết một phương thức `render_frame` trả về một cây SVG viết bằng macro `svgr!`. Cú pháp của macro gần như giống JSX, chỉ khác ở chỗ bên trong dấu ngoặc nhọn chứa các biểu thức Rust.

```rust
fn render_frame(&self, frame: Frame, ctx: &FFramesContext) -> fframes::Svgr<'_> {
    fframes::svgr!(
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
            <rect x="400" y="400" width="200" height="200" fill="blue"
                transform={frame.animate(fframes::timeline!(
                    at 0., animate Transform::translate(0, 0) => Transform::translate(200, 480),
                    Easing::Linear,
                    at 2. => 6.0, animate Transform::translate(200, 480) => Transform::translate(750, -400),
                    Easing::Linear,
                ))}/>
        </svg>
    )
}
```

Chỉ có một tầng này thôi. Không có cây cảnh, không có trình chỉnh timeline, không có bảng thuộc tính. Macro `timeline!` đảm nhiệm keyframe và easing, còn struct `Frame` cho bạn biết hiện tại là khung hình thứ mấy, giây thứ mấy.

Bên dưới là một pipeline kết xuất cấp công nghiệp (đoạn này tôi lấy từ phần chú thích module trong mã nguồn `fframes/src/lib.rs`, không phải phỏng đoán):

1. Thời lượng video, phân chia cảnh và vị trí audio track được **phân tích một lần** lúc bắt đầu kết xuất, biến thành timeline theo khung hình
2. Mỗi khung hình được kết xuất đồng thời, nên `render_frame` **bắt buộc phải là hàm thuần**, không đọc tệp, không làm IO, không panic
3. Cây SVG được giao cho backend raster hóa: CPU dùng tiny-skia, GPU dùng Skia (Metal hoặc Vulkan)
4. Mã hóa theo từng đoạn qua FFmpeg, cuối cùng nối, trộn âm thanh và đóng gói

Có vài chi tiết thiết kế đáng tách riêng ra, đây mới là lý do thật sự nó nhanh:

**Sinh cây SVG tại thời điểm biên dịch.** Sau khi bật tính năng `compile-time-svgtree`, macro sẽ sinh sẵn cây SVG ngay lúc biên dịch, và **những cây con không chứa nội suy `{}` sẽ mang một mã băm tĩnh**, nhờ đó backend raster hóa có thể cache kết quả raster xuyên suốt các khung hình. Ngược lại, nếu bạn bọc phần animation bên ngoài lớp trang trí tĩnh, cache sẽ mất hiệu lực. Quy tắc này được viết thẳng vào tài liệu API.

**Cảnh dùng `Overlap::Previous(0.4)` để cross-fade**, được cộng thêm vào `duration()` chứ không thay thế nó. Vì vậy khi tính thời lượng của một cảnh, bạn phải tính theo «chênh lệch giữa các cue», rồi cộng thêm cửa sổ chuyển cảnh 0.5 giây. Cách thiết kế này trực giản hơn `TransitionSeries` của Remotion và cũng ít khi tính sai hơn.

**Cửa sổ xem trước thời gian thực gốc + kênh duyệt video của AI.** Đây là phần tôi cho là bị đánh giá thấp nhất của cả dự án. Trong cửa sổ xem trước, bạn có thể nhấp phải chuột để ghi chú trực tiếp lên khung hình, khoanh tròn, viết tay, rồi nhấn Enter để gửi. Sau khi gửi, mỗi ghi chú sẽ được xuất ra stdout dưới dạng **một dòng JSON**.

Nguyên bản viết rất rõ: `"event":"fframes.review"`, kèm `text`, `frame`, `timecode`, và nếu có vẽ thì còn kèm `image_path` (đường dẫn tuyệt đối của ảnh PNG toàn độ phân giải của khung hình đó có ghi chú).

**Một AI agent đang chạy có thể liên tục đọc stdout này, nhận lấy ghi chú của bạn, rồi đi sửa mã Rust, sửa xong kết xuất lại, và đưa bạn xem phiên bản tiếp theo.** Toàn bộ vòng lặp «góp ý → sửa mã → ra bản mới» là một vòng lặp lập trình hóa, chứ không phải người ta kéo timeline trong phần mềm dựng phim.

---

**Hai. Bài đo tốc độ chính thức, phải tính thêm bớt**

Trong repo có một thư mục `render-bench/vs-remotion/`, chính tác giả tự viết script so sánh. Tôi đã lấy ra dữ liệu gốc (M5 Max, chạy một lần):

| Pipeline | Thời gian xuất MP4 đầy đủ | Hệ số tăng tốc GPU của fframes |
| --- | ---: | ---: |
| fframes + Skia GPU | 4.074 s | — |
| fframes CPU (tiny-skia) | 69.740 s | 17.12× |
| Remotion + FFmpeg, 18 tab | 109.227 s | 26.81× |
| Remotion + MediaBunny | 121.132 s | 29.73× |

So sánh cùng máy trên M4 Max: fframes CPU 81.141 giây, Remotion + FFmpeg 118.680 giây, Remotion + MediaBunny 131.637 giây.

**Trước hết là tin tốt**: tiêu đề README ghi «over 30x faster than remotion», đo thực tế nhanh nhất là 29.73×, nhìn chung khá trung thực, không phóng đại. Tác giả còn chạy thêm một lần với tám tab, thu được 98.759 giây, tức 24.24×.

**Giờ nói đến phần bắt buộc phải tính thêm bớt**. Chính README của bài benchmark này có ghi một câu miễn trừ trách nhiệm, nguyên văn:

> This is an SVG overdraw stress test, not a claim about all Remotion videos.

Kịch bản là **99.000 hình tròn chồng lấn lên nhau cộng 1000 bảng số thay đổi**, viewBox 1000×1000 kéo giãn ra 3840×2160, 10000 bán kính dao động trong khoảng 16 đến 28. Đây là **bài test áp lực vẽ đè SVG cực đoan**, không phải một video Remotion điển hình.

Khác biệt nằm ở đâu? Điểm mạnh của Remotion là khả năng tái sử dụng component React và hệ sinh thái animation CSS sẵn có trong trình duyệt; điểm mạnh của fframes là cây SVG thuần túy + raster hóa gốc. **Trong video của bạn càng nhiều phần tử DOM và càng tái sử dụng tốt, lợi thế của Remotion càng rõ và khoảng cách càng nhỏ.** Chính tác giả cũng thừa nhận: «đạt cùng mục tiêu bitrate không bảo đảm cùng chất lượng».

Còn vài giới hạn nữa cần nói rõ:

• Hệ số tăng tốc là **so sánh trên cùng một máy**, không phải kết luận phổ quát rằng «fframes nhanh hơn 30 lần», phần cứng khác nhau thì tỉ lệ sẽ thay đổi
• Dòng GPU của fframes được đo trên M4 Max (usvgr 0.46.1, fast shapes), **không cùng máy với ba dòng còn lại**, nên nghiêm ngặt mà nói, dòng GPU trong bảng này không thể so ngang trực tiếp
• Mỗi pipeline giới hạn 10 phút, quá hạn thì bị cắt
• «Nhanh» là xuất nhanh, **không đồng nghĩa với vòng lặp lặp lại của bạn sẽ nhanh**. Vòng lặp của bạn nhanh hay không, phụ thuộc vào việc sau khi sửa một dòng thoại bạn phải chạy lại bao nhiêu thứ

Chính điểm cuối cùng mới là mấu chốt, và cũng là phần dẫn dắt cho đoạn dưới đây.

---

**Ba. Hào lũy thật sự của fframes: phần xem trước**

Remotion cũng có phần xem trước, cũng có cập nhật nóng. Nhưng phần xem trước của fframes là **cửa sổ gốc**, không phải tab trình duyệt.

Nó hỗ trợ gì? Kéo thanh phim để quét tới lui, bấm vào dấu cảnh để dừng ở khung hình đầu, phím `[` `]` để nhảy qua cảnh, phím `,` `.` để lùi/tới từng khung hình, phím cách để phát/tạm dừng. Khi toàn màn hình thì timeline vẫn hiện, trong cửa sổ bấm `Shift+T` để ẩn timeline, `T` để gọi lại.

Trong cửa sổ video, nhấp phải chuột có thể tạm dừng và viết ghi chú, giữ phải chuột rồi kéo để vẽ tay khoanh tròn, Shift + kéo để vẽ hình chữ nhật, Cmd/Ctrl+Z để hoàn tác, `Cmd/Ctrl+Shift+Z` để làm lại. Ghi chú và dấu đánh dấu khi phát hoặc quét sẽ mờ dần trong khoảng năm giây trước và sau khung hình được chú thích. Ghi chú làm trong thời gian cross-fade chỉ xuất hiện khi hai cảnh đang chồng lấn.

Còn một chi tiết mà tôi thấy là đấu hay: trường JSON `anchor` lưu lại vị trí nhấp chuột phải gốc (tọa độ pixel của video), và cả thao tác vẽ lẫn hoàn tác đều **không làm dịch chuyển điểm neo này**. Nghĩa là khi agent nhận được ghi chú, nó biết «ở vị trí nào trong khung hình», chứ không phải «ở vị trí nào trong cửa sổ». Cửa sổ co lại hay phóng to cũng không ảnh hưởng.

Trên macOS, phần xem trước sẽ dùng giải mã cứng qua VideoToolbox, chỉ khi định dạng không được hỗ trợ mới rơi về giải mã bằng phần mềm. Phần xem trước bằng GPU dùng Skia vẽ thẳng vào drawable của cửa sổ, mặc định bộ đệm giữ tối đa bốn cây cảnh đã chuẩn bị sẵn, khi kéo timeline thì chỉ chuẩn bị khung hình dưới con trỏ. Bộ giải mã tái sử dụng vùng đệm pixel của những khung hình không còn cây cảnh nào giữ chúng.

**Dịch đoạn này sang ngôn ngữ kinh doanh**: khi bạn sản xuất video bằng AI, nút thắt không phải là «xuất bản cuối nhanh bao nhiêu», mà là «từ ý tưởng đến lúc nhìn thấy bản đầu tiên mất bao lâu». Phần xem trước gốc của fframes cộng với kênh ghi chú JSON biến vòng lặp này từ «mức phút» xuống «mức giây», với điều kiện video của bạn được viết bằng mã.

Đó mới là lợi ích do Rust mang lại. Không phải kết xuất nhanh, mà là **phản hồi nhanh**.

---
**Bốn, Những cái bẫy bạn bắt buộc phải biết**

Đây là phần tôi muốn giúp bạn tiết kiệm tiền nhất.

**Bẫy một: dự án do một người duy trì.** Tác giả là Dmitriy Kovalenko một mình, kho repo được tạo từ tháng 11 năm 2021 đến nay, theo giấy phép MIT, với 40 open issue. Đây không phải là chê bai, mà là nói thẳng cho rõ: **khi đưa lên production bạn phải tự fork để dự phòng**, đừng trông chờ thượng nguồn cam kết SLA cho bạn.

**Bẫy hai: số phiên bản đang bay.** Trên crates.io, fframes mới nhất là `1.5.1-rc.0` (2026-12-17), trước đó là `1.4.5-rc.9`, `1.4.5-rc.8`, `1.4.5-rc.7`, `1.4.5-rc.4`. **Trong vòng một tuần đã có mấy bản rc**. Điều này có hai hệ quả: cập nhật sôi nổi là điều tốt, nhưng **các thay đổi phá vỡ API sẽ đi kèm theo**. Hãy khóa số phiên bản, đừng đi theo latest.

**Bẫy ba: CI cache sẽ gây ra SIGILL.** Cái bẫy này rất cứng. README ghi rõ: khi không dùng feature `build-portable`, quá trình biên dịch từ mã nguồn sẽ dùng `-march=native -mtune=native`. Nếu bạn cache lại sản phẩm này trên CI rồi khôi phục trên một runner có CPU khác, bạn sẽ ăn `SIGILL` (lệnh không hợp lệ) và sập luôn. Cách sửa là thêm vào Cargo.toml:

```toml
[target.'cfg(not(any(target_arch = "wasm32", windows)))'.dependencies]
fframes = { workspace = true, features = ["build-portable"] }
```

**Bẫy bốn: font chắc chắn phải nằm trong thư mục media.** Khi chữ được kết xuất sai font, `inspect` sẽ báo `No match for ... font-family`. Hãy đặt file font vào thư mục `media/` của dự án và dùng đúng tên family của nó. Macro `include_media_dir!` sẽ biến mỗi file thành một field, và font được đăng ký theo family name.

**Bẫy năm: template multi-scene chỉ hỗ trợ 16:9.** Muốn dọc dọc hoặc vuông thì phải dùng `--template single-scene`, nếu không lệnh `cargo fframes new` sẽ báo lỗi ngay.

**Bẫy sáu: lỗi bindgen khi biên dịch Skia từ mã nguồn.** Chỉ xuất hiện khi bật đồng thời `metal` và `vulkan`. Trên macOS chỉ cần `export LIBCLANG_PATH=$(xcode-select -p)/Toolchains/XcodeDefault.xctoolchain/usr/lib` là xong.

**Bẫy bảy: phải tắt feature codec trên Windows.** Bản Windows liên kết thư viện FFmpeg 9.0 dựng sẵn của BtbN, không biên dịch từ mã nguồn được, nên các feature codec như `h264`, `h265` phải được giữ nguyên không bật, nếu không build sẽ thất bại ngay.

**Bẫy tám (cái này dễ bị bỏ qua nhất): code của bạn chính là video của bạn.** Chỉ cần sửa một câu văn bản mà phải render lại cả cây. Cái nhanh của fframes là "nhanh hơn Remotion", chứ không phải "không render lại". Một scene có 3000 phần tử, đổi lại câu chữ vẫn phải đi lại một vòng rasterization. **Muốn dùng template để sản xuất hàng loạt, trước hết hãy nghĩ kỹ phần nào là hằng số ở thời điểm biên dịch.**

---

**Năm, Hướng dẫn thực hành, từ con số 0 đến khi ra video**

**Chuẩn bị môi trường**

macOS:

```sh
brew install pkg-config ffmpeg x264 x265 opus nasm ninja
```

Debian / Ubuntu:

```sh
sudo apt-get install -y yasm nasm ffmpeg libx264-dev libx265-dev libopus-dev libclang-dev clang ninja-build libvpx-dev libasound2-dev
```

Arch:

```sh
sudo pacman -S ninja yasm nasm ffmpeg x264 x265 opus clang
```

**Cách một: đi qua AI agent (khuyến nghị, cũng là điểm bán hàng chính của dự án)**

```sh
npx skills add https://fframes.studio
```

Cài xong skill `fframes-video`, để agent của bạn bắt tay vào làm ngay. Trong skill chính thức có một nguyên tắc mà tôi đặc biệt tán thưởng:

> Video chính là cái Rust crate kia và `media/`.

Mọi logic vẽ có thể tái sử dụng thì viết vào Rust, còn phụ đề có thời điểm và metadata theo từng từ thì đặt trong VTT/JSON và nạp qua cùng bộ cung cấp media. **Đưa file nguồn vào `media/` đúng như người dùng đưa cho bạn**, đừng tự ý chuyển mã hay đổi tên.

**Cách hai: tự dựng project bằng tay**

```sh
cargo install --locked cargo-fframes
cargo fframes new my-video --format landscape --fps 30 --yes
cd my-video && cargo run --release -- preview
```

Các tham số: `--template single-scene|multi-scene`, `--format landscape|portrait|square|uhd`, `--fps`, `--title`, `--backend`.

**Nếu muốn đi theo nhánh main của thượng nguồn**, hãy thêm `--git https://github.com/dmtrKovalenko/fframes`.

**Render và xuất**

```sh
cargo run --release -- render out.mp4
```

Xem trước bất kỳ ví dụ nào trong repo:

```sh
just preview hello-world
just render beta
```

**Chỉ xuất một khung hình để kiểm tra**, không cần cài Skia vẫn chạy được:

```sh
cargo fframes new my-cpu-video --backend cpu --yes
cd my-cpu-video && cargo run --release -- frame 1s
```

**Project dùng backend CPU không có lệnh `preview`**, đây là thiết kế có chủ đích, không phải bug.

**Bước ba: đưa AI agent vào vòng lặp duyệt phim**

Đây là bước mấu chốt của quy trình này, cũng chính là nội dung mà skill chính thức nói ở phần `Follow live preview comments`.

Agent khởi động bản xem trước, rồi **liên tục đọc stdout** cho tới khi bản xem trước kết thúc. Mỗi khi nhận được một dòng JSON `fframes.review`, agent sửa lại đoạn code Rust tương ứng rồi render lại. Khi bình luận đi kèm `image_path`, agent có thể mở trực tiếp file PNG đó để xem nó nằm ở vị trí nào.

Trong bản gốc có một câu viết rất thấu hiểu:

> Submitting a comment does not start a new agent turn.

Gửi bình luận không kích hoạt lượt agent mới. Nói cách khác, hệ thống này được thiết kế để **agent chủ động thăm dò stdout**, chứ không dựa vào việc đánh thức theo sự kiện. Cách này tránh được vòng lặp hụt hẫng kiểu "agent chờ trả lời, chờ trả lời, lại chờ trả lời".

**Bước bốn: bàn giao**

Thứ tự bàn giao mà skill đưa ra là: trước hết chốt lại tông điệu của video này và điều duy nhất cần truyền tải, rồi chọn âm thanh (nhịp độ và beat của nhạc quyết định toàn bộ trục thời gian), sau đó thiết kế chuyển động, và **cuối cùng** mới viết code.

Thứ tự này nghe thì như lời thừa, nhưng đối với AI agent lại là điều kiện cần. Lỗi agent dễ mắc nhất là cứ vẽ đại ngay, rồi mới phát hiện nhịp độ sai và đập đi làm lại từ đầu.

---

**Sáu, Nhận định của tôi: dự án này hợp với ai và không hợp với ai**

**Những tình huống phù hợp, tôi liệt kê ba:**

• **Cùng một template, nhiều biến thể.** Ra 30 video khác nhau văn phong trong một tuần, khung xương của template dùng cây tĩnh (được hưởng hash cache), chỉ có văn bản và bảng màu thay đổi. Nếu sửa một chữ không phải render lại cả video, bạn sẽ cảm ơn thiết kế hash ở thời điểm biên dịch.

• **Quy trình bàn giao cần người duyệt và cần trả lại viết lại.** Sếp góp ý, agent tiếp nhận góp ý rồi sửa code, rồi ra video. Vòng lặp này trong Remotion đòi hỏi con người phải biến góp ý thành issue hoặc comment rồi viết ngược lại vào code, ma sát lớn hơn nhiều.

• **Video có âm thanh, cần khớp beat, cần chính xác đến từng khung hình.** Phụ đề, highlight từng từ, phân tích VTT, trộn âm thanh (cộng, ducking, fade in fade out, limiter chính) đều nằm sẵn trong thư viện, không cần bạn tự lắp chuỗi filter ffmpeg.

**Những tình huống không phù hợp, tôi cũng nói thẳng:**

• **Trong đội ngũ không ai viết Rust.** Đường học không phải thứ có thể nuốt chửng trong một tuần, chi phí tuyển người là rất thật. Nếu bạn chỉ có frontend và thiết kế, thế mạnh tuyển người của Remotion áp đảo áp đảo.

• **Dự án cần tái sử dụng nhiều thư viện component React có sẵn.** fframes là cây SVG, không phải DOM. Thư viện biểu đồ, thư viện animation, thư viện component tương tác của bạn đều không dùng được.

• **"Tôi muốn làm một animation 3D phức tạp."** Nó đúng là có năng lực 3D (`fframes::three_d`, tích hợp Three.js), còn có cả lớp GPU shader (nền SkSL + ray marcher của Shadertoy được cắt vào thẻ), nhưng đây là 3D ở phía Rust, không phải 3D ở phía WebGL. Độ dày hệ sinh thái vẫn kém Three.js cả một đẳng cấp.

• **Chơi Lottie thuần túy.** Nó có hỗ trợ Lottie, nhưng với loại video kiểu "mọi animation đều là file Lottie, nhạc được tổng hợp trong Rust" thì dùng công cụ có sẵn sẽ nhanh hơn.

**Tóm lại lập trường của tôi**: nếu bạn đã dùng AI agent để sản xuất video hàng loạt, fframes đáng để bạn bỏ ra một buổi chiều thử; còn nếu bạn đang xây dựng một đội ngũ sản xuất video theo kiểu truyền thống, Remotion vẫn là lựa chọn an toàn hơn.

**Ba việc bạn có thể làm ngay bây giờ:**

1. Lấy một video 10 giây đơn giản nhất mà bạn đã từng làm, dựng lại bằng fframes, chỉ để cảm nhận thời gian thực tế từ "sửa một dòng" đến "có video". Con số đó sẽ tự quyết định thay bạn.
2. Trong quy trình hiện tại đang chạy video hàng loạt của bạn, hãy **tách riêng bước tốn nhiều thời gian công của con người nhất**. Nếu bước đó là "người ngồi xem phim rồi trả lại", thì kênh xem trước native cộng với kênh bình luận JSON giải quyết trực tiếp được; nếu bước đó là "tìm tư liệu", thì đổi framework sẽ không giúp ích gì.
3. Nếu đã quyết định thử, **việc đầu tiên là fork repo và khóa phiên bản**, đừng phụ thuộc trực tiếp vào latest của crates.io. Với một dự án do một người duy trì, fork của bạn chính là lớp bảo hiểm của bạn.

---

Eric|瑞哥
Quảng Đông, Thâm Uyên

✅Cựu kiến trúc sư IBM｜Đồng tác giên cuốn sách blockchain «Công nghệ lõi và Ứng dụng Blockchain»
Kho mã nguồn kỹ thuật:https://github.com/gyc567
Trang web cá nhân:www.topdigg.com
💼CTO trước đây của một công ty quản lý tài sản tại Singapore
👉Chủ xuyên suốt tài khoản công khai「Ruige Guan Shi」
💎Tập trung vào: tạo giàu và giữ giàu
🎯Chuyên về nhóm chủ doanh nghiệp: dùng AI để cắt giảm chi phí và nâng cao hiệu quả
WeChat:360369487

---

**🏢 Triển khai AI ở doanh nghiệp: phát triển tùy chỉnh kho tri thức KumoAI**

Tôi đã biến việc triển khai AI cho doanh nghiệp thành sản phẩm của riêng mình: **KumoAI - trung tâm văn phòng AI cấp doanh nghiệp**.

Tri thức, dữ liệu kinh doanh, dữ liệu khách hàng của doanh nghiệp nằm lại trên máy chủ nội bộ của chính họ, triển khai private, dữ liệu không ra khỏi nơi. Nó không phải là một công cụ chat, mà là một hệ thống nhân viên số liên tục tiến hóa và tối ưu hóa theo quy mô kinh doanh: tài liệu đưa vào là có thể được tìm kiếm và gọi lại; dùng càng nhiều, AI càng hiểu cách diễn đạt và cách làm của công ty; kinh nghiệm biến từ "nằm trong đầu một ai đó" thành "mọc lên trong hệ thống".

Trang web: kumolabsai.com

---

Trong thời đại nhịp độ nhanh này, tôi vẫn tin vào sức mạnh kết nối trực tiếp, trong phạm vi nhỏ và mật độ cao.

Tôi cố gắng xây dựng một vòng tròn chủ doanh nghiệp "đã bóc bỏ bong bóng", tập trung chú ý vào:

🔹 Toàn miền thương mại điện tử: livestream trong nước, thương mại điện tử xuyên biên giới và ươm mầm dự án ra quốc tế

🔹 Đầu tư mạo hiểm và đầu tư công nghiệp: kết nối nguồn lực tài chính ngân hàng, tài trợ và M&A cho doanh nghiệp

🔹 Hệ sinh thái nội dung: tổ chức MCN, ma trận KOL và tích hợp thương hiệu

🔹 Xây dựng tổ chức: thiết lập đội ngũ cốt lõi và tìm kiếm lãnh đạo cấp cao

**[Buổi gặp mặt trực tiếp của tôi]**

Không tổ chức hội nghị lớn, chỉ tổ chức những "buổi gặp nhỏ".

✅ Câu lạc bộ nhà sáng lập: phân tích sâu các bài toán kinh doanh

✅ Bữa cơm kín của các chủ doanh nghiệp: kết nối những tâm hồn cùng tần số, thậm chí giải quyết những chuyện lớn trong đời (vòng tròn người độc thân chất lượng)

✅ Salon chuyên ngành: tập trung vào một mảng cụ thể và thúc đẩy hợp tác thực chất

**Tiêu chí chọn lọc:**

Chỉ hoan nghênh những nhà sáng lập/đối tác đã có kết quả, có ranh giới rõ ràng, có tư duy dài hạn.

Thời gian quý giá, chỉ dành cho những người thực sự có giá trị.
