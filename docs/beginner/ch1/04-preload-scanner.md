---
title: "Bài 1.4: Blocking Resource — Preload Scanner"
description: "Bài 1.4: Blocking Resource — Preload Scanner — Chương 1: Gốc rễ tối ưu"
courseId: beginner
lessonId: ch1_l4
chapterTitle: "Chương 1: Gốc rễ tối ưu"
badges: ["Preload Scanner", "LCP"]
readingTime: "5 phút"
---

# Bài 1.4: Blocking Resource — Preload Scanner

<div class="lesson-badges">
  <Badge type="info" text="Preload Scanner" /> <Badge type="info" text="LCP" /> <Badge type="tip" text="~5 phút đọc" />
</div>

::: warning Bức ảnh Banner đã có sẵn trên server nhưng mãi tới giây 1.6s mới chịu tải
Khi mở Network Waterfall của một trang thương mại điện tử, có một cảnh tượng khá lạ: file HTML tải xong từ giây `0.2s`, nhưng bức ảnh banner chính (`hero.webp`) mãi tới giây `1.6s` mới bắt đầu gửi request đi tải. Mở code ra kiểm tra, bức ảnh không viết bằng thẻ `<img>`, mà được gắn qua CSS `background-image` của một thẻ `<div>` (hoặc giấu sau thuộc tính `data-src` của thư viện lazy-load cũ).

*Vì sao chỉ đổi từ CSS `background-image` sang thẻ `<img>` viết thẳng trong HTML lại kéo bức ảnh lên tải sớm ngay từ giây `0.2s`?*
:::

### "Trợ lý siêu tốc" trong trình duyệt & 4 cái bẫy che mắt nó

Theo [web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner) và [MDN - How browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work), các trình duyệt hiện đại có một trình phân tích HTML phụ siêu nhẹ gọi là **Preload Scanner**:
- Trong lúc HTML Parser chính đang bận (hoặc bị chặn ở `<script>`), **Preload Scanner** lướt nhanh qua luồng HTML thô để tìm URL của CSS, JS, ảnh và tài nguyên khai báo tường minh trong HTML (như `<link rel="preload" as="font">`; lưu ý nó **không** tự phát hiện font nằm trong `@font-face` của file CSS ngoài) rồi đẩy vào hàng đợi tải ngầm ngay lập tức!
- Bấm **`▶ Xem hoạt họa`** trên Simulator dưới đây để thấy bức ảnh Hero đổi vị trí khởi chạy ra sao:

<DevToolsSim preset="ch1-preload-scanner" />

Nhưng Preload Scanner có một điểm yếu chí mạng: **nó "mù" JavaScript và "mù" file CSS ngoài**, chỉ đọc **HTML thô (raw HTML)**. Vì thế 4 cách code dưới đây làm giảm hẳn **Discoverability (khả năng phát hiện sớm)** và "đánh nhau" trực diện với trình duyệt:

1. **Render ảnh Hero bằng JavaScript (CSR / `document.createElement`):** Trình duyệt phải chờ tải HTML → tải JS → chạy JS → gọi API xong mới đẻ ra thẻ `<img>`, lúc đó Preload Scanner đã chạy qua từ lâu ([web.dev - Optimize resource loading](https://web.dev/learn/performance/optimize-resource-loading)).
2. **Dùng `data-src` thay vì `src` cho ảnh Hero/LCP:** Các thư viện lazy-load cũ hay viết `<img data-src="hero.jpg">`. Preload Scanner chỉ nhìn `src`/`srcset`, hoàn toàn bỏ qua `data-src` (theo [web.dev](https://web.dev/articles/top-cwv), ~7% trang web mắc bẫy này cho ảnh LCP!).
3. **Giấu ảnh Hero trong CSS `background-image: url(...)`:** Preload Scanner không parse file CSS bên ngoài → phải đợi DOM + CSSOM + Style xong mới đi tải ảnh.
4. **Dùng CSS `@import` hoặc tải tài nguyên giấu sâu qua nhiều tầng phụ thuộc** → tạo Critical Request Chain dài lê thê.

<QuickCheck id="ch1_l4" />

### Code thực tế & Góc nhìn Engine

```html
<!-- TỆ: Preload Scanner KHÔNG nhìn thấy hero.webp -->
<div class="hero-banner"></div>
<!-- Trong style.css: .hero-banner { background-image: url('/images/hero.webp'); } -->

<!-- TỐT: Preload Scanner phát hiện và tải hero.webp NGAY LẬP TỨC -->
<img
  src="/images/hero.webp"
  width="1200"
  height="600"
  alt="Banner khóa học"
  fetchpriority="high"
/>
```

::: details Góc nhìn thực tế về Preload Scanner trong Blink
Thực tế bộ quét trong Chrome (`HTMLPreloadScanner`) chạy chủ động song song theo luồng byte HTML ngay cả khi Parser chính chưa bị tắc, và có thêm một bộ quét phụ cho `@import` nằm trong thẻ `<style>` inline — nhưng vẫn hoàn toàn "mù" với file `.css` rời và `background-image`. Ngoài ra, nếu ảnh Hero dùng ảnh responsive, bạn có thể dùng `imagesrcset` và `imagesizes` ngay trên `<link rel="preload" as="image">` để trình duyệt preload đúng kích thước theo màn hình.
:::

- **Khi nào dùng mẹo cứu nguy?** Nếu thiết kế bắt buộc dùng CSS `background-image` cho ảnh Hero (hoặc ảnh LCP render muộn), hãy đặt `<link rel="preload" as="image" href="/images/hero.webp" fetchpriority="high">` trong `<head>` (sẽ học kỹ ở Bài 3.3).
- **Lỗi tránh gặp:** Chèn các `<script>` cốt lõi bằng `document.head.appendChild(script)` — Preload Scanner sẽ bỏ qua nó hoàn toàn.

::: tip Vì sao `hero.webp` bị giam tới giây 1.6s mới tải?
Đặt ảnh `hero.webp` trong `style.css` (`background-image`) hoặc sau `data-src` đã vô tình che mắt **Preload Scanner**. Trình duyệt buộc phải tải xong CSS và tính Style thì mới phát hiện ra `hero.webp` ở giây `1.6s`. Đổi sang `<img src="/images/hero.webp" fetchpriority="high">` ngay trong HTML giúp Preload Scanner nhìn thấy và tải ảnh ngay từ giây `0.2s`, kéo LCP giảm rõ rệt.
:::

### Thực hành đối chiếu Initiator & Start Time của ảnh 500KB
Kết quả so sánh hai bản demo trong `perf-lab` dưới mạng **Slow 4G**: Bản A đặt `hero-500kb.jpg` trong `background-image` của `style.css` nên bị kẹt tới **760ms** mới bắt đầu tải; Bản B đặt bằng thẻ `<img>` trong HTML giúp Preload Scanner kéo ảnh ngay từ **240ms**:

<DevToolsSim preset="lab-ch1-l4" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
1. Tạo 2 bản demo trong `perf-lab`: Bản A hiển thị ảnh 500KB qua `background-image` trong `style.css`; Bản B hiển thị đúng ảnh đó qua thẻ `<img src="...">` trong HTML.
2. Bật Network Throttling **Slow 4G** và tải lại cả 2 bản.
3. So sánh cột **Initiator** cùng **Start Time** của bức ảnh giữa Bản A và Bản B.
:::

*Quanh các thẻ `<script>` và CSS trong `<head>`, hẳn bạn từng nghe nhiều lời khuyên truyền miệng như "luôn đặt JS cuối body" hay "inline hết CSS cho đỡ tốn HTTP request". Ở trình duyệt hiện đại, đâu là lời khuyên vẫn đúng và đâu là thứ phản tác dụng? Mình cùng mổ xẻ ở Bài 1.5.*

### Tài liệu tham khảo
- [Don't fight the browser preload scanner | web.dev](https://web.dev/articles/preload-scanner)
- [Optimize resource loading | web.dev](https://web.dev/learn/performance/optimize-resource-loading)
- [The most effective ways to improve Core Web Vitals | web.dev](https://web.dev/articles/top-cwv)
