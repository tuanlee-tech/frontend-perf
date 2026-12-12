---
title: "Bài 5.3: Lighthouse Tab"
description: "Bài 5.3: Lighthouse Tab — Chương 5: Công cụ tối ưu (DevTools)"
courseId: beginner
lessonId: ch5_l3
chapterTitle: "Chương 5: Công cụ tối ưu (DevTools)"
badges: ["Lighthouse", "Core Web Vitals"]
readingTime: "5 phút"
---

# Bài 5.3: Lighthouse Tab

<div class="lesson-badges">
  <Badge type="info" text="Lighthouse" /> <Badge type="info" text="Core Web Vitals" /> <Badge type="tip" text="~5 phút đọc" />
</div>

::: warning Sáng chạy Lighthouse được 95 điểm, chiều bấm lại tụt còn 74
Sau khi dọn xong tầng mạng trên **ShopFast**, bạn mở tab Lighthouse ngay trên cửa sổ Chrome đang dùng hằng ngày để chấm điểm. Lần đầu hiện `95`, nhưng buổi chiều bấm chạy lại chỉ còn `74`, tối chạy lại ra `83` dù code không thay đổi một chữ.

*Vì sao điểm Lighthouse lại nhảy nhót thất thường như vậy, và 80% điểm số Performance của nó thực chất phụ thuộc vào 3 chỉ số nào?*
:::

### Công thức 80% điểm Performance & Quy trình đo trên DevTools Simulator

Hãy bấm **`▶ Xem hoạt họa`** để xem cách Lighthouse tổng hợp điểm số Performance và gợi ý Diagnostics:

<DevToolsSim preset="ch5-lighthouse" />

Theo [Chrome DevTools - Lighthouse](https://developer.chrome.com/docs/devtools/lighthouse) và [Introduction to Lighthouse](https://developer.chrome.com/docs/lighthouse/overview), Lighthouse chấm 4 trụ cột (**Performance**, **Accessibility**, **Best Practices**, **SEO**) theo dữ liệu **Lab Data (Synthetic Data)**. Khác với **Field Data (RUM / CrUX)** thu thập từ người dùng thật, Lighthouse có 3 chế độ:
- **Navigation (mặc định):** Đo quá trình tải trang từ đầu (vì không có người dùng click thật nên dùng **TBT** thay cho **INP**).
- **Timespan:** Đo trong khoảng thời gian bạn tự thao tác click/scroll (dùng để kiểm tra INP & CLS lúc tương tác!).
- **Snapshot:** Kiểm tra trạng thái DOM hiện tại (thường dùng cho Accessibility/SEO).

**Bí mật cấu trúc điểm Performance (Lighthouse 10+):**
Chỉ riêng **3 chỉ số đã chiếm tới 80% tổng điểm**: **TBT (30%) + LCP (25%) + CLS (25%)**, còn lại là **FCP (10%)** và **Speed Index (10%)**! Toàn bộ kiến thức Chương 1–4 đều đánh thẳng vào 80% điểm này!

<QuickCheck id="ch5_l3" />

### 5 bước chạy Lighthouse không bị nhiễu & Góc nhìn chuyên sâu

1. Mở cửa sổ **Chrome Incognito** (không có extension) hoặc **Guest Profile**.
2. Chọn Device: **Mobile** (luôn tối ưu Mobile trước).
3. Trong Settings (bánh răng): bật **Clear storage** (cold cache), chế độ **Simulated throttling**.
4. **Chạy ít nhất 3 lần liên tiếp** và lấy **giá trị trung vị (median)** để khử dao động CPU nền ±5 điểm.
5. **Không** thu nhỏ cửa sổ hay chuyển sang tab khác trong khi Lighthouse đang chạy!

::: details Góc nhìn thực tế: Simulated Throttling (Lantern) vs. DevTools Throttling
- **Simulated Throttling (mặc định của Lighthouse & PageSpeed Insights — Lantern engine):** Tải trang nhanh không bóp mạng/CPU thật, sau đó dựng đồ thị phụ thuộc và **mô phỏng toán học** thời gian trên mạng Slow 4G + CPU 4x. *Ưu:* nhanh, ít dao động; *Nhược:* chỉ là ước lượng khi trang có nhiều JS động phức tạp.
- **DevTools Throttling (Applied/Observed):** Thực sự bóp gói tin mạng và CPU trong lúc tải (giống Network/Performance Tab). Đây là lý do cùng 1 trang nhưng LCP ở Lighthouse (Simulated) có thể lệch so với LCP đo ở Performance Tab (Applied).
:::

- **Lighthouse vs. Performance Panel:** Chrome DevTools khuyến nghị dùng Lighthouse để có bức tranh tổng quan 4 hạng mục (hoặc chạy tự động trên CI/CD bằng **Lighthouse CI**), còn khi cần đào sâu từng mili-giây nguyên nhân gây chậm, hãy chuyển sang **Performance Panel** (Bài 5.5) vì nó đã tích hợp sẵn **Live Metrics** và **Performance Insights**.
- **Lỗi tránh gặp:** Chạy Lighthouse trên `npm run dev` (nhìn thấy điểm 30/100 vì HMR & code chưa minify) hoặc ám ảnh `100/100` Lab mà quên soi dữ liệu CrUX người dùng thật trên PageSpeed Insights.

::: tip Khử nhiễu để lấy điểm Lighthouse ổn định
Điểm nhảy từ `95` xuống `74` vì bạn chạy ở cửa sổ Chrome thường (vướng extension, cache và các app khác đang ăn CPU nền) lại chỉ đo 1 lần. Khi chuyển sang **Guest Profile / Incognito**, chọn **Mobile + Clear storage** và chạy **3 lần lấy trung vị**, con số sẽ phản ánh ổn định năng lực thật của bản build production.
:::

### Thực hành chạy Benchmark 3 lần lấy Trung vị (Median)
Dưới đây là bảng ghi nhận 3 lần đo liên tiếp (Incognito, Mobile, Navigation Mode) trên bản production build (`npm run build && npm run preview`) và đối chiếu trực tiếp Lần 1 (nhiễu khởi động lạnh) với Lần 2 (giá trị Trung vị chuẩn để làm baseline):

| Lần chạy | Performance | FCP | LCP | TBT | CLS | Speed Index | Ghi chú |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Lần 1 | **68** | 1.9 s | 3.0 s | 460 ms | 0.02 | 3.2 s | Nhiễu cold start |
| **Lần 2 (Trung vị)** | **72** | **1.6 s** | **2.7 s** | **320 ms** | **0.02** | **2.8 s** | **Chọn làm baseline** |
| Lần 3 | **74** | 1.5 s | 2.6 s | 290 ms | 0.02 | 2.7 s | Server warm hơn nhẹ |

<DevToolsSim preset="lab-ch5-l3" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
1. Mở bản production build (`npm run build && npm run preview`) trong cửa sổ **Incognito**.
2. Chọn **Mobile + Navigation Mode** trong tab **Lighthouse** rồi chạy liên tiếp **3 lần**.
3. Ghi lại giá trị trung vị (Median) của 5 chỉ số (`FCP`, `LCP`, `TBT`, `CLS`, `SI`) và 3 cảnh báo lớn nhất ở mục Diagnostics/Insights.
:::

*Khi Lighthouse cảnh báo "Reduce unused JavaScript (tiết kiệm 180 KiB)", câu hỏi tiếp theo là chính xác dòng nào trong file JS đang thừa — và có dám xóa thẳng tay không? Ta sẽ soi tận từng dòng xanh/đỏ ở Bài 5.4.*

### Tài liệu tham khảo
- [Lighthouse: Optimize your website | Chrome DevTools](https://developer.chrome.com/docs/devtools/lighthouse)
- [Introduction to Lighthouse | Chrome for Developers](https://developer.chrome.com/docs/lighthouse/overview)
- [Getting started with measuring Web Vitals | web.dev](https://web.dev/articles/vitals-measurement-getting-started)
