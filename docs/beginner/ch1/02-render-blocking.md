---
title: "Bài 1.2: Blocking Resource — Render Blocking"
description: "Bài 1.2: Blocking Resource — Render Blocking — Chương 1: Gốc rễ tối ưu"
courseId: beginner
lessonId: ch1_l2
chapterTitle: "Chương 1: Gốc rễ tối ưu"
badges: ["CSS", "Render Blocking", "LCP"]
readingTime: "4 phút"
---

# Bài 1.2: Blocking Resource — Render Blocking

<div class="lesson-badges">
  <Badge type="info" text="CSS" /> <Badge type="info" text="Render Blocking" /> <Badge type="info" text="LCP" /> <Badge type="tip" text="~4 phút đọc" />
</div>

::: warning Màn hình mobile trắng xóa gần 2 giây vì một file CSS dùng cho máy in
Một trang bán hàng vừa thêm tính năng "In hóa đơn" bằng cách nhúng thêm `<link rel="stylesheet" href="/css/print.css">` và `<link rel="stylesheet" href="/css/desktop-sidebar.css">` vào `<head>`. Hai ngày sau, người dùng mở trên mạng 4G phải nhìn màn hình trắng tinh gần 2 giây rồi cả trang mới bật ra — dù cả hai file kia chẳng áp dụng chút giao diện nào lên màn hình điện thoại.

*Trình duyệt thừa biết màn hình đang rộng 375px, tại sao nó vẫn dừng vẽ toàn trang để chờ hai file CSS đó?*
:::

### Mổ xẻ bằng DevTools Simulator: Điều gì diễn ra khi CSS bị giữ làm con tin?

Hãy bấm **`▶ Xem hoạt họa`** ngay trên khung giả lập Chrome DevTools dưới đây để quan sát sự khác biệt trực tiếp giữa CSS chặn vẽ mặc định và CSS có gắn `media`:

<DevToolsSim preset="ch1-render-blocking" />

Bản chất đằng sau khung hình vừa xem ([web.dev - Understand the critical path](https://web.dev/learn/performance/understanding-the-critical-path)):
- **Render-Blocking Resource** là tài nguyên buộc trình duyệt phải **tạm dừng việc vẽ (rendering)** cho đến khi tải và xử lý xong.
- Khi gặp `<link rel="stylesheet" href="app.css">` trong `<head>`, trình duyệt gửi request tải `app.css`, **vẫn tiếp tục parse HTML để dựng DOM**, nhưng đến bước ghép Render Tree thì **dừng hẳn lại đợi CSSOM**.
- **Tại sao phải đợi?** Nếu vẽ khi chưa có CSS, trang sẽ lóe lên kiểu chữ đen nền trắng thô sơ vỡ khung trong tích tắc rồi đột ngột nhảy hình — đó là **FOUC** (*Flash of Unstyled Content*), vừa xấu trải nghiệm vừa tốn công trình duyệt Layout/Paint lại lần hai!

<ConceptFigure src="/images/concepts/fouc-with-css-webdev.png" src-right="/images/concepts/fouc-without-css-webdev.png" label-left="Có CSS đầy đủ" label-right="Thiếu CSS (Biểu hiện FOUC)" alt="Trang NYTimes mobile có CSS đầy đủ" alt-right="Trang NYTimes mobile thiếu CSS gây FOUC" caption="Nếu trình duyệt vẽ trang trước khi có CSSOM, người dùng sẽ thấy khung vỡ thô sơ toàn chữ xanh gạch chân như hình phải (FOUC)." source-label="web.dev (CC BY 4.0)" source-url="https://web.dev/articles/critical-rendering-path/render-blocking-css" />

### Không phải file CSS nào cũng phải chặn Render!

Nếu bạn gắn thuộc tính `media="..."` mà điều kiện **không khớp** với thiết bị hiện tại (ví dụ `media="print"` khi xem trên màn hình, hoặc `media="(min-width: 1024px)"` khi mở trên mobile), trình duyệt **vẫn tải file CSS đó ở mức ưu tiên thấp (`Lowest`)** để dùng sẵn khi cần, nhưng **KHÔNG chặn việc vẽ trang**!

<span id="blocking-render-attr" class="deep-dive-anchor"></span>Ngoài ra, chuẩn HTML có thuộc tính `blocking="render"` (hiện hỗ trợ trên **Chromium 105+ và Safari 18.2+, chưa hỗ trợ Firefox**) cho phép lập trình viên chủ động đánh dấu một `<script async blocking="render">`, `<link rel="expect" blocking="render">` hoặc `<link>`/`<style>` chèn động là render-blocking trong các tình huống đặc biệt như chống nhấp nháy A/B testing hoặc View Transitions. *(Chưa hình dung rõ 2 cơ chế này? Xem giải thích trực quan về [3 tình huống dùng `blocking="render"` →](/beginner/deep-dive/blocking-render-examples) và [View Transitions API →](/beginner/deep-dive/view-transitions-api))*

<QuickCheck id="ch1_l2" />

### Tối ưu thực tế & Những lỗi chết người

::: code-group
```html [❌ Chặn Render dư thừa]
<!-- CHẶN RENDER trên mọi thiết bị dù print.css chỉ dùng khi in -->
<link rel="stylesheet" href="/css/main.css" />
<link rel="stylesheet" href="/css/print.css" /> <!-- [!code --] -->
<link rel="stylesheet" href="/css/desktop-layout.css" /> <!-- [!code --] -->
```

```html [✅ Tối ưu với thuộc tính media]
<!-- Chỉ CSS cốt lõi chặn render để chống FOUC -->
<link rel="stylesheet" href="/css/main.css" />

<!-- KHÔNG CHẶN RENDER trên màn hình (chỉ tải nền ở priority Lowest) -->
<link rel="stylesheet" href="/css/print.css" media="print" /> <!-- [!code ++] -->

<!-- KHÔNG CHẶN RENDER trên mobile (chỉ chặn khi viewport >= 1024px) -->
<link rel="stylesheet" href="/css/desktop-layout.css" media="(min-width: 1024px)" /> <!-- [!code ++] -->
```
:::

::: details Góc nhìn thực tế: Đặt stylesheet (link) bên trong thẻ body
Hành vi chặn vẽ toàn trang ở trên áp dụng cho stylesheet trong `<head>`. Khi đặt `<link rel="stylesheet">` bên trong `<body>`, các trình duyệt hiện đại cho phép **vẽ sớm phần nội dung phía trên** thẻ đó, và chỉ tạm chặn render/parse phần **phía dưới** (`in_body_parser_blocking`) để tránh FOUC cục bộ — đây là nền tảng cho kỹ thuật Streaming CSS trong React 19 / SSR hiện đại.

```html [streaming-body-css.html]
<body>
  <!-- ✅ 1. ĐƯỢC VẼ SỚM: không phải chờ comments.css -->
  <header>Logo · Thanh điều hướng</header>
  <article>Nội dung bài viết chính hiển thị ngay...</article>

  <!-- ⏸️ 2. TẠM CHẶN PHẦN BÊN DƯỚI (in_body_parser_blocking) -->
  <link rel="stylesheet" href="/css/comments.css" /> <!-- [!code highlight] -->

  <!-- ⏳ 3. CHỜ comments.css TẢI XONG mới vẽ → tránh FOUC cục bộ -->
  <section class="comments">Khung bình luận...</section>
</body>
```
:::

- **Lỗi 1 — Dùng `@import url("other.css")` trong file CSS:** Tạo ra chuỗi tải nối tiếp (tải xong CSS cha → mới phát hiện CSS con → mất thêm ít nhất 1 vòng khứ hồi mạng RTT mới tải CSS con).
- **Lỗi 2 — Nhồi CSS cả app (Admin + Checkout) vào 1 file `global.css`:** Bắt người vào trang chủ chờ cả CSS của trang không liên quan.
- **Best Practice:** Tuyệt đối tránh `@import`; luôn dùng `<link rel="stylesheet">` trực tiếp trong HTML và gắn `media` (hoặc tải bất đồng bộ ở Bài 3.5) cho CSS phụ.

::: tip Trả lại màn hình tức thì cho người dùng mobile
Thiếu thuộc tính `media` khiến `print.css` và `desktop-sidebar.css` mặc định được tải ở mức **Highest** và chặn cổng Paint trên điện thoại. Chỉ cần gắn `media="print"` và `media="(min-width: 1024px)"`, hai file lập tức hạ xuống **Lowest** (không render-blocking), để phần giao diện chính vẽ ra ngay mà không phải đợi.
:::

### Thực hành kiểm tra cột Priority trong Network Tab
Dưới đây là kết quả đo thực tế trên Network Tab khi nhúng cùng lúc `base.css` (không có `media`) và `print.css` (`media="print"`) trong `<head>` dưới mạng **Slow 4G** — cột **Priority** phân tách rõ **`Highest`** vs **`Lowest`**:

<DevToolsSim preset="lab-ch1-l2" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
1. Tạo 1 file HTML nhúng `base.css` (không có `media`) và `print.css` (`media="print"`).
2. Mở Chrome DevTools → **Network Tab**.
3. Bật cột **Priority** và đối chiếu giá trị của hai file (`Highest` vs `Lowest`).
:::

*Gỡ được CSS chặn vẽ xong, nhiều người lại gặp một ca còn oái oăm hơn: chỉ 3 dòng `<script>` viết thẳng trong HTML (không hề tải file ngoài) đặt ngay dưới CSS lại khiến toàn bộ HTML Parser đứng hình. Chuỗi chặn dây chuyền đó vận hành ra sao ở Bài 1.3?*

### Tài liệu tham khảo
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
- [Render-blocking - Glossary | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Glossary/Render_blocking)
