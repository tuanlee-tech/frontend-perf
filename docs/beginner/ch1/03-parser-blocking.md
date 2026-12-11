---
title: "Bài 1.3: Blocking Resource — Parser Blocking"
description: "Bài 1.3: Blocking Resource — Parser Blocking — Chương 1: Gốc rễ tối ưu"
courseId: beginner
lessonId: ch1_l3
chapterTitle: "Chương 1: Gốc rễ tối ưu"
badges: ["JavaScript", "Parser Blocking"]
readingTime: "5 phút"
---

# Bài 1.3: Blocking Resource — Parser Blocking

<div class="lesson-badges">
  <Badge type="info" text="JavaScript" /> <Badge type="info" text="Parser Blocking" /> <Badge type="tip" text="~5 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Nếu CSS là **Render-Blocking** (chặn vẽ, không chặn đọc HTML), thì JavaScript truyền thống (classic `<script src="..."></script>` không có `async`, `defer` hay `type="module"`) còn nghiêm trọng hơn: nó là **Parser-Blocking** — buộc trình duyệt phải dừng hẳn việc đọc HTML lại.

::: tip Mục tiêu sau bài học
- Hiểu rõ tại sao `<script>` thông thường chặn HTML Parser.
- Hiểu "cái bẫy kép" nguy hiểm: mối quan hệ phụ thuộc giữa **CSSOM và JavaScript** (CSS có thể gián tiếp chặn thực thi JS, và JS chặn luôn HTML Parser!).
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **HTML Parser:** Bộ phân tích cú pháp đọc luồng HTML từ trên xuống dưới để dựng cây DOM.
- **Parser-Blocking Resource:** Tài nguyên buộc HTML Parser phải dừng việc xây dựng DOM cho đến khi tài nguyên đó được tải về và thực thi xong ([web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner)).
- **Script-Blocked-by-CSSOM:** Hiện tượng trình duyệt không dám chạy đoạn `<script>` inline hoặc external nếu phía trên nó có một file CSS đang tải dở.

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner), khi HTML Parser gặp một classic `<script>` không có thuộc tính `async`, `defer` hoặc `type="module"`, nó phải tạm dừng phân tích tài liệu HTML vì trình duyệt không thể đoán trước liệu đoạn JavaScript đó có gọi `document.write()` hoặc sửa đổi trực tiếp cấu trúc cây DOM hay không.
:::

::: info Phân tích & Tổng hợp chuyên sâu
Cơ chế **chặn dây chuyền (CSS → JS → HTML)** là điều rất nhiều lập trình viên bỏ sót:
Giả sử trong `<head>` bạn viết:
```html
<link rel="stylesheet" href="/slow-theme.css" />
<script>
  const color = getComputedStyle(document.documentElement).color;
</script>
```
1. Trình duyệt gặp `slow-theme.css` → bắt đầu tải CSS (tốn 1.5 giây). HTML Parser vẫn đi tiếp.
2. HTML Parser gặp thẻ `<script>` ngay bên dưới.
3. Đoạn JS này có thể truy vấn style (như `getComputedStyle(document.documentElement)` — lưu ý `document.body` còn đang là `null` ở `<head>`!), và trình duyệt cũng không đọc trước nội dung bên trong script để đoán xem bạn có hỏi style hay không, nên **không được phép chạy bất kỳ classic script nào trước khi CSSOM hoàn tất**.
4. Thế là `<script>` phải chờ `slow-theme.css` tải xong → HTML Parser phải chờ `<script>` chạy xong → **Toàn bộ việc dựng DOM bị đóng băng 1.5 giây** chỉ vì một đoạn inline script nhỏ đặt ngay sau CSS!
:::

### 4. So sánh Render-Blocking vs. Parser-Blocking

| Tiêu chí | Render-Blocking (VD: `<link rel="stylesheet">`) | Parser-Blocking (VD: `<script src="...">` không `async`/`defer`) |
| :--- | :--- | :--- |
| **Có dừng HTML Parser dựng DOM không?** | Không (trừ khi gặp classic `<script>` phía sau) | **Có**, dừng hẳn việc dựng DOM tại vị trí thẻ `<script>` (riêng `async` không chặn lúc tải nhưng vẫn ngắt Parser lúc thực thi nếu tải xong trước khi parse hết HTML) |
| **Có dừng việc vẽ (Paint) lên màn hình không?** | **Có**, chờ CSSOM hoàn tất | **Có** với nội dung phía sau thẻ `<script>` (hoặc toàn trang nếu đặt trong `<head>`), và khóa khung hình trong lúc JS đang thực thi trên Main Thread |
| **Mức độ nguy hiểm** | Cao (chặn FCP/LCP) | **Rất cao** (chặn DOM, chặn tải tài nguyên phía sau nếu không có Preload Scanner, chặn Main Thread) |
| **Cách hóa giải chính** | Tách Critical CSS, dùng `media`, thu gọn CSS | Dùng `defer`, `async`, `type="module"`, hoặc đặt cuối `<body>` |

### 5. Ví dụ minh họa cụ thể

<DevToolsSim preset="ch1-parser-blocking" />
```html
<!-- ANTI-PATTERN: Đặt script đồng bộ nặng trong <head> -->
<head>
  <link rel="stylesheet" href="/styles.css" />
  <script src="/vendor-heavy.js"></script> <!-- Chặn HTML Parser & chờ CSSOM! -->
</head>
<body>
  <h1>Nội dung người dùng muốn đọc ngay</h1>
</body>
```
Trong ví dụ trên, người dùng sẽ nhìn thấy màn hình trắng tinh cho tới khi: `styles.css` tải & parse xong → `vendor-heavy.js` tải, parse, compile & chạy xong → lúc đó trình duyệt mới đọc tới thẻ `<h1>`.

### 6. Ứng dụng trong thực tế
- Kiểm tra các script bên thứ 3 (như script A/B testing, analytics, chat widget): nếu nhúng dạng `<script src="..."></script>` trong `<head>`, chỉ cần máy chủ bên thứ 3 phản hồi chậm 3 giây là toàn bộ website của bạn trắng xóa 3 giây.

### 7. Những lỗi thường gặp và Best Practices
- **Lỗi:** Viết các đoạn `<script>` inline nhỏ (ví dụ khởi tạo biến global hay đọc cookie) đặt *sau* `<link rel="stylesheet">` trong `<head>`.
- **Best Practice:** Nếu bắt buộc có inline script không cần đọc CSS, hãy đặt nó **trước** thẻ `<link rel="stylesheet">`; với mọi external script thông thường, hãy dùng `defer` hoặc `type="module"`.

### 8. Bài tập thực hành
Trong dự án `perf-lab`, thử đặt một file JS nặng (hoặc một vòng lặp `for` tốn 300ms) trong `<head>` không có `defer`, rồi chuyển sang có `defer`. Ghi nhận sự thay đổi của sự kiện `DOMContentLoaded` (vạch xanh dương) trong Chrome DevTools Network Tab.

### 9. Tài liệu tham khảo
- [Don't fight the browser preload scanner | web.dev](https://web.dev/articles/preload-scanner)
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
