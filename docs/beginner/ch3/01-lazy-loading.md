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
2. **Khi nào và vì sao phải dùng JS `IntersectionObserver` thay cho `loading="lazy"`?** Thuộc tính `loading="lazy"` của trình duyệt **chỉ hỗ trợ cho `<img>` và `<iframe>`**, không dùng được cho 2 trường hợp rất phổ biến:
   - **Thẻ `<video>` (và ảnh `poster` của nó):** Không có thuộc tính `loading="lazy"`; nếu gắn sẵn `poster` hoặc `src` (kể cả khi `autoplay` nằm cuối trang), trình duyệt vẫn có thể tải trước ảnh bìa hoặc đoạn đầu file video dù người dùng chưa bao giờ cuộn xuống. Với video thường (không `autoplay`), hãy kết hợp thêm `preload="none"` để trình duyệt **không tải trước bất kỳ byte nào của file video** cho đến khi người dùng bấm Play (còn `IntersectionObserver` sẽ lo trì hoãn tải ảnh `poster` tới khi cuộn gần tới).
   - **Ảnh nền CSS (`background-image: url(...)`):** Nằm trong CSS chứ không phải thẻ `<img>`, nên hễ phần tử tồn tại trên DOM và khớp selector, trình duyệt sẽ tải ngay ảnh nền kể cả ở các section sâu dưới trang.
   ::: details Vì sao dùng `IntersectionObserver` thay vì lắng nghe sự kiện `scroll`?
   Trước đây muốn biết một phần tử đã cuộn tới màn hình chưa, dev phải gắn `window.addEventListener('scroll', ...)` rồi lặp qua từng phần tử gọi `getBoundingClientRect()` để đo tọa độ. 
   ```javascript
   // ❌ Cách cũ: chạy liên tục hàng chục lần/giây mỗi khi người dùng cuộn
   window.addEventListener('scroll', () => {
     document.querySelectorAll('.lazy-bg:not(.bg-loaded)').forEach((el) => {
       const rect = el.getBoundingClientRect(); // Có thể ép tính lại Layout (Reflow)!
       if (rect.top <= window.innerHeight + 200) {
         el.classList.add('bg-loaded');
       }
     });
   });
   ```   
   
   Cách này kéo Main Thread vào làm việc liên tục ngay lúc trình duyệt đang cố cuộn trang mượt, trong khi `IntersectionObserver` giao hẳn việc canh mép màn hình cho engine của trình duyệt:

   | Tiêu chí | Lắng nghe `scroll` + `getBoundingClientRect()` (Cách cũ) | `IntersectionObserver` (Chuẩn hiện đại) |
   | :--- | :--- | :--- |
   | **Hình dung trực quan** | Giống người ngồi sau xe hỏi liên tục mỗi giây *"Tới nơi chưa?"* | Giống dặn tài xế *"Tôi nghỉ đây, còn cách 200m thì gọi tôi dậy"* |
   | **Cơ chế theo dõi** | JS tự chạy vòng lặp kiểm tra từng phần tử mỗi khi thanh cuộn nhích vài pixel | Đăng ký 1 lần; engine trình duyệt tự canh ngầm (bất đồng bộ) và chỉ báo khi phần tử giao với viewport |
   | **Tần suất chạy JS trên Main Thread** | Bắn liên tục **30–60+ lần/giây** suốt lúc cuộn (kể cả khi chưa có ảnh nào tới gần) → phải tự viết `throttle`/`debounce` thủ công | **0 lần** khi chưa chạm ngưỡng; chỉ đánh thức JS **đúng 1 lần** khi phần tử lọt vào vùng theo dõi |
   | **Tác động tới Layout (Reflow)** | Đọc tọa độ bằng `getBoundingClientRect()` dễ ép trình duyệt chạy **Forced Synchronous Layout** (phải tính lại vị trí toàn trang ngay giữa khung hình) | Tận dụng sẵn dữ liệu hình học từ chu kỳ render của trình duyệt → **không ép tính lại Layout đồng bộ** |
   | **Tải trước & Dọn dẹp bộ nhớ** | Phải tự tính tay `rect.top <= window.innerHeight + 200`, tự lọc bỏ phần tử đã tải và tự gỡ listener `scroll` | Có sẵn `{ rootMargin: '200px 0px' }` để tải sớm trước khi lộ ra; tải xong gọi `obs.unobserve(el)` để ngừng theo dõi ngay |
   | **Hiệu năng & Trải nghiệm cuộn** | Dễ tạo **Long Task**, tụt FPS gây khựng/giật khi cuộn và làm chậm **INP** trên điện thoại tầm trung | Giữ cuộn mượt `60fps`+, tiết kiệm CPU và pin rõ rệt |


   :::
3. **Facade Pattern cho Embed nặng (YouTube, Google Maps, Live Chat):** Thay vì nhúng thẳng `<iframe>` YouTube ngốn ~500KB–1MB JS ngay khi mở trang dù khách chưa xem, hiển thị một `<button>` chứa ảnh thumbnail + icon Play siêu nhẹ; chỉ khi user `click`/hover mới tạo `<iframe>` thật đưa vào DOM!

<ConceptFigure src="/images/concepts/facade-pattern-youtube.jpg" alt="So sánh nhúng iframe YouTube trực tiếp vs Facade Pattern" caption="Facade Pattern thay toàn bộ iframe YouTube nặng ~1.2 MB bằng một ảnh bìa tĩnh ~25 KB kèm nút Play — chỉ tải player thật khi người dùng bấm xem." />

::: code-group
```html{7,16} [hero-and-gallery.html]
<!-- ĐÚNG: Ảnh Hero (Above-the-fold / LCP) KHÔNG BAO GIỜ dùng loading="lazy" -->
<img
  src="/images/hero-banner.webp"
  width="1200"
  height="630"
  alt="Khóa học tối ưu Frontend"
  fetchpriority="high"
/>

<!-- ĐÚNG: Ảnh danh sách sản phẩm nằm bên dưới (Below-the-fold) -->
<img
  src="/images/product-12.webp"
  width="400"
  height="400"
  alt="Sản phẩm 12"
  loading="lazy"
  decoding="async"
/>
```

```html{7} [embed-iframe.html]
<!-- ĐÚNG: Nhúng bản đồ / video nằm dưới trang -->
<iframe
  src="https://www.youtube.com/embed/VIDEO_ID"
  width="560"
  height="315"
  title="Video giới thiệu"
  loading="lazy"
></iframe>
```

```javascript [intersection-observer.js]
// Dùng cho section có CSS background-image hoặc <video data-src="..."> ở sâu dưới trang
const observer = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;

      if (el.tagName === 'VIDEO') {
        if (el.dataset.src) el.src = el.dataset.src;        // Gán src thật (nếu video autoplay)
        if (el.dataset.poster) el.poster = el.dataset.poster;
      } else if (el.dataset.bg) {
        el.style.backgroundImage = `url("${el.dataset.bg}")`; // Cách 2: nhiều section khác ảnh
      } else {
        el.classList.add('bg-loaded');  // Cách 1: bật class CSS chứa background-image
      }
      obs.unobserve(el);                // Tải xong thì ngừng theo dõi để nhẹ máy
    });
  },
  { rootMargin: '200px 0px' } // Tải trước khi phần tử cách đáy màn hình 200px
);

document.querySelectorAll('.lazy-bg, video[data-src], video[data-poster]').forEach((el) => observer.observe(el));
```
:::

::: details Chi tiết cách áp dụng `IntersectionObserver` cho ảnh nền CSS (HTML + CSS)
**Nguyên lý:** Lúc mới mở trang, **không gắn `background-image` vào class mặc định** của section để trình duyệt không tải ảnh ngay. Chỉ khi người dùng cuộn gần tới nơi (`rootMargin: '200px'`), `IntersectionObserver` mới thêm class `.bg-loaded` (hoặc gán `data-bg`) để kích hoạt tải ảnh.

**Cách 1 — Dùng Class CSS (gọn nhất khi ít ảnh nền):**
```html
<section class="promo-banner lazy-bg">
  <h2>Ưu đãi cuối tuần</h2>
</section>
```
```css
.promo-banner {
  min-height: 400px;         /* Giữ sẵn chiều cao chống nhảy layout (CLS) */
  background-color: #f3f4f6; /* Nền chờ khi ảnh chưa tải */
  background-size: cover;
}
/* Trình duyệt CHỈ tải ảnh khi JS thêm class .bg-loaded vào phần tử */
.promo-banner.bg-loaded {
  background-image: url('/images/promo-bg.webp');
}
```

**Cách 2 — Dùng `data-bg` (khi nhiều section có ảnh nền khác nhau):**
```html
<section class="lazy-bg" data-bg="/images/section-2.webp" style="min-height: 400px"></section>
<section class="lazy-bg" data-bg="/images/section-3.webp" style="min-height: 400px"></section>
```

> **Mẹo hiện đại không cần JS:** Nếu ảnh nền chỉ để phủ kín section, bạn có thể thay `background-image` bằng thẻ `<img src="..." loading="lazy" alt="" />` kết hợp CSS `position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -1;` — vừa tận dụng `loading="lazy"` gốc của trình duyệt, vừa hỗ trợ `srcset` responsive.
:::

- **Lỗi cực vô lý hay gặp:** Gắn đồng thời `fetchpriority="high"` và `loading="lazy"` lên cùng một ảnh — hai thuộc tính này tự mâu thuẫn nhau vì `loading="lazy"` đã đẩy ảnh khỏi Preload Scanner buộc chờ CSS + Layout hoặc cuộn tới ngưỡng mới gửi request, lúc đó `fetchpriority="high"` không cứu được LCP!

::: details Góc nhìn thực tế: Ngưỡng khoảng cách lazy-load & Baseline của fetchpriority
- **Ngưỡng khoảng cách thực tế:** Trong Blink (Chrome), ngưỡng tải trước của `loading="lazy"` là **1250px** tính từ viewport trên mạng 4G/Wi-Fi và **2500px** trên mạng 3G chậm (Safari và Firefox dùng ngưỡng riêng). Vì vậy, một ảnh nằm ngay dưới màn hình đầu (ví dụ cách đáy viewport 400px) dùng `loading="lazy"` vẫn sẽ được tải ngay khi mở trang để người dùng không gặp ô trống khi bắt đầu cuộn.
- **Tương thích `fetchpriority`:** `fetchpriority` đã đạt chuẩn **Baseline** trên mọi trình duyệt lớn (Chrome 102+, Safari 17.2+, Firefox 132+).
- **`decoding="async"` là gì và khi nào nên dùng?** Sau khi tải file `.jpg`/`.webp` qua mạng về, trình duyệt vẫn phải dùng CPU **giải mã (*decode*)** dữ liệu nén đó thành các điểm ảnh (*pixel*) rồi mới vẽ được lên màn hình.
  - `decoding="sync"`: Chờ giải mã xong ảnh mới vẽ khung hình tiếp theo → không bị nhấp nháy ô trống, nhưng ảnh nặng có thể gây khựng lúc cuộn.
  - `decoding="async"`: Cho phép trình duyệt vẽ chữ và giao diện xung quanh trước, còn việc giải mã ảnh đẩy sang chạy song song, xong lúc nào điền ảnh vào lúc đó.
  - `decoding="auto"` (mặc định): Để trình duyệt tự quyết định.
  - **Khuyên dùng:** Ưu tiên `decoding="async"` cho ảnh **below-the-fold** (để cuộn danh sách nhiều ảnh không bị khựng); còn ảnh **Hero / LCP** nên giữ mặc định (`auto`) để tránh hiện tượng chớp 1 khung hình trắng hoặc trễ nhịp vẽ LCP. *(Thực tế trên máy mạnh, bước decode chỉ mất 1–3ms nên mắt thường khó thấy; bạn có thể bấm **▶ Chạy Slow-mo** bên dưới để quan sát rõ khoảnh khắc chớp ô trắng.)*

<ImageDecodingDemo />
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
