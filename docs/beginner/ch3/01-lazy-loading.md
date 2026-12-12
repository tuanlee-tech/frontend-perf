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

::: warning Gắn `loading="lazy"` cho mọi ảnh làm LCP rớt từ 1.9s xuống 3.4s
Một kỹ sư tạo component `SmartImage` dùng chung cho toàn bộ website tin tức và gắn mặc định `loading="lazy"` lên mọi thẻ ảnh. Ngày hôm sau, điểm **LCP** trên PageSpeed Insights rớt thẳng từ `1.9s` xuống `3.4s`. Tệ hơn, khi người dùng cuộn xuống bài viết có gắn YouTube embed hoặc ảnh chưa đặt kích thước, chữ nghĩa nhảy loạn xạ làm **CLS** vọt lên `0.28`.

*Vì sao một thuộc tính sinh ra để tăng tốc tải trang lại phá hỏng điểm LCP của ảnh đầu trang?*
:::

### Quan sát trên DevTools Simulator & Cơ chế của `loading="lazy"`

Hãy bấm **`▶ Xem hoạt họa`** để thấy băng thông thay đổi khi trì hoãn ảnh nằm dưới màn hình vs tải toàn bộ ồ ạt:

<DevToolsSim preset="ch3-lazy-loading" />

Theo [web.dev - Lazy load images and `<iframe>` elements](https://web.dev/learn/performance/lazy-load-images-and-iframe-elements) và [web.dev - The performance effects of too much lazy loading](https://web.dev/articles/lcp-lazy-loading):
- **Above-the-fold (Trên đường gấp):** Phần nội dung nằm ngay trong khung nhìn ban đầu lúc chưa cuộn trang.
- **Below-the-fold (Dưới đường gấp):** Phần nội dung nằm bên dưới khung nhìn ban đầu, chỉ lộ ra khi người dùng cuộn xuống.
- **Browser-level Lazy Loading:** Thẻ `<img>` và `<iframe>` hỗ trợ 2 chế độ:
  - `loading="eager"` (mặc định): Tải ngay bất kể vị trí.
  - `loading="lazy"`: Trình duyệt trì hoãn tải cho tới khi phần tử tiến vào một khoảng cách ngưỡng tính từ viewport (mạng 3G tải từ xa hơn 4G/Wi-Fi).

Dữ liệu thực tế của Google trên Chrome Android (4G) chứng minh sức mạnh lẫn mặt trái của nó:
- Với ảnh **below-the-fold**, `loading="lazy"` tải kịp thời 97.5% trường hợp mà **không làm tắc nghẽn băng thông ban đầu**.
- **NHƯNG** nếu gắn `loading="lazy"` lên ảnh **nằm trong viewport ban đầu (ảnh Hero/LCP)**, chỉ số **LCP chậm đi rõ rệt**! Lý do: ảnh bị gạt ra ngoài lượt quét sớm của **Preload Scanner**; trình duyệt buộc phải đợi tải xong CSS, tính xong Layout để xác định ảnh có nằm trong viewport không rồi mới bắt đầu tải ảnh!

<QuickCheck id="ch3_l1" />

### Chống CLS, Facade Pattern & Lỗi thường gặp

1. **Chống CLS khi Lazy Loading:** Vì ảnh chưa tải ngay, trình duyệt chưa biết tỷ lệ thật của ảnh. Nếu thiếu `width` và `height` (hoặc CSS `aspect-ratio`), khi cuộn tới và ảnh tải xong, trang đột ngột bung ra đẩy chữ xuống dưới → tăng **CLS** ([web.dev](https://web.dev/articles/browser-level-lazy-loading-for-cmss)).
2. **Khi nào dùng JS `IntersectionObserver` thay cho `loading="lazy"`?** Cho thẻ `<video>` (hoặc ảnh `poster` của video) và ảnh nền CSS `background-image` ở các section sâu dưới trang.
3. **Facade Pattern cho Embed nặng (YouTube, Google Maps, Live Chat):** Thay vì nhúng thẳng `<iframe>` YouTube ngốn ~500KB–1MB JS ngay khi mở trang dù khách chưa xem, hiển thị một `<button>` chứa ảnh thumbnail + icon Play siêu nhẹ; chỉ khi user `click`/hover mới tạo `<iframe>` thật đưa vào DOM!

<ConceptFigure src="/images/concepts/facade-pattern-youtube.jpg" alt="So sánh nhúng iframe YouTube trực tiếp vs Facade Pattern" caption="Facade Pattern thay toàn bộ iframe YouTube nặng ~1.2 MB bằng một ảnh bìa tĩnh ~25 KB kèm nút Play — chỉ tải player thật khi người dùng bấm xem." />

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

- **Lỗi cực vô lý hay gặp:** Gắn đồng thời `fetchpriority="high"` và `loading="lazy"` lên cùng một ảnh — hai thuộc tính này tự mâu thuẫn nhau vì `loading="lazy"` đã đẩy ảnh khỏi Preload Scanner buộc chờ CSS + Layout hoặc cuộn tới ngưỡng mới gửi request, lúc đó `fetchpriority="high"` không cứu được LCP!

::: details Góc nhìn thực tế: Ngưỡng khoảng cách lazy-load & Baseline của fetchpriority
- **Ngưỡng khoảng cách thực tế:** Trong Blink (Chrome), ngưỡng tải trước của `loading="lazy"` là **1250px** tính từ viewport trên mạng 4G/Wi-Fi và **2500px** trên mạng 3G chậm (Safari và Firefox dùng ngưỡng riêng). Vì vậy, một ảnh nằm ngay dưới màn hình đầu (ví dụ cách đáy viewport 400px) dùng `loading="lazy"` vẫn sẽ được tải ngay khi mở trang để người dùng không gặp ô trống khi bắt đầu cuộn.
- **Tương thích `fetchpriority` & `decoding`:** `fetchpriority` đã đạt chuẩn **Baseline** trên mọi trình duyệt lớn (Chrome 102+, Safari 17.2+, Firefox 132+). Còn `decoding="async"` nên ưu tiên cho ảnh below-the-fold; tránh gắn tùy tiện lên ảnh LCP nếu thấy hiện tượng nhấp nháy khung hình trắng lúc mới vẽ.
:::

::: tip Vì sao component SmartImage làm tụt LCP?
Component `SmartImage` gắn cứng `loading="lazy"` đã gạt chính ảnh Hero LCP đầu trang ra khỏi Preload Scanner — buộc trình duyệt chờ xong CSSOM và Layout mới đi tải ảnh. Hãy tách riêng ảnh Above-the-fold (`fetchpriority="high"`, không `loading="lazy"`), giữ đủ `width`/`height` chống CLS, và bọc YouTube embed bằng Facade Pattern.
:::

### Thực hành quan sát `loading="lazy"` trên Network Tab (Lọc Img)
Dưới đây là kết quả đo thực tế trang có 1 ảnh Hero ở đầu và 15 ảnh lớn bên dưới gắn `loading="lazy"`: lúc mới mở trang, chỉ `hero-banner.webp` tải về; 15 ảnh dưới chỉ lần lượt tải khi người dùng cuộn xuống gần khung nhìn:

<DevToolsSim preset="lab-ch3-l1" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
1. Tạo trang HTML gồm 1 ảnh Hero ở đầu trang và 15 ảnh lớn bên dưới (cách nhau đủ chiều cao màn hình), chỉ gắn `loading="lazy"` cho 15 ảnh dưới.
2. Mở Chrome DevTools → **Network Tab** (lọc `Img`) và Reload trang.
3. Quan sát các request ảnh bên dưới chỉ bắn lên đúng lúc bạn cuộn xuống gần tới nơi.
:::

*Sắp xếp xong đống hình ảnh, ta chuyển sang điều phối các thẻ `<script>` ngoài. Tại sao gắn nhầm `async` cho 2 script phụ thuộc lẫn nhau lại tạo ra lỗi Race Condition lúc chạy được, lúc chết tùy tốc độ mạng ở Bài 3.2?*

### Tài liệu tham khảo
- [Lazy load images and `<iframe>` elements | web.dev](https://web.dev/learn/performance/lazy-load-images-and-iframe-elements)
- [The performance effects of too much lazy loading | web.dev](https://web.dev/articles/lcp-lazy-loading)
- [Browser-level lazy loading for CMSs | web.dev](https://web.dev/articles/browser-level-lazy-loading-for-cmss)
