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

::: warning Tình huống thực chiến: 3 dòng script nhỏ đóng băng cả trang ShopFast
*(Tiếp nối mạch ShopFast từ Bài 1.2)* — Sau khi gắn `media` cho file phụ, anh dev muốn đo xem màu nền mặc định của trang đang dùng gì nên chèn **3 dòng `<script>` inline** ngay bên dưới `<link rel="stylesheet" href="/slow-theme.css">` trong `<head>`. Trớ trêu thay: file JS không tốn 1KB mạng nào, nhưng trên Performance Tab toàn bộ việc đọc HTML xây DOM **đứng hình nguyên 1.5 giây**!

**Câu hỏi mở màn:** Tại sao 3 dòng JS viết sẵn ngay trong HTML (không hề tải qua mạng) lại làm HTML Parser đóng băng chờ tới 1.5 giây?

Sau bài này bạn sẽ làm chủ:
- Bản chất **Parser-Blocking Resource** của classic `<script>`.
- Cái bẫy dây chuyền nguy hiểm **CSS → JS → HTML** (*Script-Blocked-by-CSSOM*).
- So sánh rõ độ nguy hiểm giữa Render-Blocking và Parser-Blocking.
:::

### Cú sốc trên Performance Tab: Xem `<script>` đồng bộ bóp nghẹt HTML Parser

Hãy bấm **▶ Xem hoạt họa** để quan sát làn trên (script đồng bộ đóng băng Parser chờ CSSOM + JS) so với làn dưới (Parser chạy liền mạch):

<DevToolsSim preset="ch1-parser-blocking" />

Theo [web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner), **HTML Parser** là bộ đọc luồng HTML từ trên xuống để dựng cây DOM. Khi gặp một **classic `<script>`** (không có `async`, `defer`, hay `type="module"`), trình duyệt buộc phải **DỪNG HẲN HTML Parser lại** vì không thể đoán trước đoạn JS đó có gọi `document.write()` hay sửa cấu trúc DOM ngay lập tức hay không — đây chính là **Parser-Blocking Resource**.

Nhưng "cú lừa" đau nhất nằm ở **chặn dây chuyền `CSS → JS → HTML`**:

```html
<link rel="stylesheet" href="/slow-theme.css" />
<script>
  const color = getComputedStyle(document.documentElement).color;
</script>
```

1. Trình duyệt gặp `slow-theme.css` → bắt đầu tải CSS (tốn 1.5s). HTML Parser vẫn đi tiếp.
2. Parser chạm vào thẻ `<script>` ngay bên dưới.
3. Vì JS có quyền hỏi style (`getComputedStyle(document.documentElement)` — lưu ý `document.body` còn đang là `null` ở `<head>`!), và trình duyệt không quét trước xem bạn có hỏi style hay không, nên **trình duyệt CẤM mọi classic script chạy trước khi CSSOM phía trên hoàn tất**!
4. Hệ quả: `<script>` chờ `slow-theme.css` → HTML Parser chờ `<script>` → **toàn bộ quá trình dựng DOM đóng băng suốt 1.5 giây** chỉ vì 3 dòng inline script đứng sai chỗ!

<QuickCheck id="ch1_l3" />

### So sánh nhanh: Render-Blocking vs. Parser-Blocking

| Tiêu chí | Render-Blocking (VD: `<link rel="stylesheet">`) | Parser-Blocking (VD: `<script src="...">` không `async`/`defer`) |
| :--- | :--- | :--- |
| **Có dừng HTML Parser dựng DOM không?** | Không (trừ khi gặp classic `<script>` phía sau) | **Có**, dừng hẳn việc dựng DOM tại vị trí thẻ `<script>` (riêng `async` không chặn lúc tải nhưng vẫn ngắt Parser lúc thực thi nếu tải xong trước khi parse hết HTML) |
| **Có dừng việc vẽ (Paint) lên màn hình không?** | **Có**, chờ CSSOM hoàn tất | **Có** với nội dung phía sau thẻ `<script>` (hoặc toàn trang nếu đặt trong `<head>`), và khóa khung hình trong lúc JS đang thực thi trên Main Thread |
| **Mức độ nguy hiểm** | Cao (chặn FCP/LCP) | **Rất cao** (chặn DOM, chặn tải tài nguyên phía sau nếu không có Preload Scanner, chặn Main Thread) |
| **Cách hóa giải chính** | Tách Critical CSS, dùng `media`, thu gọn CSS | Dùng `defer`, `async`, `type="module"`, hoặc đặt cuối `<body>` |

### Ứng dụng & Lỗi hay gặp ngoài đời
- **Anti-pattern script bên thứ 3:** Nhúng widget chat, tracking hay A/B testing bằng `<script src="..."></script>` trần trong `<head>` — chỉ cần server đối tác sập hoặc chậm 3 giây là website của bạn trắng xóa đúng 3 giây!
```html
<!-- ANTI-PATTERN: Đặt script đồng bộ nặng trong <head> -->
<head>
  <link rel="stylesheet" href="/styles.css" />
  <script src="/vendor-heavy.js"></script> <!-- Chặn HTML Parser & chờ CSSOM! -->
</head>
```
- **Best Practice:** Nếu bắt buộc có inline script khởi tạo sớm *không đọc style*, hãy đặt nó **trước** `<link rel="stylesheet">`. Còn với mọi external script thông thường, hãy gắn `defer` hoặc `type="module"`.

::: tip Giải mã tình huống đầu bài
3 dòng inline script không tốn mạng nhưng lại đứng *ngay sau* `slow-theme.css`! Trình duyệt ép nó đóng băng chờ CSSOM dựng xong (1.5s) để đảm bảo đọc style chính xác, và trong lúc chờ đó HTML Parser cũng phải đứng yên theo (*Script-Blocked-by-CSSOM*). Đưa đoạn script đó lên trước CSS (nếu không cần style) hoặc dùng `defer` cho external script sẽ giải phóng ngay nút thắt này.
:::

### Thử tay ngay 2 phút
Trong dự án `perf-lab`, đặt 1 file JS nặng trong `<head>` không có `defer`, mở Network Tab ghi nhận vị trí vạch xanh dương (`DOMContentLoaded`); sau đó thêm `defer` và xem vạch đó nhảy về sớm hơn bao nhiêu mili-giây.

::: info Hé lộ bài tiếp theo
Khoan đã! Nếu `<script>` đồng bộ làm HTML Parser chính dừng hẳn ở dòng số 8... vậy bức ảnh Hero khổng lồ tận dòng số 45 chẳng lẽ phải ngồi chờ tới khi script chạy xong mới được gửi request đi tải sao? May thay, trong Chrome có một "trợ lý siêu tốc" bí mật chuyên chạy lén phía trước — nhưng lập trình viên lại hay vô tình tự tay bịt mắt nó! Hẹn gặp bạn ở **Bài 1.4: Preload Scanner**.
:::

### Tài liệu tham khảo
- [Don't fight the browser preload scanner | web.dev](https://web.dev/articles/preload-scanner)
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
