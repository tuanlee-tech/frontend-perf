---
title: "Bài 5.4: Coverage Tab"
description: "Bài 5.4: Coverage Tab — Chương 5: Công cụ tối ưu (DevTools)"
courseId: beginner
lessonId: ch5_l4
chapterTitle: "Chương 5: Công cụ tối ưu (DevTools)"
badges: ["Coverage Tab", "Unused Code"]
readingTime: "4 phút"
---

# Bài 5.4: Coverage Tab

<div class="lesson-badges">
  <Badge type="info" text="Coverage Tab" /> <Badge type="info" text="Unused Code" /> <Badge type="tip" text="~4 phút đọc" />
</div>

::: warning Xóa phần code "màu xám" mà Coverage Tab báo thừa, web bỗng... chết nút Thanh Toán
Thấy Lighthouse cảnh báo `main.js` thừa nhiều mã chưa dùng, một lập trình viên mở tab **Coverage**, thấy cả đoạn code dài bị đánh dấu **màu xám**, liền xóa thẳng tay khỏi repo rồi đưa lên staging. Kết quả là Trang chủ mở bình thường, nhưng hễ khách bấm nút **"Mở Giỏ hàng"** hoặc **"Áp mã giảm giá"** thì trang báo lỗi chết đứng.

*Vì sao code quan trọng của Giỏ hàng lại bị Coverage Tab tô xám — và phải đọc màu xanh/xám thế nào để không xóa nhầm?*
:::

### Mở "Máy X-Quang Mã Thừa" trên DevTools Simulator

Hãy bấm **`▶ Xem hoạt họa`** để xem cách Coverage Tab đánh dấu từng byte chưa chạy và chỉ thẳng xuống từng dòng trong **Sources Panel**:

<DevToolsSim preset="ch5-coverage" />

Theo [Chrome DevTools - Coverage](https://developer.chrome.com/docs/devtools/coverage), quy trình soi mã thừa chỉ mất 1 phút:
1. Mở DevTools → `Ctrl+Shift+P` (hoặc `Cmd+Shift+P`) → gõ `coverage` → chọn **Show Coverage**.
2. Bấm **Start instrumenting coverage and reload page** (mũi tên xoay tròn).
3. Đọc bảng kết quả (`URL`, `Type`, `Total Bytes`, `Unused Bytes`, thanh trực quan **Usage Visualization** — **màu xám** là số byte *chưa dùng*, **màu xanh lục** là số byte *đã dùng*). *Lưu ý:* Lighthouse gắn cờ mọi file JS có **trên 20 KiB** mã chưa dùng tính theo **kích thước truyền tải sau nén** ([Chrome for Developers](https://developer.chrome.com/docs/lighthouse/performance/unused-javascript)), còn cột `Unused Bytes` trong Coverage Tab hiển thị **dung lượng thô chưa nén**.
4. **Cực kỳ quan trọng — Tương tác với trang:** Trước khi kết luận, hãy bấm mở Menu, Tab, Modal, Giỏ hàng, cuộn xuống... để xem phần code nào bật xanh lên khi dùng.
5. **Click vào file có tỷ lệ Unused cao:** DevTools mở thẳng file trong tab **Sources** (bấm nút `{ }` *Pretty-print* ở góc dưới nếu file đã minify) với 2 màu vạch ở lề trái rõ ràng:
   - **Vạch xanh lá/xanh dương:** Dòng mã **ĐÃ chạy / ĐÃ áp dụng**.
   - **Vạch xám:** Dòng mã **CHƯA từng chạy / CHƯA áp dụng** trong phiên ghi nhận!

<QuickCheck id="ch5_l4" />

### Phân loại 3 nhóm "Code Xám" để không bao giờ xóa nhầm

**Cảnh báo vàng:** Coverage chỉ cho biết code *chưa chạy từ nãy tới giờ*, KHÔNG đồng nghĩa nó là mã chết! Một đoạn vạch xám luôn rơi vào 1 trong 3 nhóm:

1. **Mã dùng cho tương tác / trạng thái khác trên cùng trang** (Modal đặt hàng, form báo lỗi, giao diện Desktop khi đang test Mobile) → **KHÔNG XÓA!** Hãy chuyển sang **Dynamic `import()`** khi mở Modal, hoặc tách `@media` cho CSS.
2. **Mã của trang khác bị gộp nhầm vào Trang chủ** (VD: thư viện vẽ biểu đồ Admin bị đóng gói chung vào `main.js`) → Áp dụng **Route-based Code Splitting** (Bài 2.2).
3. **Mã chết thực sự (Dead Code / hàm cũ không ai gọi)** → Lúc này mới **Xóa bỏ** hoặc sửa `"sideEffects"` để **Tree Shaking** cắt sạch (Bài 2.3).

::: details Góc nhìn thực tế: Per-function vs. Per-block & Giới hạn Coverage Tab
- **Mặc định đo theo *Per function*:** Ở chế độ mặc định, chỉ cần 1 hàm được gọi là **toàn bộ thân hàm** (kể cả các nhánh `if/else` chưa từng chạy) bị tính là đã dùng. Đổi dropdown trên thanh Coverage sang **Per block** để soi chi tiết từng nhánh rẽ (Sources sẽ hiện vạch nửa xanh – nửa xám trên dòng minify/toán tử 3 ngôi).
- **Giới hạn với Dynamic Code & `@media`:** Chunk chưa được tải ở phiên đo sẽ chưa hiện trong bảng Coverage; còn CSS viết cho kích thước màn hình khác (VD: `@media (min-width: 1200px)` khi đang test Mobile) sẽ hiện màu xám — đừng xóa nhầm!
:::

::: tip Vì sao code Giỏ hàng lại bị tô xám?
Code mở Giỏ hàng và Áp mã giảm giá bị tô **xám** chỉ vì mới bấm Reload Trang chủ rồi dừng, chưa hề bấm thử vào nút Giỏ hàng trong lúc ghi Coverage. Cách xử lý chuẩn không phải xóa bừa, mà tách phần đó thành chunk riêng qua `await import('./cart-modal.js')` (Bài 2.2) để vừa nhẹ Trang chủ, vừa giữ nguyên tính năng khi bấm.
:::

### Thực hành soi mã thừa JS vs. CSS trên trang TMĐT mẫu
Kết quả ghi Coverage khi tải Trang chủ của một trang thương mại điện tử mẫu: tổng cộng **71% mã chưa chạy lúc mở trang (`284 KB / 400 KB`)**, nổi bật là `chat-widget.js` dư **92%** và `legacy-checkout.css` dư **84%**:

<DevToolsSim preset="lab-ch5-l4" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
1. Mở **Coverage Tab** trên 1 website tin tức hoặc thương mại điện tử bất kỳ và bấm Reload để ghi coverage.
2. Lọc riêng **CSS** và riêng **JS**, ghi lại % mã chưa dùng của từng loại.
3. Click vào file JS nặng nhất xem vạch xám rơi vào nhóm nào trong 3 nhóm trên, sau đó thử bấm mở menu/modal để xem vạch xám chuyển sang xanh ngay trước mắt.
:::

*Mạng (5.1–5.2), điểm tổng (5.3) và mã thừa (5.4) đều đã có công cụ soi. Nhưng khi người dùng bấm lọc sản phẩm khiến giao diện đơ nửa giây hoặc banner bật ra đẩy chữ nhảy, ta cần công cụ cuối cùng mạnh nhất của Chrome DevTools — Performance Tab ở Bài 5.5.*

### Tài liệu tham khảo
- [Coverage: Find unused JavaScript and CSS | Chrome DevTools](https://developer.chrome.com/docs/devtools/coverage)
- [Remove unused JavaScript | Lighthouse](https://developer.chrome.com/docs/lighthouse/performance/unused-javascript)
