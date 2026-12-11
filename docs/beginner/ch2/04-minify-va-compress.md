---
title: "Bài 2.4: Minify và Compress"
description: "Bài 2.4: Minify và Compress — Chương 2: Tối ưu dung lượng Resource"
courseId: beginner
lessonId: ch2_l4
chapterTitle: "Chương 2: Tối ưu dung lượng Resource"
badges: ["Minify", "Brotli", "Gzip"]
readingTime: "5 phút"
---

# Bài 2.4: Minify và Compress

<div class="lesson-badges">
  <Badge type="info" text="Minify" /> <Badge type="info" text="Brotli" /> <Badge type="info" text="Gzip" /> <Badge type="tip" text="~5 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Sau khi Code Splitting và Tree Shaking đã đảm bảo ta chỉ gửi đúng mã cần thiết, bước cuối cùng của Chương 2 là **thu gọn hình thức mã nguồn (Minification)** và **nén luồng byte truyền qua mạng (Text Compression)**. Nhiều người hay nhầm lẫn hai khái niệm này là một — bài học này sẽ phân định rạch ròi bản chất và cách kết hợp cả hai.

::: tip Mục tiêu sau bài học
- Phân biệt rõ **Minification** (tối ưu ở bước build, giảm cả kích thước tải lẫn kích thước parse) và **Compression** (tối ưu ở bước truyền tải HTTP, dùng Gzip/Brotli).
- Hiểu sự khác nhau giữa **Gzip** và **Brotli**, cũng như **Nén động (Dynamic)** vs. **Nén tĩnh (Static Pre-compression)**.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Minification (Thu gọn mã):** Xóa bỏ các ký tự không cần thiết cho máy tính (khoảng trắng, xuống dòng, comment), rút ngắn tên biến cục bộ (mangling, ví dụ `calculateTotalPrice` → `a`), và rút gọn biểu thức mà không làm thay đổi logic chạy ([web.dev - Web performance made easy](https://web.dev/articles/web-performance-made-easy)).
- **Text Compression (Nén văn bản HTTP):** Áp dụng thuật toán nén không mất dữ liệu (lossless) như **Gzip** hoặc **Brotli** lên các tài nguyên dạng văn bản (HTML, CSS, JS, JSON, SVG) trước khi truyền qua mạng; trình duyệt sẽ tự giải nén khi nhận được ([web.dev - Optimize the encoding and transfer size of text-based assets](https://web.dev/articles/optimizing-content-efficiency-optimize-encoding-and-transfer)).
- **HTTP Headers liên quan:**
  - Request header từ trình duyệt: `Accept-Encoding: gzip, deflate, br`
  - Response header từ máy chủ: `Content-Encoding: br` (hoặc `gzip`)

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [web.dev - Minify and compress network payloads with brotli](https://web.dev/articles/codelab-text-compression-brotli) và [web.dev - Optimize encoding and transfer](https://web.dev/articles/optimizing-content-efficiency-optimize-encoding-and-transfer):
- **Brotli (`br`)** là thuật toán nén hiện đại do Google phát triển, vượt trội hơn Gzip trên tài nguyên văn bản web. Theo số liệu trích dẫn trên web.dev (CertSimple):
  - JavaScript nén Brotli nhỏ hơn **~14%** so với Gzip.
  - HTML nén Brotli nhỏ hơn **~21%** so với Gzip.
  - CSS nén Brotli nhỏ hơn **~17%** so với Gzip.
- **Điều kiện dùng Brotli:** Máy chủ bắt buộc phải chạy qua **HTTPS** (trình duyệt chỉ gửi `br` trong `Accept-Encoding` trên kết nối HTTPS).
- **Mức độ nén (Quality Levels):**
  - **Gzip:** mức `1` đến `9` (thường dùng mức `6` cho nén động).
  - **Brotli:** mức `0` đến `11`. Mức `11` nén chặt nhất nhưng tốn rất nhiều CPU (chậm), nên chỉ dùng cho **Static Compression** (nén sẵn lúc build). Với **Dynamic Compression** (nén tức thời khi có request, ví dụ HTML sinh động từ server), chỉ nên dùng mức trung bình (`4`–`5`) để không làm tăng TTFB!
:::

### 4. So sánh Minify vs. Compress và Gzip vs. Brotli

| Tiêu chí | Minification (Terser / esbuild / cssnano) | Compression (Gzip / Brotli) |
| :--- | :--- | :--- |
| **Thực hiện ở đâu?** | Lúc Build (CI/CD, Vite, Webpack) | Ở Web Server / CDN (Nginx, Cloudflare, Vercel) hoặc Build (Static) |
| **Áp dụng cho** | JS, CSS, HTML | Mọi tài nguyên dạng text (HTML, CSS, JS, JSON, SVG) |
| **Có giảm kích thước tải qua mạng không?** | Có | Có (giảm rất mạnh, thường 60%–80%) |
| **Có giảm kích thước Parse/Compile trên CPU trình duyệt không?** | **Có** (vì file sau khi giải nén vẫn là file đã minify) | **Không** (trình duyệt phải giải nén lại nguyên gốc rồi mới parse) |
| **Có nên dùng cả hai không?** | **Bắt buộc kết hợp cả hai!** Minify trước rồi mới Compress. | **Bắt buộc kết hợp cả hai!** |

### 5. Ví dụ minh họa cụ thể

<DevToolsSim preset="ch2-minify-brotli" />
**Cấu hình Minify trong Vite (`vite.config.js`):**
```javascript
export default {
  build: {
    minify: 'esbuild', // Nhanh vượt trội; hoặc 'terser' nếu cần tùy biến drop console/debugger sâu hơn
    cssMinify: true,
  },
};
```
**Ví dụ cấu hình Static Compression trên Nginx (ưu tiên trả file `.br` đã nén sẵn ở mức 11 lúc build):**
```nginx
brotli on;
brotli_static on;
brotli_types text/plain text/css application/javascript application/json image/svg+xml;

gzip on;
gzip_static on;
gzip_types text/plain text/css application/javascript application/json image/svg+xml;
```

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi 1:** Nén Brotli mức 11 theo kiểu **Dynamic** (nén trực tiếp mỗi lần có request tới server) → CPU server quá tải và TTFB tăng vọt hàng trăm ms!
- **Lỗi 2:** Cố bật Gzip/Brotli cho các định dạng ảnh/video đã nén sẵn (`.jpg`, `.png`, `.webp`, `.avif`, `.mp4`, `.woff2`) → Không giảm thêm được dung lượng mà còn tốn CPU vô ích, thậm chí làm file nặng hơn vài byte.
- **Best Practice:**
  - Luôn minify JS/CSS bằng build tool hiện đại (`esbuild` / `terser`).
  - Nén sẵn tĩnh (Static pre-compression) bằng plugin (như `vite-plugin-compression`) tạo ra `.br` (mức 11) và `.gz` (mức 9) ngay lúc build cho các file JS/CSS tĩnh; dùng nén động mức vừa phải (`br` mức 4–5 hoặc `gzip` mức 5–6) cho HTML/API trả về động.
  - Luôn kiểm tra header `Content-Encoding: br` (hoặc `gzip`) trong Chrome DevTools Network Tab sau khi deploy production.

### 7. Bài tập tổng hợp Chương 2
Lấy 1 dự án React/Vite hoặc `perf-lab`, thực hiện kiểm toán 3 bước:
1. Ghi lại tổng kích thước JS ban đầu (chưa nén và sau gzip).
2. Áp dụng ít nhất 1 điểm **Code Splitting** (dynamic `import()`), đảm bảo **Tree Shaking** loại bỏ được hàm thừa, và bật **Minify + Compression**.
3. Lập bảng so sánh trước/sau về số lượng chunk, Transfer Size và Resource Size.

### 8. Tài liệu tham khảo
- [Optimize the encoding and transfer size of text-based assets | web.dev](https://web.dev/articles/optimizing-content-efficiency-optimize-encoding-and-transfer)
- [Minify and compress network payloads with brotli | web.dev](https://web.dev/articles/codelab-text-compression-brotli)
- [Build Options (`minify`) | Vite](https://vite.dev/config/build-options)
