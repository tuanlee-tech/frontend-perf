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

::: warning Tình huống thực chiến: "Lighthouse bảo file `bundle.js` thừa tới 72%, em xóa phần màu đỏ đi rồi web... sập luôn nút Thanh Toán!"
*(Tiếp nối mạch ShopFast từ Bài 5.3)* — Thấy Lighthouse báo file `main.js` thừa nhiều mã chưa dùng, một bạn mở tab **Coverage** lên, thấy cả một đoạn code dài bôi **vạch đỏ rực**, liền copy xóa thẳng tay khỏi repo rồi push lên staging. Kết quả là Trang chủ chạy bình thường, nhưng hễ khách bấm nút **"Mở Giỏ hàng"** hoặc **"Áp mã giảm giá"** thì trang báo lỗi chết đứng!

**Câu hỏi mở màn:** Vì sao mã quan trọng của Giỏ hàng lại bị Coverage Tab tô đỏ — và phải đọc cột xanh/đỏ thế nào để tối ưu an toàn?

Sau bài này bạn sẽ làm chủ:
- Cách mở, ghi nhận và đọc **Used Bytes (xanh ngọc/teal)** vs **Unused Bytes (đỏ)** trong **Coverage Tab**.
- Sự khác biệt tinh tế giữa con số **thô chưa nén** của Coverage Tab với ngưỡng **`> 20 KiB` sau nén** của Lighthouse.
- Quy tắc phân loại 3 nhóm code "màu đỏ" để biết khi nào **Tách bằng `import()`** vs **Xóa bỏ**.
:::

### Mở "Máy X-Quang Mã Thừa" trên DevTools Simulator

Hãy bấm **▶ Xem hoạt họa** để xem cách Coverage Tab đánh dấu từng byte chưa chạy và chỉ thẳng xuống từng dòng trong **Sources Panel**:

<DevToolsSim preset="ch5-coverage" />

Theo [Chrome DevTools - Coverage](https://developer.chrome.com/docs/devtools/coverage), quy trình soi mã thừa chỉ mất 1 phút:
1. Mở DevTools → `Ctrl+Shift+P` (hoặc `Cmd+Shift+P`) → gõ `coverage` → chọn **Show Coverage**.
2. Bấm **Start instrumenting coverage and reload page** (mũi tên xoay tròn).
3. Đọc bảng kết quả (`URL`, `Type`, `Total Bytes`, `Unused Bytes`, thanh trực quan **Usage Visualization**). *Lưu ý:* Lighthouse gắn cờ mọi file JS có **trên 20 KiB** mã chưa dùng tính theo **kích thước truyền tải sau nén** ([Chrome for Developers](https://developer.chrome.com/docs/lighthouse/performance/unused-javascript)), còn cột `Unused Bytes` trong Coverage Tab hiển thị **dung lượng thô chưa nén**.
4. **Cực kỳ quan trọng — Tương tác với trang:** Trước khi kết luận, hãy bấm mở Menu, Tab, Modal, Giỏ hàng, cuộn xuống... để xem phần code nào bật xanh lên khi dùng.
5. **Click vào file có tỷ lệ Unused cao:** DevTools mở thẳng file trong tab **Sources** (bấm nút `{ }` *Pretty-print* ở góc dưới nếu file đã minify) với 2 màu rõ ràng:
   - **Vạch xanh lá/xanh dương:** Dòng mã **ĐÃ chạy / ĐÃ áp dụng**.
   - **Vạch đỏ:** Dòng mã **CHƯA từng chạy / CHƯA áp dụng** trong phiên ghi nhận!

<QuickCheck id="ch5_l4" />

### Phân loại 3 nhóm "Code Đỏ" để không bao giờ xóa nhầm

**Cảnh báo vàng:** Coverage chỉ cho biết code *chưa chạy từ nãy tới giờ*, KHÔNG đồng nghĩa nó là mã chết! Một đoạn vạch đỏ luôn rơi vào 1 trong 3 nhóm:

1. **Mã dùng cho tương tác / trạng thái khác trên cùng trang** (Modal đặt hàng, form báo lỗi, giao diện Desktop khi đang test Mobile) → **KHÔNG XÓA!** Hãy chuyển sang **Dynamic `import()`** khi mở Modal, hoặc tách `@media` cho CSS.
2. **Mã của trang khác bị gộp nhầm vào Trang chủ** (VD: thư viện vẽ biểu đồ Admin bị đóng gói chung vào `main.js`) → Áp dụng **Route-based Code Splitting** (Bài 2.2).
3. **Mã chết thực sự (Dead Code / hàm cũ không ai gọi)** → Lúc này mới **Xóa bỏ** hoặc sửa `"sideEffects"` để **Tree Shaking** cắt sạch (Bài 2.3).

::: details Góc nhìn thực tế: Per-function vs. Per-block & Giới hạn Coverage Tab
- **Mặc định đo theo *Per function*:** Ở chế độ mặc định, chỉ cần 1 hàm được gọi là **toàn bộ thân hàm** (kể cả các nhánh `if/else` chưa từng chạy) bị tính là đã dùng. Đổi dropdown trên thanh Coverage sang **Per block** để soi chi tiết từng nhánh rẽ (Sources sẽ hiện vạch nửa xanh – nửa đỏ trên dòng minify/toán tử 3 ngôi).
- **Giới hạn với Dynamic Code & `@media`:** Chunk chưa được tải ở phiên đo sẽ chưa hiện trong bảng Coverage; còn CSS viết cho kích thước màn hình khác (VD: `@media (min-width: 1200px)` khi đang test Mobile) sẽ hiện màu đỏ — đừng xóa nhầm!
:::

::: tip Giải mã tình huống đầu bài
Code mở Giỏ hàng và Áp mã giảm giá bị tô **đỏ** đơn giản vì dev mới bấm Reload Trang chủ rồi dừng luôn — chưa hề bấm vào nút Giỏ hàng trong lúc ghi Coverage! Cách làm đúng của kỹ sư: không xóa bừa, mà nhận diện đó là code *Interaction-based* rồi tách thành chunk riêng qua `await import('./cart-modal.js')` (Bài 2.2) để vừa nhẹ Trang chủ, vừa không mất tính năng!
:::

### Thử tay ngay 2 phút
Mở Coverage Tab trên 1 website tin tức hoặc thương mại điện tử bất kỳ, chạy Reload để ghi coverage. Lọc riêng **CSS** và riêng **JS**, ghi % mã chưa dùng, rồi click vào file JS nặng nhất xem phần vạch đỏ rơi vào nhóm nào trong 3 nhóm trên — sau đó thử bấm mở menu/modal để xem vạch đỏ đổi sang xanh ngay trước mắt!

::: info Hé lộ bài tiếp theo
Bạn đã kiểm tra Mạng (5.1–5.2), Điểm số tổng (5.3) và Mã thừa (5.4). Giờ là mảnh ghép cuối cùng và mạnh nhất của bộ tứ DevTools — chiếc **máy chụp MRI từng mili-giây của trình duyệt: Performance Tab**! Sang **Bài 5.5**, hãy tự tay truy bắt thủ phạm **Long Task (tam giác đỏ)** và **nhảy Layout (hình thoi tím)** trước khi bước vào trận đánh cuối ở **Phòng Lab Capstone ShopFast**!
:::

### Tài liệu tham khảo
- [Coverage: Find unused JavaScript and CSS | Chrome DevTools](https://developer.chrome.com/docs/devtools/coverage)
- [Remove unused JavaScript | Lighthouse](https://developer.chrome.com/docs/lighthouse/performance/unused-javascript)
