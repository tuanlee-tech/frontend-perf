---
title: "Bài 1.5: Blocking Resource — Giải đáp lời khuyên"
description: "Bài 1.5: Blocking Resource — Giải đáp lời khuyên — Chương 1: Gốc rễ tối ưu"
courseId: beginner
lessonId: ch1_l5
chapterTitle: "Chương 1: Gốc rễ tối ưu"
badges: ["Best Practices", "CRP"]
readingTime: "4 phút"
---

# Bài 1.5: Blocking Resource — Giải đáp lời khuyên

<div class="lesson-badges">
  <Badge type="info" text="Best Practices" /> <Badge type="info" text="CRP" /> <Badge type="tip" text="~4 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Trong cộng đồng Frontend có rất nhiều "lời khuyên truyền miệng" từ 10 năm trước như *"Luôn đặt CSS ở `<head>` và JS ở cuối `<body>`"* hay *"Inline hết CSS để giảm HTTP Request"*. Có lời khuyên vẫn đúng, có lời khuyên đã lỗi thời hoặc chỉ đúng trong điều kiện cụ thể.

::: tip Mục tiêu sau bài học
- Giải mã cơ sở khoa học đằng sau 4 lời khuyên kinh điển về Blocking Resources.
- Biết cách chọn giải pháp hiện đại thay thế cho các thói quen cũ.
:::

### 2. Phân tích từng lời khuyên kinh điển

#### Lời khuyên 1: "Luôn đặt `<link rel="stylesheet">` ở trong `<head>`"
- **Đánh giá:** **ĐÚNG và vẫn là chuẩn mực.**
- **Bản chất:** Nếu đặt `<link rel="stylesheet">` ở giữa hoặc cuối `<body>`, trình duyệt sẽ bắt đầu vẽ HTML trước khi thấy CSS, rồi khi gặp CSS lại phải dựng lại CSSOM và vẽ lại toàn bộ trang — gây ra hiện tượng **FOUC** giật màn hình cực kỳ khó chịu và tăng CLS. Đặt trong `<head>` giúp Preload Scanner tải sớm nhất và đảm bảo lần vẽ đầu tiên đã chuẩn giao diện.

#### Lời khuyên 2: "Luôn đặt `<script>` ngay trước thẻ đóng `</body>`"
- **Đánh giá:** **ĐÚNG với trình duyệt cổ xưa, nhưng CHƯA TỐI ƯU bằng `<script defer>` đặt trong `<head>` ở trình duyệt hiện đại.**
- **Phân tích so sánh:**
  - Nếu đặt `<script src="app.js"></script>` ở cuối `<body>`: Trình duyệt không bị chặn parse HTML ở phần trên, nhưng **tới tận cuối file HTML** mới nhìn thấy script (hoặc Preload Scanner phải quét tới cuối mới phát hiện ra), khiến việc tải JS bị trễ.
  - Nếu đặt `<script src="app.js" defer></script>` trong `<head>`: Trình duyệt phát hiện và tải song song **ngay từ những byte đầu tiên** trong `<head>`, KHÔNG chặn HTML Parser, và chỉ thực thi sau khi DOM đã parse xong (trước `DOMContentLoaded`), đồng thời giữ đúng thứ tự các script ([MDN - `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)).

#### Lời khuyên 3: "Inline toàn bộ CSS và JS vào HTML để giảm số lượng HTTP Request"
- **Đánh giá:** **SAI nếu làm đại trà, CHỈ ĐÚNG cho phần Critical siêu nhỏ.**
- **Bản chất:**
  - Nếu inline file CSS 100KB vào HTML, mỗi lần người dùng chuyển sang trang khác trong website, họ phải tải lại 100KB đó vì **HTML thường không được cache lâu dài**, trong khi file `.css` rời có thể cache 1 năm (`Cache-Control: immutable`).
  - Hơn nữa, trong kỷ nguyên HTTP/2 và HTTP/3 (hỗ trợ multiplexing — tải nhiều file song song trên 1 kết nối), việc tách file hợp lý không còn tốn chi phí kết nối như thời HTTP/1.1.
  - Chỉ nên inline **Critical CSS** nhỏ gọn (mục tiêu tổng HTML + Critical CSS nằm gọn trong ~14KB nén của vòng TCP slow-start đầu tiên — [web.dev - Extract critical CSS](https://web.dev/articles/extract-critical-css)).

#### Lời khuyên 4: "Cứ thêm `async` cho tất cả thẻ `<script>` là web sẽ nhanh"
- **Đánh giá:** **NGUY HIỂM — Dễ gây lỗi logic và vẫn có thể chặn HTML Parser.**
- **Bản chất:** Script gắn `async` tải song song, nhưng **ngay giây phút tải xong, nó lập tức ngắt ngang HTML Parser để chạy ngay** và **không đảm bảo thứ tự chạy** ([web.dev - Efficiently load third-party JavaScript](https://web.dev/articles/efficiently-load-third-party-javascript)). Nếu `app.js` phụ thuộc vào `vendor.js` mà cả hai đều gắn `async`, file nào nhỏ hơn tải xong trước sẽ chạy trước → lỗi `ReferenceError` ngẫu nhiên!

### 3. Bảng tổng kết quyết định nhanh

| Tình huống | Nên làm gì? | Tránh làm gì? |
| :--- | :--- | :--- |
| CSS cốt lõi của trang | `<link rel="stylesheet">` trong `<head>` | Đặt cuối `<body>` hoặc dùng `@import` |
| Script chính của ứng dụng | `<script defer>` hoặc `<script type="module">` trong `<head>` | `<script>` trần trong `<head>` |
| Script độc lập (Analytics, Ads) | `<script async>` (hoặc tải trễ sau khi trang ổn định) | `<script>` đồng bộ chặn parser |
| Critical CSS siêu nhỏ (< 10KB) | Inline `<style>` trong `<head>` + tải phần còn lại bất đồng bộ | Inline toàn bộ 200KB CSS của cả app |

### 4. Bài tập thực hành
Kiểm tra mã nguồn `index.html` của một dự án bạn đã làm (hoặc một website bất kỳ bằng `View Page Source`). Liệt kê tất cả các thẻ `<link>` và `<script>` trong `<head>` và phân loại: thẻ nào đang là Render-Blocking, thẻ nào là Parser-Blocking, và đề xuất cách sửa lại theo bảng trên.

### 5. Tài liệu tham khảo
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
- [`<script>` HTML script element | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)
- [Extract critical CSS | web.dev](https://web.dev/articles/extract-critical-css)
