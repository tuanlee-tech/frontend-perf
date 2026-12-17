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

::: warning File API chỉ nặng 12 KB nhưng bắt người dùng chờ gần 1.5 giây
Khách phàn nàn trang **ShopFast** quay vòng tròn cả 2 giây trước khi hiện sản phẩm. Đội Frontend định lao vào cắt bớt bundle JS, nhưng khi mở **Network Tab** lên đo với `Slow 4G + Disable cache` thì lộ ra một sự thật khác: file `shopfast-api/products` chỉ nặng vỏn vẹn `12 KB` mà thanh **màu xanh lá (Waiting / TTFB)** kéo dài tới `1.4 giây`, còn file `app.js` ở cột Size lại ghi `251 kB / 250 kB`.

*Nhìn vào hai con số `Waiting 1.4s` và `251 kB / 250 kB`, đâu là việc của Backend và đâu là việc của Frontend?*
:::

### "Kính hiển vi mạng" trên DevTools Simulator & Quy trình đọc 5 bước

Hãy bấm **`▶ Xem hoạt họa`** để quan sát từng thanh màu Waterfall và hai vạch mốc thời gian trên Simulator:

<DevToolsSim preset="ch5-network-basic" />

Theo [Chrome DevTools - Network panel overview](https://developer.chrome.com/docs/devtools/network/overview), quy trình đọc một lần tải trang trong **Network Tab** gồm 5 bước cực gọn:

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
5. **Soi nhanh chuỗi phụ thuộc (`Critical Request Chain`) bằng phím `Shift`:** Giữ phím **`Shift`** và rê chuột lên một request bất kỳ trong danh sách:
   - Các dòng tô **màu xanh lá** là **Initiator** (file cấp trên đã khởi tạo/gọi ra request đó).
   - Các dòng tô **màu đỏ** là **Dependencies** (các file cấp dưới bị request đó kéo tải theo).
   - Đây là cách nhanh nhất để nhìn ra chuỗi tải nối đuôi (VD: `index.html` → `styles.css` → `inter-var.woff2` + `hero-banner.webp`) đang kéo chậm LCP.

<ConceptFigure src="/images/concepts/network-shift-hover-initiator.svg" alt="Giữ phím Shift và rê chuột trong Chrome DevTools Network Tab tô xanh lá file Initiator và tô đỏ các file phụ thuộc" caption="Giữ phím Shift + rê chuột lên styles.css: DevTools lập tức tô xanh lá file gọi ra nó (index.html) và tô đỏ các file phụ thuộc do nó kéo theo (inter-var.woff2, hero-banner.webp)." />

<QuickCheck id="ch5_l1" />

### Lỗi thường gặp & Giải mã ca ShopFast

- **Lỗi hay mắc:** Quên tích `Disable cache`, thấy cột Size hiện `(memory cache)` / `(disk cache)` rồi tưởng web tải mất 20ms trên mạng khách mới!
- **Best Practice:** Luôn kiểm tra cả **Cold Cache** (tích `Disable cache`) lẫn **Warm Cache** (bỏ tích để kiểm chứng chiến lược `Cache-Control` có hoạt động đúng không).

::: tip Đọc vị hai manh mối trên ShopFast
Hai con số đó tách bạch rõ hai đầu việc:
1. Request API có thanh **Waiting (TTFB)** dài `1.4s` là nút thắt Backend/Database/thiếu CDN cache — cắt JS ở client không cứu được khúc này.
2. File `app.js` hiện `251 kB / 250 kB` cho thấy server **chưa bật nén Brotli/Gzip**, khiến phần truyền qua mạng còn cộng thêm ~1KB HTTP headers.
:::

### Thực hành kiểm toán Network Tab trên một trang bán hàng mẫu
Kết quả đo thực tế khi bật `Disable cache` + `Slow 4G` trên một trang sản phẩm mẫu: tổng cộng **398 KB transferred / 628 KB resources**, trong đó `app.js` đã bật nén `content-encoding: br` (`64 KB / 245 KB`), còn `promo-banner.js` đang gửi thô không nén (`251 KB / 250 KB`):

<DevToolsSim preset="lab-ch5-l1" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
Mở 1 website bán hàng bất kỳ → **Network Tab** → bật `Disable cache` + `Slow 4G` → Reload rồi ghi lại:
1. Tổng số request.
2. Tổng `Transferred` vs `Resource` size.
3. 3 tài nguyên nặng nhất xem chúng đã có `Content-Encoding: br` hoặc `gzip` chưa.
:::

*Bảng Network mặc định chỉ mới cho bạn xem tốc độ từng request riêng lẻ — muốn nhìn ra chuỗi phụ thuộc kéo nhau chậm lây hay thử chặn một script bên thứ 3 mà không sửa code repo, ta cần mở khóa các cột ẩn ở Bài 5.2.*

### Tài liệu tham khảo
- [Network panel: Analyze network load and resources | Chrome DevTools](https://developer.chrome.com/docs/devtools/network/overview)
