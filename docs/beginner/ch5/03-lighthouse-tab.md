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

### 1. Giới thiệu và mục tiêu bài học
**Lighthouse** là công cụ kiểm toán (audit) tự động của Google đánh giá trang web trên 4 trụ cột: **Performance**, **Accessibility**, **Best Practices**, và **SEO** ([Chrome DevTools - Lighthouse](https://developer.chrome.com/docs/devtools/lighthouse)). Tuy nhiên, rất nhiều lập trình viên hiểu sai điểm Lighthouse (chạy 1 lần ra 95, lần sau ra 78) vì không nắm cơ chế Lab Data.

::: tip Mục tiêu sau bài học
- Biết cách chạy Lighthouse đúng chuẩn để số liệu ổn định và đáng tin cậy.
- Phân biệt rõ **Lab Data (Dữ liệu phòng thí nghiệm)** vs. **Field Data / RUM / CrUX (Dữ liệu người dùng thực tế)**.
- Biết cách đọc bảng trọng số Performance và chuyển hóa các mục **Diagnostics / Insights** thành hành động tối ưu cụ thể.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Lab Data (Synthetic Data):** Dữ liệu đo trong môi trường giả lập cố định (Lighthouse, WebPageTest) — rất tốt để debug và kiểm thử trước khi release, nhưng không đo được tương tác thực (INP) nên dùng **TBT** làm chỉ số thay thế ([web.dev - Getting started with measuring Web Vitals](https://web.dev/articles/vitals-measurement-getting-started)).
- **Field Data (Real User Monitoring - RUM / CrUX):** Dữ liệu thu thập từ người dùng thật (Chrome User Experience Report — hiển thị trên PageSpeed Insights và Google Search Console) ([web.dev - Core Web Vitals workflows](https://web.dev/articles/vitals-tools)).
- **Navigation Mode vs. Timespan Mode vs. Snapshot Mode:**
  - *Navigation (mặc định):* Đo toàn bộ quá trình tải trang ban đầu.
  - *Timespan:* Đo hiệu suất trong một khoảng thời gian bạn tự thao tác click/scroll (dùng để đo INP & CLS sau tương tác!).
  - *Snapshot:* Kiểm tra trạng thái hiện tại của trang (thường dùng cho Accessibility/SEO).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [Chrome DevTools - Lighthouse](https://developer.chrome.com/docs/devtools/lighthouse) và [Chrome for Developers - Introduction to Lighthouse](https://developer.chrome.com/docs/lighthouse/overview):
- **Điểm Performance của Lighthouse (Lighthouse 10+)** được tổng hợp từ 5 chỉ số với trọng số rõ rệt (tập trung mạnh nhất vào **TBT 30%**, **LCP 25%**, **CLS 25%**, tiếp theo là **FCP 10%** và **Speed Index 10%**).
- **Chính vì TBT (30%) + LCP (25%) + CLS (25%) chiếm tới 80% tổng điểm**, mọi kỹ thuật bạn đã học ở Chương 1–4 đều đánh thẳng vào 80% điểm số này:
  - Giảm Blocking Resources + Preload/Fetchpriority ảnh Hero + Minify/Compress → kéo **LCP** và **FCP** xuống.
  - Code Splitting + Tree Shaking + Chia nhỏ Long Task → kéo **TBT** xuống.
  - Đặt `width`/`height` cho ảnh & iframe, tránh chèn banner đẩy nội dung → kéo **CLS** về `0`.
- **Lighthouse vs. Performance Panel:** Tài liệu Chrome DevTools hiện đại khuyến nghị dùng Lighthouse để có cái nhìn tổng quan 4 hạng mục (và tích hợp CI/CD bằng **Lighthouse CI** nhằm chặn tụt điểm trên mỗi Pull Request), còn khi cần đào sâu nguyên nhân hiệu suất hãy chuyển sang **Performance Panel** (Bài 5.5) vì Performance Panel hiện đã tích hợp trực tiếp **Live Metrics** và **Performance Insights** ([Chrome DevTools - Lighthouse](https://developer.chrome.com/docs/devtools/lighthouse)).
:::

### 4. Quy trình chạy Lighthouse chuẩn không bị nhiễu

<DevToolsSim preset="ch5-lighthouse" />
1. Mở cửa sổ **Chrome Incognito** (không có extension).
2. Chọn Device: **Mobile** (luôn ưu tiên tối ưu Mobile trước, vì Desktop thường dễ đạt điểm cao hơn nhiều).
3. Trong Settings (biểu tượng bánh răng): bật **Clear storage** (để đo cold cache), chế độ **Simulated throttling**.
4. **Chạy ít nhất 3 lần liên tiếp** và lấy giá trị trung vị (median) thay vì tin vào một lần chạy duy nhất (vì tải CPU nền của máy tính hoặc mạng có thể gây dao động ±5 điểm).
5. Không để cửa sổ bị thu nhỏ hoặc chuyển sang tab khác trong lúc Lighthouse đang chạy!

::: details Góc nhìn thực tế: Simulated Throttling (Lantern) vs. DevTools Throttling
- **Simulated Throttling (mặc định của Lighthouse & PageSpeed Insights — Lantern engine):** Tải trang nhanh không bóp mạng/CPU thật, sau đó dựng đồ thị phụ thuộc và **mô phỏng toán học** thời gian trên mạng Slow 4G + CPU 4x. *Ưu:* nhanh, ít dao động; *Nhược:* chỉ là ước lượng khi trang có nhiều JS động phức tạp.
- **DevTools Throttling (Applied/Observed):** Thực sự bóp gói tin mạng và CPU trong lúc tải (giống Network/Performance Tab). Đây là lý do cùng 1 trang nhưng LCP ở Lighthouse (Simulated) có thể lệch so với LCP đo ở Performance Tab (Applied).
:::

### 5. Những lỗi thường gặp và Best Practices
- **Lỗi 1:** Chạy Lighthouse trên môi trường `localhost` ở chế độ `npm run dev` (chưa minify/bundle) rồi hoảng hốt vì điểm 30/100.
- **Lỗi 2:** Ám ảnh điểm 100/100 Lab Data trong khi bỏ quên dữ liệu người dùng thật (CrUX) trên PageSpeed Insights.
- **Best Practice:** Xem Lighthouse như công cụ chẩn đoán nhanh theo danh mục ưu tiên; sử dụng **PageSpeed Insights** để so sánh đồng thời Field Data (CrUX) và Lab Data.

### 6. Bài tập thực hành
Chạy Lighthouse (Incognito, Mobile, Navigation Mode) 3 lần liên tiếp trên bản production build (`npm run build && npm run preview`) của dự án mẫu, ghi lại trung vị của 5 chỉ số (FCP, LCP, TBT, CLS, SI) và liệt kê 3 mục cảnh báo lớn nhất trong phần Diagnostics/Insights.

### 7. Tài liệu tham khảo
- [Lighthouse: Optimize your website | Chrome DevTools](https://developer.chrome.com/docs/devtools/lighthouse)
- [Introduction to Lighthouse | Chrome for Developers](https://developer.chrome.com/docs/lighthouse/overview)
- [Getting started with measuring Web Vitals | web.dev](https://web.dev/articles/vitals-measurement-getting-started)
