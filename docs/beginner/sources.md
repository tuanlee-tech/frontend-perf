---
title: Kho Nguồn Tài Liệu Kiểm Chứng
description: Toàn bộ đường dẫn tài liệu kỹ thuật chính thức từ web.dev, MDN Web Docs, Chrome for Developers, Webpack và Vite theo từng bài học.
courseId: beginner
---

# Kho Nguồn Tài Liệu Kiểm Chứng (Research Sources)

::: info Cam kết tính xác thực
Toàn bộ đường dẫn (URL) dưới đây đều được tổng hợp trực tiếp từ các nguồn tài liệu kỹ thuật chính thức và uy tín (`web.dev`, `MDN Web Docs`, `Chrome for Developers`, `Webpack`, `Vite`, `JSConf`), phân loại chuẩn xác theo **Phần / Chương / Bài học** để bạn tiện tra cứu mở rộng.
:::

## Phần 0: Giới thiệu Khóa học & Nền tảng Core Web Vitals

| Bài học | Tên tài liệu | Loại nguồn | Đường dẫn trực tiếp | Nội dung trọng tâm |
| :--- | :--- | :--- | :--- | :--- |
| **Bài 0.1** | Web Vitals | Official Docs (Google web.dev) | https://web.dev/articles/vitals | Định nghĩa chuẩn LCP, INP, CLS, vòng đời Core Web Vitals (INP thay FID từ 2024) và cách đo bằng thư viện `web-vitals`. |
| **Bài 0.1** | Core Web Vitals Learning Hub | Official Docs (Google web.dev) | https://web.dev/explore/learn-core-web-vitals | Lộ trình tổng quan về Core Web Vitals, tác động kinh doanh và công cụ đo. |
| **Bài 0.1** | How the Core Web Vitals metrics thresholds were defined | Technical Research (web.dev) | https://web.dev/articles/defining-core-web-vitals-thresholds | Phương pháp nghiên cứu và ngưỡng Good/Poor ở phân vị thứ 75 (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1). |
| **Bài 0.1** | The most effective ways to improve Core Web Vitals | Technical Guide (web.dev) | https://web.dev/articles/top-cwv | Top các kỹ thuật mang lại tác động lớn nhất cho INP, LCP và CLS. |
| **Bài 0.1** | LCP and INP are now Baseline Newly available | Official Blog (web.dev) | https://web.dev/blog/lcp-and-inp-are-now-baseline-newly-available | Cập nhật trạng thái hỗ trợ đa trình duyệt (Interop / Baseline) cho LCP và INP. |
| **Bài 0.1** | Optimize Core Web Vitals for business decision makers | Technical Article (web.dev) | https://web.dev/articles/optimize-cwv-business | Liên hệ giữa TTFB, CDN, media, redirects với trải nghiệm người dùng và kinh doanh. |
| **Bài 0.1** | Web Performance Case Studies | Case Studies (web.dev) | https://web.dev/case-studies | Các nghiên cứu thực tế từ doanh nghiệp (như T-Mobile) về tác động của tối ưu hiệu suất lên tỷ lệ chuyển đổi. |
| **Bài 0.2** | Getting started with measuring Web Vitals | Official Guide (web.dev) | https://web.dev/articles/vitals-measurement-getting-started | Phân biệt Lab Data vs. Field Data (RUM) và lý do TBT là lab proxy cho INP. |
| **Bài 0.2** | Core Web Vitals workflows with Google tools | Official Guide (web.dev) | https://web.dev/articles/vitals-tools | Quy trình kết hợp Chrome DevTools, PageSpeed Insights, CrUX và Search Console. |

---

## Chương 1: Gốc rễ tối ưu (Critical Rendering Path & Blocking Resources)

| Bài học | Tên tài liệu | Loại nguồn | Đường dẫn trực tiếp | Nội dung trọng tâm |
| :--- | :--- | :--- | :--- | :--- |
| **Bài 1.1** | Critical rendering path | Official Docs (MDN) | https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path | Giải thích chi tiết từng bước chuyển đổi HTML/CSS/JS thành pixel: DOM, CSSOM, Render Tree, Layout, Paint. |
| **Bài 1.1** | Populating the page: how browsers work | Official Docs (MDN) | https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work | Cơ chế bên trong trình duyệt: HTML parsing, Preload Scanner, xây dựng Render Tree (bỏ qua `display: none`). |
| **Bài 1.1 – 1.6** | Understand the critical path | Official Course (web.dev) | https://web.dev/learn/performance/understanding-the-critical-path | Đường găng hiển thị, tài nguyên render-blocking trong `<head>`, thuộc tính `blocking="render"` và Preload Scanner. |
| **Bài 1.2** | Render-blocking (Glossary) | Official Docs (MDN) | https://developer.mozilla.org/en-US/docs/Glossary/Render_blocking | Định nghĩa chuẩn thuật ngữ Render-blocking và nguyên nhân phổ biến (CSS/JS tải ban đầu). |
| **Bài 1.3 – 1.5** | Don't fight the browser preload scanner | Engineering Article (web.dev) | https://web.dev/articles/preload-scanner | Phân tích sâu Render-blocking, Parser-blocking, hiện tượng FOUC và cách tránh vô tình che giấu tài nguyên khỏi Preload Scanner. |
| **Bài 1.4 – 1.6** | Optimize resource loading | Official Course (web.dev) | https://web.dev/learn/performance/optimize-resource-loading | Chiến lược tối ưu đường găng, tránh critical request chain và markup ẩn sau JavaScript. |

---

## Chương 2: Tối ưu dung lượng Resource hiệu quả

| Bài học | Tên tài liệu | Loại nguồn | Đường dẫn trực tiếp | Nội dung trọng tâm |
| :--- | :--- | :--- | :--- | :--- |
| **Bài 2.1** | JavaScript start-up optimization | Engineering Article (web.dev) | https://web.dev/articles/optimizing-content-efficiency-javascript-startup-optimization | Phân tích toàn bộ chi phí của JS (Network, Decompression, Parse, Compile, Execute) và chiến lược cắt giảm payload. |
| **Bài 2.1 – 2.3** | Glossary (Code Splitting, Dependency Graph, Tree Shaking) | Official Docs (webpack) | https://webpack.js.org/glossary/ | Định nghĩa chuẩn các thuật ngữ bundler: Code Splitting, Dependency Graph, Tree Shaking, Vendor Entry Point. |
| **Bài 2.2** | Reduce JavaScript payloads with code splitting | Official Guide (web.dev) | https://web.dev/articles/reduce-javascript-payloads-with-code-splitting | Hướng dẫn dynamic `import()`, tách code theo route/component và tác động lên thời gian tải ban đầu. |
| **Bài 2.2** | Code Splitting Guide | Official Docs (webpack) | https://webpack.js.org/guides/code-splitting/ | Kỹ thuật tách gói trong Webpack, dynamic imports và magic comments. |
| **Bài 2.2 – 2.4** | Build Options (`cssCodeSplit`, `minify`) | Official Docs (Vite) | https://vite.dev/config/build-options | Cấu hình production build trong Vite: CSS code splitting, esbuild/terser minification. |
| **Bài 2.2 – 2.3** | Features & Why Bundle for Production | Official Docs (Vite) | https://vite.dev/guide/features | Tự động sinh `modulepreload`, tối ưu async chunk và tree shaking trong Vite/Rollup. |
| **Bài 2.2** | Why Vite (Production Bundling) | Official Docs (Vite) | https://v5.vite.dev/guide/why | Giải thích vì sao vẫn cần bundle, tree-shaking và common chunk splitting cho production dù trình duyệt hỗ trợ native ESM. |
| **Bài 2.3** | Tree Shaking Guide | Official Docs (webpack) | https://webpack.js.org/guides/tree-shaking/ | Điều kiện kích hoạt Tree Shaking: ES Modules, cờ `sideEffects` trong `package.json`, production mode. |
| **Bài 2.4** | Optimize the encoding and transfer size of text-based assets | Official Guide (web.dev) | https://web.dev/articles/optimizing-content-efficiency-optimize-encoding-and-transfer | Nguyên lý Minification, Gzip (mức 1–9), Brotli (mức 0–11), nén động vs. nén tĩnh. |
| **Bài 2.4** | Minify and compress network payloads with brotli | Codelab (web.dev) | https://web.dev/articles/codelab-text-compression-brotli | So sánh định lượng Brotli vs. Gzip (nhỏ hơn ~14% JS, ~17% CSS, ~21% HTML), điều kiện HTTPS và triển khai static/dynamic. |
| **Bài 2.4** | Web performance made easy | Technical Article (web.dev) | https://web.dev/articles/web-performance-made-easy | Tổng quan áp dụng thực chiến Minify, Code Splitting, Tree Shaking và tối ưu hình ảnh. |

---

## Chương 3: Tối ưu tải Resource hiệu quả

| Bài học | Tên tài liệu | Loại nguồn | Đường dẫn trực tiếp | Nội dung trọng tâm |
| :--- | :--- | :--- | :--- | :--- |
| **Bài 3.1** | Lazy load images and `<iframe>` elements | Official Course (web.dev) | https://web.dev/learn/performance/lazy-load-images-and-iframe-elements | Hướng dẫn chuẩn `loading="lazy"` cho `<img>` và `<iframe>`, Facade Pattern (`lite-youtube-embed`) và khi nào cần JS lazy-load cho `<video>`. |
| **Bài 3.1** | The performance effects of too much lazy loading | Data Research (web.dev) | https://web.dev/articles/lcp-lazy-loading | Phân tích dữ liệu HTTP Archive chứng minh lazy-load ảnh LCP trong viewport ban đầu gây hại trực tiếp cho LCP. |
| **Bài 3.1** | Browser-level lazy loading for CMSs | Technical Article (web.dev) | https://web.dev/articles/browser-level-lazy-loading-for-cmss | Tiêu chuẩn WHATWG, thí nghiệm ngưỡng khoảng cách Chrome Android 4G (97.5% vs 97.6%) và yêu cầu bắt buộc `width`/`height` chống CLS. |
| **Bài 3.2** | `<script>`: The Script element | Official Docs (MDN) | https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script | Tài liệu tham chiếu chuẩn về `async`, `defer`, `type="module"`, thời điểm tải và thứ tự thực thi. |
| **Bài 3.2** | JavaScript performance optimization | Official Guide (MDN) | https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript | Chiến lược `preload`, `modulepreload`, `async`/`defer`, chia nhỏ tác vụ và Web Workers. |
| **Bài 3.2 & 3.4** | Efficiently load third-party JavaScript | Official Guide (web.dev) | https://web.dev/articles/efficiently-load-third-party-javascript | Tối ưu script bên thứ 3 bằng `async`/`defer`, `preconnect` + `dns-prefetch` fallback, lazy loading và self-hosting. |
| **Bài 3.3** | `rel="preload"` | Official Docs (MDN) | https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload | Cú pháp chuẩn `rel="preload"`, thuộc tính `as`, và `rel="modulepreload"`. |
| **Bài 3.3 & 3.4** | Assist the browser with resource hints | Official Course (web.dev) | https://web.dev/learn/performance/resource-hints | Tổng hợp đầy đủ Resource Hints: `preconnect`, `dns-prefetch`, `preload`, `prefetch`, và Fetch Priority API. |
| **Bài 3.3** | Optimize resource loading with the Fetch Priority API | Technical Guide (web.dev) | https://web.dev/articles/fetch-priority | Dùng `fetchpriority="high"` tăng tốc ảnh LCP (case study Google Flights giảm LCP từ 2.6s xuống 1.9s) và `fetchpriority="low"` cho tài nguyên thứ yếu. |
| **Bài 3.4** | Establish network connections early to improve perceived page speed | Technical Guide (web.dev) | https://web.dev/articles/preconnect-and-dns-prefetch | Cơ chế `preconnect` vs. `dns-prefetch`, giới hạn thời gian 10 giây đóng socket, và bắt buộc `crossorigin` cho fonts. |
| **Bài 3.5** | Extract critical CSS | Technical Guide (web.dev) | https://web.dev/articles/extract-critical-css | Nguyên lý Above-the-fold, TCP slow-start ~14KB, công cụ Critical / criticalCSS / Penthouse và cảnh báo khi nào cần dùng. |
| **Bài 3.5** | Extract and inline critical CSS with Critical | Codelab (web.dev) | https://web.dev/articles/codelab-extract-and-inline-critical-css | Thực hành từng bước cấu hình npm `critical` trích xuất và inline Critical CSS cho nhiều kích thước màn hình. |

---

## Chương 4: Tối ưu JavaScript khi runtime

| Bài học | Tên tài liệu | Loại nguồn | Đường dẫn trực tiếp | Nội dung trọng tâm |
| :--- | :--- | :--- | :--- | :--- |
| **Bài 4.1** | JavaScript execution model | Official Docs (MDN) | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model | Mô hình Agent, Heap, Call Stack, Job Queue (Event Loop), nguyên tắc Run-to-completion và Web Workers `postMessage()`. |
| **Bài 4.1** | Using promises | Official Docs (MDN) | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises | Thứ tự thực thi Microtask của `.then()` và `async/await` trong Event Loop. |
| **Bài 4.1** | Jake Archibald: "In The Loop" (JSConf.Asia 2018) | Conference Talk (YouTube) | https://www.youtube.com/watch?v=cCOL7MC4Pl0 | Bài giảng kinh điển giải thích trực quan Event Loop trình duyệt: Tasks, Microtasks, `requestAnimationFrame` và bước Render. |
| **Bài 4.2** | Optimize long tasks | Official Guide (web.dev) | https://web.dev/articles/optimize-long-tasks | Định nghĩa Long Task (> 50ms), `scheduler.yield()`, fallback `setTimeout`, batching theo deadline 50ms và khuyến nghị không dùng `isInputPending()`. |
| **Bài 4.2** | Understanding Interaction to Next Paint (INP) | Codelab (web.dev) | https://web.dev/codelabs/understanding-inp | Thực hành chẩn đoán INP, hiện tượng rage clicks, kỹ thuật `nextPaint()`, debounce và xóa/chia nhỏ long tasks. |

---

## Chương 5: Công cụ tối ưu (Chrome DevTools & Lighthouse)

| Bài học | Tên tài liệu | Loại nguồn | Đường dẫn trực tiếp | Nội dung trọng tâm |
| :--- | :--- | :--- | :--- | :--- |
| **Bài 5.1 – 5.2** | Network panel: Analyze network load and resources | Official Docs (Chrome DevTools) | https://developer.chrome.com/docs/devtools/network/overview | Ghi nhận, kiểm tra, lọc, sắp xếp request, chặn request, giả lập điều kiện mạng, Local Overrides và xuất dữ liệu. |
| **Bài 5.3** | Lighthouse: Optimize your website | Official Docs (Chrome DevTools) | https://developer.chrome.com/docs/devtools/lighthouse | Chạy audit Lighthouse trong DevTools, tùy chọn Clear storage, và so sánh vai trò giữa Lighthouse vs. Performance Panel. |
| **Bài 5.3** | Introduction to Lighthouse | Official Docs (Chrome for Developers) | https://developer.chrome.com/docs/lighthouse/overview | Tổng quan kiến trúc Lighthouse, quy trình DevTools / CLI / Node / Lighthouse CI. |
| **Bài 5.4** | Coverage: Find unused JavaScript and CSS | Official Docs (Chrome DevTools) | https://developer.chrome.com/docs/devtools/coverage | Cách mở, ghi nhận, đọc cột Total/Unused Bytes và truy vết từng dòng mã thừa trong Sources panel. |
| **Bài 5.4** | Remove unused JavaScript | Official Docs (Lighthouse) | https://developer.chrome.com/docs/lighthouse/performance/unused-javascript | Ngưỡng 20 KiB mã thừa của Lighthouse và hướng dẫn khắc phục cho React (`React.lazy`), Vue, Angular, WordPress. |
| **Bài 5.5** | Analyze runtime performance | Official Tutorial (Chrome DevTools) | https://developer.chrome.com/docs/devtools/performance | Hướng dẫn từng bước profile runtime với Incognito, CPU 4x slowdown, Screenshots và demo jank chính thức. |
| **Bài 5.5** | Performance panel: Analyze your website's performance | Official Docs (Chrome DevTools) | https://developer.chrome.com/docs/devtools/performance/overview | Tổng quan Performance Panel hiện đại: Live Metrics (LCP/CLS/INP), Insights sidebar, ghi và phân tích profile. |
