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

Hãy bấm **`▶ Xem hoạt họa`** để so sánh kích thước trước/sau khi kết hợp Minify + Brotli:

<DevToolsSim preset="ch2-minify-brotli" />

Nhiều người nhầm Minify với Compress là một, nhưng chúng làm việc ở **2 công đoạn hoàn toàn khác nhau**:

| Tiêu chí | Minification (`esbuild` / `terser` / `oxc` / `cssnano`) | Text Compression (`Gzip` / `Brotli` / `Zstd`) |
| :--- | :--- | :--- |
| **Chạy lúc nào?** | Lúc Build (Vite / Webpack / CI) | Lúc Build (Static `.br`/`.gz`) hoặc tại Web Server / CDN (Dynamic) |
| **Cách làm** | Xóa khoảng trắng, comment, rút ngắn tên biến (`calculateTotalPrice` → `a`), gọn biểu thức ([web.dev](https://web.dev/articles/web-performance-made-easy)) | Nén không mất dữ liệu (lossless) luồng văn bản HTML, CSS, JS, JSON, SVG qua HTTP (`Accept-Encoding` → `Content-Encoding`) |
| **Giảm dung lượng mạng?** | Có | Có (giảm rất mạnh, 60%–80%) |
| **Giảm chi phí Parse/Compile CPU?** | **Có** (sau giải nén vẫn là mã ngắn gọn) | **Không** (trình duyệt phải giải nén nguyên gốc rồi mới parse!) |
| **Có dùng thay thế nhau được không?** | **KHÔNG — Bắt buộc kết hợp cả hai!** Minify trước rồi mới Compress. | **KHÔNG — Bắt buộc kết hợp cả hai!** |

::: details Giải thích nhanh các thuật ngữ trong bảng
- **`esbuild` / `terser` / `oxc` / `cssnano`:** Tên các công cụ làm gọn code lúc build (3 cái đầu cho JS, `cssnano` cho CSS). Sau khi Minify, file vẫn là JS/CSS bình thường mà trình duyệt chạy thẳng được.
- **`Gzip` / `Brotli` / `Zstd`:** 3 thuật toán nén file khi truyền qua mạng (giống nén `.zip`). Trình duyệt phải giải nén ra lại rồi mới đọc được.
- **Static (`.br`/`.gz`) vs Dynamic:** *Static* là nén sẵn file lúc `npm run build` để server gửi thẳng; *Dynamic* là server nén tức thời khi có request (dùng cho HTML SSR, API JSON thay đổi liên tục).
- **Lossless (không mất dữ liệu):** Giải nén ra giống hệt 100% ký tự ban đầu, không bị sai lệch code.
- **`Accept-Encoding` → `Content-Encoding`:** Cặp thông báo giữa trình duyệt và server — trình duyệt báo các kiểu nén mình hiểu (`Accept-Encoding`), server đáp lại kiểu nén đã dùng cho file trả về (`Content-Encoding`).
    > Lúc gửi request **Trình duyệt** báo (`Accept-Encoding`): *"Tôi biết giải nén `gzip` và `br` (Brotli)."*
    >
    > Khi trả response **Server** trả lời (`Content-Encoding`): *"File này tôi đã nén bằng `br`, bạn tự giải nén ra nhé!"*

- **Chi phí Parse/Compile CPU:** Là công sức CPU trình duyệt bỏ ra để đọc hiểu code JS trước khi chạy. `Compress` không giảm được bước này vì sau khi giải nén, số dòng và tên biến dài vẫn y như cũ; còn `Minify` đã cắt gọn code từ đầu nên giảm được cả gánh nặng cho CPU.
:::

### Vì sao Brotli mức cao lại làm quá tải CPU và tăng vọt TTFB?

Brotli hỗ trợ các mức nén từ `0` (nén nhanh nhất) đến `11` (nén chặt nhất). Vấn đề nằm ở sự đánh đổi không tuyến tính giữa **dung lượng giảm thêm** và **công sức CPU**:
1. **Mức `11` phải dò tìm cực kỳ kỹ:** Thay vì chỉ so sánh các đoạn chữ lặp lại ở gần nhau, Brotli mức `11` mở vùng quét rất rộng và thử nhiều phương án mã hóa khác nhau để tìm ra cách nén nhỏ nhất. Dung lượng chỉ giảm thêm khoảng **5–10%** so với mức `4`–`5`, nhưng **thời gian CPU tính toán lại tăng gấp hàng chục lần**.
2. **Server chưa nén xong thì chưa gửi được (làm chậm TTFB):** Với dữ liệu động (HTML SSR, API JSON), server phải nén xong mới gửi phản hồi về cho trình duyệt. Nếu API bình thường xử lý mất `180ms` nhưng phải chờ nén Brotli `11` thêm vài trăm mili-giây, thời gian nhận byte đầu tiên (**TTFB**) lập tức bị cộng dồn lên.
3. **Hiệu ứng nghẽn cổ chai khi đông người:** Khi hàng nghìn người vào cùng lúc (như lúc Flash Sale), các nhân CPU bị kẹt vào việc tính toán nén thay vì xử lý logic. Các request đến sau phải xếp hàng chờ -> CPU chạm `100%` và TTFB vọt lên hàng giây.

Theo [web.dev - Brotli](https://web.dev/articles/codelab-text-compression-brotli) và [web.dev - Optimize encoding and transfer](https://web.dev/articles/optimizing-content-efficiency-optimize-encoding-and-transfer):
- **Brotli (`br`)** nhỏ hơn Gzip khoảng **~14% với JS**, **~17% với CSS** và **~21% với HTML**.
- **Điều kiện chạy:** Trình duyệt chỉ gửi `Accept-Encoding: gzip, deflate, br, zstd` trong **Secure Context** (**HTTPS** hoặc `http://localhost`) để tránh các proxy HTTP cũ làm hỏng gói nén.
- **Chọn Quality Level chuẩn:**
  - **Brotli level `11`** nén chặt nhất nhưng tốn rất nhiều CPU → **chỉ dùng cho Static Pre-compression lúc build (trước deploy)** cho JS/CSS tĩnh!
  - **Dynamic Compression** (nén tức thời mỗi request HTML SSR, API JSON) → chỉ đặt Brotli mức **`4`–`5`** (hoặc Gzip mức `5`–`6` / Zstd) để không làm chậm TTFB!

::: details So sánh Static Pre-compression vs Dynamic Compression
| Tiêu chí | Static Pre-compression (Nén sẵn) | Dynamic Compression (Nén nóng) |
| :--- | :--- | :--- |
| **Áp dụng cho** | File tĩnh ít đổi (`JS`, `CSS`, `SVG`) | Dữ liệu thay đổi theo request (`HTML SSR`, `API JSON`) |
| **Thời điểm nén** | Nén **1 lần duy nhất** lúc `npm run build` thành `.br` / `.gz` | Server nén **tức thời** mỗi khi có người gọi request |
| **CPU lúc phục vụ** | Gần như **0%** (server chỉ bốc file có sẵn gửi ra) | Tốn CPU trực tiếp trên server cho mỗi lượt truy cập |
| **Mức nén khuyên dùng** | **Brotli level `11`** (chậm lúc build nhưng file nhỏ nhất) | **Brotli mức `4`–`5`** hoặc Gzip `5`–`6` (tránh làm chậm TTFB) |
:::

<QuickCheck id="ch2_l4" />

### Cấu hình thực chiến Vite & Nginx

**Cấu hình Minify trong `vite.config.js`:**
::: code-group
```javascript [Vite 8+ (Mặc định Oxc)]
export default {
  build: {
    minify: 'oxc',              // Mặc định từ Vite 8+ (hoặc 'terser' nếu cần nén thêm ~1–3%)
    cssMinify: 'lightningcss',  // Mặc định Vite 8+ (dùng Lightning CSS làm gọn CSS; đặt false để tắt)
    rolldownOptions: {
      output: {
        minify: {
          compress: {
            dropConsole: true,
            dropDebugger: true,
          },
        },
      },
    },
  },
};
```

```javascript [Vite 5–7 (Mặc định esbuild)]
export default {
  // Lưu ý: `esbuild` nằm ở cấp root (ngang hàng với `build`)
  esbuild: {
    drop: ['console', 'debugger'],
  },
  build: {
    minify: 'esbuild', // Mặc định Vite 5–7 (hoặc 'terser', nhớ cài thêm gói terser)
    cssMinify: true,   // Mặc định Vite 5–7 (tự động làm gọn CSS bằng esbuild; đặt false để tắt)
  },
};
```
:::

**Cấu hình Static Pre-compression trên Nginx (ưu tiên trả file `.br` đã nén sẵn ở mức 11 lúc build):**
```nginx
# Lưu ý: text/javascript là MIME type chuẩn (RFC 9239) cho file .js trên Nginx hiện đại;
# text/html luôn được Nginx tự nén; cần cài module ngx_brotli nếu dùng Nginx gốc.
brotli on;
brotli_comp_level 4;   # Mức nén nóng (Dynamic) khuyên dùng 4–5
brotli_static on;      # Ưu tiên gửi file .br đã nén sẵn ở mức 11 từ lúc build
brotli_types text/plain text/css text/javascript application/javascript application/json image/svg+xml;

gzip on;
gzip_comp_level 5;     # Mức nén nóng (Dynamic) khuyên dùng 5–6 (mặc định Nginx là 1)
gzip_static on;        # Ưu tiên gửi file .gz đã nén sẵn từ lúc build
gzip_types text/plain text/css text/javascript application/javascript application/json image/svg+xml;
```

**Vì sao bật cả `brotli` lẫn `gzip` cùng lúc?**

Server không nén chồng 2 lần lên cùng một file — với mỗi request, Nginx tự nhìn `Accept-Encoding` mà trình duyệt đã báo để chọn **1 trong 2**: ưu tiên trả **Brotli (`br`)** nếu trình duyệt hỗ trợ (trên HTTPS/localhost), và dùng **Gzip** làm phương án dự phòng khi chạy qua `http://` thường, trình duyệt cũ hoặc proxy/công cụ CLI không hỗ trợ `br` (tránh phải gửi file thô chưa nén).

:::: details Góc nhìn thực tế 2025–2026: Zstandard (zstd) & Compression Dictionaries
- **Brotli vs Zstd (và thứ tự ưu tiên thực tế):** Từ 2024–2026, **Zstandard (`zstd`)** đã được hỗ trợ trên Chrome, Firefox và Safari (Baseline Newly Available) với cùng cơ chế `Accept-Encoding` → `Content-Encoding`. Trong thực tế trên các CDN/Server hiện đại:
  - **File tĩnh nén sẵn (`JS`, `CSS`):** ưu tiên **Brotli mức `11`** (nhỏ nhất) → dự phòng **Gzip**.
  - **Nén nóng theo request (`HTML SSR`, `JSON API`):** Thứ tự ưu tiên lần lượt là: 
    1. `Zstd` (nén & giải nén nhanh vượt trội Brotli trong khi nhỏ hơn Gzip rất nhiều) 
    2. Dự phòng `Brotli` mức 4 ~ 5 
    3. Dự phòng `Gzip`.
- **Tệp font/binary đặc biệt:**
  - **`.woff2` (đừng nén lại):** Bên trong đã nén sẵn bằng Brotli từ lúc tạo file font. Nén thêm lần nữa (giống nén lại file `.zip` hay ảnh `.jpg`) không giảm thêm được bao nhiêu mà chỉ tốn CPU vô ích cho cả server lẫn trình duyệt.
  - **`.svg`:** Tuy là ảnh vector nhưng bên trong là văn bản XML thuần (`<svg><path .../></svg>`) chứa nhiều thẻ lặp lại → nén giảm tới **60–80%**.
  - **`.ttf` / `.otf` :** Là định dạng font cũ chưa có lớp nén bên trong → nén giảm khoảng **40–50%** (dù tốt nhất vẫn nên chuyển sang `.woff2`).
  - **`.wasm` (WebAssembly) :** Tuy là file nhị phân (*binary*) nhưng không tự nén sẵn và có nhiều cấu trúc lặp lại → nén giảm **50–70%**.
- **Nâng cao (Chromium / Khóa Advanced):** Chuẩn **Compression Dictionary Transport** (`dcb`/`dcz`) cho phép dùng chính bundle phiên bản cũ trong cache làm từ điển nén delta cho bản deploy mới, giảm thêm tới 70–90% dung lượng truyền tải khi cập nhật app.

::: details Tìm hiểu trước: Compression Dictionary Transport (dcb/dcz) hoạt động thế nào?
Bình thường khi bạn chỉ sửa vài dòng code rồi deploy bản mới (`app-v1.js` → `app-v2.js`), dù 99% nội dung giống hệt bản cũ, trình duyệt vẫn phải tải lại toàn bộ file `app-v2.js` vì khác tên hash.

Với chuẩn **Compression Dictionary Transport** (`dcb` cho Brotli, `dcz` cho Zstd):
1. Khi tải `app-v2.js`, trình duyệt báo cho server biết mình đang giữ sẵn `app-v1.js` trong cache.
2. Server dùng chính `app-v1.js` làm **"từ điển mẫu"**: 99% phần giống hệt không gửi lại (chỉ tham chiếu tới bản cũ), mà chỉ nén và truyền **đúng phần chênh lệch (delta)** vừa sửa.
3. Nhờ đó người dùng chỉ tốn vài KB thay vì tải lại cả chục/trăm KB mỗi lần app cập nhật.

*Lưu ý triển khai:* Để tạo được file nén delta, phía tạo nén phải có cả bản cũ lẫn bản mới (thường CI/CD nén sẵn delta từ 1–2 bản gần nhất lúc build, hoặc CDN tự giữ bản cũ ở edge cache; người dùng vào lần đầu chưa có `v1` vẫn nhận file `app-v2.js.br` đầy đủ như bình thường).
:::
::::

### Lỗi thường gặp & Best Practices
- **Lỗi 1:** Bật nén động Brotli level 11 cho API/SSR → quá tải CPU & TTFB tăng vọt.
- **Lỗi 2:** Cố bật Gzip/Brotli cho ảnh/video/font đã nén sẵn (`.jpg`, `.png`, `.webp`, `.avif`, `.mp4`, `.woff2`) → tốn CPU vô ích.
- **Best Practice:** Dùng `esbuild`/`terser` minify lúc build + `vite-plugin-compression2` tạo sẵn file `.br` (level 11) và `.gz` (level 9) cho assets tĩnh; dùng level vừa phải (`br` 4–5 / `zstd` / `gzip` 5–6) cho nội dung động (trên Cloudflare/Vercel/Netlify CDN thường tự nén sẵn). Luôn check header `Content-Encoding` trên DevTools Network Tab sau khi deploy.

::: details Hướng dẫn cấu hình thực tế (Vite, Server/CDN & Cách kiểm tra)
**1. Trong code Frontend (`vite.config.js` — tạo sẵn `.br` & `.gz` lúc `npm run build`):**
```bash
npm i -D vite-plugin-compression2
```
```javascript
// vite.config.js
import { defineConfig } from 'vite';
import { compression } from 'vite-plugin-compression2';

export default defineConfig({
  plugins: [
    // Tự nén sẵn file tĩnh (.js, .css, .svg...) thành .gz (mức 9) và .br (mức 11)
    // Plugin mặc định tự bỏ qua ảnh/video/font đã nén (.jpg, .png, .woff2, .mp4)
    compression({
      algorithms: ['gzip', 'brotliCompress'],
    }),
  ],
  build: {
    minify: 'oxc',             // Làm gọn JS (dùng 'esbuild' nếu ở Vite 5–7)
    cssMinify: 'lightningcss', // Làm gọn CSS (đặt true nếu ở Vite 5–7)
  },
});
```

**2. Trên Hosting / Server (xử lý khi phục vụ request):**
- **Cloudflare, Vercel, Netlify, GitHub Pages:** Không cần tự cấu hình — nền tảng tự nén động mức hợp lý và tự bỏ qua ảnh/video/font.
- **Tự thuê VPS chạy Nginx** (`/etc/nginx/nginx.conf` hoặc `sites-available/`): đặt `brotli_comp_level 4;` và `gzip_comp_level 5;` như mẫu Nginx ở trên, bật `brotli_static on;` / `gzip_static on;`, và **không** thêm `.jpg`, `.png`, `.woff2`, `.mp4` vào `*_types`.
- **Backend API / SSR chạy trực tiếp không qua Nginx** (VD: Express):
  ```javascript
  import compression from 'compression';
  // Đặt level vừa phải (4–6) để tránh ngốn CPU và làm chậm TTFB
  app.use(compression({ level: 5 }));
  ```

**3. Kiểm tra lại sau khi deploy:**
Mở `F12` → **Network** → chọn 1 file `.js`/`.css` → xem **Response Headers**: thấy `content-encoding: br` (hoặc `gzip`/`zstd`) là thành công; bấm thử ảnh `.jpg`/`.png` hoặc font `.woff2` phải **không** có header này.
:::

::: tip Đặt đúng chỗ cho Minify, Static Brotli 11 và Dynamic Compression
Kỹ sư kia đã bật **Brotli level 11 cho nén động** ngay trên server live khiến CPU quá tải giữa Flash Sale, còn người kia tắt Minify làm CPU client phải parse toàn bộ khoảng trắng và tên biến dài dòng.

**Cách chuẩn:** luôn **Minify lúc build**, tạo sẵn file `.br` level 11 tĩnh (`brotli_static on`), và chỉ đặt mức `4`–`5` (hoặc Zstd) cho các response HTML/JSON sinh động.
:::

### Bài tập tổng hợp Chương 2 (Kết quả đo Trước & Sau tối ưu)
Tổng hợp cả 3 đòn bẩy của Chương 2 (**Code Splitting** + **Tree Shaking** + **Minify & Brotli**) trên `perf-lab` giúp lượng JS phải truyền qua mạng giảm từ **`640 KB`** xuống chỉ còn **`52 KB`** (`-91.8%`), kèm header `content-encoding: br`:

<DevToolsSim preset="lab-ch2-l4" />

::: details Muốn tự làm lại trên dự án của bạn để đối chiếu?
Lấy 1 dự án React/Vite hoặc `perf-lab`:
1. Ghi lại tổng kích thước JS ban đầu (chưa nén & gzip).
2. Áp dụng ít nhất 1 `import()` động, kiểm chứng Tree Shaking đã xóa hàm thừa, và bật Minify + Compression.
3. Lập bảng so sánh số chunk, Transfer Size và Resource Size trước/sau.
:::

*Ép nhỏ được dung lượng tài nguyên rồi, nhưng trang web vẫn còn hàng chục ảnh và script cần tải. Nếu quăng tất cả lên mạng tranh băng thông cùng lúc, ảnh Hero vẫn có thể về đích muộn — và ngay ở Bài 3.1 có một cái bẫy quen thuộc khiến nhiều site tụt thảm hại điểm LCP chỉ vì quá ham `loading="lazy"`.*

### Tài liệu tham khảo
- [Optimize the encoding and transfer size of text-based assets | web.dev](https://web.dev/articles/optimizing-content-efficiency-optimize-encoding-and-transfer)
- [Minify and compress network payloads with brotli | web.dev](https://web.dev/articles/codelab-text-compression-brotli)
- [Build Options (`minify`) | Vite](https://vite.dev/config/build-options)
