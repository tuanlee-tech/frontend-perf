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

### 1. Giới thiệu và mục tiêu bài học
Bài học cuối Chương 1 đóng vai trò "bản đồ tổng hợp", kết nối toàn bộ lý thuyết CRP với các kỹ thuật thực chiến bạn sẽ học ở Chương 2, 3, 4 và 5.

::: tip Mục tiêu sau bài học
- Nắm vững **3 biến số cốt lõi** để tối ưu Critical Rendering Path.
- Hiểu rõ mỗi kỹ thuật ở các chương sau tác động vào biến số nào.
:::

### 2. Mô hình 3 đòn bẩy tối ưu CRP
::: info Phân tích & Tổng hợp chuyên sâu
Để trình duyệt hiển thị pixel đầu tiên nhanh nhất có thể, mọi kỹ thuật tối ưu tải trang đều quy về việc tác động lên ít nhất 1 trong 3 biến số sau:

1. **Giảm số lượng Critical Resources (Tài nguyên nằm trên đường găng):**
   - Biến `<script>` đồng bộ thành `defer`/`async` và tách bớt JS/CSS không cần thiết bằng Code Splitting (Chương 2 & 3).
   - Dùng `loading="lazy"` cho ảnh nằm dưới màn hình để **giảm cạnh tranh băng thông mạng** cho các tài nguyên đường găng và ảnh LCP (lưu ý: ảnh không phải render-blocking trong CRP, nhưng vẫn tranh băng thông tải).
   - Đánh dấu CSS không áp dụng cho thiết bị hiện tại bằng `media="..."` (Chương 1).

2. **Giảm tổng số Critical Bytes (Dung lượng tải của đường găng):**
   - Tách gói mã nguồn (**Code Splitting**) để không tải mã của trang khác (Chương 2).
   - Xóa mã chết (**Tree Shaking**) và dọn CSS/JS thừa qua **Coverage Tab** (Chương 2 & 5).
   - Thu gọn và nén (**Minify + Brotli/Gzip**) (Chương 2).

3. **Rút ngắn Critical Path Length (Số vòng khứ hồi mạng — Round Trips):**
   - Thiết lập kết nối sớm tới domain quan trọng bằng `preconnect` / `dns-prefetch` (Chương 3).
   - Khai báo tài nguyên bị ẩn sâu bằng `preload` và tăng ưu tiên ảnh LCP bằng `fetchpriority="high"` (Chương 3).
   - Loại bỏ chuỗi tải nối tiếp (CSS `@import`, redirect nhiều bước, chuỗi JS → API → ảnh).
:::

### 3. Cầu nối sang các chương tiếp theo
- Sau khi màn hình đầu tiên đã hiện ra nhanh (FCP/LCP tốt), trình duyệt còn phải **phản hồi mượt mà khi người dùng tương tác** — đó là bài toán của **Chương 4 (Event Loop & Long Task)** nhằm tối ưu INP.
- Và để biết chính xác dự án của mình đang nghẽn ở đòn bẩy số 1, số 2, số 3 hay nghẽn ở Main Thread, bạn sẽ dùng bộ tứ công cụ ở **Chương 5 (Network, Lighthouse, Coverage, Performance)**.

### 4. Bài tập tổng hợp Chương 1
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

### 5. Tài liệu tham khảo
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
- [Optimize resource loading | web.dev](https://web.dev/learn/performance/optimize-resource-loading)
