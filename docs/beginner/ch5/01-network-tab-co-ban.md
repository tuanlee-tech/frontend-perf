---
title: "Bài 5.1: Network Tab (Cơ bản & Đọc Waterfall)"
description: "Bài 5.1: Network Tab (Cơ bản & Đọc Waterfall) — Chương 5: Công cụ tối ưu (DevTools)"
courseId: beginner
lessonId: ch5_l1
chapterTitle: "Chương 5: Công cụ tối ưu (DevTools)"
badges: ["DevTools", "Network Tab"]
readingTime: "4 phút"
---

# Bài 5.1: Network Tab (Cơ bản & Đọc Waterfall)

<div class="lesson-badges">
  <Badge type="info" text="DevTools" /> <Badge type="info" text="Network Tab" /> <Badge type="tip" text="~4 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
**Network Tab** là "kính hiển vi mạng" cho phép bạn nhìn thấy từng yêu cầu HTTP/HTTPS mà trang web gửi đi, dung lượng thực tải, thời điểm bắt đầu, và chính xác mili-giây nào đang bị lãng phí ở khâu DNS, SSL, TTFB hay tải nội dung.

::: tip Mục tiêu sau bài học
- Thiết lập đúng môi trường đo trong Network Tab (`Disable cache`, `Network Throttling`, `Preserve log`).
- Đọc hiểu chính xác các cột cốt lõi: **Status**, **Type**, **Size (Transferred vs. Resource)**, **Time**, và **Waterfall**.
- Phân tích được 6 giai đoạn thời gian trong tab **Timing** của một request.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Waterfall (Biểu đồ thác nước):** Thanh ngang trực quan hóa toàn bộ vòng đời của từng request theo trục thời gian, giúp phát hiện nhanh các chuỗi tải nối tiếp (blocking chains) và các tài nguyên tải chậm ([Chrome DevTools - Network panel overview](https://developer.chrome.com/docs/devtools/network/overview)).
- **Transferred Size vs. Resource Size:** Khi bật chế độ *Big request rows* (hoặc xem cột Size), dòng trên là **dung lượng thực sự truyền qua mạng** (Transferred — gồm cả HTTP response headers và thân dữ liệu đã nén), dòng dưới là **dung lượng gốc sau khi giải nén** (Resource).
- **Vạch xanh dương & Vạch đỏ trên Waterfall:**
  - **Đường dọc xanh dương:** Thời điểm sự kiện **`DOMContentLoaded`** (HTML đã parse xong + các script `defer` đã chạy xong).
  - **Đường dọc đỏ:** Thời điểm sự kiện **`load`** (toàn bộ tài nguyên ban đầu gồm ảnh, CSS, iframe đã tải xong).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [Chrome DevTools - Network panel overview](https://developer.chrome.com/docs/devtools/network/overview), quy trình đọc nhanh một lần tải trang trong Network Tab gồm 4 bước:
1. **Bật `Disable cache`** (mô phỏng khách truy cập lần đầu) và chọn **Throttling** (VD: `Slow 4G` hoặc `Fast 4G`), sau đó tải lại trang (`Ctrl+R` / `Cmd+R`).
2. **Đọc thanh trạng thái dưới cùng (Summary Bar):** Tổng số requests, tổng `kB transferred`, tổng `MB resources`, thời gian `Finish`, `DOMContentLoaded` và `Load`.
3. **Sắp xếp theo cột `Size` và `Time`:** Nhanh chóng tóm gọn các "thủ phạm" lớn nhất (ảnh 3MB chưa nén, file `vendor.js` 800KB, hoặc API mất 2 giây).
4. **Phân tích sub-tab `Timing` của các request chậm nhất:**
   - **Queueing / Stalled:** Request phải xếp hàng chờ vì trình duyệt giới hạn kết nối (đặc biệt trên HTTP/1.1: tối đa 6 kết nối/domain) hoặc bị chặn bởi tài nguyên ưu tiên cao hơn.
   - **DNS Lookup:** Thời gian phân giải tên miền → *Cách chữa:* `dns-prefetch` hoặc `preconnect` (Bài 3.4).
   - **Initial connection (TCP):** Thời gian bắt tay TCP 3 bước → *Cách chữa:* `preconnect` (Bài 3.4), dùng HTTP/2–HTTP/3, giảm số domain thừa.
   - **SSL / TLS:** Thời gian đàm phán chứng chỉ bảo mật HTTPS → *Cách chữa:* `preconnect` (Bài 3.4), bật TLS 1.3 & HTTP/3.
   - **Waiting for server response (TTFB):** Thời gian chờ máy chủ xử lý và trả byte đầu tiên → *Cách chữa:* CDN, caching phía server, tối ưu truy vấn DB, giảm redirect.
   - **Content Download:** Thời gian tải phần thân dữ liệu → *Cách chữa:* Code Splitting, Tree Shaking, Minify, Brotli/Gzip, nén ảnh WebP/AVIF (Chương 2).
:::

### 4. Ví dụ minh họa thực tế

<DevToolsSim preset="ch5-network-basic" />
Khi kiểm tra một file `app.js` trong Network Tab:
- **Headers → Response Headers:** Kiểm tra `content-encoding: br` (hoặc `gzip`) và `cache-control: public, max-age=31536000, immutable`.
- **Size:** Nếu thấy `251 kB / 250 kB` (Transferred xấp xỉ hoặc hơi lớn hơn Resource do cộng thêm HTTP headers) → File đó **CHƯA ĐƯỢC NÉN** Gzip/Brotli! Nếu thấy `62 kB / 250 kB` → Đã nén rất tốt (~75%).

### 5. Những lỗi thường gặp và Best Practices
- **Lỗi:** Quên tích `Disable cache`, thấy cột Size ghi `(memory cache)` hoặc `(disk cache)` rồi tưởng trang tải trong 20ms!
- **Best Practice:** Luôn kiểm tra cả **Cold Cache** (tích `Disable cache` để đo khách mới) và **Warm Cache** (bỏ tích để xác minh chiến lược `Cache-Control` có hoạt động đúng với khách quay lại không).

### 6. Bài tập thực hành
Mở 1 website bán hàng bất kỳ → mở Network Tab → tích `Disable cache`, bật `Slow 4G` → Reload → ghi lại: (1) Tổng số request, (2) Tổng Transferred vs. Resource size, (3) 3 tài nguyên nặng nhất và xem chúng có `Content-Encoding: br` hoặc `gzip` hay không.

### 7. Tài liệu tham khảo
- [Network panel: Analyze network load and resources | Chrome DevTools](https://developer.chrome.com/docs/devtools/network/overview)
