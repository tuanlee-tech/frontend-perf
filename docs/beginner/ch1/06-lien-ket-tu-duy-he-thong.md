---
title: "Bài 1.6: Liên kết việc Tối ưu — Tư duy hệ thống cho toàn khóa học"
description: "Bài 1.6: Liên kết việc Tối ưu — Tư duy hệ thống cho toàn khóa học — Chương 1: Gốc rễ tối ưu"
courseId: beginner
lessonId: ch1_l6
chapterTitle: "Chương 1: Gốc rễ tối ưu"
badges: ["Tư duy hệ thống", "CRP"]
readingTime: "3 phút"
---

# Bài 1.6: Liên kết việc Tối ưu — Tư duy hệ thống cho toàn khóa học

<div class="lesson-badges">
  <Badge type="info" text="Tư duy hệ thống" /> <Badge type="info" text="CRP" /> <Badge type="tip" text="~3 phút đọc" />
</div>

::: warning Tình huống thực chiến: "Em đã nén hết ảnh rồi mà FCP vẫn 3.5 giây!"
Một bạn mới học tối ưu dành cả buổi chiều nén 12 bức ảnh sản phẩm từ 4MB xuống còn 400KB, hí hửng bấm đo lại thì... **FCP vẫn đứng im ở mốc 3.5 giây**, màn hình vẫn trắng xóa ban đầu! Soi lại phần `<head>` mới ngã ngửa: vẫn còn sừng sững 1 file CSS 250KB và 2 file JS 600KB đồng bộ chắn ngay cửa ngõ CRP.

**Câu hỏi mở màn:** Khi trang web chậm, tại sao nén ảnh trước nhiều khi không hề nhúc nhích được FCP, và có mô hình tổng quát nào giúp bạn biết chính xác phải đánh vào đâu?

Sau bài này bạn sẽ làm chủ:
- **Mô hình 3 đòn bẩy CRP** kết nối toàn bộ kiến thức Chương 1 sang Chương 2, 3, 4 và 5.
- Thứ tự ưu tiên chuẩn kỹ sư khi gặp một trang web có quá nhiều nút thắt.
:::

### Mô hình 3 Đòn bẩy Tối ưu CRP — Bản đồ của Toàn khóa

Để trình duyệt vẽ được pixel đầu tiên lên màn hình nhanh nhất có thể, mọi kỹ thuật tối ưu tải trang ở các chương sau đều quy về việc tác động lên ít nhất **1 trong 3 biến số** dưới đây:

1. **Đòn bẩy 1 — Giảm số lượng Critical Resources (Cắt bớt chốt chặn trên đường găng):**
   - Biến `<script>` đồng bộ thành `defer`/`async` và tách mã không cần thiết bằng Code Splitting (Chương 2 & 3).
   - Gắn `media="..."` cho CSS không áp dụng trên thiết bị hiện tại (Bài 1.2).
   - Dùng `loading="lazy"` cho ảnh ngoài màn hình để **giảm tranh chấp băng thông mạng** cho đường găng và ảnh LCP (lưu ý: ảnh thông thường không phải render-blocking trong CRP, nhưng vẫn giành băng thông).
2. **Đòn bẩy 2 — Giảm tổng Critical Bytes (Làm gọn từng tài nguyên bắt buộc):**
   - Tách gói mã nguồn (**Code Splitting**) để trang chủ không gánh code trang khác (Chương 2).
   - Loại bỏ mã chết (**Tree Shaking**) và dọn CSS/JS dư thừa bằng **Coverage Tab** (Chương 2 & 5).
   - Thu gọn và nén (**Minify + Brotli/Gzip**) (Chương 2).
3. **Đòn bẩy 3 — Rút ngắn Critical Path Length (Giảm số vòng khứ hồi mạng — RTT):**
   - Kết nối sớm tới domain thiết yếu bằng `preconnect` / `dns-prefetch` (Chương 3).
   - Khai báo tài nguyên bị ẩn sâu bằng `preload` và ưu tiên ảnh LCP bằng `fetchpriority="high"` (Chương 3).
   - Cắt bỏ chuỗi tải nối tiếp (CSS `@import`, redirect nhiều chặng, JS → API → mới tải ảnh).

<QuickCheck id="ch1_l6" />

### Cầu nối sang các chương tiếp theo
- Sau khi màn hình hiện ra sớm nhờ 3 đòn bẩy trên (FCP/LCP xanh), trình duyệt còn phải **phản hồi mượt mỗi khi người dùng bấm nút** — đó là nhiệm vụ của **Chương 4 (Event Loop & Long Task)** nhằm tối ưu INP.
- Và để không bao giờ phải đoán mò xem web đang tắc ở Đòn bẩy 1, 2, 3 hay ở Main Thread, bạn sẽ làm chủ bộ tứ **Chrome DevTools** ở **Chương 5 (Network, Lighthouse, Coverage, Performance)**.

::: tip Giải mã tình huống đầu bài
Ảnh nằm cuối trang chỉ tranh băng thông sau này chứ không nằm trên cổng chặn Paint của CRP. Với trang web đang FCP 3.5s, nút thắt nằm ở Đòn bẩy 1 và 2 (`CSSOM 250KB` + `JS đồng bộ 600KB` chặn ngay ở `<head>`). Giải phóng 2 chốt chặn đó trước rồi mới nén ảnh sẽ giúp FCP & LCP cùng rơi thẳng đứng!
:::

### Bài tập tổng hợp Chương 1
Phân tích đoạn HTML sau và chỉ ra **ít nhất 5 vấn đề về CRP / Blocking Resources**, sau đó viết lại bản tối ưu:
```html
<!DOCTYPE html>
<html>
<head>
  <link rel="stylesheet" href="/all-styles.css" />
  <link rel="stylesheet" href="/print.css" />
  <script src="/analytics.js"></script>
  <script src="/app-bundle.js"></script>
</head>
<body>
  <div class="hero" style="background-image: url('/hero.jpg')">
    <h1>Chào mừng đến cửa hàng</h1>
  </div>
</body>
</html>
```
👉 [Xem gợi ý & lời giải chi tiết Bài tập Chương 1 tại trang Thực hành & Capstone](/beginner/practice#bai-tap-chuong-1)

::: info Hé lộ bài tiếp theo
Chúc mừng bạn đã đi trọn Chương 1! Nhưng giờ bước sang Chương 2, có một sự thật phũ phàng khiến nhiều dev giật mình: cũng nặng đúng **200 KB**, tại sao một file **JavaScript** lại khiến điện thoại tầm trung thở dốc hơn gấp nhiều lần một bức **ảnh WebP**? Hẹn gặp bạn ở **Bài 2.1**!
:::

### Tài liệu tham khảo
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
- [Optimize resource loading | web.dev](https://web.dev/learn/performance/optimize-resource-loading)
