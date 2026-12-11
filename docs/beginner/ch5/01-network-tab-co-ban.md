---
title: "Bài 5.1: Network Tab (Cơ bản & Đọc Waterfall)"
description: "Bài 5.1: Network Tab (Cơ bản & Đọc Waterfall) — Chương 5: Công cụ tối ưu (DevTools)"
courseId: beginner
lessonId: ch5_l1
chapterTitle: "Chương 5: Công cụ tối ưu (DevTools)"
badges: ["DevTools", "Network Tab"]
readingTime: "4 phút"
---

# Bài 5.1: Network Tab (Cơ bản & Đọc Waterfall)

<div class="lesson-badges">
  <Badge type="info" text="DevTools" /> <Badge type="info" text="Network Tab" /> <Badge type="tip" text="~4 phút đọc" />
</div>

::: warning Tình huống thực chiến: "Trang web mở rất chậm, chắc do file JS nặng — nhưng sự thật không phải vậy!"
*(Mở màn chuỗi điều tra DevTools trên ShopFast)* — Khách phàn nàn trang **ShopFast** quay vòng tròn cả 2 giây trước khi hiện chữ. Cả team Frontend lao vào đòi cắt giảm dung lượng JS, nhưng khi bạn mở **Network Tab** lên bấm `Slow 4G + Disable cache` thì thấy file `shopfast-api/products` chỉ nặng có `12 KB` mà thanh **màu xanh lá (Waiting / TTFB)** của nó kéo dài tới `1.4 giây`! Còn file `app.js` ghi `251 kB / 250 kB`.

**Câu hỏi mở màn:** Nhìn vào 2 manh mối (`Waiting 1.4s` và Size `251 kB / 250 kB`), đâu là nút thắt Backend, đâu là nút thắt Frontend?

Sau bài này bạn sẽ làm chủ:
- Thiết lập đo mạng chuẩn trong Network Tab (`Disable cache`, `Throttling`, Cold vs Warm cache).
- Đọc hiểu **Summary Bar**, **Transferred vs. Resource Size**, **vạch xanh dương / vạch đỏ** trên **Waterfall**.
- Giải phẫu **6 pha trong sub-tab Timing** để chỉ mặt đúng thủ phạm (Frontend vs Backend vs Mạng).
:::

### "Kính hiển vi mạng" trên DevTools Simulator & Quy trình đọc 4 bước

Hãy bấm **▶ Xem hoạt họa** để quan sát từng thanh màu Waterfall và hai vạch mốc thời gian trên Simulator:

<DevToolsSim preset="ch5-network-basic" />

Theo [Chrome DevTools - Network panel overview](https://developer.chrome.com/docs/devtools/network/overview), quy trình đọc một lần tải trang trong **Network Tab** chỉ gồm 4 bước cực gọn:

1. **Thiết lập chuẩn:** Tích **`Disable cache`** (mô phỏng khách vào lần đầu — Cold Cache), chọn Throttling (`Slow 4G` hoặc `Fast 4G`), rồi Reload (`Ctrl+R` / `Cmd+R`). *(Khi cần kiểm tra khách quay lại — Warm Cache — mới bỏ tích `Disable cache`).*
2. **Đọc Summary Bar (thanh dưới cùng):** Xem tổng số request, tổng `kB transferred`, tổng `MB resources`, `Finish`, `DOMContentLoaded` (**đường dọc xanh dương** — parse xong HTML & chạy xong script `defer`) và `Load` (**đường dọc đỏ** — toàn bộ ảnh, CSS, iframe ban đầu đã tải xong).
3. **Sắp xếp theo cột `Size` và `Time`:** Bắt ngay 3 "cá mập" nặng nhất hoặc chậm nhất. Lưu ý cột Size khi bật *Big request rows*: dòng trên là **Transferred** (payload sau nén + HTTP response headers thực gửi qua mạng), dòng dưới là **Resource** (dung lượng gốc sau giải nén).
   - Thấy **`251 kB / 250 kB`** → File **CHƯA ĐƯỢC NÉN** Gzip/Brotli (Transferred còn nhỉnh hơn Resource một chút vì cộng thêm HTTP headers!).
   - Thấy **`62 kB / 250 kB`** → Đã bật nén chuẩn (tiết kiệm ~75%). Kiểm tra thêm Response Headers xem có `content-encoding: br` (hoặc `gzip`) và `cache-control: public, max-age=31536000, immutable` chưa.
4. **Mổ xẻ 6 giai đoạn trong sub-tab `Timing`:**
   - **Queueing / Stalled:** Đứng xếp hàng chờ vì giới hạn kết nối (HTTP/1.1 tối đa 6 kết nối/domain) hoặc nhường tài nguyên ưu tiên cao hơn.
   - **DNS Lookup:** Phân giải tên miền → *Chữa:* `dns-prefetch` / `preconnect` (Bài 3.4).
   - **Initial connection (TCP):** Bắt tay TCP 3 bước → *Chữa:* `preconnect`, HTTP/2–3, giảm domain lẻ.
   - **SSL / TLS:** Đàm phán chứng chỉ HTTPS → *Chữa:* `preconnect`, TLS 1.3 & HTTP/3.
   - **Waiting for server response (TTFB — màu xanh lá):** Chờ máy chủ xử lý và trả byte đầu tiên → *Chữa:* **CDN, server cache, tối ưu DB query, giảm redirect**.
   - **Content Download (màu xanh dương):** Tải thân dữ liệu → *Chữa:* **Code Splitting, Tree Shaking, Minify, Brotli/Gzip, nén ảnh WebP/AVIF** (Chương 2).

<QuickCheck id="ch5_l1" />

### Lỗi thường gặp & Giải mã ca ShopFast

- **Lỗi hay mắc:** Quên tích `Disable cache`, thấy cột Size hiện `(memory cache)` / `(disk cache)` rồi tưởng web tải mất 20ms trên mạng khách mới!
- **Best Practice:** Luôn kiểm tra cả **Cold Cache** (tích `Disable cache`) lẫn **Warm Cache** (bỏ tích để kiểm chứng chiến lược `Cache-Control` có hoạt động đúng không).

::: tip Giải mã tình huống đầu bài
Hai manh mối trên ShopFast chỉ rõ 2 việc tách bạch: (1) Request API có thanh **Waiting (TTFB)** dài `1.4s` là nút thắt Backend/Database/Thiếu CDN cache — cắt JS ở client không cứu được khúc này; (2) File `app.js` hiện `251 kB / 250 kB` tố cáo server **chưa bật nén Brotli/Gzip** và Transferred còn gánh thêm ~1KB HTTP headers!
:::

### Thử tay ngay 2 phút
Mở 1 website bán hàng bất kỳ → Network Tab → bật `Disable cache` + `Slow 4G` → Reload → ghi lại: (1) Tổng số request, (2) Tổng `Transferred` vs `Resource` size, (3) 3 tài nguyên nặng nhất xem chúng đã có `Content-Encoding: br` hoặc `gzip` chưa.

::: info Hé lộ bài tiếp theo
Bạn vừa biết đọc bảng Network mặc định — nhưng kho báu thật sự lại nằm ở những **cột đang bị ẩn** và khả năng **"sửa nóng code live ngay trên web thật mà không đụng repo"**! Sang **Bài 5.2**, hãy học cách nhấn giữ phím `Shift` soi Critical Request Chain và chặn thử script đối tác chỉ trong 3 giây!
:::

### Tài liệu tham khảo
- [Network panel: Analyze network load and resources | Chrome DevTools](https://developer.chrome.com/docs/devtools/network/overview)
