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

::: warning Tình huống thực chiến: Bức ảnh Banner đẹp lung linh nhưng LCP chậm gần 2 giây
*(Tiếp nối mạch ShopFast từ Bài 1.3)* — Khi mở Network Waterfall của ShopFast, bạn thấy một cảnh tượng kỳ lạ: cả trang HTML đã tải về từ giây `0.2s`, nhưng bức ảnh banner chính (`hero.webp`) mãi tới **giây `1.6s`** mới bắt đầu gửi request đi tải! Soi code hóa ra ảnh không viết bằng thẻ `<img>`, mà nhét gọn trong CSS `background-image` của một thẻ `<div>` (hoặc bọc sau `data-src` của thư viện cũ).

**Câu hỏi mở màn:** Vì sao chỉ đổi từ CSS `background-image` sang thẻ `<img>` viết thẳng trong HTML lại kéo bức ảnh lên tải sớm ngay từ giây `0.2s`?

Sau bài này bạn sẽ làm chủ:
- Cơ chế "trợ lý chạy trước" mang tên **Preload Scanner (Speculative Parser)**.
- **4 sai lầm phổ biến** khiến lập trình viên vô tình che mắt Preload Scanner và làm tụt **Discoverability**.
- Quan sát trực tiếp Waterfall tải sớm vs tải trễ trên **DevTools Simulator**.
:::

### "Trợ lý siêu tốc" trong trình duyệt & 4 cái bẫy che mắt nó

Theo [web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner) và [MDN - How browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work), các trình duyệt hiện đại có một trình phân tích HTML phụ siêu nhẹ gọi là **Preload Scanner**:
- Trong lúc HTML Parser chính đang bận (hoặc bị chặn ở `<script>`), **Preload Scanner** lướt nhanh qua luồng HTML thô để tìm URL của CSS, JS, ảnh và tài nguyên khai báo tường minh trong HTML (như `<link rel="preload" as="font">`; lưu ý nó **không** tự phát hiện font nằm trong `@font-face` của file CSS ngoài) rồi đẩy vào hàng đợi tải ngầm ngay lập tức!
- Bấm **▶ Xem hoạt họa** trên Simulator dưới đây để thấy bức ảnh Hero đổi vị trí khởi chạy ra sao:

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

::: tip Giải mã tình huống đầu bài
Trên ShopFast, đặt ảnh `hero.webp` trong `style.css` (`background-image`) hoặc sau `data-src` đã "bịt mắt" Preload Scanner! Trình duyệt buộc phải tải xong CSS và tính Style thì mới biết tới sự tồn tại của `hero.webp` ở giây `1.6s`. Đổi sang `<img src="/images/hero.webp" fetchpriority="high">` ngay trong HTML cho phép Preload Scanner phát hiện ảnh ngay từ giây `0.2s` và kéo tụt LCP!
:::

### Thử tay ngay 2 phút
Tạo 2 bản demo trong `perf-lab`: Bản A hiển thị ảnh 500KB qua `background-image` trong `style.css`; Bản B hiển thị đúng ảnh đó qua thẻ `<img src="...">` trong HTML. Bật Network Throttling **Slow 4G** và so sánh cột **Start Time** của bức ảnh ở 2 bản.

::: info Hé lộ bài tiếp theo
Ở các bài diễn đàn Frontend, bạn chắc chắn đã nghe những câu "chân lý truyền miệng" như: *Luôn đặt JS cuối `<body>`* hay *Inline hết CSS để giảm HTTP Request*. Nhưng ở trình duyệt hiện đại HTTP/2–HTTP/3 + Preload Scanner, đâu là lời khuyên vẫn chuẩn, đâu là "thuốc độc"? **Bài 1.5** sẽ đập tan những hiểu lầm 10 năm tuổi đó!
:::

### Tài liệu tham khảo
- [Don't fight the browser preload scanner | web.dev](https://web.dev/articles/preload-scanner)
- [Optimize resource loading | web.dev](https://web.dev/learn/performance/optimize-resource-loading)
- [The most effective ways to improve Core Web Vitals | web.dev](https://web.dev/articles/top-cwv)
