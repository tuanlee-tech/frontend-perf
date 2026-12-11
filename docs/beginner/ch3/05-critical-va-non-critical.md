---
title: "Bài 3.5: Critical và Non-Critical Resources"
description: "Bài 3.5: Critical và Non-Critical Resources — Chương 3: Tối ưu tải Resource"
courseId: beginner
lessonId: ch3_l5
chapterTitle: "Chương 3: Tối ưu tải Resource"
badges: ["Critical CSS", "Above-the-fold"]
readingTime: "5 phút"
---

# Bài 3.5: Critical và Non-Critical Resources

<div class="lesson-badges">
  <Badge type="info" text="Critical CSS" /> <Badge type="info" text="Above-the-fold" /> <Badge type="tip" text="~5 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Toàn bộ Chương 3 quy về một nghệ thuật tối thượng: **Phân loại rạch ròi tài nguyên nào là Critical (cần ngay cho khung hình đầu tiên) và tài nguyên nào là Non-Critical (có thể chờ sau)**. Bài học này hướng dẫn cách phân loại thực chiến và đi sâu vào kỹ thuật **Critical CSS**.

::: tip Mục tiêu sau bài học
- Xây dựng ma trận phân loại Critical vs. Non-Critical cho mọi loại tài nguyên (CSS, JS, Image, Font, Third-party).
- Hiểu nguyên lý **TCP Slow-Start (~14KB)** và cơ chế trích xuất, inline **Critical CSS** cùng cách tải bất đồng bộ phần CSS còn lại.
- Biết khi nào nên và *không nên* dùng Critical CSS.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Critical Resources:** Những tài nguyên bắt buộc phải có để vẽ trọn vẹn vùng **Above-the-fold** (Header, Hero banner, tiêu đề chính, bố cục khung).
- **Non-Critical Resources:** Những tài nguyên phục vụ vùng Below-the-fold, tương tác về sau (Modal, Footer, Comment, Analytics, Chat widget).
- **Critical CSS:** Kỹ thuật trích xuất riêng phần CSS dùng cho vùng Above-the-fold để inline trực tiếp vào `<style>` trong `<head>`, còn toàn bộ file CSS đầy đủ được tải bất đồng bộ mà không chặn render ([web.dev - Extract critical CSS](https://web.dev/articles/extract-critical-css)).
- **TCP Slow-Start (~14KB):** Khi một kết nối TCP mới được mở, máy chủ không gửi ồ ạt toàn bộ dữ liệu ngay mà chỉ gửi khoảng 10 gói tin đầu tiên (~**14KB** đã nén) trong vòng khứ hồi (round-trip) đầu tiên để thăm dò nghẽn mạng ([web.dev - Extract critical CSS](https://web.dev/articles/extract-critical-css)). Nếu HTML + Critical CSS nằm gọn trong ~14KB nén, trình duyệt có thể vẽ trang ngay chỉ sau **1 round-trip**!

### 3. Ma trận phân loại & Chiến lược xử lý tài nguyên

| Loại tài nguyên | Nếu là Critical (Above-the-fold) | Nếu là Non-Critical (Below-the-fold / Tương tác sau) |
| :--- | :--- | :--- |
| **CSS** | Inline Critical CSS (< 10–14KB) hoặc `<link rel="stylesheet">` gọn nhẹ | Tải bất đồng bộ (hoặc tách bằng `media="..."` / CSS Code Splitting) |
| **JavaScript** | `<script defer>` / `type="module"`, giữ bundle ban đầu nhỏ | Code Splitting (`import()`), tải khi user tương tác hoặc cuộn tới |
| **Hình ảnh** | `<img src>` tường minh + `fetchpriority="high"` + `width`/`height` | `loading="lazy"` + `decoding="async"` + `width`/`height` |
| **Web Fonts** | Tự host `.woff2`, `font-display: swap`, `preload` 1–2 font chính | Tải mặc định khi CSS dùng tới, subset ký tự tiếng Việt/Latin |
| **Third-party (Chat, Maps, Video)** | Hạn chế tối đa trên đường găng | Facade Pattern, `loading="lazy"`, hoặc trì hoãn tới sau sự kiện `load` / tương tác |

### 4. Ví dụ minh họa kỹ thuật Critical CSS & Tải CSS bất đồng bộ
```html
<head>
  <!-- 1. Inline Critical CSS tối giản cho phần Header & Hero -->
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; }
    .hero { min-height: 60vh; display: grid; place-items: center; background: #0f172a; color: #fff; }
  </style>

  <!-- 2. Tải file CSS đầy đủ ở chế độ KHÔNG chặn render bằng kỹ thuật preload + onload -->
  <link
    rel="preload"
    href="/assets/full-styles.css"
    as="style"
    onload="this.onload=null;this.rel='stylesheet'"
  />
  <!-- Fallback cho trường hợp trình duyệt tắt JavaScript -->
  <noscript><link rel="stylesheet" href="/assets/full-styles.css" /></noscript>
</head>
```
::: info Nguồn tham khảo
Theo [web.dev - Extract critical CSS](https://web.dev/articles/extract-critical-css), trong dự án lớn không nên trích xuất Critical CSS bằng tay mà dùng các công cụ tự động trong bước build như **`critical`** (npm module), **`criticalCSS`**, hoặc **`Penthouse`** (chạy Puppeteer phân tích DOM theo nhiều kích thước viewport như 300×500 và 1280×720).
:::

### 5. Những lỗi thường gặp và Best Practices
- **Cảnh báo quan trọng từ web.dev:** Critical CSS là kỹ thuật **nâng cao** — dễ phát sinh lỗi vỡ giao diện nhẹ khi chuyển trạng thái hoặc tăng độ phức tạp build pipeline. Hầu hết các website có thể đạt chuẩn Core Web Vitals tốt chỉ bằng việc giữ CSS gọn nhẹ (Tailwind CSS purge, CSS Modules, không nhúng thư viện CSS thừa) mà **chưa cần** trích xuất Critical CSS phức tạp ([web.dev - Extract critical CSS](https://web.dev/articles/extract-critical-css)).
- **Best Practice:** Chỉ áp dụng Critical CSS khi file CSS của bạn lớn (ví dụ >50–100KB chưa thể cắt nhỏ hơn nữa) và FCP/LCP đang bị chặn rõ rệt bởi CSS trên mạng di động.

### 6. Bài tập tổng hợp Chương 3
Thiết kế một trang Landing Page mẫu gồm:
- 1 ảnh Hero LCP (`fetchpriority="high"`, tuyệt đối không lazy)
- 1 font Google Fonts (`preconnect` đúng chuẩn có `crossorigin`)
- 1 file JS chính (`defer`), 1 script analytics giả lập (`async`)
- 10 ảnh sản phẩm phía dưới (`loading="lazy"`, có `width`/`height`)
- 1 link tới trang `/pricing` được gắn `prefetch` cho chunk của trang đó.
Kiểm tra bằng Chrome DevTools Network Tab để xác nhận thứ tự ưu tiên (Priority) và thời điểm tải của từng nhóm tài nguyên.

### 7. Tài liệu tham khảo
- [Extract critical CSS | web.dev](https://web.dev/articles/extract-critical-css)
- [Extract and inline critical CSS with Critical | web.dev](https://web.dev/articles/codelab-extract-and-inline-critical-css)
- [Optimize resource loading | web.dev](https://web.dev/learn/performance/optimize-resource-loading)
