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

::: warning Tình huống thực chiến: CSS cả trang phình 140KB và cuộc tranh cãi về "Con số 14KB"
Một Landing Page chiến dịch chạy quảng cáo trên 4G bị chậm FCP gần `2.8s` vì phải đợi tải xong file `theme-full.css` nặng `140KB` (dù màn hình đầu tiên chỉ dùng vỏn vẹn 8% số class trong đó). Khi bạn đề xuất trích xuất **Critical CSS** gọn trong ~`14KB`, một đồng nghiệp hỏi vặn: *"Tại sao cứ phải 14KB mà không phải 30KB hay 50KB? Mà làm Critical CSS có tác dụng phụ gì tới Cache không?"*

**Câu hỏi mở màn:** Con số ~14KB thực chất bắt nguồn từ cơ chế vật lý mạng nào, và khi nào ta KHÔNG nên phức tạp hóa dự án bằng Critical CSS?

Sau bài này bạn sẽ làm chủ:
- **Ma trận phân loại Critical vs. Non-Critical** cho 5 nhóm tài nguyên cốt lõi.
- Bản chất **TCP Slow-Start (~14KB)** và kỹ thuật trích xuất + tải CSS còn lại bất đồng bộ.
- Đánh đổi thực tế giữa tốc độ lần đầu và khả năng Cache đa trang.
:::

### Ma trận Tổng hợp Chiến lược Tải Tài nguyên

Nghệ thuật tối thượng của Chương 3 gói gọn trong một nguyên tắc: phân biệt thứ **bắt buộc phải vẽ khung hình đầu tiên (Above-the-fold — Critical Resources)** và thứ **có thể chờ sau (Below-the-fold / tương tác — Non-Critical Resources)**:

| Loại tài nguyên | Nếu là Critical (Above-the-fold) | Nếu là Non-Critical (Below-the-fold / Tương tác sau) |
| :--- | :--- | :--- |
| **CSS** | Inline Critical CSS (< 10–14KB) hoặc `<link rel="stylesheet">` gọn nhẹ | Tải bất đồng bộ (hoặc tách bằng `media="..."` / CSS Code Splitting) |
| **JavaScript** | `<script defer>` / `type="module"`, giữ bundle ban đầu nhỏ | Code Splitting (`import()`), tải khi user tương tác hoặc cuộn tới |
| **Hình ảnh** | `<img src>` tường minh + `fetchpriority="high"` + `width`/`height` | `loading="lazy"` + `decoding="async"` + `width`/`height` |
| **Web Fonts** | Tự host `.woff2`, `font-display: swap`, `preload` 1–2 font chính | Tải mặc định khi CSS dùng tới, subset ký tự tiếng Việt/Latin |
| **Third-party (Chat, Maps, Video)** | Hạn chế tối đa trên đường găng | Facade Pattern, `loading="lazy"`, hoặc trì hoãn tới sau sự kiện `load` / tương tác |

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
- **Thực tế hiện đại về `initcwnd` & HTTP/3:** Con số ~14KB bắt nguồn từ RFC 6928 (2013). Ngày nay nhiều CDN lớn (Cloudflare, Fastly, Google) đã tăng cửa sổ khởi tạo `initcwnd` lên cao hơn (~16–32KB+) hoặc dùng kiểm soát nghẽn BBR; kết nối tái sử dụng đã mở sẵn cửa sổ rộng, và **HTTP/3 (QUIC)** chạy trên UDP.
- **Đánh đổi Caching:** Inline Critical CSS vào HTML đồng nghĩa đoạn CSS đó **không được cache riêng** — mỗi lần người dùng chuyển trang hoặc tải lại đều phải tải lại phần CSS inline trong từng response HTML. Với site nhiều trang mà CSS đã gọn (< 20–30KB Brotli), file `.css` rời được cache lâu dài thường hiệu quả hơn về tổng thể.
:::

::: tip Giải mã tình huống đầu bài
Trên Landing Page chạy quảng cáo (khách thường vào 1 trang đích duy nhất với cold cache), việc tách phần CSS Above-the-fold (< 10KB) vào `<style>` giữ phản hồi ban đầu gọn trong ngưỡng 1 RTT đầu tiên (~14KB) và tải phần `140KB` còn lại bất đồng bộ giúp FCP rớt thẳng xuống dưới `1s`! Còn nếu đó là Web App đa trang có CSS đã purge còn 18KB, giữ file CSS rời để cache 1 năm lại lợi hơn về dài hạn.
:::

### Bài tập tổng hợp Chương 3
Thiết kế một trang Landing Page mẫu gồm: 1 ảnh Hero LCP (`fetchpriority="high"`, không `lazy`), 1 Google Font (`preconnect` có `crossorigin`), 1 JS chính (`defer`), 1 script analytics giả lập (`async`), 10 ảnh bên dưới (`loading="lazy"`, có `width`/`height`), và 1 link `/pricing` gắn `prefetch`. Kiểm tra bằng Network Tab để xác nhận cột **Priority** và thời điểm tải của từng nhóm.

::: info Hé lộ bài tiếp theo
Xong Chương 1, 2, 3 — trang web của bạn giờ **hiện ra siêu nhanh**! Nhưng câu chuyện chỉ mới xong một nửa: tại sao nhiều trang tải chưa tới 1 giây mà khi khách **bấm nút Lọc sản phẩm hoặc mở Giỏ hàng**, cả màn hình bỗng... **đơ cứng nửa giây** không cuộn được? Chương 4 sẽ đưa bạn vào phòng máy điều khiển của trình duyệt: **Event Loop & Long Task**!
:::

### Tài liệu tham khảo
- [Extract critical CSS | web.dev](https://web.dev/articles/extract-critical-css)
- [Extract and inline critical CSS with Critical | web.dev](https://web.dev/articles/codelab-extract-and-inline-critical-css)
- [Optimize resource loading | web.dev](https://web.dev/learn/performance/optimize-resource-loading)
