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

Hãy bấm **`▶ Xem hoạt họa`** trên Simulator dưới đây để xem cách đọc cột `Priority`, `Protocol`, và chuỗi `Initiator`:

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
   - **Local Overrides (Sửa thử file của web live trên máy bạn):** Thay vì sửa trong Elements rồi bấm `F5` bị mất, Chrome lưu bản sửa vào ổ cứng máy bạn và dùng nó thay cho file từ server mỗi lần Reload (chỉ có tác dụng trên máy bạn, không ảnh hưởng website thật). Cực kỳ tiện để thử chèn `fetchpriority="high"` hay `preload` và đo số liệu chứng minh trước khi sửa code thật.
   - **Export HAR (Xuất nhật ký mạng thành 1 file `.har`):** Đóng gói toàn bộ danh sách request, Timing/TTFB, Waterfall và Headers thành một file `.har` để gửi cho Backend/đồng nghiệp; người nhận chỉ cần kéo thả file đó vào Network Tab là xem lại được y hệt.

   ::: details Cách thao tác từng bước: Local Overrides & Export HAR
   - **Cách bật & dùng Local Overrides:**
     1. Ở **Network Tab**, chuột phải vào file muốn thử sửa (VD: `index.html` hoặc `styles.css`) → chọn **Override content**.
     2. Lần đầu tiên, Chrome sẽ hỏi chọn một thư mục trống trên máy để lưu bản ghi đè → chọn thư mục và bấm **Allow**.
     3. Chrome tự mở file đó ở tab **Sources** → bạn sửa thử (VD thêm `fetchpriority="high"`), nhấn **`Ctrl + S`** lưu lại → **Reload** trang để đo hiệu quả thật. *(Thử xong nhớ vào **Sources → Overrides** bỏ tích **Enable Local Overrides** để web trở lại bình thường.)*
   - **Cách xuất & đọc file `.har`:**
     1. Trên thanh công cụ **Network Tab**, bấm biểu tượng mũi tên tải xuống (**Export HAR...**) để lưu thành file `.har`.
     2. Muốn mở lại (hoặc gửi đồng nghiệp xem): mở **Network Tab** và kéo thả thẳng file `.har` vào bảng request (hoặc bấm biểu tượng mũi tên tải lên **Import HAR...**).
   :::

<ConceptFigure src="/images/concepts/network-shift-hover-initiator.svg" alt="Giữ phím Shift và rê chuột trong Chrome DevTools Network Tab tô xanh lá file Initiator và tô đỏ các file phụ thuộc" caption="Minh họa Bước 2 — Giữ phím Shift + rê chuột lên styles.css: màu xanh lá chỉ file gọi ra nó (Initiator), màu đỏ chỉ các file phụ thuộc do nó kéo tải theo." />

<QuickCheck id="ch5_l2" />

::: details Góc nhìn thực tế: Cột Priority 2 dòng & Sanitized HAR
- **Hai dòng trong cột Priority:** Khi bật *Use big request rows*, cột `Priority` hiện 2 dòng: dòng dưới là **độ ưu tiên ban đầu** lúc gửi request, dòng trên là **độ ưu tiên sau khi nâng hạng** (VD: ảnh Hero thiếu `fetchpriority="high"` thường hiện `High / Low` vì ban đầu bị tải ở `Low`, sau khi tính Layout mới nâng lên `High`).
- **Bảo mật file `.har`:** Từ Chrome 130+, DevTools mặc định xuất **Sanitized HAR** (tự động lược bỏ `Cookie`, `Authorization`, `Set-Cookie`), nhưng hãy luôn kiểm tra kỹ trước khi chia sẻ công khai nếu bạn chọn xuất bản đầy đủ dữ liệu nhạy cảm.
:::

<ConceptFigure src="/images/concepts/network-big-rows-size-priority.svg" alt="Minh họa chế độ Use big request rows trong Chrome DevTools Network Tab cho cột Priority 2 dòng và cột Size 2 dòng" caption="Khi bật Use big request rows: cột Priority hiện mức ưu tiên cuối (trên) / ban đầu (dưới), còn cột Size hiện Transferred qua mạng (trên) / Resource sau giải nén (dưới)." />

::: tip Thu thập bằng chứng ngay trong DevTools trong 3 phút
Bạn có thể lấy đủ số liệu thuyết phục ngay tại chỗ: dùng **Block request domain** chặn thử chat widget rồi chụp hai biểu đồ Waterfall trước/sau để thấy `Load` rút ngắn 1.5s; giữ **`Shift` + rê chuột** lên ảnh Hero để chỉ ra nó đang bị `app.css` khởi tạo muộn (cột Priority hiện `High / Low`), rồi bật **Local Overrides** gắn thử `fetchpriority="high"` đo lại ngay lập tức.
:::

### Thực hành bộ lọc `larger-than:100k` & Soi cột `Priority` / `Protocol`
Dưới đây là kết quả khi bật cột `Priority` + `Protocol` (`h3` / `h2`) và gõ `larger-than:100k` vào ô Filter: toàn bộ 31 request nhỏ được lọc bỏ, lộ rõ 3 file `> 100 KB` kèm chuỗi Initiator (`custom-font.woff2` chạy `h2` và bị gọi muộn qua `styles.css:14`):

<DevToolsSim preset="lab-ch5-l2" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
Trên một trang web bất kỳ:
1. Bật cột `Priority` và `Protocol`.
2. Gõ `larger-than:100k` vào ô Filter.
3. Giữ `Shift` di chuột lên file font hoặc ảnh Hero để truy chuỗi Initiator.
4. Thử **Block request domain** của một script tracking và đo sự thay đổi của `Load`.
:::

*Network Tab cho thấy từng file tải nhanh hay chậm, nhưng nếu cần một bảng điểm tổng thể 0–100 kèm danh sách việc cần sửa trước tiên, ta sẽ dùng Lighthouse Tab ở Bài 5.3 — và xem cách tránh cú lệch số do Simulated Throttling.*

### Tài liệu tham khảo
- [Network panel: Analyze network load and resources | Chrome DevTools](https://developer.chrome.com/docs/devtools/network/overview)
