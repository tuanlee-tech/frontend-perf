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

::: warning Tình huống thực chiến: "Sáng tạo" component SmartImage gắn cứng loading="lazy" và thảm họa LCP
Một dev cẩn thận tạo component `<SmartImage>` dùng chung cho toàn bộ website tin tức, bên trong gắn mặc định `loading="lazy"` với suy nghĩ *"tối ưu mọi ảnh luôn cho gọn"*. Ngày hôm sau, điểm **LCP** trên PageSpeed Insights rớt thê thảm từ `1.9s` xuống `3.4s`! Tệ hơn, khi người dùng cuộn xuống bài viết có gắn YouTube embed hoặc ảnh chưa đặt kích thước, chữ nghĩa nhảy loạn xạ làm **CLS** nhảy lên `0.28`.

**Câu hỏi mở màn:** Tại sao một thuộc tính sinh ra để *tăng tốc* (`loading="lazy"`) lại phá nát điểm LCP của ảnh đầu trang?

Sau bài này bạn sẽ làm chủ:
- Ranh giới sống còn giữa **Above-the-fold** (cần tải ngay) vs **Below-the-fold** (`loading="lazy"`).
- Kỹ thuật phòng chống nhảy khung (**CLS**) khi lazy-load ảnh/iframe.
- **Facade Pattern (Mẫu mặt nạ)** giúp nhúng YouTube/Maps/Chat mà không gánh hàng trăm KB JS lúc tải trang.
:::

### Quan sát trên DevTools Simulator & Cơ chế của `loading="lazy"`

Hãy bấm **▶ Xem hoạt họa** để thấy băng thông thay đổi khi trì hoãn ảnh nằm dưới màn hình vs tải toàn bộ ồ ạt:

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

::: tip Giải mã tình huống đầu bài
Component `<SmartImage>` gắn cứng `loading="lazy"` đã vô tình biến chính ảnh Hero LCP đầu trang thành nạn nhân — Preload Scanner bỏ qua nó và buộc trình duyệt chờ xong CSSOM + Layout mới đi tải! Hãy tách prop `priority` (gắn `fetchpriority="high"` và bỏ `loading="lazy"` cho vùng Above-the-fold), giữ đủ `width`/`height` chống CLS, và bọc YouTube embed bằng Facade Pattern.
:::

### Thử tay ngay 2 phút
Tạo trang HTML gồm 1 ảnh Hero ở đầu trang và 15 ảnh lớn bên dưới (cách nhau đủ chiều cao màn hình). Chỉ gắn `loading="lazy"` cho 15 ảnh dưới, mở Chrome DevTools → **Network Tab** (lọc `Img`) và quan sát các request ảnh chỉ bắn lên đúng lúc bạn cuộn xuống gần tới nơi.

::: info Hé lộ bài tiếp theo
Quản lý xong đống hình ảnh nặng nề, ta chuyển sang điều phối các file JavaScript ngoài. Chắc hẳn bạn từng nghe `async` và `defer` — nhưng tại sao gắn nhầm `async` cho 2 script có phụ thuộc lại tạo ra **lỗi Race Condition lúc chạy được, lúc chết** cực kỳ khó tái hiện ở máy dev? Xem ngay hoạt họa 3 làn song song ở **Bài 3.2**!
:::

### Tài liệu tham khảo
- [Lazy load images and `<iframe>` elements | web.dev](https://web.dev/learn/performance/lazy-load-images-and-iframe-elements)
- [The performance effects of too much lazy loading | web.dev](https://web.dev/articles/lcp-lazy-loading)
- [Browser-level lazy loading for CMSs | web.dev](https://web.dev/articles/browser-level-lazy-loading-for-cmss)
