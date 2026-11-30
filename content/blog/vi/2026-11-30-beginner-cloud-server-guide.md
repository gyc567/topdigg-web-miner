---
title: "Hướng dẫn cloud server cho người mới: mua máy, SSH và thiết lập ngày đầu"
date: "2026-11-30"
description: "Giải thích dễ hiểu cloud server (VPS) là gì, cách chọn, mua, đăng nhập SSH và việc cần làm ngày đầu—kèm liên kết mua phù hợp người mới."
author: "ERIC"
tags:
  - Cloud Server
  - VPS
  - RackNerd
  - SSH
  - Linux
  - Hướng dẫn người mới
  - Tutorial
categories:
  - Tutorial
  - Cloud Computing
  - Vận hành cơ bản
---

> **Link mua nổi bật cho người mới**  
> Muốn máy tập giá dễ chịu, ít vướng:  
> **[→ Mua cloud server trên RackNerd](https://my.racknerd.com/aff.php?aff=18149)**  
> Phần còn lại dẫn bạn từ khái niệm tới phiên SSH đầu tiên.

---

## Bài này dành cho ai?

- Đã nghe “cloud server / VPS” nhưng chưa hiểu nó là gì
- Muốn dựng site, chạy script, học Linux mà sợ bấm nhầm
- Cần **checklist làm theo thứ tự**, không phải danh sách thuật ngữ

Sau bài này bạn làm được: **hiểu khái niệm → mua gói hợp lý → đăng nhập và setup cơ bản**.

---

## 1. Cloud server là gì? (một câu)

Laptop của bạn như bàn làm việc ở nhà: tắt máy thì mọi thứ dừng.

**Cloud server (thường gọi VPS)** giống **thuê một bàn trong data center luôn bật 24/7**:

- Nhà cung cấp lo phần cứng và mạng
- Bạn đăng nhập từ xa để cài phần mềm, chạy web, lưu file
- Trả theo tháng/năm—không cần tự mua thiết bị phòng máy

Thuật ngữ thường gặp:

| Thuật ngữ | Nghĩa dễ hiểu |
|-----------|----------------|
| Cloud server | Máy tính từ xa do nhà cloud cung cấp |
| VPS | Virtual Private Server—lựa chọn phổ biến cho người mới |
| Dedicated | Cả máy vật lý—đắt hơn, chưa cần lúc đầu |

Người mới: **một VPS rẻ là đủ để học**.

---

## 2. Mua xong làm được gì?

Ví dụ thực tế:

1. **Website / blog cá nhân** trên internet  
2. **Tự động hóa**—bot, cron vẫn chạy khi laptop tắt  
3. **Học Linux**—gần môi trường thật hơn VM local  
4. **Backend nhỏ**—API, DB, staging  

Không phải máy chơi game hay dựng video. Cấu hình entry khiêm tốn nhưng rất hợp để học và dịch vụ nhẹ.

---

## 3. Chỉ cần nhìn 5 con số

1. **CPU** — 1–2 nhân là đủ lúc đầu  
2. **RAM** — **tối thiểu 1GB**, **2GB** thoải mái hơn  
3. **Ổ cứng** — **20GB+**, ưu tiên SSD / NVMe  
4. **Traffic** — site cá nhân thường dư; xem hạn mức tháng  
5. **Vị trí máy** — càng gần người dùng càng nhanh  

Hệ điều hành:

- Chọn **Ubuntu 22.04 / 24.04 LTS**  
- Tạm bỏ Windows Server (đắt, nặng)

---

## 4. Chọn nhà cung cấp thế nào?

Ưu tiên:

- Thanh toán thẻ / PayPal  
- Có panel (bật máy, cài lại OS, xem IP)  
- Không đầy review “biến mất” / “không reinstall được”  
- Giá entry hợp lý (vài chục USD/năm khá phổ biến)

### Gợi ý trong bài: RackNerd

Thường có VPS KVM giá tốt, panel đủ dùng để học và dựng site.

**Link mua:**  
**[https://my.racknerd.com/aff.php?aff=18149](https://my.racknerd.com/aff.php?aff=18149)**

Mẹo chọn gói:

- Lần đầu: **gói rẻ nhất vẫn học được cả quy trình**  
- Site + DB: nên **2GB RAM**  
- Trước khi trả tiền: chọn Ubuntu và ghi nhớ region

---

## 5. Từ đặt hàng đến “chìa khóa”

### Bước A: Mở link và chọn gói

1. Mở **[trang RackNerd](https://my.racknerd.com/aff.php?aff=18149)**  
2. Chọn gói entry (CPU / RAM / disk / traffic)  
3. Chọn vị trí  

### Bước B: Thanh toán

1. **Hostname** — ví dụ `my-first-vps`  
2. **OS** — `Ubuntu 22.04` hoặc `24.04`  
3. Tạo tài khoản và trả tiền  

### Bước C: Lấy thông tin đăng nhập

- **IP**  
- **Username** (thường `root`)  
- **Password** hoặc hướng dẫn SSH key  

Lưu ba thứ này an toàn. Đừng dán mật khẩu vào chat công khai.

---

## 6. Đăng nhập SSH lần đầu

### Mac / Linux

```bash
ssh root@IP_CỦA_BẠN
```

Gõ `yes` khi hỏi host key, rồi nhập mật khẩu (thường không hiện ký tự).

Thành công sẽ thấy dạng:

```text
root@my-first-vps:~#
```

### Windows

1. **Windows Terminal / PowerShell**: cùng lệnh `ssh`  
2. Hoặc **PuTTY**, điền IP, user `root`, mật khẩu  

Không vào được thì kiểm tra:

- Sai IP / user / mật khẩu  
- Mạng chặn cổng 22  
- Máy đã bật trên panel  

---

## 7. Bốn việc ngày đầu

### ① Cập nhật hệ thống

```bash
apt update && apt upgrade -y
```

### ② Tạo user thường

```bash
adduser alice
usermod -aG sudo alice
```

```bash
ssh alice@IP_CỦA_BẠN
```

### ③ Đổi cổng SSH? (để sau)

Giữ cổng 22 lúc đầu, nhưng dùng **mật khẩu mạnh hoặc SSH key**.

### ④ Bật firewall (Ubuntu)

```bash
ufw allow OpenSSH
ufw enable
ufw status
```

Cho phép SSH **trước** khi enable UFW.

---

## 8. Kiểm tra máy còn sống

```bash
hostname
uptime
free -h
df -h
```

Test web nhỏ (tuỳ chọn):

```bash
apt install -y nginx
systemctl status nginx
```

Mở `http://IP_CỦA_BẠN`—thấy trang chào Nginx là ổn.

---

## 9. Tám lỗi người mới hay gặp

1. Mật khẩu yếu  
2. Đăng mật khẩu root công khai  
3. Không backup trước khi reinstall  
4. Cài panel nặng trước khi biết SSH  
5. Bỏ qua email chào mừng  
6. Chọn OS lạ thay vì Ubuntu LTS  
7. Mạng công ty chặn SSH—thử hotspot điện thoại  
8. Không đọc hạn traffic → phí phát sinh  

---

## 10. Học tiếp gì?

- Hosting: Nginx / WordPress  
- Tự động hóa: cron  
- Bảo mật: SSH key, tắt mật khẩu  
- Backup định kỳ  

Nguyên tắc: **vòng kín nhỏ nhất trước, thêm tính năng sau.**

---

## Bắt đầu ngay: link mua

### **[👉 Mua cloud server trên RackNerd](https://my.racknerd.com/aff.php?aff=18149)**

Tóm tắt:

1. Mở link → gói entry + Ubuntu  
2. Lưu IP / user / mật khẩu  
3. `ssh root@IP`  
4. Update → tạo user → firewall  
5. Rồi mới cài thứ bạn thực sự cần  

Gặp lỗi thì copy nguyên dòng lỗi để tìm. Chúc bạn lên được máy đầu tiên.
