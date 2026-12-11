---
title: "Bài 3.1: Lazy Loading"
description: "Bài 3.1: Lazy Loading — Chương 3: Tối ưu tải Resource"
courseId: beginner
lessonId: ch3_l1
chapterTitle: "Chương 3: Tối ưu tải Resource"
badges: ["Lazy Loading", "LCP", "CLS"]
readingTime: "5 phút"
---

# Bài 3.1: Lazy Loading

<div class="lesson-badges">
  <Badge type="info" text="Lazy Loading" /> <Badge type="info" text="LCP" /> <Badge type="info" text="CLS" /> <Badge type="tip" text="~5 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Một trang tin tức hoặc thương mại điện tử có thể chứa 50 hình ảnh và 3 video YouTube nhúng trải dài xuống phía dưới màn hình. Nếu trình duyệt tải tất cả 50 bức ảnh ngay khi người dùng vừa mở trang, các ảnh nằm tít dưới footer sẽ tranh giành băng thông với ảnh Hero và CSS quan trọng ở đầu trang. **Lazy Loading** (tải trì hoãn) giải quyết bài toán này.

::: tip Mục tiêu sau bài học
- Áp dụng đúng chuẩn trình duyệt `loading="lazy"` cho `<img>` và `<iframe>`.
- Hiểu cơ chế khoảng cách ngưỡng (distance-from-viewport), phòng chống CLS khi lazy-load, và kỹ thuật **Facade Pattern** cho các embed nặng.
- Tránh tuyệt đối **cái bẫy kinh điển**: gắn `loading="lazy"` lên ảnh LCP (Above-the-fold).
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Above-the-fold (Trên đường gấp):** Phần nội dung hiển thị ngay trong khung nhìn ban đầu (initial viewport) mà người dùng chưa cần cuộn trang.
- **Below-the-fold (Dưới đường gấp):** Phần nội dung nằm bên dưới khung nhìn ban đầu, chỉ thấy khi người dùng cuộn xuống.
- **Browser-level Lazy Loading (`loading="lazy"`):** Thuộc tính chuẩn HTML (WHATWG) cho thẻ `<img>` và `<iframe>`, báo trình duyệt trì hoãn tải cho tới khi phần tử tiến gần đến viewport ([web.dev - Lazy load images and `<iframe>` elements](https://web.dev/learn/performance/lazy-load-images-and-iframe-elements)).
- **Facade Pattern (Mẫu mặt nạ):** Thay thế một widget/embed bên thứ 3 cực nặng (như YouTube iframe, Google Maps, Live Chat) bằng một ảnh tĩnh/nút bấm nhẹ hều, và chỉ nạp iframe thật khi người dùng di chuột hoặc click vào ([web.dev - Lazy load images and `<iframe>` elements](https://web.dev/learn/performance/lazy-load-images-and-iframe-elements)).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [web.dev - Lazy load images and `<iframe>` elements](https://web.dev/learn/performance/lazy-load-images-and-iframe-elements) và [web.dev - The performance effects of too much lazy loading](https://web.dev/articles/lcp-lazy-loading):
- Thuộc tính `loading` có 2 giá trị:
  - `loading="eager"` (mặc định): Tải ngay lập tức bất kể vị trí trên trang.
  - `loading="lazy"`: Trì hoãn tải cho tới khi phần tử nằm trong một khoảng cách ngưỡng tính từ viewport (khoảng cách này trình duyệt tự điều chỉnh linh hoạt theo tốc độ mạng — mạng 3G sẽ tải sớm hơn từ xa, mạng 4G/Wi-Fi tải gần hơn).
- **Nghiên cứu dữ liệu thực tế của Google (Chrome/HTTP Archive):** Thử nghiệm trên Chrome Android (mạng 4G) cho thấy 97.5% ảnh below-the-fold dùng `loading="lazy"` tải xong trong vòng 10ms kể từ khi vào viewport (gần như tương đương 97.6% của ảnh eager), **NHƯNG** nếu lạm dụng gắn `loading="lazy"` cho ảnh **nằm ngay trong viewport ban đầu (ảnh LCP)**, chỉ số LCP sẽ bị **chậm đi đáng kể**! Lý do: ảnh gắn `loading="lazy"` không được Preload Scanner ưu tiên tải ngay; trình duyệt buộc phải đợi tải xong CSS, tính xong Layout để biết ảnh có nằm trong viewport hay không rồi mới bắt đầu tải ảnh.
:::

### 4. Phân tích bản chất & Cơ chế hoạt động
::: info Phân tích & Tổng hợp chuyên sâu
1. **Chống CLS khi dùng Lazy Loading:** Vì ảnh chưa tải ngay, trình duyệt chưa biết kích thước thật của ảnh. Nếu bạn không khai báo `width` và `height` (hoặc CSS `aspect-ratio`), khi người dùng cuộn tới và ảnh tải xong, nó đột ngột bung ra đẩy toàn bộ chữ bên dưới xuống → tăng **CLS**. Luôn đặt `width` và `height` trên mọi thẻ `<img>` và `<iframe>` ([web.dev - Browser-level lazy loading for CMSs](https://web.dev/articles/browser-level-lazy-loading-for-cmss)).
2. **Khi nào cần dùng JavaScript (`IntersectionObserver`) thay vì `loading="lazy"`?**
   - Thẻ `<video>` tự động phát (thay thế GIF) hoặc ảnh `poster` của `<video>` chưa hỗ trợ thuộc tính `loading="lazy"`.
   - Ảnh nền CSS (`background-image`) của các section nằm sâu bên dưới trang.
:::

### 5. Ví dụ minh họa cụ thể

<DevToolsSim preset="ch3-lazy-loading" />

::: code-group
```html [hero-and-gallery.html]
<!-- ĐÚNG: Ảnh Hero (Above-the-fold / LCP) KHÔNG BAO GIỜ dùng loading="lazy" -->
<img
  src="/images/hero-banner.webp"
  width="1200"
  height="630"
  alt="Khóa học tối ưu Frontend"
  fetchpriority="high" // [!code highlight]
/>

<!-- ĐÚNG: Ảnh danh sách sản phẩm nằm bên dưới (Below-the-fold) -->
<img
  src="/images/product-12.webp"
  width="400"
  height="400"
  alt="Sản phẩm 12"
  loading="lazy" // [!code highlight]
  decoding="async"
/>
```

```html [embed-iframe.html]
<!-- ĐÚNG: Nhúng bản đồ / video nằm dưới trang -->
<iframe
  src="https://www.youtube.com/embed/VIDEO_ID"
  width="560"
  height="315"
  title="Video giới thiệu"
  loading="lazy" // [!code highlight]
></iframe>
```
:::

**Ví dụ Facade Pattern (nhúng YouTube siêu nhẹ bằng `lite-youtube-embed` hoặc tự viết):**
Thay vì nhúng trực tiếp `<iframe>` YouTube (tốn ~500KB–1MB JS ngay cả khi user không xem), hiển thị 1 thẻ `<button>` có ảnh thumbnail + nút Play; chỉ khi user `click` mới tạo `<iframe>` gán vào DOM.

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi số 1:** Dùng một component `<Image>` chung cho cả website và gắn cứng `loading="lazy"` vào mọi ảnh, vô tình làm chậm cả ảnh Hero LCP!
- **Lỗi số 2:** Gắn đồng thời `fetchpriority="high"` và `loading="lazy"` lên cùng một ảnh (mâu thuẫn logic — `loading="lazy"` khiến Preload Scanner bỏ qua và buộc trình duyệt chờ tải CSS + tính Layout xong hoặc cuộn tới ngưỡng mới gửi request, lúc đó `fetchpriority="high"` mới kích hoạt nên hoàn toàn không cứu được LCP).
- **Best Practice:** Mặc định chỉ lazy-load ảnh/iframe **below-the-fold**; luôn có `width` và `height`; dùng Facade Pattern cho các widget nặng (YouTube, Maps, Chat).

::: details Góc nhìn thực tế: Ngưỡng khoảng cách lazy-load & Baseline của fetchpriority
- **Ngưỡng khoảng cách thực tế:** Trong Blink (Chrome), ngưỡng tải trước của `loading="lazy"` là **1250px** tính từ viewport trên mạng 4G/Wi-Fi và **2500px** trên mạng 3G chậm (Safari và Firefox dùng ngưỡng riêng). Vì vậy, một ảnh nằm ngay dưới màn hình đầu (ví dụ cách đáy viewport 400px) dùng `loading="lazy"` vẫn sẽ được tải ngay khi mở trang để người dùng không gặp ô trống khi bắt đầu cuộn.
- **Tương thích `fetchpriority` & `decoding`:** `fetchpriority` đã đạt chuẩn **Baseline** trên mọi trình duyệt lớn (Chrome 102+, Safari 17.2+, Firefox 132+). Còn `decoding="async"` nên ưu tiên cho ảnh below-the-fold; tránh gắn tùy tiện lên ảnh LCP nếu thấy hiện tượng nhấp nháy khung hình trắng lúc mới vẽ.
:::

### 7. Bài tập thực hành
Tạo trang HTML có 1 ảnh Hero ở đầu trang và 15 ảnh lớn bên dưới (mỗi ảnh cách nhau đủ chiều cao màn hình). Gắn `loading="lazy"` cho 15 ảnh dưới, giữ nguyên ảnh Hero. Mở Chrome DevTools → Network Tab (lọc `Img`) → tải trang và quan sát chỉ những ảnh đầu được tải; sau đó cuộn từ từ xuống dưới để thấy các request ảnh mới tự động kích hoạt đúng lúc.

### 8. Tài liệu tham khảo
- [Lazy load images and `<iframe>` elements | web.dev](https://web.dev/learn/performance/lazy-load-images-and-iframe-elements)
- [The performance effects of too much lazy loading | web.dev](https://web.dev/articles/lcp-lazy-loading)
- [Browser-level lazy loading for CMSs | web.dev](https://web.dev/articles/browser-level-lazy-loading-for-cmss)
