---
title: "Bài 5.2: Network Tab (Bổ sung — Chẩn đoán chuyên sâu)"
description: "Bài 5.2: Network Tab (Bổ sung — Chẩn đoán chuyên sâu) — Chương 5: Công cụ tối ưu (DevTools)"
courseId: beginner
lessonId: ch5_l2
chapterTitle: "Chương 5: Công cụ tối ưu (DevTools)"
badges: ["DevTools", "Waterfall"]
readingTime: "3 phút"
---

# Bài 5.2: Network Tab (Bổ sung — Chẩn đoán chuyên sâu)

<div class="lesson-badges">
  <Badge type="info" text="DevTools" /> <Badge type="info" text="Waterfall" /> <Badge type="tip" text="~3 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Ngoài việc xem bảng kích thước và tốc độ cơ bản, Network Tab còn chứa các tính năng nâng cao cực kỳ lợi hại giúp kỹ sư Frontend truy vết **chuỗi yêu cầu đường găng (Critical Request Chain)**, kiểm chứng **mức độ ưu tiên tải**, và thử nghiệm **giả lập chặn tài nguyên** mà không cần sửa code.

::: tip Mục tiêu sau bài học
- Biết bật và đọc các cột ẩn quan trọng: **Priority**, **Protocol** (`h2`, `h3`, `http/1.1`), và **Initiator**.
- Biết dùng **Request Blocking** và **Local Overrides** để kiểm chứng giả thuyết tối ưu ngay trên trang production.
- Biết dùng bộ lọc nâng cao (`larger-than:`, `-domain:`, `is:running`) và xuất file **HAR**.
:::

### 2. Các kỹ thuật nâng cao cần làm chủ

<DevToolsSim preset="ch5-network-advanced" />
::: info Nguồn tham khảo
Dựa trên [Chrome DevTools - Network panel overview](https://developer.chrome.com/docs/devtools/network/overview):
:::

1. **Bật cột `Priority` và `Protocol`:**
   Chuột phải vào thanh tiêu đề bảng request → tích chọn **Priority** và **Protocol**.
   - Kiểm tra xem ảnh Hero LCP có đang ở mức `High` (khi gắn `fetchpriority="high"`) hay bị tụt xuống `Low`/`Medium`.
   - Kiểm tra xem server đã chạy `h2` (HTTP/2) hoặc `h3` (HTTP/3) chưa thay vì `http/1.1`.
2. **Đọc cột `Initiator` (Truy vết nguyên nhân):**
   Giữ phím **`Shift`** và di chuột qua một request trong bảng:
   - Các request tô **màu xanh lá** là **người khởi tạo** (tải trước nó — ví dụ `index.html` khởi tạo `app.css`, `app.css` khởi tạo `hero.jpg`).
   - Các request tô **màu đỏ** là **các tài nguyên phụ thuộc** do request này sinh ra.
   → Đây là cách nhanh nhất để nhìn ra một **Critical Request Chain** dài nhiều bước cần cắt ngắn!
3. **Bộ lọc nhanh (Filter Box Syntax):**
   - `larger-than:200k` → Chỉ hiện các file nặng hơn 200KB.
   - `status-code:404` hoặc `status-code:301` → Tìm nhanh ảnh lỗi hoặc chuỗi redirect lãng phí TTFB.
   - `-domain:google-analytics.com` → Ẩn bớt request từ domain nhất định.
   - `has-response-header:content-encoding` → Kiểm tra các file đã bật nén.
4. **Block Network Requests (Chặn thử tài nguyên):**
   Chuột phải vào một script bên thứ 3 (VD: chat widget, analytics nặng) → chọn **Block request URL** (hoặc **Block request domain**) → tải lại trang để đo chính xác xem nếu bỏ/trì hoãn script đó thì trang nhanh lên bao nhiêu giây!
5. **Local Overrides & Export HAR:**
   - **Local Overrides:** Sửa trực tiếp file HTML/CSS/JS của website thật ngay trong DevTools (ví dụ thử thêm `<link rel="preload">` hoặc `fetchpriority="high"`) và giữ nguyên thay đổi sau khi Reload để kiểm chứng hiệu quả trước khi sửa vào repo.
   - **Export HAR:** Xuất toàn bộ log mạng thành file `.har` để gửi cho đồng đội hoặc lưu làm bằng chứng đối chiếu trước/sau tối ưu.

::: details Góc nhìn thực tế: Cột Priority 2 dòng & Sanitized HAR
- **Hai dòng trong cột Priority:** Khi bật *Use big request rows*, cột `Priority` hiện 2 dòng: dòng dưới là **độ ưu tiên ban đầu** lúc gửi request, dòng trên là **độ ưu tiên sau khi nâng hạng** (VD: ảnh Hero thiếu `fetchpriority="high"` thường hiện `High / Low` vì ban đầu bị tải ở `Low`, sau khi tính Layout mới nâng lên `High`).
- **Bảo mật file `.har`:** Từ Chrome 130+, DevTools mặc định xuất **Sanitized HAR** (tự động lược bỏ `Cookie`, `Authorization`, `Set-Cookie`), nhưng hãy luôn kiểm tra kỹ trước khi chia sẻ công khai nếu bạn chọn xuất bản đầy đủ dữ liệu nhạy cảm.
:::

### 3. Bài tập thực hành
Trên một trang web bất kỳ:
1. Bật 2 cột `Priority` và `Protocol`.
2. Gõ `larger-than:100k` vào ô Filter để tìm mọi tài nguyên trên 100KB.
3. Giữ phím `Shift` di chuột vào 1 file Web Font hoặc ảnh Hero để vẽ ra chuỗi Initiator (file nào đã gọi file nào).
4. Thử **Block request domain** của một script quảng cáo/tracking và so sánh tổng thời gian `Load` trước và sau khi chặn.

### 4. Tài liệu tham khảo
- [Network panel: Analyze network load and resources | Chrome DevTools](https://developer.chrome.com/docs/devtools/network/overview)
