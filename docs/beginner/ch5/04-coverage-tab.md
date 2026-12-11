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

### 1. Giới thiệu và mục tiêu bài học
Làm sao biết chính xác file `main.js` hay `styles.css` của bạn đang chứa bao nhiêu phần trăm mã nguồn **không hề được chạy** khi người dùng mở Trang chủ? **Coverage Tab** trả lời câu hỏi này chính xác đến từng dòng code và từng byte!

::: tip Mục tiêu sau bài học
- Mở, ghi nhận (instrument) và đọc báo cáo của Coverage Tab.
- Phân tích tỷ lệ **Used Bytes** (màu xanh ngọc/teal) vs. **Unused Bytes** (màu đỏ) theo từng file và từng dòng trong Sources panel.
- Biết cách liên kết phát hiện từ Coverage Tab với đúng giải pháp ở Chương 2 & 3 (Code Splitting, Tree Shaking, Critical CSS).
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Code Coverage (Độ phủ mã nguồn):** Tỷ lệ phần trăm byte của một file JavaScript hoặc CSS thực sự được trình duyệt thực thi (hoặc áp dụng) trong suốt phiên ghi nhận ([Chrome DevTools - Coverage](https://developer.chrome.com/docs/devtools/coverage)).
- **Unused Bytes:** Số byte đã bị trình duyệt tải về (và parse đối với JS/CSS) nhưng chưa hề được sử dụng trong màn hình hiện tại.
- **Ngưỡng cảnh báo của Lighthouse:** Lighthouse gắn cờ mọi file JavaScript có **trên 20 KiB** mã chưa được sử dụng tính theo **dung lượng truyền tải ước lượng sau nén** — lưu ý cột `Unused Bytes` trong Coverage Tab hiển thị **dung lượng thô chưa nén** ([Chrome for Developers - Remove unused JavaScript](https://developer.chrome.com/docs/lighthouse/performance/unused-javascript)).

### 3. Quy trình sử dụng Coverage Tab từng bước

<DevToolsSim preset="ch5-coverage" />
::: info Nguồn tham khảo
Theo [Chrome DevTools - Coverage](https://developer.chrome.com/docs/devtools/coverage):
1. Mở DevTools → bấm `Ctrl+Shift+P` (Windows/Linux) hoặc `Cmd+Shift+P` (Mac) để mở **Command Menu** → gõ `coverage` → chọn **Show Coverage** (hoặc menu 3 chấm `More tools > Coverage`).
2. Bấm nút **Start instrumenting coverage and reload page** (biểu tượng mũi tên xoay tròn).
3. Quan sát bảng kết quả gồm các cột:
   - **URL:** Đường dẫn file JS/CSS.
   - **Type:** JS, CSS, hoặc cả hai.
   - **Total Bytes** và **Unused Bytes** (kèm % chưa dùng).
   - **Usage Visualization:** Thanh trực quan hiển thị phần đã dùng vs. phần chưa dùng.
4. **Tương tác thêm với trang** (mở menu, bấm tab, cuộn xuống) để xem phần nào chỉ được dùng khi tương tác (ứng viên hoàn hảo cho **Code Splitting**).
5. **Click vào một file có tỷ lệ Unused cao (ví dụ > 60–70%):** DevTools tự động mở file đó trong tab **Sources**, đánh dấu cạnh số dòng:
   - **Vạch xanh lá/xanh dương:** Dòng mã ĐÃ được thực thi/áp dụng.
   - **Vạch đỏ:** Dòng mã CHƯA được thực thi/áp dụng.
   *(Mẹo: Bấm nút `{ }` Pretty-print ở góc dưới tab Sources nếu file đã bị minify để đọc rõ từng dòng!)*
:::

### 4. Cách ra quyết định tối ưu từ số liệu Coverage
::: info Phân tích & Tổng hợp chuyên sâu
**CẢNH BÁO QUAN TRỌNG:** Đừng bao giờ thấy vạch đỏ là xóa ngay đoạn code đó! Một dòng code "đỏ" trên Trang chủ có thể rơi vào 1 trong 3 trường hợp:
1. **Mã dùng cho trạng thái/tương tác khác trên cùng trang** (VD: Modal đặt hàng, màn hình báo lỗi, trạng thái Mobile/Desktop) → **KHÔNG XÓA**, mà xem xét **Code Splitting** (tải bằng `import()` khi người dùng mở Modal) hoặc tách media query cho CSS.
2. **Mã của trang khác bị gộp chung vào bundle Trang chủ** (VD: thư viện vẽ biểu đồ của trang Admin bị nhúng vào `main.js`) → **Áp dụng Route-based Code Splitting** (Bài 2.2).
3. **Mã chết thực sự (Dead Code / thư viện không còn dùng)** → **Xóa bỏ hoặc sửa cấu hình Tree Shaking** (Bài 2.3).
:::

::: details Góc nhìn thực tế: Per-function vs. Per-block & Giới hạn Coverage Tab
- **Mặc định đo theo *Per function*:** Ở chế độ mặc định, chỉ cần 1 hàm được gọi là **toàn bộ thân hàm** (kể cả các nhánh `if/else` chưa từng chạy) bị tính là đã dùng. Đổi dropdown trên thanh Coverage sang **Per block** để soi chi tiết từng nhánh rẽ (Sources sẽ hiện vạch nửa xanh – nửa đỏ trên dòng minify/toán tử 3 ngôi).
- **Giới hạn với Dynamic Code & `@media`:** Chunk chưa được tải ở phiên đo sẽ chưa hiện trong bảng Coverage; còn CSS viết cho kích thước màn hình khác (VD: `@media (min-width: 1200px)` khi đang test Mobile) sẽ hiện màu đỏ — đừng xóa nhầm!
:::

### 5. Bài tập thực hành
Mở Coverage Tab trên 1 website tin tức hoặc thương mại điện tử bất kỳ, chạy Reload để ghi coverage. Lọc riêng **CSS** và riêng **JS**, ghi lại tổng % mã chưa dùng ở thanh trạng thái phía dưới, rồi click vào file JS có `Unused Bytes` cao nhất để kiểm tra xem phần vạch đỏ là loại nào trong 3 trường hợp trên.

### 6. Tài liệu tham khảo
- [Coverage: Find unused JavaScript and CSS | Chrome DevTools](https://developer.chrome.com/docs/devtools/coverage)
- [Remove unused JavaScript | Lighthouse](https://developer.chrome.com/docs/lighthouse/performance/unused-javascript)
