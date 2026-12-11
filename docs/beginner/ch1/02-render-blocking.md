---
title: "Bài 1.2: Blocking Resource — Render Blocking"
description: "Bài 1.2: Blocking Resource — Render Blocking — Chương 1: Gốc rễ tối ưu"
courseId: beginner
lessonId: ch1_l2
chapterTitle: "Chương 1: Gốc rễ tối ưu"
badges: ["CSS", "Render Blocking", "LCP"]
readingTime: "4 phút"
---

# Bài 1.2: Blocking Resource — Render Blocking

<div class="lesson-badges">
  <Badge type="info" text="CSS" /> <Badge type="info" text="Render Blocking" /> <Badge type="info" text="LCP" /> <Badge type="tip" text="~4 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Trong chuỗi CRP, một số tài nguyên buộc trình duyệt phải **tạm dừng việc vẽ (rendering)** cho đến khi chúng được tải xong và xử lý xong. Đó chính là **Render-Blocking Resources**.

::: tip Mục tiêu sau bài học
- Định nghĩa chính xác Render-Blocking Resource và hiểu lý do trình duyệt bắt buộc phải chặn render với CSS.
- Hiểu hiện tượng FOUC (Flash of Unstyled Content).
- Biết cách giảm phạm vi Render-Blocking bằng thuộc tính `media` và hiểu cơ chế mới `blocking="render"`.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Render-Blocking Resource:** Tài nguyên mà trình duyệt phải tải và xử lý hoàn tất trước khi có thể hiển thị nội dung lên màn hình ([MDN - Render-blocking](https://developer.mozilla.org/en-US/docs/Glossary/Render_blocking)).
- **FOUC (Flash of Unstyled Content):** Hiện tượng trang web lóe lên dưới dạng chữ trắng đen thô sơ, vỡ bố cục trong tích tắc rồi mới đột ngột nhảy sang giao diện đã có CSS ([web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner)).
- **Media Query trên `<link>`:** Thuộc tính `media="..."` cho phép trình duyệt biết file CSS đó chỉ áp dụng cho điều kiện cụ thể (in ấn, màn hình ngang, v.v.).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [web.dev - Understand the critical path](https://web.dev/learn/performance/understanding-the-critical-path), mặc định các thẻ `<link rel="stylesheet">` đặt trong `<head>` là **render-blocking** — chúng chặn việc vẽ toàn bộ trang cho đến khi CSSOM được xây xong.
Tuy nhiên, **không phải mọi file CSS đều phải chặn render!** Nếu một stylesheet có thuộc tính `media` không khớp với thiết bị hiện tại (ví dụ `media="print"` khi người dùng đang xem trên màn hình, hoặc `media="(min-width: 1200px)"` khi đang xem trên điện thoại rộng 375px), trình duyệt **vẫn tải file CSS đó ở mức ưu tiên thấp**, nhưng **KHÔNG chặn việc render trang**.
:::

Ngoài ra, chuẩn HTML giới thiệu thuộc tính `blocking="render"` (hiện hỗ trợ trên **Chromium 105+ và Safari 18.2+, chưa hỗ trợ Firefox**) cho phép lập trình viên chủ động đánh dấu một `<script async blocking="render">`, `<link rel="expect" blocking="render">` hoặc `<link>`/`<style>` chèn động là render-blocking trong các tình huống đặc biệt như chống nhấp nháy A/B testing hoặc View Transitions ([web.dev - Understand the critical path](https://web.dev/learn/performance/understanding-the-critical-path)).

### 4. Phân tích bản chất & Cơ chế hoạt động
::: info Phân tích & Tổng hợp chuyên sâu
Tại sao CSS chặn **Render** nhưng **KHÔNG chặn HTML Parser** (trừ khi đằng sau nó có một thẻ `<script>` đồng bộ)?
- Khi gặp `<link rel="stylesheet" href="app.css">`, trình duyệt gửi request tải `app.css`, đồng thời **vẫn tiếp tục parse các thẻ HTML phía dưới** để xây DOM.
- Nhưng ngay cả khi DOM đã xây xong, giai đoạn **Render Tree** vẫn phải dừng lại chờ `app.css` tải xong và dựng xong CSSOM. Nếu cố vẽ trước khi có CSSOM, người dùng sẽ bị FOUC và trình duyệt sẽ tốn công Layout/Paint lại lần thứ 2 ngay sau đó.
:::

::: details Góc nhìn thực tế: Đặt stylesheet (link) bên trong thẻ body
Hành vi chặn vẽ toàn trang ở trên áp dụng cho stylesheet trong `<head>`. Khi đặt `<link rel="stylesheet">` bên trong `<body>`, các trình duyệt hiện đại cho phép **vẽ sớm phần nội dung phía trên** thẻ đó, và chỉ tạm chặn render/parse phần **phía dưới** (`in_body_parser_blocking`) để tránh FOUC cục bộ — đây là nền tảng cho kỹ thuật Streaming CSS trong React 19 / SSR hiện đại.
:::

### 5. Ví dụ minh họa cụ thể

<DevToolsSim preset="ch1-render-blocking" />

::: code-group
```html [❌ Chặn Render dư thừa]
<!-- CHẶN RENDER trên mọi thiết bị dù print.css chỉ dùng khi in -->
<link rel="stylesheet" href="/css/main.css" />
<link rel="stylesheet" href="/css/print.css" /> <!-- [!code --] -->
<link rel="stylesheet" href="/css/desktop-layout.css" /> <!-- [!code --] -->
```

```html [✅ Tối ưu với thuộc tính media]
<!-- Chỉ CSS cốt lõi chặn render để chống FOUC -->
<link rel="stylesheet" href="/css/main.css" />

<!-- KHÔNG CHẶN RENDER trên màn hình (chỉ tải nền ở priority Lowest) -->
<link rel="stylesheet" href="/css/print.css" media="print" /> <!-- [!code ++] -->

<!-- KHÔNG CHẶN RENDER trên mobile (chỉ chặn khi viewport >= 1024px) -->
<link rel="stylesheet" href="/css/desktop-layout.css" media="(min-width: 1024px)" /> <!-- [!code ++] -->
```
:::

### 6. Ứng dụng trong thực tế
- Kiểm tra mọi thư viện UI (Bootstrap, Ant Design, Tailwind chưa purge, Google Fonts): một file CSS 300KB đặt trong `<head>` trên mạng 3G có thể trì hoãn FCP/LCP thêm 1–2 giây.
- Tách CSS chuyên biệt (print styles, desktop-only styles, theme phụ) ra file riêng kèm thuộc tính `media`, hoặc tải bất đồng bộ cho CSS không thuộc màn hình đầu tiên (chi tiết ở Bài 3.5).

### 7. Những lỗi thường gặp và Best Practices
- **Lỗi 1:** Dùng `@import url("other.css");` bên trong file CSS. Điều này tạo ra chuỗi tải nối tiếp (CSS cha tải xong → mới phát hiện CSS con → mới bắt đầu tải CSS con), kéo dài đáng kể thời gian Render-Blocking (thêm ít nhất 1 vòng khứ hồi RTT cho mỗi tầng `@import`).
- **Lỗi 2:** Nhúng nguyên bộ CSS của trang Admin hoặc trang Checkout vào file `global.css` tải ở Trang chủ.
- **Best Practice:** Tránh tuyệt đối `@import` trong CSS; luôn dùng `<link rel="stylesheet">` trực tiếp trong HTML và tách CSS theo trang/component.

### 8. Bài tập thực hành
Tạo 1 file HTML nhúng 2 file CSS: `base.css` (không có `media`) và `print.css` (có `media="print"`). Mở Chrome DevTools → Network Tab → kiểm tra cột **Priority** của hai file này (bạn sẽ thấy `base.css` có mức **Highest** còn `print.css` có mức **Lowest**).

### 9. Tài liệu tham khảo
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
- [Render-blocking - Glossary | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Glossary/Render_blocking)
