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

::: warning "Nén hết 12 bức ảnh rồi mà FCP vẫn đứng im ở 3.5 giây!"
Một lập trình viên dành cả buổi chiều nén 12 bức ảnh sản phẩm từ 4MB xuống còn 400KB, kỳ vọng điểm tốc độ sẽ tăng vọt. Nhưng khi đo lại, **FCP vẫn đứng yên ở mốc 3.5 giây**, màn hình ban đầu vẫn trắng xóa. Soi kỹ lại phần `<head>` mới thấy vẫn còn nguyên một file CSS 250KB và hai file JS 600KB đồng bộ chắn ngay cửa ngõ.

*Vì sao nén ảnh trước nhiều khi không hề nhúc nhích được FCP, và nên xếp thứ tự xử lý thế nào khi trang có quá nhiều điểm chậm?*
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

```mermaid
flowchart LR
  CRP["Critical Rendering Path (FCP / LCP)"]
  L1["Đòn bẩy 1: Giảm tài nguyên chặn\n(defer, media, lazy ảnh dưới)"]
  L2["Đòn bẩy 2: Giảm dung lượng byte\n(Code Split, Tree Shake, Brotli)"]
  L3["Đòn bẩy 3: Giảm vòng mạng RTT\n(Preconnect, Preload, bỏ @import)"]
  MT["Main Thread dưới 50ms\n(Event Loop & Yielding → INP)"]

  CRP --> L1 --> C3["Chương 3: Tối ưu tải Resource"]
  CRP --> L2 --> C2["Chương 2: Tối ưu dung lượng"]
  CRP --> L3 --> C3
  CRP --> MT --> C4["Chương 4: Runtime & INP"]
```

<QuickCheck id="ch1_l6" />

### Cầu nối sang các chương tiếp theo
- Sau khi màn hình hiện ra sớm nhờ 3 đòn bẩy trên (FCP/LCP xanh), trình duyệt còn phải **phản hồi mượt mỗi khi người dùng bấm nút** — đó là nhiệm vụ của **Chương 4 (Event Loop & Long Task)** nhằm tối ưu INP.
- Và để không bao giờ phải đoán mò xem web đang tắc ở Đòn bẩy 1, 2, 3 hay ở Main Thread, bạn sẽ làm chủ bộ tứ **Chrome DevTools** ở **Chương 5 (Network, Lighthouse, Coverage, Performance)**.

::: tip Vì sao nén 12 bức ảnh vẫn chưa cứu được FCP 3.5s?
Ảnh nằm dưới trang chỉ tranh băng thông sau này chứ không giữ cổng chặn Paint của CRP. Với trang đang FCP 3.5s, nút thắt nằm ngay ở Đòn bẩy 1 và 2 (`CSSOM 250KB` + `JS đồng bộ 600KB` đặt trong `<head>`). Giải phóng hai chốt chặn đó trước rồi mới nén ảnh sẽ kéo cả FCP lẫn LCP rơi thẳng đứng.
:::

### Bài tập tổng hợp Chương 1 (Phân tích & Lời giải mẫu)
Xét đoạn HTML bị nghẽn CRP dưới đây:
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

**5 nút thắt đã được chỉ ra & xử lý triệt để:**
1. **`print.css` thiếu `media="print"`** → chặn Render vô ích trên màn hình.
2. **`analytics.js` đồng bộ trong `<head>`** → chặn HTML Parser dù không cần cho giao diện.
3. **`app-bundle.js` không có `defer`** → vừa chặn Parser, vừa bị CSSOM chặn thực thi dây chuyền.
4. **Ảnh Hero nằm trong `background-image` inline** → che mắt Preload Scanner, tải trễ.
5. **Thiếu `width`/`height` và `fetchpriority="high"`** cho ảnh LCP → dễ dính CLS và tải ưu tiên thấp.

::: code-group
```html [❌ Trước tối ưu]
<head>
  <link rel="stylesheet" href="/all-styles.css" />
  <link rel="stylesheet" href="/print.css" /> <!-- [!code --] -->
  <script src="/analytics.js"></script> <!-- [!code --] -->
  <script src="/app-bundle.js"></script> <!-- [!code --] -->
</head>
<body>
  <div class="hero" style="background-image: url('/hero.jpg')"> <!-- [!code --] -->
    <h1>Chào mừng đến cửa hàng</h1>
  </div>
</body>
```

```html [✅ Sau tối ưu]
<head>
  <link rel="stylesheet" href="/all-styles.css" />
  <link rel="stylesheet" href="/print.css" media="print" /> <!-- [!code ++] -->
  <script defer src="/app-bundle.js"></script> <!-- [!code ++] -->
  <script async src="/analytics.js"></script> <!-- [!code ++] -->
</head>
<body>
  <section class="hero">
    <img src="/hero.webp" width="1200" height="600" alt="Banner cửa hàng" fetchpriority="high" /> <!-- [!code ++] -->
    <h1>Chào mừng đến cửa hàng</h1>
  </section>
</body>
```
:::

::: details Muốn tự làm lại để đối chiếu chi tiết?
Bạn có thể tự tìm đủ 5 vấn đề trên rồi đối chiếu lại với [bản giải thích đầy đủ Bài tập Chương 1 tại trang Thực hành & Capstone](/beginner/practice#bai-tap-chuong-1).
:::

*Xong Chương 1 về đường găng hiển thị, sang Chương 2 có một sự thật khá bất ngờ về dung lượng tải: cũng nặng đúng 200 KB qua mạng, vì sao một file JavaScript lại khiến điện thoại tầm trung thở dốc hơn hẳn một bức ảnh WebP? Ta sẽ giải mã ngay ở Bài 2.1.*

### Tài liệu tham khảo
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
- [Optimize resource loading | web.dev](https://web.dev/learn/performance/optimize-resource-loading)
