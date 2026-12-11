---
title: "Bài 5.5: Performance Tab"
description: "Bài 5.5: Performance Tab — Chương 5: Công cụ tối ưu (DevTools)"
courseId: beginner
lessonId: ch5_l5
chapterTitle: "Chương 5: Công cụ tối ưu (DevTools)"
badges: ["Performance Tab", "Flame Chart"]
readingTime: "6 phút"
---

# Bài 5.5: Performance Tab

<div class="lesson-badges">
  <Badge type="info" text="Performance Tab" /> <Badge type="info" text="Flame Chart" /> <Badge type="tip" text="~6 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Nếu Network Tab soi mạng và Coverage Tab soi mã thừa, thì **Performance Tab** chính là máy chụp MRI toàn diện nhất của trình duyệt — cho phép bạn nhìn thấy **từng mili-giây** chuyện gì đang xảy ra trên CPU, Main Thread, Network, GPU, và từng lần dịch chuyển bố cục (Layout Shift).

::: tip Mục tiêu sau bài học
- Sử dụng màn hình **Live Metrics** để theo dõi tức thời LCP, CLS và INP ngay khi thao tác trên trang.
- Biết cách cấu hình ghi trace chuẩn (`CPU 4x slowdown`, `Network throttling`, `Screenshots`) và đọc **Flame Chart** trên Main Thread.
- Phát hiện chính xác **Long Tasks** (góc đỏ), phân biệt màu sắc hoạt động (Scripting / Rendering / Painting), đọc **Bottom-Up / Call Tree**, và tận dụng **Performance Insights** sidebar.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Live Metrics View:** Giao diện mở đầu của Performance Panel hiện đại, hiển thị ngay giá trị **LCP**, **CLS**, và **INP** cục bộ theo thời gian thực (và so sánh với dữ liệu CrUX của người dùng thật nếu có) ([Chrome DevTools - Performance panel overview](https://developer.chrome.com/docs/devtools/performance/overview)).
- **Flame Chart (Biểu đồ ngọn lửa):** Biểu diễn Call Stack của Main Thread theo trục ngang (thời gian) và trục dọc (độ sâu hàm gọi hàm — hàm cha ở trên, hàm con được gọi nằm ngay bên dưới). Thanh càng **rộng** theo chiều ngang thì hàm đó chạy càng **lâu**!
- **Mã màu chuẩn của Chrome Performance Panel:**
  - **Vàng (Scripting):** Thực thi JavaScript (Parse, Compile, Function Call, GC).
  - **Xanh dương (Loading):** Tải qua mạng, Parse HTML.
  - **Tím (Rendering):** Recalculate Style, Layout (Reflow).
  - **Xanh lá (Painting):** Paint (ghi Display List), Raster, Composite Layers.
  - **Xám (System / Idle):** Thời gian hệ thống hoặc Main Thread đang rảnh.
- **Long Task Indicator:** Mọi task kéo dài > 50ms trên track **Main** được gạch chéo đỏ ở phần vượt quá 50ms kèm **tam giác đỏ ở góc trên bên phải**.
- **Insights Sidebar:** Bảng gợi ý chẩn đoán tự động tích hợp sẵn trong Performance Panel (hiển thị `LCP breakdown`, `LCP request discovery`, `INP breakdown`, `Render blocking requests`, `Layout shift culprits`, `Forced reflow`...).

### 3. Quy trình phân tích một Performance Trace chuyên nghiệp
::: info Nguồn tham khảo
Dựa trên [Chrome DevTools - Analyze runtime performance](https://developer.chrome.com/docs/devtools/performance) và [Performance panel overview](https://developer.chrome.com/docs/devtools/performance/overview):
:::

1. **Chuẩn bị:** Mở Chrome Incognito → Performance Tab → bấm biểu tượng bánh răng (Capture Settings) → bật **Screenshots**, chọn **CPU: 4x slowdown** (mô phỏng điện thoại tầm trung).
2. **Ghi hình theo mục tiêu:**
   - Muốn tối ưu **Tải trang (FCP/LCP/TBT):** Bấm nút **Record and reload page** (`Ctrl+Shift+E` / `Cmd+Shift+E`).
   - Muốn tối ưu **Tương tác (INP/Animation):** Bấm nút **Record** (`Ctrl+E`), thực hiện click/gõ phím/cuộn trang, rồi bấm **Stop**.
3. **Đọc từ tổng quan xuống chi tiết (Top-Down Inspection):**
   - Nhìn thanh **Timeline Overview** trên cùng: các khối màu vàng cao vút là nơi JS đang đốt CPU; đồng thời soi track **Frames** ngay bên dưới — các khối gạch chéo **màu đỏ** (*Dropped frames*) hoặc **vàng** (*Partially presented*) là nơi bị rớt khung hình.
   - Nhìn track **Network** ngay bên dưới để đối chiếu xem tài nguyên nào tải chậm gây rỗng Main Thread.
   - Nhìn track **Layout Shifts**: click vào từng **hình thoi màu tím** để xem chính xác phần tử nào bị nhảy và phần tử nào đẩy nó nhảy (CLS).
   - Nhìn track **Interactions** (khi test INP): xem thời gian tương tác bị chia làm 3 phần: *Input Delay* (chờ Long Task cũ) + *Processing Duration* (chạy event handler) + *Presentation Delay* (Style/Layout/Paint).
4. **Khoanh vùng 1 Long Task (tam giác đỏ) trên track Main:**
   - Phóng to vào khối đó, đi từ trên xuống dưới theo Flame Chart để tìm hàm con rộng nhất gây tốn thời gian.
   - Chuyển xuống tab **Bottom-Up** ở khung dưới cùng, sắp xếp theo **Self Time** (thời gian riêng hàm đó tiêu tốn) hoặc **Total Time** (tổng thời gian gồm cả hàm con nó gọi) → click trực tiếp vào link `file.js:dòng` để nhảy thẳng tới dòng code thủ phạm!

### 4. Ví dụ chẩn đoán thực tế (Đọc 1 tương tác chậm INP = 420ms)

<DevToolsSim preset="ch5-performance" />
Khi ghi trace và click vào thanh tương tác trong track **Interactions**:
- **Input Delay = 280ms:** Nhìn ngay phía trên ở track **Main**, thấy một Long Task của script bên thứ 3 đang chạy đúng lúc user click → *Giải pháp:* Trì hoãn/chia nhỏ Long Task khởi tạo đó (Bài 4.2).
- **Processing Duration = 110ms:** Nhìn vào Bottom-Up, thấy hàm `filterAndSort()` tốn 105ms → *Giải pháp:* Debounce hoặc đẩy sang Web Worker / tối ưu thuật toán (Bài 4.2).
- **Presentation Delay = 30ms:** Nhìn thấy `Recalculate Style` + `Layout` trên 4.000 DOM nodes → *Giải pháp:* Dùng virtualization (chỉ render các dòng đang thấy trong viewport) để giảm kích thước DOM (Bài 1.1).

::: details Góc nhìn thực tế: Calibrated CPU Throttling, INP Whiskers & LoAF API
- **Calibrated CPU Throttling (Chrome 134+):** `4x slowdown` trên máy Apple M3/M4 vẫn quá nhanh so với điện thoại phổ thông. Trong dropdown CPU, bấm **Calibrate...** để DevTools tự đo máy bạn và mở khóa 2 mức chuẩn hóa **Mid-tier mobile** & **Low-tier mobile**.
- **Đọc "râu" (Whiskers) trên track Interactions:** Nét mảnh bên trái thanh tương tác = *Input Delay*; khối dày ở giữa = *Processing Duration*; nét mảnh bên phải = *Presentation Delay*. Lưu ý **INP** lấy **tương tác tệ nhất** (phân vị ~98, loại 1 ngoại lệ trên mỗi 50 tương tác), không phải trung bình cộng.
- **Giám sát ngoài Production (Khóa Advanced):** Dùng **Long Animation Frames (LoAF) API** (`PerformanceObserver({ type: 'long-animation-frame' })`) để đo các khung hình > 50ms kèm tên script thủ phạm ngay trên người dùng thật (RUM).
:::

### 5. Những lỗi thường gặp và Best Practices
- **Lỗi 1:** Không bật `CPU 4x slowdown`, dẫn đến Long Task 80ms trên điện thoại người dùng chỉ hiển thị là 20ms trên laptop mạnh và bị bỏ sót hoàn toàn.
- **Lỗi 2:** Ghi trace kéo dài 30–60 giây khiến file trace quá nặng và rối mắt.
- **Best Practice:** Mỗi lần ghi trace chỉ tập trung vào **1 kịch bản cụ thể** dài **3–7 giây** (1 lần load trang, hoặc 1 thao tác click/filter bị lag), bật **Insights sidebar** để định vị nhanh trước khi đào sâu Flame Chart.

### 6. Bài tập tổng hợp Chương 5
Thực hành trên trang demo jank chính thức của Chrome DevTools (`https://googlechrome.github.io/devtools-samples/jank/` — được trích dẫn trực tiếp trong [Chrome DevTools - Analyze runtime performance](https://developer.chrome.com/docs/devtools/performance)):
1. Mở bằng Chrome Incognito, bật **CPU 4x slowdown**.
2. Bấm nút **Add 10** vài lần cho đến khi các ô vuông xanh di chuyển giật rõ rệt.
3. Ghi một Performance Trace dài 3 giây → tìm các khung hình có **Forced Reflow / Layout** lặp đi lặp lại màu tím trong Flame Chart → xác định chính xác dòng JS trong tab **Bottom-Up** đang đọc `offsetTop` xen kẽ với ghi `style.top`.

### 7. Tài liệu tham khảo
- [Analyze runtime performance | Chrome DevTools](https://developer.chrome.com/docs/devtools/performance)
- [Performance panel: Analyze your website's performance | Chrome DevTools](https://developer.chrome.com/docs/devtools/performance/overview)
- [Understanding Interaction to Next Paint (INP) | web.dev](https://web.dev/codelabs/understanding-inp)
