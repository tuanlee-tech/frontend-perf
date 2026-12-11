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

::: warning Tình huống thực chiến: Màn hình trắng xóa vì... một file CSS dùng cho máy in
Một trang bán hàng **ShopFast** vừa thêm tính năng "In hóa đơn đẹp" bằng cách nhúng `<link rel="stylesheet" href="/css/print.css">` và thêm cả `<link rel="stylesheet" href="/css/desktop-sidebar.css">` vào `<head>`. Hai ngày sau, người dùng mở trên điện thoại 4G phải nhìn **màn hình trắng tinh gần 2 giây** rồi cả trang mới bật ra một lúc — dù cả hai file kia chẳng áp dụng chút giao diện nào lên điện thoại!

**Câu hỏi mở màn:** Trình duyệt thừa biết người dùng đang xem trên màn hình 375px, tại sao nó vẫn khăng khăng giữ màn hình trắng xóa để đợi CSS — và chỉ thêm 1 thuộc tính HTML ngắn ngủi lại giải thoát ngay?

Sau bài này bạn sẽ làm chủ:
- Bản chất **Render-Blocking Resource** và lý do trình duyệt sợ hiện tượng **FOUC**.
- Cách "gỡ còng" cho CSS không áp dụng bằng thuộc tính `media="..."` (bấm xem hoạt họa trên DevTools Simulator ngay bên dưới!).
- Bẫy `@import` trong CSS và cơ chế mới `blocking="render"`.
:::

### Mổ xẻ bằng DevTools Simulator: Điều gì diễn ra khi CSS bị giữ làm con tin?

Hãy bấm **▶ Xem hoạt họa** ngay trên khung giả lập Chrome DevTools dưới đây để quan sát sự khác biệt trực tiếp giữa CSS chặn vẽ mặc định và CSS có gắn `media`:

<DevToolsSim preset="ch1-render-blocking" />

Bản chất đằng sau khung hình vừa xem ([web.dev - Understand the critical path](https://web.dev/learn/performance/understanding-the-critical-path)):
- **Render-Blocking Resource** là tài nguyên buộc trình duyệt phải **tạm dừng việc vẽ (rendering)** cho đến khi tải và xử lý xong.
- Khi gặp `<link rel="stylesheet" href="app.css">` trong `<head>`, trình duyệt gửi request tải `app.css`, **vẫn tiếp tục parse HTML để dựng DOM**, nhưng đến bước ghép Render Tree thì **dừng hẳn lại đợi CSSOM**.
- **Tại sao phải đợi?** Nếu vẽ khi chưa có CSS, trang sẽ lóe lên kiểu chữ đen nền trắng thô sơ vỡ khung trong tích tắc rồi đột ngột nhảy hình — đó là **FOUC** (*Flash of Unstyled Content*), vừa xấu trải nghiệm vừa tốn công trình duyệt Layout/Paint lại lần hai!

### Không phải file CSS nào cũng phải chặn Render!

Nếu bạn gắn thuộc tính `media="..."` mà điều kiện **không khớp** với thiết bị hiện tại (ví dụ `media="print"` khi xem trên màn hình, hoặc `media="(min-width: 1024px)"` khi mở trên mobile), trình duyệt **vẫn tải file CSS đó ở mức ưu tiên thấp (`Lowest`)** để dùng sẵn khi cần, nhưng **KHÔNG chặn việc vẽ trang**!

Ngoài ra, chuẩn HTML có thuộc tính `blocking="render"` (hiện hỗ trợ trên **Chromium 105+ và Safari 18.2+, chưa hỗ trợ Firefox**) cho phép lập trình viên chủ động đánh dấu một `<script async blocking="render">`, `<link rel="expect" blocking="render">` hoặc `<link>`/`<style>` chèn động là render-blocking trong các tình huống đặc biệt như chống nhấp nháy A/B testing hoặc View Transitions.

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
:::

- **Lỗi 1 — Dùng `@import url("other.css")` trong file CSS:** Tạo ra chuỗi tải nối tiếp (tải xong CSS cha → mới phát hiện CSS con → mất thêm ít nhất 1 vòng khứ hồi mạng RTT mới tải CSS con).
- **Lỗi 2 — Nhồi CSS cả app (Admin + Checkout) vào 1 file `global.css`:** Bắt người vào trang chủ chờ cả CSS của trang không liên quan.
- **Best Practice:** Tuyệt đối tránh `@import`; luôn dùng `<link rel="stylesheet">` trực tiếp trong HTML và gắn `media` (hoặc tải bất đồng bộ ở Bài 3.5) cho CSS phụ.

::: tip Giải mã tình huống đầu bài
Trên ShopFast, thiếu thuộc tính `media` khiến `print.css` và `desktop-sidebar.css` nghiễm nhiên leo lên mức ưu tiên **Highest** và khóa chặt cổng Paint trên điện thoại! Chỉ cần gắn `media="print"` và `media="(min-width: 1024px)"`, hai file lập tức hạ xuống **Lowest** (không render-blocking), trả lại màn hình tức thì cho người dùng mobile.
:::

### Thử tay ngay 2 phút
Tạo 1 file HTML nhúng `base.css` (không có `media`) và `print.css` (`media="print"`). Mở DevTools → **Network Tab** → so sánh cột **Priority** của 2 file (`Highest` vs `Lowest`).

::: info Hé lộ bài tiếp theo
Xong chuyện CSS chặn vẽ ở ShopFast, bạn hí hửng chuyển qua tối ưu vài thẻ `<script>` trong `<head>`. Nhưng khoan — chỉ một đoạn `<script>` bé xíu nằm ngay dưới file CSS chậm lại còn nguy hiểm gấp bội: nó đóng băng luôn bộ đọc HTML! Sang **Bài 1.3**, xem chuỗi chặn dây chuyền **CSS → JS → HTML** khủng khiếp thế nào!
:::

### Tài liệu tham khảo
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
- [Render-blocking - Glossary | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Glossary/Render_blocking)
