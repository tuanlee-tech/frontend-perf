---
title: "Bài 3.3: Preload và Prefetch"
description: "Bài 3.3: Preload và Prefetch — Chương 3: Tối ưu tải Resource"
courseId: beginner
lessonId: ch3_l3
chapterTitle: "Chương 3: Tối ưu tải Resource"
badges: ["preload", "prefetch", "fetchpriority"]
readingTime: "5 phút"
---

# Bài 3.3: Preload và Prefetch

<div class="lesson-badges">
  <Badge type="info" text="preload" /> <Badge type="info" text="prefetch" /> <Badge type="info" text="fetchpriority" /> <Badge type="tip" text="~5 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Preload Scanner rất thông minh, nhưng nó không thể phát hiện các tài nguyên bị giấu bên trong file CSS (như `@font-face`, `background-image`) hoặc chỉ được gọi sau khi JS chạy. Mặt khác, đôi khi ta biết chắc 80% người dùng ở trang Đăng nhập sẽ bấm sang trang Dashboard kế tiếp. HTML cung cấp hai chỉ dẫn tài nguyên (**Resource Hints**) mạnh mẽ cho hai nhu cầu hoàn toàn khác nhau này: **`preload`** và **`prefetch`**.

::: tip Mục tiêu sau bài học
- Phân biệt rạch ròi mục đích, mức độ ưu tiên mạng và phạm vi trang của `preload` vs. `prefetch`.
- Biết sử dụng `modulepreload` và kết hợp với `fetchpriority`.
- Tránh lỗi "preload quá tay" làm tắc nghẽn băng thông của chính trang hiện tại.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **`rel="preload"`:** Chỉ dẫn **bắt buộc (declarative fetch)** yêu cầu trình duyệt tải sớm theo đúng độ ưu tiên của `as="..."` một tài nguyên **chắc chắn sẽ dùng trên trang hiện tại**, nhưng trình duyệt khó tự phát hiện sớm ([MDN - `rel="preload"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload)).
- **`rel="modulepreload"`:** Phiên bản chuyên dụng của `preload` dành riêng cho ES Modules — không chỉ tải file mà còn parse và biên dịch sẵn vào *module map* (việc tải thêm các dependency lồng nhau là tùy chọn theo trình duyệt, nên các bundler như Vite thường tự động xuất sẵn nhiều thẻ `modulepreload` phẳng cho các chunk phụ thuộc chính — [Vite - Features](https://vite.dev/guide/features)).
- **`rel="prefetch"`:** Chỉ dẫn **dự đoán (speculative)** ở mức ưu tiên **rất thấp (Lowest)**, yêu cầu trình duyệt tải trước tài nguyên có khả năng dùng cho **lần điều hướng sang trang kế tiếp** khi trình duyệt đang rảnh rỗi ([web.dev - Assist the browser with resource hints](https://web.dev/learn/performance/resource-hints)).
- **`fetchpriority` (`high` | `low` | `auto`):** Thuộc tính của Fetch Priority API cho phép điều chỉnh tinh vi mức độ ưu tiên tải tương đối của một tài nguyên (ví dụ nâng ưu tiên ảnh LCP lên `high`, hoặc hạ ảnh carousel ẩn xuống `low` — [web.dev - Fetch Priority API](https://web.dev/articles/fetch-priority)).

### 3. Bảng so sánh Preload vs. Prefetch

| Tiêu chí | `rel="preload"` | `rel="prefetch"` |
| :--- | :--- | :--- |
| **Dùng cho trang nào?** | **Trang hiện tại** (bắt buộc phải dùng trong vài giây đầu) | **Trang tiếp theo** (người dùng *có thể* sẽ bấm vào) |
| **Độ ưu tiên tải (Priority)** | Theo đúng độ ưu tiên mặc định của loại tài nguyên trong `as="..."` (VD: `font`/`style` là Cao; `image` mặc định vẫn là `Low` trừ khi thêm `fetchpriority="high"`), nhưng được phát hiện sớm ngay từ `<head>` | Rất thấp (`Lowest`) — nhường băng thông cho trang hiện tại |
| **Bắt buộc có thuộc tính `as`?** | **Có** (nếu thiếu, trình duyệt không gán đúng priority/headers và có thể tải trùng 2 lần!) | Không bắt buộc (có thể dùng `as` nếu muốn) |
| **Hệ quả nếu không dùng tới** | Trình duyệt báo cảnh báo trong Console sau ~3 giây **kể từ sự kiện `load` của trang** và lãng phí băng thông cho trang hiện tại | Không cản trở trang hiện tại, nhưng tốn dung lượng mạng di động của người dùng |

### 4. Ví dụ minh họa cụ thể
```html
<head>
  <!-- 1. Preload font chữ chính bị ẩn trong file CSS (LƯU Ý: font BẮT BUỘC có crossorigin!) -->
  <link
    rel="preload"
    href="/fonts/inter-var.woff2"
    as="font"
    type="font/woff2"
    crossorigin
  />

  <!-- 2. Preload ảnh Hero LCP nếu ảnh này bị giấu trong CSS background-image -->
  <link
    rel="preload"
    href="/images/hero-desktop.webp"
    as="image"
    fetchpriority="high"
  />

  <!-- 3. Preload ES Module quan trọng -->
  <link rel="modulepreload" href="/assets/app-core.js" />

  <!-- 4. Prefetch chunk của trang Checkout khi user đang ở trang Giỏ hàng -->
  <link rel="prefetch" href="/assets/checkout-page.js" as="script" />
</head>
```

### 5. Những lỗi thường gặp và Best Practices
- **Lỗi 1 — Quên `crossorigin` khi preload Font:** Trình duyệt tải font theo chế độ anonymous CORS ngay cả khi font nằm trên cùng domain! Nếu bạn viết `<link rel="preload" as="font" href="/font.woff2">` mà **quên `crossorigin`**, trình duyệt sẽ **tải file font đó 2 LẦN**!
- **Lỗi 2 — Preload mọi thứ:** Gắn `preload` cho 10 ảnh và 5 font sẽ làm mất tác dụng ưu tiên — mọi thứ đều "khẩn cấp" thì không có thứ gì thực sự được ưu tiên, thậm chí còn đẩy lùi CSS quan trọng.
- **Best Practice:** Chỉ dùng `preload` cho **1–3 tài nguyên cực kỳ quan trọng nhưng khó phát hiện sớm** (ảnh LCP nằm trong CSS/JS, font tiêu đề chính). Nếu ảnh LCP đã nằm sẵn trong thẻ `<img src>` ở HTML, hãy dùng `fetchpriority="high"` trực tiếp trên thẻ `<img>` thay vì lặp lại bằng `<link rel="preload">`.

::: details Góc nhìn thực tế: Tương thích Safari của prefetch & Speculation Rules API
- **Safari chưa hỗ trợ `rel="prefetch"` mặc định:** Tính đến 2025–2026, `rel="prefetch"` hỗ trợ ổn định trên Chromium và Firefox nhưng vẫn tắt mặc định trên Safari/WebKit. Ngoài ra, do cơ chế **HTTP Cache Partitioning**, prefetch tài nguyên từ một origin khác cho điều hướng cross-site sẽ không tái sử dụng được cache.
- **Chuẩn mới cho chuyển trang tức thì (Khóa Advanced):** Để tải trước hoặc dựng trước (*prerender*) toàn bộ trang HTML kế tiếp trên Chromium hiện đại, chuẩn mới là **Speculation Rules API** (`<script type="speculationrules">`) thay thế cho `rel="prerender"` cũ đã bị khai tử.
:::

### 6. Bài tập thực hành
Thêm một thẻ `<link rel="preload" href="/demo.woff2" as="font" type="font/woff2">` (cố tình thiếu `crossorigin`) vào `index.html`, dùng font đó trong CSS, rồi mở Network Tab để quan sát hiện tượng tải trùng 2 lần. Sau đó thêm `crossorigin` và kiểm chứng số request giảm từ 2 xuống 1.

### 7. Tài liệu tham khảo
- [Assist the browser with resource hints | web.dev](https://web.dev/learn/performance/resource-hints)
- [`rel="preload"` | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload)
- [Optimize resource loading with the Fetch Priority API | web.dev](https://web.dev/articles/fetch-priority)
