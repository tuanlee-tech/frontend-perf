---
title: "Bài 5.2: Network Tab (Bổ sung — Chẩn đoán chuyên sâu)"
description: "Bài 5.2: Network Tab (Bổ sung — Chẩn đoán chuyên sâu) — Chương 5: Công cụ tối ưu (DevTools)"
courseId: beginner
lessonId: ch5_l2
chapterTitle: "Chương 5: Công cụ tối ưu (DevTools)"
badges: ["DevTools", "Waterfall"]
readingTime: "4 phút"
---

# Bài 5.2: Network Tab (Bổ sung — Chẩn đoán chuyên sâu)

<div class="lesson-badges">
  <Badge type="info" text="DevTools" /> <Badge type="info" text="Waterfall" /> <Badge type="tip" text="~4 phút đọc" />
</div>

::: warning Chứng minh script Chat Widget làm web chậm trước khi xin phép gỡ bỏ
Trên **ShopFast**, một script bên thứ 3 (chat widget + tracking) bị nghi làm chậm thời điểm `Load` thêm 1.5 giây, còn ảnh Hero thì tụt xuống tải rất muộn dù đã đặt thẻ `<img>` trong HTML. Nhưng bạn không muốn tốn cả tiếng sửa code, build rồi deploy chỉ để lấy bằng chứng thuyết phục quản lý dự án.

*Làm sao ngay trong Chrome DevTools bạn vừa đo được mức cải thiện nếu bỏ script kia, vừa soi ra thủ phạm kéo ảnh Hero tải trễ?*
:::

### Vũ khí Điều tra Chuyên sâu trên DevTools Simulator

Hãy bấm **▶ Xem hoạt họa** trên Simulator dưới đây để xem cách đọc cột `Priority`, `Protocol`, và chuỗi `Initiator`:

<DevToolsSim preset="ch5-network-advanced" />

Theo [Chrome DevTools - Network panel overview](https://developer.chrome.com/docs/devtools/network/overview), đây là 5 kỹ năng nâng cấp bạn từ người dùng cơ bản thành người điều tra mạng thực thụ:

1. **Bật cột `Priority` và `Protocol`:** Chuột phải vào tiêu đề bảng request → tích chọn **`Priority`** và **`Protocol`**.
   - Xem ảnh Hero LCP đã lên `High` chưa (khi gắn `fetchpriority="high"`) hay đang bị tụt ở `Low`/`Medium`.
   - Xem server đã chạy `h2` (HTTP/2) hoặc `h3` (HTTP/3) chưa hay vẫn kẹt `http/1.1`.
2. **Đọc chuỗi `Initiator` bằng phím `Shift`:** Giữ phím **`Shift`** và rê chuột qua một request:
   - Request tô **màu xanh lá** = **người khởi tạo** (tải trước nó, VD: `index.html` → `app.css` → `hero.jpg`).
   - Request tô **màu đỏ** = **tài nguyên phụ thuộc** do nó gọi ra.
   → Nhìn phát ra ngay **Critical Request Chain** dài nhiều chặng cần cắt ngắn!
3. **Filter Box siêu tốc:**
   - `larger-than:200k` → Lọc các file nặng hơn 200KB.
   - `status-code:404` hoặc `status-code:301` → Bắt nhanh ảnh lỗi hay redirect lãng phí TTFB.
   - `-domain:google-analytics.com` → Ẩn bớt domain gây nhiễu.
   - `has-response-header:content-encoding` → Kiểm tra file nào đã bật nén.
4. **Block Network Requests (Chặn thử để đo tác động):** Chuột phải vào script nghi phạm → **Block request URL** (hoặc **Block request domain**) → Reload để đo ngay mức cải thiện thực tế mà chưa cần đụng 1 dòng code!
5. **Local Overrides & Export HAR:**
   - **Local Overrides:** Sửa trực tiếp HTML/CSS/JS của website live ngay trong DevTools (thử chèn `fetchpriority="high"` hoặc `preload`) và giữ nguyên sau khi Reload để chứng minh giả thuyết bằng số liệu thật.
   - **Export HAR:** Lưu toàn bộ trace mạng thành tệp `.har` làm bằng chứng báo cáo lỗi.

<QuickCheck id="ch5_l2" />

::: details Góc nhìn thực tế: Cột Priority 2 dòng & Sanitized HAR
- **Hai dòng trong cột Priority:** Khi bật *Use big request rows*, cột `Priority` hiện 2 dòng: dòng dưới là **độ ưu tiên ban đầu** lúc gửi request, dòng trên là **độ ưu tiên sau khi nâng hạng** (VD: ảnh Hero thiếu `fetchpriority="high"` thường hiện `High / Low` vì ban đầu bị tải ở `Low`, sau khi tính Layout mới nâng lên `High`).
- **Bảo mật file `.har`:** Từ Chrome 130+, DevTools mặc định xuất **Sanitized HAR** (tự động lược bỏ `Cookie`, `Authorization`, `Set-Cookie`), nhưng hãy luôn kiểm tra kỹ trước khi chia sẻ công khai nếu bạn chọn xuất bản đầy đủ dữ liệu nhạy cảm.
:::

::: tip Thu thập bằng chứng ngay trong DevTools trong 3 phút
Bạn có thể lấy đủ số liệu thuyết phục ngay tại chỗ: dùng **Block request domain** chặn thử chat widget rồi chụp hai biểu đồ Waterfall trước/sau để thấy `Load` rút ngắn 1.5s; giữ **`Shift` + rê chuột** lên ảnh Hero để chỉ ra nó đang bị `app.css` khởi tạo muộn (cột Priority hiện `High / Low`), rồi bật **Local Overrides** gắn thử `fetchpriority="high"` đo lại ngay lập tức.
:::

### Thực hành bộ lọc `larger-than:100k` & Soi cột `Priority` / `Protocol`
Dưới đây là kết quả khi bật cột `Priority` + `Protocol` (`h3` / `h2`) và gõ `larger-than:100k` vào ô Filter: toàn bộ 31 request nhỏ được lọc bỏ, lộ rõ 3 file `> 100 KB` kèm chuỗi Initiator (`custom-font.woff2` chạy `h2` và bị gọi muộn qua `styles.css:14`):

<DevToolsSim preset="lab-ch5-l2" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
Trên một trang web bất kỳ: (1) Bật cột `Priority` và `Protocol`; (2) Gõ `larger-than:100k` vào ô Filter; (3) Giữ `Shift` di chuột lên file font hoặc ảnh Hero để truy chuỗi Initiator; (4) Thử **Block request domain** của một script tracking và đo sự thay đổi của `Load`.
:::

*Network Tab cho thấy từng file tải nhanh hay chậm, nhưng nếu cần một bảng điểm tổng thể 0–100 kèm danh sách việc cần sửa trước tiên, ta sẽ dùng Lighthouse Tab ở Bài 5.3 — và xem cách tránh cú lệch số do Simulated Throttling.*

### Tài liệu tham khảo
- [Network panel: Analyze network load and resources | Chrome DevTools](https://developer.chrome.com/docs/devtools/network/overview)
