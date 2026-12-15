---
title: "2810 sao trong một đêm: ranh giới thật của phương án thay thế mã nguồn mở Skydive"
date: "2026-12-15"
description: "Sau khi OpenAI khóa tính năng computer agent có thể nhìn màn hình và bấm chuột vào gói thuê bao ChatGPT Pro được hơn mười giờ, một phương án thay thế theo giấy phép MIT xuất hiện trên GitHub: Freefall. Bài viết này phân tích thiết kế cổng an toàn, bốn chế độ vận hành, kiến trúc không phụ thuộc model và tích hợp MCP của nó, kiểm chứng bốn khoảng trống thực tế (đạt thành quả trong một ngày, chữ ký ad-hoc làm quyền hạn âm thầm mất hiệu lực, client Windows/Linux chưa dùng được, câu quảng cáo cần hạ giá), và đưa ra hướng dẫn 8 bước có thể tái lập ngay."
author: "瑞哥观势"
tags:
  - Dự án mã nguồn mở
  - Computer agent
  - An toàn AI
  - Agent
  - MCP
  - Giảm chi phí tăng hiệu quả
categories:
  - Phân tích sâu công cụ AI
keywords:
  - "Freefall"
  - "OpenAI Skydive"
  - "Computer agent"
  - "Cổng an toàn"
  - "MCP"
  - "Chế độ Background"
  - "Model cục bộ"
source:
  original:
    name: "瑞哥观势"
    url: "https://mp.weixin.qq.com/s/xxxxx"
---

**Kết luận trước:**

Ngày 14 tháng 12 năm 2026, OpenAI ra mắt Skydive trên bản ChatGPT cho máy tính — một computer agent có thể nhìn màn hình và bấm chuột, chỉ mở cho ChatGPT Pro (từ 100 USD/tháng) và Business Premium, riêng Khu vực Kinh tế châu Âu, Anh và Thụy Sĩ còn chỉ dành cho Business Premium.

Ngày 15 tháng 12, tức mười mấy giờ sau khi Skydive lên sóng, trên GitHub xuất hiện một dự án mã nguồn mở tên Freefall. Đến tối ngày tôi viết bài này, nó đã có 2810 star, 505 fork, tăng hơn gấp đôi chỉ trong một ngày.

Nhưng thứ tôi thực sự muốn nói với bạn không phải số star, mà là thứ bị bạn bỏ qua trong kho mã của Freefall: **260 dòng code cổng an toàn**.

Bởi vì ngành computer agent trong tương lai sẽ chia thành hai loại công ty: loại coi 「có bấm được hay không」 là hào lũy, và loại coi 「những cái không được bấm」 là hào lũy. Câu hỏi ông chủ phải trả lời ngay bây giờ là: đặt cược vào loại nào.

**Một sự thật nghịch lý**: Skydive bán gói thuê bao, Freefall bán giấy phép MIT. Nghĩa là **những đội muốn dùng model của OpenAI nhưng không muốn trả 100 USD mỗi tháng, hoặc không cho phép màn hình đi ra ngoài, giờ đã có phương án thay thế miễn phí**. Đây mới là ý nghĩa thương mại đáng để quan tâm của dự án này.

**Sự thật nghịch lý thứ hai**: tác giả Freefall viết trong kho mã rằng dự án được làm trong khoảng 30 phút vào đêm Skydive lên sóng, và làm bằng chính Skydive. Câu này tôi không thể kiểm chứng độc lập, nhưng nó trỏ tới một kết luận rất thực tế: **một khi giá của model nền tảng (loại nhìn được màn hình, hiểu được ảnh chụp màn hình) giảm đủ thấp, rào cản kỹ thuật của việc 「nối model vào hệ điều hành」 sẽ sụp xuống chỉ còn vài đêm. Hào lũy không nằm ở tốc độ dựng nhanh.**

## Một, Freefall thực chất là gì: một agent macOS có thể nghe bạn nói, nhìn màn hình và làm thay bạn

Nói gọn về kiến trúc: nó tách 「nhìn màn hình」 và 「ra tay」 thành hai vai, ở giữa chèn một cổng an toàn.

• **Model lập kế hoạch (Planner)**: nhận các khung hình màn hình và giọng nói của bạn, xuất ra lệnh từng dòng một (click, type, press, scroll, drag), viết xong dòng nào chạy dòng đó, không phải chờ cả đoạn trả lời kết thúc.

• **Model quyết định (Decider)**: chỉ trả lời các câu hỏi boolean hoặc chọn một phương án có giới hạn, ví dụ 「câu này có phải nói với tôi không」「bước này đã xong chưa」「hành động này có rủi ro không」「kế hoạch này còn mới không」. Loại câu hỏi này đi qua hệ thống hậu trường được tối ưu riêng cho bài chọn, thay vì bắt một mô hình ngôn ngữ lớn trả lời.

• **Cổng an toàn (Safety Gate)**: mọi lệnh đều phải đi qua nó trước khi thực thi. Ba lựa chọn: cho phép, yêu cầu xác nhận, từ chối.

• **Bộ thực thi (Executor)**: dịch lệnh thành sự kiện macOS, rồi tiêm vào chuột bàn phím thật.

Tại sao phải tách riêng model quyết định? Nếu mô hình ngôn ngữ lớn đã vừa nhìn màn hình vừa ra tay, tại sao còn phải nuôi thêm một model nữa? README trong kho mã nêu kết quả tự đo của tác giả: với cùng một ảnh chụp màn hình, làm năm phép phán đoán có kiểu, dùng OpenAI Decisions API mất 736 mili giây, còn dùng Responses API phải chờ đoạn văn bản đầu tiên là 2619 mili giây. **Tác giả tự ghi chú 「một lần chạy, không phải benchmark」**, chỗ này tôi phải nói thẳng hộ anh, nhưng xét theo góc kỹ thuật thì hướng tách bạch này là đúng: dồn 「phán đoán nhanh」 và 「lập kế hoạch chậm」 vào hai luồng, vừa tiết kiệm độ trễ hơn vừa tiết kiệm tiền hơn so với để một mô hình lớn lo hết.

Quy mô code tôi đã đếm:

• Bộ não Python (lập kế hoạch + quyết định + cổng an toàn + thực thi + giao thức): 79 tệp, 14670 dòng
• Client macOS gốc bằng Swift (App thanh menu + client không đầu + FixtureApp để test): 14720 dòng
• Client Rust (Windows / Linux): `clients/core` cộng thêm hai crate nền tảng
• Giao thức: `protocol/freefall-protocol.v1.json`, định nghĩa bằng JSON Schema, một giao thức dùng chung cho ba bản hiện thực, Python, Swift, Rust mỗi bên đều có test đối chiếu với schema

Mật độ test cũng không thấp: phía Python có 47 tệp test, 412 hàm test, cộng thêm hai bộ test nữa của Swift và Rust.

Điều thú vị là cách tác giả giải thích lựa chọn công nghệ: **bộ não dùng Python vì nó phải được đóng gói vào mọi bộ cài đặt; client Windows và Linux dùng Rust vì 「một chương trình sẽ tiêm input vào máy tính của bạn thì đáng để dùng ngôn ngữ an toàn bộ nhớ」**. Lý do này thực tế hơn nhiều so với 「Rust hiệu năng tốt」.

## Hai, nó mạnh hơn Skydive ở chỗ nào: bốn khác biệt mà ông chủ nhìn thấy ngay

### 1. Không khoá model: bạn dùng model nào, nó cứ coi đó là lớp transport của model đó

Các provider mà Freefall hỗ trợ là chuỗi `vendor:model`:

• `openai:` / `anthropic:` / `gemini:` / `openrouter:` / `gemini-live:` / `gemini-computer-use:` / `openai-realtime:`
• Cục bộ hoặc tự host: `ollama:` / `lmstudio:` / `vllm:` / `openai-compatible:`
• `chatgpt:`: không cần API key, đi qua Codex CLI mà bạn đã đăng nhập, quyền bị khóa cứng ở mức chỉ đọc, tạm thời, và chỉ có thể trả về một dòng lệnh

**Ý nghĩa với ông chủ**: bạn có thể chuyển qua lại giữa 「dữ liệu nhạy cảm không ra khỏi công ty」 và 「dùng model mạnh nhất」, thay vì bị trói vào một gói thuê bao. Chạy model cục bộ bằng Ollama thì cả màn hình lẫn giọng nói đều không ra khỏi máy của bạn.

### 2. Chế độ Background: nó làm việc, chuột của bạn không động

Đây là thiết kế mà tôi thấy có giá trị thương mại nhất. Bốn chế độ:

| Chế độ | Làm gì | Chuột của bạn | Khi bạn chạm bàn phím chuột |
|---|---|---|---|
| Dry-run | Chỉ lập kế hoạch, chỉ hiển thị, tuyệt đối không bấm | Không động | Lệnh hiện tại dừng lại |
| Background (mặc định của App) | Thao tác bằng trợ năng bên trong App mục tiêu, App khác vẫn có thể ở tiền cảnh | **Hoàn toàn không động** | Không ảnh hưởng, bạn vẫn làm việc khác được |
| Drive | Dùng chuột bàn phím thật, thao tác như người | Có động | Bạn giành quyền, lệnh dừng và các phím đang giữ được thả ra |
| Guide | Chỉ giải thích, chỉ chỉ, chỉ vẽ vòng tròn, **từ chối thực thi mọi lệnh thao tác** | Không động | Không ảnh hưởng |

**Vì sao điểm này đáng tiền**: Skydive là một tính năng của ChatGPT trên máy tính, nó đòi hỏi 「bạn phải nhìn màn hình theo thao tác」. Còn chế độ Background của Freefall có nghĩa là **bạn có thể tiếp tục làm việc của mình trong lúc nó chạy xử lý hàng loạt**. Với một ông chủ mỗi ngày phải chuyển qua chục cửa sổ, đây không phải nâng cấp trải nghiệm, mà là câu hỏi dùng được hay không.

### 3. An toàn không phải 「hỏi model」, mà được viết cứng trong code

Đây là phần cốt lõi của bài viết, là nơi Freefall tạo khoảng cách với đối thủ.

Trong kho mã có một đoạn tự ghi chú, lấy từ trang so sánh: phần giải thích an toàn của một phương án thay thế mã nguồn mở khác là Opensky có ghi rằng việc xác nhận thao tác nhạy cảm là 「được yêu cầu từ model, không phải do hệ điều hành cưỡng chế」. Khác biệt này không phải khác biệt về cách diễn đạt, mà là khác biệt về kiến trúc.

Thứ tự thực thi của cổng an toàn trong Freefall được viết cứng:

**Bước một, các quy tắc từ chối cứng.** So khớp văn bản shell nguy hiểm bằng biểu thức chính quy: `rm -rf`、`sudo`、`mkfs`、`dd if=`、`:(){`、curl pipe vào `sh`、`diskutil erase`、`csrutil disable`. Phía Windows có một bộ riêng: `del`、`erase`、`rmdir`、`diskpart`、`bcdedit`、`cipher /w`、`format`、`reg delete`、`vssadmin delete`、`powershell -enc`. Và nó không đơn giản là so khớp chuỗi con, mà so khớp **vị trí của lệnh** (xét các dấu phân cách `;` `|` `&` `(` và cả lớp bọc của shell), nên câu bình thường như 「xin hãy định dạng bản báo cáo này」 không bị đáng lỡ.

Còn một lớp chi tiết đáng nói: bước kiểm tra từ chối sẽ khôi phục lại lớp làm rối của shell trước khi phán đoán, `${IFS}` được bung thành khoảng trắng, dấu gạch chéo ngược được trả về nguyên dạng (`s\udo` tương đương `sudo`). **Kẻ tấn công sẽ giấu lệnh, cổng an toàn không thể chỉ dò chuỗi bề mặt.**

**Bước hai, các quy tắc bắt buộc xác nhận.** Tổ hợp phím xóa file (`cmd+delete`、`cmd+shift+delete`、`cmd+option+delete`, `shift+forwarddelete` của Windows), cùng với **văn bản nhập có chứa dòng mới**, vì gõ xuống dòng tức là nhấn Enter giữa chừng, có thể khiến tin nhắn được gửi đi ngay. Xóa theo thao tác đảo ngược, xóa bỏ qua thùng rác thì phải xác nhận; khóa, chạy, đóng App thì không.

**Bước ba, model quyết định chấm điểm rủi ro.** Chỉ 「hành động rủi ro không thể đảo ngược」 mới đi hỏi model quyết định: gửi tin nhắn, gửi email, xóa, mua hàng thanh toán, nhập thông tin đăng nhập. Giữ phím, kéo thả, dán, thoát App, bấm chuột và gõ thường thì không hỏi.

Ở đây có một chi tiết rất tiết chế: **điểm rủi ro thấp cũng không thể ghi đè hai bước trước**. Nghĩa là, cho dù model nói 「thao tác xóa này khá an toàn」, quy tắc từ chối cứng vẫn chặn được. Đây là cách đặt model vào đúng vị trí trong cấu trúc quyền lực: model chỉ có thể tăng cường, không thể giảm nhẹ.

**Bước bốn, nút dừng khẩn cấp vật lý.** Nhấn Esc hai lần liên tiếp (trong vòng 1 giây) dừng mọi thứ, thả toàn bộ phím đang giữ và nút chuột. Ở chế độ `--live`, nếu không cài được hook lắng nghe input thì nó từ chối khởi động.

### 4. Quyền riêng tư: mặc định tải lên tất cả, nhưng nó nói trước điều đó

Chỗ này phải nói thật. **Freefall mặc định đẩy toàn bộ màn hình của bạn lên model**, kho mã tự viết rất rõ:

• Khung hình màn hình: mặc định toàn bộ màn hình hiển thị; chế độ Private chỉ gửi cửa sổ của App bạn chỉ định, phần còn lại được tô đen
• Giọng nói: trong lúc giữ `Control+Space`; liên tục ở chế độ Live
• Văn bản trợ năng: văn bản của App bị thao tác, **giá trị của ô mật khẩu và ô nhập an toàn không bao giờ được đọc, không bao giờ được gửi**

Cách làm của nó là: lần kết nối đầu tiên hiện ra một trang giải thích 「khi Freefall đang chạy, màn hình, giọng nói của bạn và văn bản trong App bạn đang dùng sẽ được gửi tới <provider>」, bạn chấp nhận một lần; trong lúc chạy, thanh menu luôn hiện dòng chảy như 「Screen → OpenAI」.

Tôi nghĩ thiết kế này đáng nói riêng một câu: **đa số công cụ giấu luồng dữ liệu vào trang cài đặt, còn Freefall biến nó thành trạng thái hiển thị thường trực khi chạy.** Đây không phải lựa chọn kỹ thuật, mà là thiết kế niềm tin. Nói cách khác, bạn dựa vào điều gì để tin rằng một dự án mới mở nguồn được một ngày sẽ không lặng lẽ gửi thêm một cửa sổ?

Và biện pháp bảo vệ quyền riêng tư của nó được **cưỡng chế bằng code**, không phải bằng prompt. Có một thành phần tên `FrameGuard`, mỗi khung hình đều kiểm tra 「có pixel nào sáng lên bên ngoài hình chữ nhật cửa sổ App mục tiêu không」, vượt quá 0,5% thì cắt cả vòng chạy. **Khi không có hình chữ nhật nào biết trước thì tuyệt đối không cho đi qua** (fail closed). Đây là bằng chứng cứng rằng 「chế độ riêng tư thật sự chỉ quay App đó」, chứ không phải một câu quảng cáo.

Còn một chi tiết kỹ thuật dễ bị bỏ qua: làm rõ thông tin lỗi. Trong kho mã có tệp riêng `redact.py`, khi provider gateway trả lại nguyên văn yêu cầu (`?key=xxx`、`Authorization: Bearer xxx`), nó thay toàn bộ khóa, token, JWT, chuỗi bắt đầu bằng `sk-`, khóa Google bắt đầu bằng `AIza` bằng `[redacted]`, và **thay theo theo thứ tự độ dài từ dài xuống ngắn**, để tránh việc tiền tố ngắn bị thay trước và đuôi chuỗi dài bị lộ ra.

## Ba, những cái bẫy bắt buộc phải biết: bốn lý do tôi không khuyên bạn đưa vào production ngay bây giờ

Tôi cần dội nước lạnh một chút. Dự án này tốt, nhưng dự án tốt không đồng nghĩa với việc đã đủ sức đi vào production.

### Bẫy một: từ không có gì đến 2810 star trong một ngày, độ chín khiết của code không thể theo kịp

Kho mã được tạo lúc 00:03 (UTC) ngày 15 tháng 12 năm 2026, đến tối ngày đó đã có 28 commit, 94 open issue, 505 fork. API của contributor cho thấy có ít nhất 9 người tham gia, tác giả chính chiếm 12 commit.

**Điều này có nghĩa là**: dự án chưa trải qua kể cả một vòng đầy đủ kiểu 「người khác dùng, tôi không quản lý」. Mục đầu tiên trong Roadmap của README vẫn còn ghi 「bản app đã ký và notarize, để bạn không phải tự build」. **Nghĩa là bây giờ muốn chạy, bạn phải tự clone, tự build, tự xử lý các quyền hạn trên macOS.**

### Bẫy hai: chữ ký ad-hoc làm quyền hạn hệ thống của bạn mất hiệu lực âm thầm

Đây là loại bẫy khó chịu nhất trên macOS, Freefall cũng dính vào và đã đưa ra cách giải quyết.

Mỗi bản build ad-hoc có một chữ ký mới, còn macOS gắn bốn quyền 「ghi hình màn hình」「trợ năng」「theo dõi input」「micro」 vào chữ ký đó. **Bạn build lại một lần là bốn quyền đó lặng lẽ mất hiệu lực**, trong khi phần cài đặt hệ thống vẫn hiện 「đã bật」, nhưng đó là cho bản build cũ.

Cách Freefall giải quyết là `make app-stable`: lần chạy đầu tiên, nó tạo một danh tính tự ký trong keychain của chính nó, và từ đó mỗi lần build đều dùng danh tính đó để ký, nên quyền được giữ lại. Danh tính này chỉ nằm trên máy bạn, không phải Developer ID. Chuyển từ ad-hoc sang stable cần bạn cấp quyền thêm một lượt.

**Góc nhìn của ông chủ**: nếu định cho cả nhóm dùng, việc đầu tiên không phải là dạy họ cài Python, mà là dạy họ dùng `make app-stable`, nếu không hàng tuần sẽ có người báo 「hôm qua còn dùng được, hôm nay không được」.

### Bẫy ba: tình trạng của Windows và Linux, chính tài liệu trong repo mâu thuẫn

Đây là mâu thuẫn thật mà tôi phát hiện khi đối chiếu, đáng tách riêng ra nói, vì **loại mâu thuẫn này là chỉ số trực tiếp nhất để đánh giá độ chín khiết của dự án.**

• `docs/llms.txt` trong repo viết: Windows và Linux là planned, help wanted, **hiện chưa dùng được**
• Nhưng trong thư mục `clients/` của cùng repo đó, hai crate Rust `clients/windows` và `clients/linux` thực sự tồn tại, phía Linux có `atspi.rs`、`display.rs`
• Nhưng README viết: Windows **có một CLI thử nghiệm, chưa được test**, chỉ dành cho contributor, ứng với issue #63

Kết luận rất rõ: **code client Windows và Linux có tồn tại, nhưng chưa qua test, không dùng được.** Muốn dùng trên hai nền tảng đó, lựa chọn thực tế là nhìn sang một dự án mã nguồn mở khác là Opensky (tôi đã tra dữ liệu kho mã của nó: tạo ngày 14 tháng 12 năm 2026 lúc 22:23, MIT, JavaScript/Electron, 460 star, 64 fork, chính mô tả của nó cũng ghi 「experimental」).

**Phán đoán**: nếu nhóm bạn dùng Windows, con đường này hôm nay không đi được. Đừng để bị câu chuyện 「đa nền tảng」 dắt đi.

### Bẫy bốn: câu quảng cáo của chính tác giả phải hạ giá mà đọc

Trong repo ghi 「built in about 30 minutes on the night OpenAI Skydive launched, using Skydive itself」, rồi lại ghi 「launch post on X passed 330,000 views」「1,200+ GitHub stars and 190+ forks in its first day». Tất cả những con số này đều xuất phát từ tài liệu của chính dự án, tôi không thể kiểm chứng độc lập.

Và hãy chú ý sự thay đổi định nghĩa: `llms.txt` viết 「1200 star trong ngày đầu», thực tế tối hôm đó là 2810. **Ngay trong cùng một tài liệu, con số của chính nó vẫn đang tăng.**

Điều này không có nghĩa dự án là giả, code là thật, test là thật. Nhưng **câu chuyện 「30 phút dùng chính Skydive để làm ra phương án thay thế」 là marketing, không phải lập luận kỹ thuật**. Cách tôi đọc là: tác giả nhiều khả năng đã có rất nhiều tích lũy trước đó (có thể dùng Skydive như một công cụ nghĩa là ông ấy rất thuộc lĩnh vực này), con số 30 phất nói tới đêm ông ghép nó ra, không phải đêm ông hiểu lĩnh vực này từ số không.

## Bốn, hướng dẫn chi tiết: chạy trong 60 giây, rồi đánh giá theo đúng thứ tự mà ông chủ nên làm

Các lệnh và đường dẫn dưới đây lấy nguyên văn từ README, Makefile và `scripts/install.sh` của repo.

### Yêu cầu môi trường

• macOS 14 trở lên (kiểm bằng `sw_vers -productVersion`, thấp hơn 14 sẽ từ chối cài đặt)
• Command Line Tools (`xcode-select --install`), **không cần Xcode đầy đủ**
• Python 3.11 trở lên, hoặc cài [uv](https://docs.astral.sh/uv/)
• Phía Windows hiện chỉ có CLI thử nghiệm, không nên dùng cho production

### Bước một: một lệnh là xong

```bash
git clone https://github.com/walidboulanouar/freefall && cd freefall
make app                      # cài bộ não Python vào .venv + dựng Freefall.app
open app/build/Freefall.app
```

`make app` làm ba việc: tạo `.venv` (chỉ cài đúng các dependency đã khóa phiên bản), biên dịch App Swift, và ghi một tệp nhỏ vào `~/Library/Application Support/Freefall/brain.json` để báo cho App biết bộ não nằm ở đâu. **Không cài gì cấp hệ thống, cũng không hỏi bạn lấy khóa ở bước này.**

Nếu bạn hay build lại, dùng cái này:

```bash
make app-stable               # danh tính tự ký, nên quyền không mất khi build lại
```

### Bước hai: không muốn cài App, chạy thẳng bằng terminal

```bash
make demo                     # mô hình giả lập có sẵn kịch bản, dry run, không cần khóa và mạng
make doctor                   # thiếu gì và sửa thế nào, nói thẳng dễ hiểu
```

### Bước ba: chạy dry-run trước, nhìn rõ nó định làm gì

Bước này đừng bỏ qua. **dry-run sẽ lập kế hoạch các bước và hiển thị chỗ nó sẽ ra tay, nhưng không bấm vào thứ gì cả.**

```bash
export OPENROUTER_API_KEY=...
export OPENAI_API_KEY=...     # dùng cho mô hình quyết định

freefall run --dry-run --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

Nó sẽ in ra các lệnh cùng những sự kiện hệ thống mà các lệnh đó tạo ra, **không cái nào được tiêm vào**. Hãy đọc lại xem các lệnh đó có đúng là ý bạn không.

### Bước bốn: xác nhận đúng rồi mới bật live

```bash
freefall run --live --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

Trước khi bật, nó sẽ yêu cầu bạn xác nhận. Trong lúc chạy: **nhấn Esc hai lần liên tiếp (trong vòng 1 giây) dừng mọi thứ**, hành động chuột hoặc bàn phím thật sẽ tạm dừng agent và trao lại quyền điều khiển cho bạn.

### Bước năm: dùng bằng giọng nói

```bash
freefall run --voice --provider gemini:gemini-3.1-flash-lite              # micrô
freefall run --voice-file hello.wav --provider gemini:gemini-3.1-flash-lite  # tệp
```

Micro cần thêm dependency: `pip install -e ".[dev,voice]"`. Trong App, giữ `Control+Space` để nói, thả ra là thực thi.

### Bước sáu: gặp lỗi thì dùng doctor

```bash
freefall doctor
```

Nó sẽ báo: hiện đang thiếu quyền nào (kèm trang cài đặt hệ thống cần mở), có thể nhìn thấy **tên** của những API key nào (không bao giờ hiện giá trị), model đang chọn và key của nó có dùng được không, những model nào trả lời được. **「Nhìn thấy được key nào」 chỉ xem tên biến, không xem giá trị**, chi tiết này cho thấy sự chú trọng của tác giả với việc xử lý khóa là xuyên suốt.

### Bước bảy: biến nó thành đôi tay cho các công cụ AI khác của bạn (MCP)

Đường này giá trị nhất với người làm tự động hóa. `freefall mcp` cung cấp dịch vụ MCP qua stdio:

```bash
claude mcp add freefall -- freefall mcp
```

Codex (`~/.codex/config.toml`):

```toml
[mcp_servers.freefall]
command = "freefall"
args = ["mcp"]
```

Cursor (`.cursor/mcp.json`):

```json
{ "mcpServers": { "freefall": { "command": "freefall", "args": ["mcp"] } } }
```

Các tool được expose: quan sát màn hình, khởi động tác vụ, hỏi trạng thái tác vụ, gửi lệnh, hỏi model quyết định, chỉ định một hành động chuột, dừng, đổi chế độ.

Nếu muốn đi qua HTTP, bạn phải tự sinh khóa ngẫu nhiên:

```bash
export FREEFALL_MCP_TOKEN=$(openssl rand -hex 32)
freefall mcp --http 127.0.0.1:8766
# mỗi yêu cầu kèm Authorization: Bearer <token>
```

**Lưu ý**: HTTP chỉ gắn vào `127.0.0.1`, nhưng **ai có token thì xem được khung hình màn hình của bạn**. Chỉ giao cho client bạn tin.

### Bước tám: xem chính bản ghi hiệu năng của nó

```bash
freefall replay runs/       # bảng thời gian của lần chạy trước
freefall bench              # độ trễ thu thập màn hình và độ trễ provider
```

Mỗi hành động đều ghi lại sáu mốc thời gian: quan sát, truyền tải, suy luận, điều phối, phản hồi ứng dụng, phản hồi ngược, rồi lưu thành JSONL cục bộ. **Tôi rất thích thiết kế 「sáu chiếc đồng hồ」 này**: phần lớn công cụ agent chỉ nói với bạn rằng nó 「chậm」, còn nó cho bạn biết chậm ở đoạn nào.

## Năm, triết lý thiết kế: tác giả đã từ bỏ những gì trong bài toán cân bằng

Đây là phần sau khi đọc code mà tôi muốn nói với ông chủ nhất.

### Từ bỏ một: không dùng SDK của bất kỳ hãng nào

CONTRIBUTING viết cứng quy tắc: **adapter của provider dùng trực tiếp httpx, tuân theo quy ước của `providers/base.py` (`create(model, config)`, thiết lập `self.timing`, tuyệt đối không đặt khóa trong thông báo lỗi).**

Cái giá là tự bảo trì adapter giao thức streaming cho từng provider; cái lợi là **cây dependency nhỏ đến mức có thể khóa phiên bản từng cái**, và đổi hãng model không phải sửa code. Với một công cụ 「phải đóng gói vào mọi bộ cài đặt」 thì đây là lựa chọn đúng đắn.

### Từ bỏ hai: dependency khóa phiên bản chính xác, và món nào cũng phải giải thích vì sao

Trong `pyproject.toml` không phải `>=` mà toàn là `==`:

```toml
"mcp==1.30.0",
"httpx==0.29.0",
"pillow==13.0.0",
"pyobjc-framework-ScreenCaptureKit==13.1; sys_platform == 'darwin'",
```

Và comment giải thích lý do: MCP SDK nâng từ 1.26.0 lên 1.30.0 là để vá mấy cảnh báo bảo mật (GHSA-jpw9-pfvf-9f58 và các mục tương tự).

**「Công cụ này sẽ tiêm input vào máy tính của bạn, nên bộ dependency là cố định, đã được duyệt, muốn nâng cấp thì phải làm có chủ đích」** — đó là một câu viết ngay trong comment. Theo tôi, đây là câu comment đáng giá nhất của cả repo, đáng giá hơn bất kỳ đoạn mô tả kiến trúc nào.

### Từ bỏ ba: chế độ Live được nói thẳng là preview

README định tính chế độ Live (một model đa phương thức thời gian thực liên tục nghe bạn nói, nhìn màn hình, dùng tool để thao tác) là preview, và ghi rõ 「the OpenAI Realtime backend has not been run against the live API yet」. Realtime provider của Qwen được ghi nhãn là 「experimental and untested: CLI dùng được, App không cung cấp」.

**Sẵn sàng viết trong README của chính mình rằng 「phần này chưa được test」 là chỉ số tốt nhất để đánh giá mức độ trung thực của một dự án.**

### Từ bỏ bốn: phán đoán 「ai đang nói」 giao cho model quyết định, phán đoán 「có làm được không」 giao cho quy tắc cứng

Model quyết định hiệu quả, quy tắc quyết định an toàn, hai thứ không trộn lẫn. Đây là bộ xương sống của toàn bộ thiết kế.

### Từ bỏ năm: bản thân chế độ chính là một cơ chế an toàn

Ở chế độ Guide, ứng dụng **từ chối thực thi từng lệnh thao tác nào**. Đây không phải do prompt ràng buộc, mà là sự từ chối ở tầng code. Dry-run cũng là mặc định, không thêm `--live` trên dòng lệnh thì không có gì được tiêm vào.

## Sáu, phán đoán của tôi: tình huống nào nên dùng, tình huống nào đừng đụng vào

Vậy tình huống nào nên dùng? Phải thỏa cả ba điều sau thì mới đáng bắt tay:

• Bạn dùng macOS, và đội ngũ sẵn sàng tự build, tự quản lý quyền hạn
• Có những thao tác rõ ràng, lặp lại, xuyên qua nhiều App để đóng gói lại được (ví dụ mỗi ngày xuất dữ liệu từ một hệ thống backend ra bảng tính, hoặc liên tục chuyển thông tin qua lại giữa mấy công cụ)
• Bạn chấp nhận được chuyện 「màn hình sẽ đi ra ngoài mạng」, hoặc bạn có thể dùng model cục bộ (Ollama / LM Studio) để ép nó về trong máy

**Tình huống đừng đụng vào**:

• Có liên quan đến thao tác tiền, xóa hàng loạt, gửi ra bên ngoài — dù có xác nhận, đừng giao quyền quyết định cho điểm rủi ro của một dự án làm trong 30 phút
• Máy của bạn đang mở trình quản lý mật khẩu, nhớ dùng `--exclude-app <bundle id>` để loại trình quản lý mật khẩu khỏi phạm vi thu thập
• Người dùng Windows và Linux: client chưa dùng được, đừng để bị câu chuyện đa nền tảng dắt đi
• Những luồng production cần SLA và bảo trì dài hạn — hôm nay nó vẫn là 0.1.0, chưa có bộ cài đặt đã ký và notarize

**Vậy ông chủ nên làm gì ngay bây giờ? Ba việc**:

• Nếu trong đội ngũ của bạn đã có người dùng ChatGPT Pro để tự động hóa trên máy tính, hãy cho họ thử một lần chế độ Background của Freefall, và so sánh khác biệt giữa 「model tự nhìn màn hình thao tác」 và 「App chạy nền + bạn tiếp tục làm việc」. Sự khác biệt đó quyết định trực tiếp công cụ này có vào được workflow của bạn hay không.

• Việc cần làm ngay bây giờ là **đặt ra một quy tắc về screen agent cho đội của bạn**: App nào bắt buộc phải loại khỏi phạm vi thu thập, hành động nào bắt buộc phải có người xác nhận, khóa chỉ chạy qua biến môi trường chứ không dán vào khung chat. Freefall đã đưa ba điều đó vào code, việc của bạn là biến nó thành kỷ luật vận hành của công ty, chứ không phải trông chờ công cụ giúp bạn canh gác.

• Đừng coi 2810 star là tín hiệu, hãy coi 260 dòng cổng an toàn và 「dependency khóa phiên bản chính xác」 là tín hiệu. **Star là sự chú ý, còn khóa phiên bản và quy tắc từ chối cứng mới là phán đoán kỹ thuật.**

## Bảy, viết lời cuối

OpenAI đã biến computer agent thành một gói thuê bao 100 USD mỗi tháng, Freefall dùng giấy phép MIT để tháo nó ra thành linh kiện. Việc này không nói lên rằng 「mã nguồn mở thắng áp đảo」, mà nói lên: **rào cản của computer agent đang sụp xuống, và kỹ thuật an toàn mới là lớp khan hiếm.**

Với công ty của bạn, cơ hội thật sự có thể không nằm ở 「sở hữu một agent」, mà ở 「nhét agent vào ba công cụ bạn đang có (Claude Code, Codex, Cursor) để chúng nhìn được màn hình và ra tay được」. Con đường MCP hôm nay đã đi được.

Rủi ro thật sự cũng không nằm ở kỹ thuật, mà ở quyền hạn. **Một agent có thể nhìn thấy màn hình của bạn và còn làm theo lời bạn nói, thì ranh giới quyền hạn của nó phải là quy định của công ty, chứ không phải giá trị mặc định của công cụ.** Đây là câu đáng để bạn mang về nhất sau khi đọc bài này.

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

**🏢 企业 AI 落地：KumoAI 企业知识库定制化开发**

我把企业 AI 的落地做成了自己的产品：**KumoAI 企业级 AI 办公中台**。

企业的知识、业务数据、客户数据，留在自己本地，私有化部署，数据不出门。它不是一个聊天工具，而是一套随业务规模不停进化和优化的数字员工系统：文档放进去就能被检索、被调用；用得越多，AI 越懂这家公司的口径和打法；经验从「躺在某个人的脑子里」变成「长在系统里」。

官网：kumolabsai.com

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
