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

::: warning Tình huống thực chiến: "Sếp muốn chứng minh script Chat Widget làm web chậm trước khi cho gỡ bỏ!"
*(Tiếp nối mạch ShopFast từ Bài 5.1)* — Trên **ShopFast**, một script bên thứ 3 (chat widget + tracking) bị nghi làm chậm trang `Load` thêm 1.5 giây, còn ảnh Hero thì bị đẩy xuống tận gần cuối dù đã đặt thẻ `<img>` trong HTML. Nhưng bạn **không muốn tốn 1 tiếng sửa code, build rồi deploy** chỉ để chứng minh giả thuyết với sếp!

**Câu hỏi mở màn:** Làm sao ngay trong Chrome DevTools bạn vừa chứng minh được *"chặn script kia đi trang nhanh hơn bao nhiêu giây"*, vừa soi ra ai đang gọi dây chuyền khiến ảnh Hero bị tải trễ?

Sau bài này bạn sẽ làm chủ:
- Mở khóa các cột ẩn quyền lực: **`Priority`**, **`Protocol`** (`h2`, `h3`, `http/1.1`) và **`Initiator`** (tô màu Xanh/Đỏ với phím `Shift`).
- Vũ khí thử nghiệm không cần sửa code repo: **`Block request URL/domain`** và **`Local Overrides`**.
- Cú pháp lọc nhanh (**Filter Box**) và xuất file **Sanitized `.har`** gửi đồng đội.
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

::: tip Giải mã tình huống đầu bài
Để thuyết phục sếp ngay tại chỗ: (1) Dùng **Block request domain** chặn thử chat widget và chụp 2 ảnh Waterfall trước/sau cho sếp xem thời gian `Load` giảm ngay 1.5s; (2) Dùng **Shift + Hover** vào ảnh Hero để chỉ ra nó đang bị `app.css` khởi tạo muộn (cột Priority hiện `High / Low`), rồi bật **Local Overrides** gắn thử `fetchpriority="high"` hoặc chuyển sang thẻ `<img>` đo lại ngay lập tức!
:::

### Thử tay ngay 2 phút
Trên một trang web bất kỳ: (1) Bật cột `Priority` và `Protocol`; (2) Gõ `larger-than:100k` vào ô Filter; (3) Giữ `Shift` di chuột lên file font hoặc ảnh Hero để truy chuỗi Initiator; (4) Thử **Block request domain** của một script tracking và đo sự thay đổi của `Load`.

::: info Hé lộ bài tiếp theo
Network Tab đã rõ mười mươi, nhưng nếu sếp hoặc PM hỏi: *"Tóm lại cả trang được bao nhiêu điểm trên 100? Ngoài tốc độ còn lỗi Accessibility hay SEO gì không?"* — ta cần chiếc máy chấm điểm tổng thể **Lighthouse Tab** ở **Bài 5.3** (và biết cách tránh cú lừa của **Simulated Throttling**!).
:::

### Tài liệu tham khảo
- [Network panel: Analyze network load and resources | Chrome DevTools](https://developer.chrome.com/docs/devtools/network/overview)
