---
title: "Bài 1.4: Blocking Resource — Preload Scanner"
description: "Bài 1.4: Blocking Resource — Preload Scanner — Chương 1: Gốc rễ tối ưu"
courseId: beginner
lessonId: ch1_l4
chapterTitle: "Chương 1: Gốc rễ tối ưu"
badges: ["Preload Scanner", "LCP"]
readingTime: "5 phút"
---

# Bài 1.4: Blocking Resource — Preload Scanner

<div class="lesson-badges">
  <Badge type="info" text="Preload Scanner" /> <Badge type="info" text="LCP" /> <Badge type="tip" text="~5 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Ở Bài 1.3 ta thấy HTML Parser bị dừng lại khi gặp `<script>` đồng bộ. Nếu trình duyệt cứ ngồi yên chờ script đó tải xong rồi mới đọc tiếp HTML phía dưới thì tốc độ web sẽ cực kỳ thảm họa. Để cứu vãn tình hình, các trình duyệt hiện đại đều tích hợp một "trợ lý siêu tốc" chạy song song: **Preload Scanner** (còn gọi là Speculative Parser).

::: tip Mục tiêu sau bài học
- Hiểu bản chất hoạt động của Preload Scanner.
- Nhận diện các kỹ thuật code phổ biến vô tình **che giấu tài nguyên khỏi Preload Scanner** (khiến trang tải chậm đi đáng kể).
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Preload Scanner (Trình quét tải trước):** Một trình phân tích HTML phụ (secondary HTML parser) nhẹ hơn, chạy trước bằng bộ tách token nhẹ để phát hiện sớm URL của CSS, JS, ảnh và tài nguyên khai báo tường minh trong HTML (như `<link rel="preload" as="font">`; lưu ý nó **không** tự phát hiện font nằm trong `@font-face` của file CSS ngoài) và bắt đầu tải qua mạng ngay lập tức ([web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner)).
- **Discoverability (Khả năng phát hiện sớm):** Mức độ dễ dàng để trình duyệt tìm thấy URL của một tài nguyên ngay trong mã nguồn HTML ban đầu mà không cần chạy JS hay parse CSS.

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner) và [MDN - How browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work):
- Khi HTML Parser chính bị kẹt ở một thẻ `<script>` hoặc chờ tài nguyên, **Preload Scanner** không dựng DOM, không chạy JS; nó chỉ lướt nhanh qua luồng byte HTML tìm các thẻ có thuộc tính tài nguyên (`<img src>`, `<link href>`, `<script src>`) và đẩy chúng vào hàng đợi tải mạng ở chế độ nền.
- Nhờ vậy, khi HTML Parser chính được giải phóng và đi tới thẻ `<img src="hero.jpg">`, bức ảnh đó nhiều khả năng **đã tải xong hoặc đang tải giữa chừng**, thay vì lúc đó mới bắt đầu gửi request!
:::

### 4. Phân tích bản chất: Khi nào lập trình viên "đánh nhau" với Preload Scanner?
::: info Phân tích & Tổng hợp chuyên sâu
Preload Scanner cực nhanh nhưng lại **"mù" JavaScript và "mù" CSS**. Nó chỉ đọc được **HTML thô (raw HTML markup)**. Do đó, 4 sai lầm kinh điển sau đây khiến Preload Scanner hoàn toàn bó tay:

1. **Tạo thẻ bằng JavaScript (Client-Side Rendering / `document.createElement`):**
   Nếu ảnh Hero (LCP) chỉ được render sau khi React/Vue tải JS, chạy JS, gọi API rồi mới gắn `<img src="...">` vào DOM, Preload Scanner không hề biết sự tồn tại của bức ảnh đó trong HTML ban đầu ([web.dev - Optimize resource loading](https://web.dev/learn/performance/optimize-resource-loading)).
2. **Dùng `data-src` thay vì `src` cho ảnh quan trọng (Hero/LCP):**
   Các thư viện lazy-load cũ hay viết `<img data-src="hero.jpg">`. Preload Scanner chỉ nhìn `src`/`srcset`, không hiểu `data-src`! Theo thống kê của [web.dev - The most effective ways to improve Core Web Vitals](https://web.dev/articles/top-cwv), có tới 7% trang web vô tình giấu ảnh LCP sau `data-src`.
3. **Đặt ảnh Hero bằng CSS `background-image: url(...)`:**
   Preload Scanner không parse file CSS bên ngoài. Trình duyệt phải chờ tải HTML → tải CSS → parse CSS → dựng DOM + CSSOM → mới biết phần tử đó dùng `background-image` để đi tải ảnh!
4. **Dùng CSS `@import` hoặc tải font/ảnh giấu sâu trong chuỗi phụ thuộc:**
   Tạo ra **Critical Request Chain** dài nhiều bước nối tiếp nhau thay vì tải song song.
:::

::: details Góc nhìn thực tế về Preload Scanner trong Blink
Thực tế bộ quét trong Chrome (`HTMLPreloadScanner`) chạy chủ động song song theo luồng byte HTML ngay cả khi Parser chính chưa bị tắc, và có thêm một bộ quét phụ cho `@import` nằm trong thẻ `<style>` inline — nhưng vẫn hoàn toàn "mù" với file `.css` rời và `background-image`. Ngoài ra, nếu ảnh Hero dùng ảnh responsive, bạn có thể dùng `imagesrcset` và `imagesizes` ngay trên `<link rel="preload" as="image">` để trình duyệt preload đúng kích thước theo màn hình.
:::

### 5. Ví dụ minh họa cụ thể

<DevToolsSim preset="ch1-preload-scanner" />
```html
<!-- TỆ: Preload Scanner KHÔNG nhìn thấy hero.webp -->
<div class="hero-banner"></div>
<!-- Trong style.css: .hero-banner { background-image: url('/images/hero.webp'); } -->

<!-- TỐT: Preload Scanner phát hiện và tải hero.webp NGAY LẬP TỨC -->
<img
  src="/images/hero.webp"
  width="1200"
  height="600"
  alt="Banner khóa học"
  fetchpriority="high"
/>
```

### 6. Ứng dụng trong thực tế
- **Ưu tiên SSR/SSG cho nội dung Above-the-fold:** Với các ứng dụng React/Vue lớn (Next.js, Nuxt), việc trả về HTML có sẵn thẻ `<img>` của phần tử LCP giúp Preload Scanner tải ảnh ngay khi nhận HTML, thường cải thiện LCP từ 0.5s đến hơn 1.5s.
- Nếu bắt buộc phải dùng `background-image` trong CSS cho ảnh Hero, hãy cứu vãn bằng `<link rel="preload" as="image" href="/images/hero.webp" fetchpriority="high">` trong `<head>` (sẽ học kỹ ở Bài 3.3).

### 7. Những lỗi thường gặp và Best Practices
- **Lỗi:** Chèn thẻ `<script>` bằng JavaScript (`document.head.appendChild(script)`) cho các script quan trọng — Preload Scanner không thấy được.
- **Best Practice:** Đảm bảo mọi tài nguyên quan trọng cho màn hình đầu tiên (CSS chính, ảnh LCP, JS cốt lõi) đều xuất hiện **tường minh trong mã nguồn HTML ban đầu** (hoặc được khai báo qua `<link rel="preload">`).

### 8. Bài tập thực hành
Tạo 2 bản demo trong `perf-lab`: Bản A hiển thị ảnh 500KB qua `background-image` trong một file `style.css` bên ngoài; Bản B hiển thị đúng ảnh đó qua thẻ `<img src="...">` trong HTML. Bật Network Throttling **Slow 4G** và so sánh thời điểm bắt đầu tải ảnh (Start Time trong Waterfall) giữa 2 bản.

### 9. Tài liệu tham khảo
- [Don't fight the browser preload scanner | web.dev](https://web.dev/articles/preload-scanner)
- [Optimize resource loading | web.dev](https://web.dev/learn/performance/optimize-resource-loading)
- [The most effective ways to improve Core Web Vitals | web.dev](https://web.dev/articles/top-cwv)
