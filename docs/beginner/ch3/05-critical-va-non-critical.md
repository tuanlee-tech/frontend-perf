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

::: warning CSS phình 140KB và cuộc tranh luận về "con số 14KB"
Một Landing Page chạy quảng cáo trên mạng 4G bị chậm FCP gần `2.8s` vì phải đợi tải xong file `theme-full.css` nặng `140KB` (dù màn hình đầu tiên chỉ dùng vỏn vẹn 8% số class trong đó). Khi bạn đề xuất tách **Critical CSS** gọn trong ~`14KB`, đồng nghiệp hỏi lại: *"Tại sao cứ nhắm 14KB mà không phải 30KB hay 50KB? Và nhúng CSS vào HTML có làm mất Cache không?"*

*Con số ~14KB bắt nguồn từ cơ chế mạng nào, và khi nào thì ta không nên phức tạp hóa bằng Critical CSS?*
:::

### Ma trận Tổng hợp Chiến lược Tải Tài nguyên

Nghệ thuật tối thượng của Chương 3 gói gọn trong một nguyên tắc: phân biệt thứ **bắt buộc phải vẽ khung hình đầu tiên (Above-the-fold — Critical Resources)** và thứ **có thể chờ sau (Below-the-fold / tương tác — Non-Critical Resources)**:

| Loại tài nguyên | Nếu là Critical (Above-the-fold) | Nếu là Non-Critical (Below-the-fold / Tương tác sau) |
| :--- | :--- | :--- |
| **CSS** | Inline Critical CSS (< 10–14KB) hoặc `<link rel="stylesheet">` gọn nhẹ | Tải bất đồng bộ (hoặc tách bằng `media="..."` / CSS Code Splitting) |
| **JavaScript** | `<script defer>` / `type="module"`, giữ bundle ban đầu nhỏ | Code Splitting (`import()`), tải khi user tương tác hoặc cuộn tới |
| **Hình ảnh** | `<img src>` tường minh + `fetchpriority="high"` + `width`/`height` | `loading="lazy"` + `decoding="async"` + `width`/`height` |
| **Web Fonts** | Tự host `.woff2`, `font-display: swap`, `preload` 1–2 font chính | Không cần `preload` (để trình duyệt tự tải khi CSS dùng tới), và chỉ giữ bộ ký tự cần dùng như tiếng Việt/Latin (*subset*) cho nhẹ file |
| **Third-party (Chat, Maps, Video)** | Hạn chế tối đa | Facade Pattern, `loading="lazy"`, hoặc trì hoãn tới sau sự kiện `load` / tương tác |

### Bí mật đằng sau "TCP Slow-Start (~14KB)" & Critical CSS

Theo [web.dev - Extract critical CSS](https://web.dev/articles/extract-critical-css), **Critical CSS** là kỹ thuật tách riêng phần CSS phục vụ vùng màn hình đầu tiên để inline vào `<style>` ở `<head>`, còn toàn bộ CSS đầy đủ tải bất đồng bộ không chặn render.

Vì sao lại nhắm tới **~14KB đã nén**? Khi một kết nối TCP mới được thiết lập, server không xả ồ ạt toàn bộ dữ liệu ngay mà thăm dò nghẽn mạng bằng khoảng **10 gói tin đầu tiên (~14KB đã nén)** trong vòng khứ hồi dữ liệu đầu tiên (**TCP Slow-Start**). Nếu toàn bộ phản hồi ban đầu (gồm **HTTP Response Headers + HTML + Critical CSS đã nén**) gói gọn trong **~14KB**, trình duyệt nhận đủ nguyên liệu vẽ khung hình đầu tiên chỉ sau **1 vòng khứ hồi truyền tải**!

<QuickCheck id="ch3_l5" />

### Code minh họa & Cảnh báo Đánh đổi Thực tế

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

> **Lưu ý bảo mật (CSP) & Priority:** Thuộc tính inline `onload="..."` có thể bị **Content Security Policy (CSP)** nghiêm ngặt chặn nếu không cho phép `'unsafe-inline'`. Ngoài ra, `rel="preload" as="style"` tải file CSS đầy đủ ở mức ưu tiên **`Highest`** (có thể tranh băng thông với ảnh LCP), trong khi mẹo `<link rel="stylesheet" href="..." media="print" onload="this.media='all'">` tải ở mức **`Lowest`** nên ít gây nghẽn đường găng hơn.

Trong dự án lớn, không trích xuất thủ công mà dùng công cụ build như **`Beasties`** (hậu duệ chính thức của `Critters`), **`critical`**, **`criticalCSS`**, hoặc **`Penthouse`** ([web.dev](https://web.dev/articles/extract-critical-css)). Tuy nhiên web.dev cũng cảnh báo: nếu CSS của bạn đã gọn nhẹ (< 20–30KB nhờ Tailwind purge / CSS Modules), **chưa cần** nhúng Critical CSS để tránh tăng độ phức tạp build pipeline và vỡ giao diện khi chuyển trạng thái!

::: details Góc nhìn thực tế: Giới hạn 14KB hiện đại & Đánh đổi Cache
- **Thực tế hiện đại về `initcwnd` & HTTP/3:** Con số ~14KB bắt nguồn từ RFC 6928 (2013). Ngày nay nhiều CDN lớn (Cloudflare, Fastly, Google) đã tăng cửa sổ khởi tạo `initcwnd` lên cao hơn (~16–32KB+) hoặc dùng kiểm soát nghẽn BBR *(viết tắt của Bottleneck Bandwidth and Round-trip propagation time)* ; kết nối tái sử dụng đã mở sẵn cửa sổ rộng, và **HTTP/3 (QUIC)** chạy trên UDP.
- **Đánh đổi Caching:** Inline Critical CSS vào HTML đồng nghĩa đoạn CSS đó **không được cache riêng** — mỗi lần người dùng chuyển trang hoặc tải lại đều phải tải lại phần CSS inline trong từng response HTML. Với site nhiều trang mà CSS đã gọn (< 20–30KB Brotli), file `.css` rời được cache lâu dài thường hiệu quả hơn về tổng thể.
:::

::: tip Trả lời câu hỏi 14KB và bài toán Cache
Trên Landing Page chạy quảng cáo (khách thường vào 1 trang đích duy nhất với cold cache), tách phần CSS Above-the-fold (< 10KB) vào `<style>` giữ phản hồi đầu gọn trong 1 RTT (~14KB) và tải `140KB` còn lại bất đồng bộ sẽ kéo FCP rớt thẳng xuống dưới `1s`. Còn nếu đó là Web App đa trang có CSS đã purge còn 18KB, giữ file `.css` rời để cache dài hạn lại lợi hơn về tổng thể.
:::

### Bài tập tổng hợp Chương 3 (Kết quả điều phối Priority trang Landing Page)
Áp dụng trọn bộ kỹ thuật Chương 3 cho Landing Page mẫu (`fetchpriority="high"` cho ảnh Hero, `preconnect` font, `defer` cho JS chính, `loading="lazy"` cho ảnh footer): ảnh Hero vọt lên **`Priority: Highest`** và kéo LCP từ **`1380ms` xuống `760ms` (`-620ms`)**:

<DevToolsSim preset="lab-ch3-l5" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
1. Thiết kế một trang Landing Page mẫu gồm: 1 ảnh Hero LCP (`fetchpriority="high"`, không `lazy`), 1 Google Font (`preconnect` có `crossorigin`), 1 JS chính (`defer`), 1 script analytics giả lập (`async`), 10 ảnh bên dưới (`loading="lazy"`, có `width`/`height`), và 1 link `/pricing` gắn `prefetch`.
2. Mở **Network Tab** và Reload với **Slow 4G** + **Disable cache**.
3. Kiểm tra cột **Priority** và thời điểm tải của từng nhóm tài nguyên để xác nhận đúng thứ tự ưu tiên.
:::

*Trang web hiện ra sớm chưa phải là xong: nhiều trang tải chưa tới 1 giây nhưng khi khách bấm nút Lọc sản phẩm hoặc mở Giỏ hàng, cả màn hình bỗng đứng im nửa giây không cuộn nổi. Nguyên nhân nằm ngay ở bộ máy điều phối Event Loop của Chương 4.*

### Tài liệu tham khảo
- [Extract critical CSS | web.dev](https://web.dev/articles/extract-critical-css)
- [Extract and inline critical CSS with Critical | web.dev](https://web.dev/articles/codelab-extract-and-inline-critical-css)
- [Optimize resource loading | web.dev](https://web.dev/learn/performance/optimize-resource-loading)
