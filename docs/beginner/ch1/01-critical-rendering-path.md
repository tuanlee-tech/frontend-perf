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

::: warning Trang admin 5.000 dòng vẫn đơ dù đã ẩn bằng `visibility: hidden`
Một đồng nghiệp chia sẻ đã tối ưu trang danh sách 5.000 sản phẩm bằng cách gắn `visibility: hidden` cho 4.950 thẻ chưa dùng tới, tin rằng trình duyệt sẽ bỏ qua không tính toán cho chúng. Thế nhưng khi bấm đổi bộ lọc, trang vẫn khựng gần 1 giây — trong khi một nút bấm khác chỉ animate `transform` lại chạy mượt 60fps.

*Vì sao `visibility: hidden` vẫn làm trình duyệt tính toán vất vả, còn `transform` lại nhẹ như vậy?*
:::

### 6 bước biến Byte thô thành Pixel (CRP)

Máy chủ không gửi ảnh chụp màn hình cho bạn — nó chỉ gửi các dòng văn bản HTML/CSS thuần túy. Chuỗi quy trình trình duyệt chuyển đổi HTML, CSS và JavaScript thành điểm ảnh trên màn hình gọi là **Critical Rendering Path (CRP)** ([MDN - Critical rendering path](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path)):

<CrpDiagram />

Hãy lần theo dây chuyền 6 trạm dưới đây:

1. **Xây dựng DOM (HTML Parsing):**
   Luồng byte HTML được giải mã UTF-8 → tách thành **Tokens** (`<html>`, `<body>`, `<p>`) → chuyển thành **Nodes** → nối thành cây **DOM** (*Document Object Model*). Điểm lợi hại: DOM được dựng **tăng dần (incrementally)** — nhận tới đâu parse tới đó, không cần đợi hết file HTML.
2. **Xây dựng CSSOM (CSS Parsing):**
   Gặp `<link rel="stylesheet">` hoặc `<style>`, trình duyệt dựng cây **CSSOM** (*CSS Object Model*). Khác với DOM, CSS có tính chất **Cascade (xếp tầng ghi đè)** — dòng CSS cuối file có thể đảo ngược hoàn toàn dòng đầu file! Vì vậy với stylesheet chặn render ở `<head>`, trình duyệt **không dám vẽ bằng CSSOM dở dang** *(tình huống ngoại lệ của `media` và stylesheet trong `<body>` sẽ mổ xẻ ngay ở Bài 1.2)*.
3. **Tạo Render Tree (DOM + CSSOM):**
   Trình duyệt kết hợp DOM và CSSOM thành **Render Tree**, nhưng **chỉ giữ những nút thực sự hiển thị**. Các thẻ vô hình như `<head>`, `<meta>`, `<script>`, và phần tử gắn `display: none` bị loại bỏ. **Cẩn thận:** phần tử gắn `visibility: hidden` hay `opacity: 0` **vẫn nằm trong Render Tree** vì chúng vẫn chiếm diện tích bố cục!
4. **Layout (Reflow) — Đắt đỏ nhất về hình học:**
   Dựa vào kích thước màn hình (viewport), trình duyệt tính chính xác tọa độ `(x, y)`, `width` và `height` cho mọi hộp trong Render Tree, quy đổi toàn bộ `%`, `rem`, `vw`, `flex`, `grid` ra pixel tuyệt đối.
5. <span id="crp-paint-composite" class="deep-dive-anchor"></span>**Paint (Ghi Display List) & Rasterization:**
   Trên Main Thread, **Paint** duyệt qua các hộp đã Layout để ghi **danh sách lệnh vẽ (Display List / Paint Records)** — tức *lên kế hoạch* tô nền, chữ, viền, đổ bóng theo thứ tự nào chứ chưa vẽ pixel ngay. Sau đó các luồng nền (**Raster Worker / GPU**) mới thực sự biến kế hoạch đó thành điểm ảnh bitmap (*Rasterization*).
6. **Composite (Ghép lớp trên GPU):**
   Những phần tử chồng lên nhau hoặc được tách lớp riêng (khi animate `transform`, `opacity`, `position: fixed`, hay gợi ý `will-change`) sẽ được Compositor Thread & GPU ghép lại thành khung hình hoàn chỉnh trên màn hình. *(Lần đầu chưa hình dung rõ 2 bước Paint/Rasterization và Composite? [Xem giải thích trực quan về Compositor Layer →](/beginner/deep-dive/compositor-layers))*

<QuickCheck id="ch1_l1" />

### Vì sao hiểu CRP giúp bạn nhìn xuyên thấu mọi bài tối ưu sau này?

- **Lần vẽ đầu tiên (FCP / LCP):** Bất kỳ thứ gì kìm chân `DOM` hoặc `CSSOM` đều trì hoãn toàn bộ chuỗi phía sau (`Render Tree → Layout → Paint → Composite`).
- **Cập nhật lúc đang tương tác (60fps & INP):**
  - Sửa `el.style.width = '200px'` → ép chạy lại **Layout → Paint → Composite** (cực nặng CPU).
  - Sửa `el.style.backgroundColor = 'red'` → bỏ qua Layout, chạy **Paint → Composite**.
  - Sửa `transform: translateX(100px)` hoặc `opacity` → bỏ qua cả Layout lẫn Paint, đi thẳng xuống **Composite trên GPU** (mượt 60fps và không gây CLS).

::: details Góc nhìn thực tế: Pipeline thật trong Chromium (RenderingNG) & Compositor Layer
- **Bên dưới khái niệm "Render Tree":** Trong nhân Blink hiện đại của Chrome, không chỉ có một cây Render Tree đơn giản mà là chuỗi: **Style** → **Layout** (dựng `LayoutTree` và xuất `FragmentTree`) → **Pre-Paint** (tạo *Property Trees*) → **Paint** (ghi *Display List* trên Main Thread) → **Commit** sang Compositor Thread → **Raster** (chuyển từng ô tile thành bitmap trên worker/GPU) → **Composite**. Lưu ý các pseudo-element (`::before`, `::after`) không có trong DOM nhưng vẫn có mặt trong `LayoutTree`.
- **Compositor Layer & Màn hình 120Hz:** `transform`/`opacity` tĩnh không tự động tách layer riêng — trình duyệt chỉ promote khi đang animate hoặc có `will-change`. Đừng lạm dụng `will-change` hàng loạt vì gây **layer explosion** (ngốn VRAM GPU). Ngoài ra, màn hình **120Hz** hiện đại chỉ cho ngân sách **8.33ms/frame** thay vì 16.67ms (60Hz).
:::

Xét đoạn code tối giản sau để kiểm chứng khác biệt giữa DOM và Render Tree:

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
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
- **DOM Tree:** Chứa đủ `<head>`, `<header>`, `<h1>` và `<p class="hidden-note">`.
- **Render Tree:** Chỉ còn `<body>` → `<header class="hero">` → `<h1>`. Cả `<head>` lẫn `<p class="hidden-note">` đều biến mất trước khi bước sang **Layout**!

### Lỗi thường gặp & Best Practices
- **Lỗi Layout Thrashing:** Đọc và ghi kích thước xen kẽ trong vòng lặp (như đọc `el.offsetHeight` ngay sau khi gán `el.style.height`) ép trình duyệt chạy Layout cưỡng bức hàng trăm lần trong 1 frame.
- **Best Practice:** Giữ DOM gọn nhẹ; ẩn nội dung chưa cần bằng `display: none` (hoặc không render vào DOM); dùng `content-visibility: auto` (luôn đi kèm `contain-intrinsic-size` tránh nhảy thanh cuộn) cho danh sách dài ngoài màn hình.

::: tip Vì sao 4.950 thẻ ẩn vẫn làm trang admin đơ?
Đồng nghiệp của bạn bị đánh lừa bởi `visibility: hidden`: 4.950 thẻ ẩn **vẫn nằm nguyên trong Render Tree** và bị tính Layout mỗi khi đổi filter. Đổi sang `display: none`, không render phần tử ngoài màn hình, hoặc dùng `content-visibility: auto` sẽ cắt sạch chi phí Layout thừa đó — còn animation mượt 60fps nhờ đi thẳng xuống bước **Composite** trên GPU.
:::

### Thực hành trên Performance Tab: Phóng to 500ms đầu tiên
Dưới đây là bản ghi **Performance Tab** được phóng to đúng **500ms đầu tiên** của trang mẫu — đánh dấu trọn vẹn 6 công đoạn CRP nối tiếp nhau từ **Parse HTML** đến **Composite Layers**:

<DevToolsSim preset="lab-ch1-l1" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
1. Mở Chrome DevTools và chuyển sang tab **Performance**.
2. Bấm **Record & Reload** một trang bất kỳ.
3. Phóng to 500ms đầu tiên trên track **Main** và tìm đúng vị trí 6 nhãn: **Parse HTML**, **Parse Stylesheet**, **Recalculate Style**, **Layout**, **Paint**, và **Composite Layers**.
:::

*Nếu thiếu CSSOM trình duyệt nhất quyết chưa dám vẽ màn hình — vậy chỉ một file `print.css` dùng cho máy in đặt nhầm trong `<head>` có thể giữ màn hình trắng xóa lâu đến mức nào? Hãy xem trực tiếp ở Bài 1.2.*

### Tài liệu tham khảo
- [Critical rendering path | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path)
- [Populating the page: how browsers work | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work)
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
