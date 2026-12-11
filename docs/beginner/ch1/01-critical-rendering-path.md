---
title: "Bài 1.1: Critical Rendering Path (CRP)"
description: "Bài 1.1: Critical Rendering Path (CRP) — Chương 1: Gốc rễ tối ưu"
courseId: beginner
lessonId: ch1_l1
chapterTitle: "Chương 1: Gốc rễ tối ưu"
badges: ["CRP", "LCP", "FCP"]
readingTime: "6 phút"
---

# Bài 1.1: Critical Rendering Path (CRP)

<div class="lesson-badges">
  <Badge type="info" text="CRP" /> <Badge type="info" text="LCP" /> <Badge type="info" text="FCP" /> <Badge type="tip" text="~6 phút đọc" />
</div>

<CrpDiagram />

### 1. Giới thiệu và mục tiêu bài học
Khi người dùng gõ URL và nhấn Enter, máy chủ trả về các byte văn bản HTML. Trình duyệt không thể hiển thị trực tiếp chữ `<div class="card">` cho người dùng xem; nó phải trải qua một dây chuyền chuyển đổi nghiêm ngặt gọi là **Critical Rendering Path (CRP)**.

::: tip Mục tiêu sau bài học
- Mô tả đầy đủ 6 bước trong chuỗi Critical Rendering Path.
- Hiểu rõ mối quan hệ giữa DOM, CSSOM và Render Tree.
- Phân biệt được giai đoạn nào tốn chi phí tính toán cao nhất (Layout/Reflow vs. Paint vs. Composite).
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Critical Rendering Path (CRP):** Chuỗi các bước mà trình duyệt thực hiện để chuyển đổi HTML, CSS và JavaScript thành các điểm ảnh (pixels) hiển thị trên màn hình ([MDN - Critical rendering path](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path)).
- **DOM (Document Object Model):** Cây đối tượng biểu diễn cấu trúc nội dung của tài liệu HTML.
- **CSSOM (CSS Object Model):** Cây đối tượng biểu diễn toàn bộ các quy tắc kiểu dáng (styles) áp dụng cho tài liệu.
- **Render Tree (Cây kết xuất):** Cây kết hợp từ DOM và CSSOM, chỉ chứa những nút **thực sự hiển thị** trên màn hình.
- **Layout (Reflow):** Bước tính toán hình học — xác định tọa độ `(x, y)`, chiều rộng (`width`) và chiều cao (`height`) chính xác của từng phần tử trong viewport.
- **Paint & Rasterization:** **Paint** (Main Thread) ghi lại danh sách các lệnh vẽ (*Display List* — màu sắc, văn bản, viền, bóng đổ theo thứ tự chồng lớp); sau đó **Rasterization** (trên luồng nền / GPU) mới biến danh sách lệnh đó thành các điểm ảnh (pixels/bitmap) thực tế.
- **Composite:** Bước ghép các lớp (layers) đã raster theo đúng thứ tự xếp chồng (`z-index`, `transform`, `opacity`) lên màn hình (thường tăng tốc bởi GPU).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [MDN - Critical rendering path](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path) và [MDN - How browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work), hành trình từ byte thô đến pixel diễn ra theo 6 bước chính:
:::

1. **Xây dựng DOM (HTML Parsing):**
   Trình duyệt nhận luồng byte HTML → chuyển thành ký tự (theo UTF-8) → tách thành **Tokens** (`<html>`, `<head>`, `<body>`, `<p>`) → chuyển token thành **Nodes** → liên kết thành cây **DOM**.
   *Đặc điểm quan trọng:* DOM được xây dựng **tăng dần (incrementally)** — trình duyệt có thể bắt đầu parse ngay khi nhận được những gói tin (chunks) HTML đầu tiên mà không cần đợi toàn bộ file HTML tải xong.

2. **Xây dựng CSSOM (CSS Parsing):**
   Khi gặp thẻ `<link rel="stylesheet">` hoặc `<style>`, trình duyệt parse CSS thành cây **CSSOM**.
   *Đặc điểm quan trọng:* Khác với DOM, CSS có tính chất **Cascade (xếp tầng và ghi đè)** — một quy tắc viết ở cuối file CSS có thể ghi đè quy tắc ở đầu file. Vì vậy với stylesheet chặn render trong `<head>`, trình duyệt **không thể dùng CSSOM chưa hoàn chỉnh** để vẽ trang mà buộc phải xây xong CSSOM trước khi bước sang giai đoạn tạo Render Tree *(lưu ý: CSS có `media` không khớp hoặc đặt trong `<body>` sẽ có hành vi tinh tế hơn — xem Bài 1.2)*.

3. **Tạo Render Tree (DOM + CSSOM):**
   Trình duyệt duyệt từ gốc cây DOM, bỏ qua các nút không hiển thị (như `<head>`, `<meta>`, `<script>`, và mọi phần tử có `display: none`), sau đó gắn các quy tắc CSSOM tương ứng vào từng nút hiển thị.
   *Lưu ý tinh tế:* Phần tử có `visibility: hidden` hoặc `opacity: 0` **vẫn nằm trong Render Tree** vì nó vẫn chiếm diện tích trong bố cục; chỉ `display: none` mới bị loại khỏi Render Tree.

4. **Layout (Reflow):**
   Trình duyệt dựa vào kích thước khung nhìn (viewport) để tính toán kích thước và vị trí chính xác của từng hộp (Box Model) trong Render Tree. Mọi đơn vị tương đối (`%`, `em`, `rem`, `vw`, `flex`, `grid`) đều được quy đổi thành pixel tuyệt đối ở bước này.

5. **Paint (Ghi lệnh vẽ) & Rasterization:**
   Trên Main Thread, trình duyệt duyệt qua các hộp đã Layout để ghi lại **danh sách lệnh vẽ (Display List / Paint Records)** — tức lên kế hoạch xem tô màu, chữ, viền, đổ bóng theo thứ tự nào chứ chưa vẽ pixel ngay. Sau đó, các luồng nền (**Raster Worker / GPU**) mới thực sự chuyển kế hoạch này thành điểm ảnh bitmap (*Rasterization*).

6. **Composite:**
   Vì một số phần tử có thể chồng lên nhau hoặc được tách thành các lớp riêng biệt (ví dụ khi animate `transform`, `opacity`, `position: fixed`, hoặc gợi ý `will-change`), Compositor Thread & GPU ghép các layer đã raster theo đúng thứ tự để xuất ra khung hình cuối cùng trên màn hình.

::: details Góc nhìn thực tế: Pipeline thật trong Chromium (RenderingNG) & Compositor Layer
- **Bên dưới khái niệm "Render Tree":** Trong nhân Blink hiện đại của Chrome, không chỉ có một cây Render Tree đơn giản mà là chuỗi: **Style** → **Layout** (dựng `LayoutTree` và xuất `FragmentTree`) → **Pre-Paint** (tạo *Property Trees*) → **Paint** (ghi *Display List* trên Main Thread) → **Commit** sang Compositor Thread → **Raster** (chuyển từng ô tile thành bitmap trên worker/GPU) → **Composite**. Lưu ý các pseudo-element (`::before`, `::after`) không có trong DOM nhưng vẫn có mặt trong `LayoutTree`.
- **Compositor Layer & Màn hình 120Hz:** `transform`/`opacity` tĩnh không tự động tách layer riêng — trình duyệt chỉ promote khi đang animate hoặc có `will-change`. Đừng lạm dụng `will-change` hàng loạt vì gây **layer explosion** (ngốn VRAM GPU). Ngoài ra, màn hình **120Hz** hiện đại chỉ cho ngân sách **8.33ms/frame** thay vì 16.67ms (60Hz).
:::

### 4. Phân tích bản chất & Cơ chế hoạt động
::: info Phân tích & Tổng hợp chuyên sâu
Vì sao hiểu 6 bước này lại là "chìa khóa vạn năng" của tối ưu Frontend?
- **Lần vẽ đầu tiên (Initial Render):** Tốc độ FCP và LCP bị quyết định bởi thời gian hoàn thành `DOM + CSSOM → Render Tree → Layout → Paint`. Bất kỳ tài nguyên nào làm chậm DOM hoặc CSSOM đều đẩy lùi thời điểm người dùng nhìn thấy trang.
- **Các lần cập nhật sau (Runtime Updates):** Khi JavaScript thay đổi CSS bằng `element.style.width = '200px'`, trình duyệt phải chạy lại từ bước **Layout → Paint → Composite** (rất tốn CPU). Ngược lại, nếu chỉ thay đổi `transform: translateX(100px)` hoặc `opacity`, trình duyệt có thể bỏ qua cả Layout và Paint, đi thẳng tới **Composite** trên GPU — đây là lý do animation bằng `transform`/`opacity` đạt 60fps mượt mà và không gây CLS.
:::

### 5. Ví dụ minh họa cụ thể
Xét đoạn HTML + CSS tối giản sau:
```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="/styles.css" />
  <title>CRP Demo</title>
</head>
<body>
  <header class="hero">
    <h1>Tối ưu hiệu suất Web</h1>
    <p class="hidden-note">Ghi chú ẩn</p>
  </header>
</body>
</html>
```
```css
.hero { padding: 24px; color: #111; }
.hidden-note { display: none; }
```
- **DOM Tree:** Có cả `<head>`, `<header>`, `<h1>`, và `<p class="hidden-note">`.
- **Render Tree:** Chỉ còn `<body>` → `<header class="hero">` → `<h1>`. Cả `<head>` lẫn `<p class="hidden-note">` đều bị loại bỏ trước khi tính Layout.

### 6. Ứng dụng trong thực tế
- Giữ kích thước DOM gọn gàng (tránh lồng ghép hàng nghìn thẻ `<div>` dư thừa), vì DOM lớn làm chậm cả Style Recalculation lẫn Layout.
- Tránh đọc và ghi thuộc tính layout xen kẽ trong vòng lặp JavaScript (hiện tượng **Layout Thrashing / Forced Synchronous Layout**, ví dụ đọc `el.offsetHeight` ngay sau khi gán `el.style.height`).

### 7. Những lỗi thường gặp và Best Practices
- **Lỗi:** Nghĩ rằng ẩn một danh sách 5.000 item bằng `visibility: hidden` sẽ giúp trình duyệt không phải tính Layout cho chúng. (Thực tế: chúng vẫn nằm trong Render Tree và vẫn tốn Layout!)
- **Best Practice:** Với nội dung chưa cần hiển thị, dùng `display: none`, không render vào DOM, hoặc dùng `content-visibility: auto` (luôn đi kèm `contain-intrinsic-size` để giữ chiều cao ước lượng, tránh nhảy thanh cuộn) để trình duyệt bỏ qua Layout/Paint cho phần tử ngoài màn hình.

### 8. Bài tập thực hành
Mở Chrome DevTools → tab **Performance** → bấm Record & Reload một trang web bất kỳ → phóng to khung thời gian đầu tiên (0–500ms) và xác định đúng vị trí các thanh màu tương ứng với: **Parse HTML**, **Parse Stylesheet**, **Recalculate Style**, **Layout**, **Paint**, và **Composite Layers**.

### 9. Tài liệu tham khảo
- [Critical rendering path | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path)
- [Populating the page: how browsers work | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work)
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
