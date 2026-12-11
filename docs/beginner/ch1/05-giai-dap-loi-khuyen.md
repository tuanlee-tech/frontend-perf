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

::: warning Tình huống thực chiến: Cuộc tranh luận nảy lửa trong buổi Code Review
Trong buổi review PR, đồng nghiệp Senior gợi ý inline toàn bộ `120KB` CSS vào `<head>` để *"giảm bớt 1 HTTP request"*, còn một bạn khác bảo *"cứ gắn `async` cho mọi `<script>` là web tự động nhanh"* và *"quăng script cuối `<body>` khỏi cần `defer`"*. Cả team chia phe tranh cãi vì ai cũng từng đọc mấy câu này trên blog từ nhiều năm trước!

**Câu hỏi mở màn:** Trong 4 lời khuyên truyền miệng kinh điển về HTML/CSS/JS đó, câu nào vẫn còn đúng và câu nào đã trở thành bẫy hiệu năng thời hiện đại?

Sau bài này bạn sẽ làm chủ:
- Khả năng "giải ảo" **4 lời khuyên truyền miệng** bằng bản chất CRP & HTTP/2–HTTP/3.
- Bảng ra quyết định chuẩn mực đặt `<link>`, `<script>` và `<style>` trong mọi dự án hiện đại.
:::

### Mổ xẻ 4 lời khuyên kinh điển bằng lăng kính Browser Internals

#### 1. "Luôn đặt `<link rel="stylesheet">` ở trong `<head>`" → **ĐÚNG, vẫn là chuẩn mực!**
Nếu đặt `<link rel="stylesheet">` ở giữa hoặc cuối `<body>`, trình duyệt bắt đầu vẽ HTML trước khi thấy CSS, rồi khi gặp CSS lại phải dựng lại CSSOM và vẽ lại toàn bộ trang — gây ra **FOUC** giật màn hình và tăng CLS. Đặt trong `<head>` giúp Preload Scanner tải sớm nhất và lần vẽ đầu tiên đã chuẩn giao diện.

#### 2. "Luôn đặt `<script>` ngay trước thẻ đóng `</body>`" → **CHƯA TỐI ƯU bằng `<script defer>` trong `<head>`!**
- Đặt ở cuối `<body>`: Không chặn parse HTML phần trên, nhưng **tới tận cuối file HTML** mới nhìn thấy script *(rất bất lợi nếu file HTML lớn hoặc stream chậm từ SSR; nếu HTML rất nhỏ Preload Scanner vẫn thấy nhanh nhưng `defer` trong `<head>` luôn nhất quán hơn)*.
- Đặt `<script src="app.js" defer></script>` trong `<head>`: Trình duyệt phát hiện và tải song song **ngay từ những byte đầu tiên**, không chặn HTML Parser, chỉ thực thi sau khi DOM parse xong (trước `DOMContentLoaded`) và giữ nguyên thứ tự các script ([MDN - `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)).

#### 3. "Inline toàn bộ CSS và JS vào HTML để giảm số lượng HTTP Request" → **SAI nếu làm đại trà, CHỈ ĐÚNG cho Critical siêu nhỏ!**
- Nếu nhét 100KB CSS vào HTML, mỗi lần chuyển trang người dùng lại phải tải lại 100KB đó vì **HTML ít được cache dài hạn**, trong khi file `.css` rời có thể cache tới 1 năm (`Cache-Control: immutable`).
- Thời HTTP/2 và HTTP/3 hỗ trợ *multiplexing* (tải nhiều file song song trên 1 kết nối) nên tách file hợp lý không còn đắt kết nối như thời HTTP/1.1. Chỉ nên inline phần **Critical CSS** thật gọn (mục tiêu tổng phản hồi đầu gọn trong ~14KB nén của TCP slow-start — [web.dev - Extract critical CSS](https://web.dev/articles/extract-critical-css)).

#### 4. "Cứ thêm `async` cho tất cả thẻ `<script>` là web sẽ nhanh" → **NGUY HIỂM!**
Script `async` tải song song, nhưng **nếu tải xong giữa lúc HTML vẫn đang được parse**, nó ngắt ngang HTML Parser để chạy ngay và **không đảm bảo thứ tự** ([web.dev - Efficiently load third-party JavaScript](https://web.dev/articles/efficiently-load-third-party-javascript)). Nếu `app.js` phụ thuộc `vendor.js` mà cả hai đều gắn `async`, file nhẹ hơn tải xong trước chạy trước → văng lỗi `ReferenceError` ngẫu nhiên!

<QuickCheck id="ch1_l5" />

### Bảng tổng kết quyết định nhanh & Góc nhìn thực tế

| Tình huống | Nên làm gì? | Tránh làm gì? |
| :--- | :--- | :--- |
| CSS cốt lõi của trang | `<link rel="stylesheet">` trong `<head>` | Đặt cuối `<body>` hoặc dùng `@import` |
| Script chính của ứng dụng | `<script defer>` hoặc `<script type="module">` trong `<head>` | `<script>` trần trong `<head>` |
| Script độc lập (Analytics, Ads) | `<script async>` (hoặc tải trễ sau khi trang ổn định) | `<script>` đồng bộ chặn parser |
| Critical CSS siêu nhỏ (< 10KB) | Inline `<style>` trong `<head>` + tải phần còn lại bất đồng bộ | Inline toàn bộ 200KB CSS của cả app |

::: details Góc nhìn thực tế về "ngưỡng 14KB TCP slow-start" & Streaming CSS trong thẻ body
- **Về ngưỡng ~14KB:** Con số này xuất phát từ cửa sổ khởi tạo mặc định `initcwnd = 10` (~14.6KB) trên kết nối TCP mới — và ngân sách ~14KB đó phải chứa cả **HTTP Response Headers**, không chỉ HTML + Critical CSS. Thực tế hiện đại, nhiều CDN lớn tăng `initcwnd`, kết nối tái sử dụng có cửa sổ rộng sẵn và HTTP/3 (QUIC) vận hành khác; hãy coi ~14KB là **ngưỡng định hướng giữ Critical CSS thật gọn**, không phải ranh giới cứng tuyệt đối.
- **Về `<link rel="stylesheet">` trong `<body>`:** Dù đặt CSS chính ở `<head>` vẫn là chuẩn mực, các trình duyệt hiện đại cho phép framework (như React 19 Streaming SSR) đặt CSS riêng của một section dưới trang ngay trước section đó trong `<body>` mà không gây FOUC cho phần đầu trang.
:::

::: tip Giải mã tình huống đầu bài
Trong buổi Code Review đó, bạn có thể phản biện thuyết phục dựa trên cơ chế thật: (1) Không inline cả `120KB` CSS vì phá hỏng browser cache giữa các trang; (2) Dùng `<script defer>` hoặc `type="module"` trong `<head>` thay vì đẩy xuống cuối `<body>`; (3) Chỉ dùng `async` cho script độc lập như Analytics chứ tuyệt đối không gắn bừa cho toàn bộ bundle ứng dụng!
:::

### Thử tay ngay 2 phút
Mở `View Page Source` của một website bất kỳ hoặc file `index.html` dự án bạn đang làm, phân loại toàn bộ `<link>` và `<script>` trong `<head>` theo bảng trên rồi đề xuất phương án tối ưu lại.

::: info Hé lộ bài tiếp theo
Bạn vừa gom đủ mọi mảnh ghép của Chương 1: CRP, CSS, JS, Preload Scanner và các best practices. Nhưng khi đối diện một trang web hỗn loạn hàng chục nút thắt cùng lúc, ta nên sửa cái nào trước? Sang **Bài 1.6**, hãy ghép chúng thành một **hệ thống 3 đòn bẩy** dẫn đường cho cả 4 chương còn lại!
:::

### Tài liệu tham khảo
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
- [`<script>` HTML script element | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)
- [Extract critical CSS | web.dev](https://web.dev/articles/extract-critical-css)
