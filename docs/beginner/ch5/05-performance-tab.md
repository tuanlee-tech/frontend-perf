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

::: warning Tình huống thực chiến: Cuộc điều tra cuối cùng trên ShopFast — "Bấm Lọc giá mà đơ 420ms + màn hình bị giật nhảy!"
*(Hồi kết chuỗi điều tra ShopFast)* — Tất cả file JS/CSS của **ShopFast** đều đã nén Brotli và tách chunk gọn gàng. Thế nhưng khi khách bấm nút "Lọc theo giá" trên mobile, độ phản hồi **INP nhảy lên `420ms`**, còn banner khuyến mãi bật ra sau đó làm chữ nhảy tụt xuống! Đã tới lúc bật **"máy chụp MRI toàn thân"** mạnh nhất của Chrome DevTools — **Performance Tab** — để tóm sống đích danh số dòng code gây đơ trong vòng 30 giây.

**Câu hỏi mở màn:** Trên Flame Chart dày đặc hàng trăm khối màu, những dấu hiệu hình học nào báo ngay cho bạn vị trí **Long Task (>50ms)**, **Rớt khung hình** và **Layout Shift** chỉ trong 3 giây nhìn lướt?

Sau bài này bạn sẽ làm chủ:
- Màn hình **Live Metrics View** và quy trình ghi trace ngắn chuẩn (`CPU 4x slowdown`, `Screenshots`, 3–7 giây).
- Ngôn ngữ màu sắc & ký hiệu của **Flame Chart**, **Frames**, **Layout Shifts** và **Interactions (3 pha INP)**.
- Chuyển từ khung hình lỗi sang tab **Bottom-Up** để nhảy thẳng tới `file.js:dòng` thủ phạm.
:::

### Đọc "Bản chụp MRI Trình duyệt" trên DevTools Simulator

Hãy bấm **▶ Xem hoạt họa** để xem một tương tác chậm `INP = 420ms` được phân rã qua từng track trên Performance Panel:

<DevToolsSim preset="ch5-performance" />

Theo [Chrome DevTools - Analyze runtime performance](https://developer.chrome.com/docs/devtools/performance) và [Performance panel overview](https://developer.chrome.com/docs/devtools/performance/overview), đây là từ điển trực quan bạn cần nhớ:

- **Live Metrics View:** Giao diện mở đầu của Performance Panel hiện đại — hiển thị tức thì **LCP**, **CLS**, **INP** theo thời gian thực khi bạn tự thao tác trên trang (kèm đối chiếu CrUX ngoài đời thật nếu có).
- **Flame Chart (Biểu đồ ngọn lửa):** Call Stack của **Main Thread** trải theo trục ngang (thời gian) và trục dọc (cha ở trên, con ở dưới). Thanh càng **rộng** theo chiều ngang thì hàm đó chạy càng **lâu**!
- **Mã màu chuẩn Chrome Performance Panel:**
  - **Vàng (Scripting):** Chạy JavaScript (Parse, Compile, Function Call, GC).
  - **Xanh dương (Loading):** Tải qua mạng, Parse HTML.
  - **Tím (Rendering):** Recalculate Style, Layout (Reflow).
  - **Xanh lá (Painting):** Paint (ghi Display List), Raster, Composite Layers.
  - **Xám (System / Idle):** Thời gian hệ thống hoặc Main Thread đang rảnh.
- **3 Ký hiệu Báo Động Phải Bắt Ngay:**
  1. **Tam giác đỏ góc trên bên phải** (+ vạch gạch chéo đỏ vượt 50ms) trên track **Main** → **Long Task (> 50ms)**!
  2. **Khối gạch chéo đỏ (*Dropped frames*) / vàng (*Partially presented*)** trên track **Frames** → Đang rớt khung hình!
  3. **Hình thoi màu tím** trên track **Layout Shifts** → Click vào để xem phần tử nào vừa bị đẩy nhảy (**CLS**)!
- **Insights Sidebar:** Thanh chẩn đoán tự động ngay bên cạnh trace (`LCP breakdown`, `LCP request discovery`, `INP breakdown`, `Render blocking requests`, `Layout shift culprits`, `Forced reflow`...).

<QuickCheck id="ch5_l5" />

### Quy trình Mổ Trace 4 bước & Giải mã ca `INP = 420ms`

1. **Chuẩn bị sạch:** Chrome Incognito → Performance Tab → bánh răng (Capture Settings) → bật **Screenshots**, chọn **CPU: 4x slowdown**.
2. **Ghi hình ngắn (3–7 giây cho đúng 1 kịch bản):** Tối ưu tải trang thì bấm **Record and reload page** (`Ctrl/Cmd+Shift+E`); tối ưu tương tác thì bấm **Record** (`Ctrl/Cmd+E`) → click/lọc/cuộn → **Stop**. *(Lỗi hay gặp: quên bật `CPU 4x slowdown` khiến Long Task 80ms ở mobile bị ẩn thành 20ms trên máy mạnh, hoặc ghi trace dài 60 giây cực kỳ rối mắt).*
3. **Đọc từ trên xuống (Top-Down):** Soi Timeline Overview → track **Frames** → **Network** → **Layout Shifts** (hình thoi tím) → **Interactions** (chia 3 pha: *Input Delay* + *Processing Duration* + *Presentation Delay*).
4. **Truy tới dòng code thủ phạm (Bottom-Up):** Click vào Long Task (tam giác đỏ) → mở tab **Bottom-Up** ở đáy màn hình → sắp xếp theo **Self Time** hoặc **Total Time** → bấm link `file.js:dòng` để nhảy thẳng tới thủ phạm!

**Ví dụ đọc ca `INP = 420ms` ngay trên track Interactions:**
- **Input Delay = `280ms`:** Nhìn lên track **Main** thấy một Long Task script bên thứ 3 đang chạy đúng lúc user bấm → *Chữa:* Trì hoãn / yield Long Task (Bài 4.2).
- **Processing Duration = `110ms`:** Mở **Bottom-Up** thấy hàm `filterAndSort()` ngốn `105ms` → *Chữa:* Debounce hoặc đẩy sang **Web Worker** (Bài 4.2).
- **Presentation Delay = `30ms`:** Thấy `Recalculate Style` + `Layout` trên 4.000 DOM nodes → *Chữa:* Giảm kích thước DOM / dùng virtualization (Bài 1.1).

::: details Góc nhìn thực tế: Calibrated CPU Throttling, INP Whiskers & LoAF API
- **Calibrated CPU Throttling (Chrome 134+):** `4x slowdown` trên máy Apple M3/M4 vẫn quá nhanh so với điện thoại phổ thông. Trong dropdown CPU, bấm **Calibrate...** để DevTools tự đo máy bạn và mở khóa 2 mức chuẩn hóa **Mid-tier mobile** & **Low-tier mobile**.
- **Đọc "râu" (Whiskers) trên track Interactions:** Nét mảnh bên trái thanh tương tác = *Input Delay*; khối dày ở giữa = *Processing Duration*; nét mảnh bên phải = *Presentation Delay*. Lưu ý **INP** lấy **tương tác tệ nhất** (phân vị ~98, loại 1 ngoại lệ trên mỗi 50 tương tác), không phải trung bình cộng.
- **Giám sát ngoài Production (Khóa Advanced):** Dùng **Long Animation Frames (LoAF) API** (`PerformanceObserver({ type: 'long-animation-frame' })`) để đo các khung hình > 50ms kèm tên script thủ phạm ngay trên người dùng thật (RUM).
:::

::: tip Giải mã tình huống đầu bài
Trên ShopFast, chỉ một trace 5 giây ở Performance Tab đã lột trần cả 2 thủ phạm cùng lúc: (1) Ở track **Interactions**, cú bấm "Lọc giá" dính *Input Delay + Processing Duration* kéo tổng **INP = 420ms** do hàm lọc đồng bộ chạm **tam giác đỏ Long Task** trên track Main (mở **Bottom-Up** chỉ đúng số dòng JS); (2) Ở track **Layout Shifts**, **hình thoi màu tím** chỉ mặt banner bật ra muộn chưa chừa chỗ (`height` / `aspect-ratio`)!
:::

### Bài tập tổng hợp Chương 5 (Demo Jank chính thức từ Chrome DevTools)
Thực hành ngay trên trang demo jank chính thức của Chrome DevTools (`https://googlechrome.github.io/devtools-samples/jank/` — trích dẫn trong [Chrome DevTools](https://developer.chrome.com/docs/devtools/performance)):
1. Mở bằng Chrome Incognito, bật **CPU 4x slowdown**.
2. Bấm nút **Add 10** vài lần cho tới khi các ô vuông xanh di chuyển giật rõ rệt.
3. Ghi trace dài 3 giây → soi các khung hình **Forced Reflow / Layout** lặp đi lặp lại màu tím trong Flame Chart → mở **Bottom-Up** để tìm chính xác dòng JS đọc `offsetTop` xen kẽ ghi `style.top`.

::: info Chặng tiếp theo: Phòng Lab Capstone ShopFast
Chúc mừng bạn đã hoàn thành trọn vẹn **24/24 bài giảng** từ CRP, Payload, Delivery, Event Loop tới Bộ tứ DevTools! Giờ là lúc bước vào **Phòng Lab Capstone & Tổng ôn**: tự tay đo đối chiếu phiên bản **ShopFast `v1-before` vs `v2-after`** trực tiếp trên DevTools, chinh phục **20 câu Trắc nghiệm** và làm chủ **Cheat Sheet 1 trang**! 👉 [Vào Phòng Lab Capstone ngay →](/beginner/practice)
:::

### Tài liệu tham khảo
- [Analyze runtime performance | Chrome DevTools](https://developer.chrome.com/docs/devtools/performance)
- [Performance panel: Analyze your website's performance | Chrome DevTools](https://developer.chrome.com/docs/devtools/performance/overview)
- [Understanding Interaction to Next Paint (INP) | web.dev](https://web.dev/codelabs/understanding-inp)
