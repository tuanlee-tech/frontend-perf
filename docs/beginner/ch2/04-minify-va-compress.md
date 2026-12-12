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

::: warning Bật "Nén tối đa" lên API Server làm TTFB tăng vọt lên 1.9 giây
Nghe nói **Brotli mức 11** nén nhỏ hơn Gzip rất nhiều, một kỹ sư liền chỉnh Nginx bật nén động **Brotli level 11** cho toàn bộ trang HTML SSR và JSON API trả về từ server. Đúng lúc Flash Sale có 5.000 người vào cùng lúc, CPU server vọt lên 100%, thời gian phản hồi **TTFB tăng từ 180ms lên 1.9 giây**. Trong khi đó, một bạn khác chỉ bật Gzip trên server mà tắt hẳn Minify lúc build để "đỡ mất công".

*Minify và Compress khác nhau ở đâu để buộc phải dùng cả hai, và mức nén Brotli 11 nên đặt ở bước nào?*
:::

### Xem nhanh trên DevTools Simulator & Bảng phân định rạch ròi

Hãy bấm **▶ Xem hoạt họa** để so sánh kích thước trước/sau khi kết hợp Minify + Brotli:

<DevToolsSim preset="ch2-minify-brotli" />

Nhiều người nhầm Minify với Compress là một, nhưng chúng làm việc ở **2 công đoạn hoàn toàn khác nhau**:

| Tiêu chí | Minification (`esbuild` / `terser` / `oxc` / `cssnano`) | Text Compression (`Gzip` / `Brotli` / `Zstd`) |
| :--- | :--- | :--- |
| **Chạy lúc nào?** | Lúc Build (Vite / Webpack / CI) | Lúc Build (Static `.br`/`.gz`) hoặc tại Web Server / CDN (Dynamic) |
| **Cách làm** | Xóa khoảng trắng, comment, rút ngắn tên biến (`calculateTotalPrice` → `a`), gọn biểu thức ([web.dev](https://web.dev/articles/web-performance-made-easy)) | Nén không mất dữ liệu (lossless) luồng văn bản HTML, CSS, JS, JSON, SVG qua HTTP (`Accept-Encoding` → `Content-Encoding`) |
| **Giảm dung lượng mạng?** | Có | Có (giảm rất mạnh, 60%–80%) |
| **Giảm chi phí Parse/Compile CPU?** | **Có** (sau giải nén vẫn là mã ngắn gọn) | **Không** (trình duyệt phải giải nén nguyên gốc rồi mới parse!) |
| **Có dùng thay thế nhau được không?** | **KHÔNG — Bắt buộc kết hợp cả hai!** Minify trước rồi mới Compress. | **KHÔNG — Bắt buộc kết hợp cả hai!** |

Theo [web.dev - Brotli](https://web.dev/articles/codelab-text-compression-brotli) và [web.dev - Optimize encoding and transfer](https://web.dev/articles/optimizing-content-efficiency-optimize-encoding-and-transfer):
- **Brotli (`br`)** nhỏ hơn Gzip khoảng **~14% với JS**, **~17% với CSS** và **~21% với HTML**.
- **Điều kiện chạy:** Trình duyệt chỉ gửi `Accept-Encoding: gzip, deflate, br, zstd` trong **Secure Context** (**HTTPS** hoặc `http://localhost`) để tránh các proxy HTTP cũ làm hỏng gói nén.
- **Chọn Quality Level chuẩn:**
  - **Brotli level `11`** nén chặt nhất nhưng tốn rất nhiều CPU → **chỉ dùng cho Static Pre-compression lúc build** cho JS/CSS tĩnh!
  - **Dynamic Compression** (nén tức thời mỗi request HTML SSR, API JSON) → chỉ đặt Brotli mức **`4`–`5`** (hoặc Gzip mức `5`–`6` / Zstd) để không làm chậm TTFB!

<QuickCheck id="ch2_l4" />

### Cấu hình thực chiến Vite & Nginx

**Cấu hình Minify trong `vite.config.js`:**
```javascript
export default {
  build: {
    // Vite 5–7 mặc định 'esbuild' (hỗ trợ sẵn drop console/debugger qua esbuild: { drop: ['console', 'debugger'] })
    // Hoặc 'terser' nếu cần nén nhỏ thêm ~1–3%; từ Vite 8+ (Rolldown) mặc định là 'oxc'
    minify: 'esbuild',
    cssMinify: true,
  },
};
```

**Cấu hình Static Pre-compression trên Nginx (ưu tiên trả file `.br` đã nén sẵn ở mức 11 lúc build):**
```nginx
# Lưu ý: text/javascript là MIME type chuẩn (RFC 9239) cho file .js trên Nginx hiện đại;
# text/html luôn được Nginx tự nén; cần cài module ngx_brotli nếu dùng Nginx gốc.
brotli on;
brotli_static on;
brotli_types text/plain text/css text/javascript application/javascript application/json image/svg+xml;

gzip on;
gzip_static on;
gzip_types text/plain text/css text/javascript application/javascript application/json image/svg+xml;
```

::: details Góc nhìn thực tế 2025–2026: Zstandard (zstd) & Compression Dictionaries
- **Brotli vs Zstd:** Từ 2024–2026, **Zstandard (`zstd`)** đã được hỗ trợ trên Chrome, Firefox và Safari (Baseline Newly Available). Với file tĩnh nén sẵn (JS/CSS), **Brotli mức 11** vẫn thường đạt kích thước nhỏ nhất; nhưng với **nén động (HTML SSR, JSON API)**, **Zstd** nén và giải nén nhanh vượt trội Brotli trong khi nhỏ hơn Gzip rất nhiều.
- **Tệp font/binary đặc biệt:** `.woff2` đã nén sẵn bằng Brotli bên trong nên đừng nén lại, nhưng `.svg`, `.ttf`/`.otf` và `.wasm` **nên** bật nén HTTP.
- **Nâng cao (Chromium / Khóa Advanced):** Chuẩn **Compression Dictionary Transport** (`dcb`/`dcz`) cho phép dùng chính bundle phiên bản cũ trong cache làm từ điển nén delta cho bản deploy mới, giảm thêm tới 70–90% dung lượng truyền tải khi cập nhật app.
:::

### Lỗi thường gặp & Best Practices
- **Lỗi 1:** Bật nén động Brotli level 11 cho API/SSR → quá tải CPU & TTFB tăng vọt.
- **Lỗi 2:** Cố bật Gzip/Brotli cho ảnh/video/font đã nén sẵn (`.jpg`, `.png`, `.webp`, `.avif`, `.mp4`, `.woff2`) → tốn CPU vô ích.
- **Best Practice:** Dùng `esbuild`/`terser` minify lúc build + `vite-plugin-compression2` tạo sẵn file `.br` (level 11) và `.gz` (level 9) cho assets tĩnh; dùng level vừa phải (`br` 4–5 / `zstd` / `gzip` 5–6) cho nội dung động (trên Cloudflare/Vercel/Netlify CDN thường tự nén sẵn). Luôn check header `Content-Encoding` trên DevTools Network Tab sau khi deploy.

::: tip Đặt đúng chỗ cho Minify, Static Brotli 11 và Dynamic Compression
Kỹ sư kia đã bật **Brotli level 11 cho nén động** ngay trên server live khiến CPU quá tải giữa Flash Sale, còn người kia tắt Minify làm CPU client phải parse toàn bộ khoảng trắng và tên biến dài dòng. Cách chuẩn: luôn **Minify lúc build**, tạo sẵn file `.br` level 11 tĩnh (`brotli_static on`), và chỉ đặt mức `4`–`5` (hoặc Zstd) cho các response HTML/JSON sinh động.
:::

### Bài tập tổng hợp Chương 2 (Kết quả đo Trước & Sau tối ưu)
Tổng hợp cả 3 đòn bẩy của Chương 2 (**Code Splitting** + **Tree Shaking** + **Minify & Brotli**) trên `perf-lab` giúp lượng JS phải truyền qua mạng giảm từ **`640 KB`** xuống chỉ còn **`52 KB`** (`-91.8%`), kèm header `content-encoding: br`:

<DevToolsSim preset="lab-ch2-l4" />

::: details Muốn tự làm lại trên dự án của bạn để đối chiếu?
Lấy 1 dự án React/Vite hoặc `perf-lab`: (1) Ghi lại tổng kích thước JS ban đầu (chưa nén & gzip); (2) Áp dụng ít nhất 1 `import()` động, kiểm chứng Tree Shaking đã xóa hàm thừa, và bật Minify + Compression; (3) Lập bảng so sánh số chunk, Transfer Size và Resource Size trước/sau.
:::

*Ép nhỏ được dung lượng tài nguyên rồi, nhưng trang web vẫn còn hàng chục ảnh và script cần tải. Nếu quăng tất cả lên mạng tranh băng thông cùng lúc, ảnh Hero vẫn có thể về đích muộn — và ngay ở Bài 3.1 có một cái bẫy quen thuộc khiến nhiều site tụt thảm hại điểm LCP chỉ vì quá ham `loading="lazy"`.*

### Tài liệu tham khảo
- [Optimize the encoding and transfer size of text-based assets | web.dev](https://web.dev/articles/optimizing-content-efficiency-optimize-encoding-and-transfer)
- [Minify and compress network payloads with brotli | web.dev](https://web.dev/articles/codelab-text-compression-brotli)
- [Build Options (`minify`) | Vite](https://vite.dev/config/build-options)
