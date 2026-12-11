---
title: "Bài 0.1: Tổng quan khóa học & Tư duy tối ưu hiệu suất Web"
description: "Bài 0.1: Tổng quan khóa học & Tư duy tối ưu hiệu suất Web — Phần 0: Giới thiệu khóa học"
courseId: beginner
lessonId: ch0_l1
chapterTitle: "Phần 0: Giới thiệu khóa học"
badges: ["Core Web Vitals", "LCP", "INP", "CLS"]
readingTime: "6 phút"
---

# Bài 0.1: Tổng quan khóa học & Tư duy tối ưu hiệu suất Web

<div class="lesson-badges">
  <Badge type="info" text="Core Web Vitals" /> <Badge type="info" text="LCP" /> <Badge type="info" text="INP" /> <Badge type="info" text="CLS" /> <Badge type="tip" text="~6 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Rất nhiều lập trình viên Frontend mới bắt đầu tối ưu bằng cách làm theo các mẹo rời rạc trên mạng: thêm `loading="lazy"` cho mọi ảnh, gắn `async` cho mọi script, hoặc cố gắng đạt 100 điểm Lighthouse bằng mọi giá mà không hiểu vì sao điểm số lại tăng hay giảm. Kết quả là đôi khi tối ưu sai chỗ còn khiến trang web chậm hơn.

::: tip Mục tiêu sau bài học
- Hiểu rõ bản chất của hiệu suất Frontend theo góc nhìn **trải nghiệm người dùng (User-Centric Performance)** thay vì chỉ nhìn thời gian sự kiện `load`.
- Nắm vững 3 chỉ số **Core Web Vitals** (LCP, INP, CLS) cùng 3 chỉ số chẩn đoán bổ trợ (TTFB, FCP, TBT).
- Định hình bản đồ tư duy xuyên suốt 5 chương học.
:::

### 2. Các khái niệm và thuật ngữ quan trọng

<CwvMeter />
- **Perceived Performance (Hiệu suất cảm nhận):** Cảm giác nhanh hay chậm của người dùng khi tương tác với trang, quan trọng không kém tốc độ đo bằng đồng hồ.
- **Core Web Vitals:** Bộ 3 chỉ số cốt lõi do Google chuẩn hóa nhằm đo lường chất lượng trải nghiệm người dùng thực tế về tốc độ tải, độ phản hồi và độ ổn định hình ảnh ([web.dev - Web Vitals](https://web.dev/articles/vitals)).
- **TTFB (Time to First Byte):** Thời gian từ lúc trình duyệt gửi yêu cầu trang đến khi nhận được byte dữ liệu đầu tiên từ máy chủ.
- **FCP (First Contentful Paint):** Thời điểm trình duyệt vẽ nội dung đầu tiên (văn bản, ảnh, SVG hoặc canvas không trắng) lên màn hình.
- **LCP (Largest Contentful Paint):** Thời điểm phần tử nội dung lớn nhất nằm trong khung nhìn ban đầu (thường là ảnh hero hoặc tiêu đề lớn) được vẽ xong (chỉ tính diện tích hiển thị trong viewport và dừng ghi nhận ngay khi người dùng bắt đầu tương tác).
- **INP (Interaction to Next Paint):** Độ trễ của **tương tác chậm nhất** (có loại trừ giá trị ngoại lệ ~phân vị 98) từ lúc người dùng thực hiện tương tác (click, chạm, gõ phím) đến lúc trình duyệt hiển thị khung hình phản hồi tiếp theo, gồm 3 pha: *Input Delay + Processing Duration + Presentation Delay* ([web.dev - Web Vitals](https://web.dev/articles/vitals)).
- **CLS (Cumulative Layout Shift):** Điểm dịch chuyển bố cục bất ngờ lớn nhất trong một cụm cửa sổ phiên (*session window* — chuỗi các lần dịch chuyển cách nhau dưới 1 giây, kéo dài tối đa 5 giây) suốt vòng đời trang, thay vì cộng dồn vô hạn cả phiên.
- **TBT (Total Blocking Time):** Tổng **phần thời gian vượt quá 50ms** của mọi Long Task nằm giữa FCP và TTI (Time to Interactive) — ví dụ một tác vụ 70ms chỉ cộng **20ms** vào TBT. Đây là chỉ số thay thế (lab proxy) tốt nhất cho INP trong môi trường phòng thí nghiệm ([web.dev - Getting started with measuring Web Vitals](https://web.dev/articles/vitals-measurement-getting-started)).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [web.dev - Defining Core Web Vitals thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds), một trang web đạt chuẩn trải nghiệm tốt khi ít nhất **75% lượt truy cập thực tế (75th percentile)** thỏa mãn đồng thời 3 ngưỡng:
- **LCP ≤ 2.5s** (kém khi > 4.0s)
- **INP ≤ 200ms** (kém khi > 500ms)
- **CLS ≤ 0.1** (kém khi > 0.25)
:::

::: info Phân tích & Tổng hợp chuyên sâu
Hãy hình dung quá trình người dùng mở một trang thương mại điện tử qua 4 câu hỏi tâm lý:
1. *"Trang có đang phản hồi không?"* → Đo bằng **TTFB** và **FCP**.
2. *"Nội dung chính đã hiện ra chưa?"* → Đo bằng **LCP**.
3. *"Tôi bấm nút 'Mua ngay' trang có bị đơ không?"* → Đo bằng **INP** (và **TBT** khi test local).
4. *"Tôi định bấm nút mà tự nhiên banner tải ra đẩy nút nhảy xuống dưới?"* → Đo bằng **CLS**.
:::

Mỗi chương trong khóa học giải quyết trực diện các nút thắt đằng sau 4 câu hỏi này: Chương 1–3 tối ưu chủ yếu cho FCP, LCP và CLS; Chương 4 tối ưu trực tiếp cho TBT và INP; Chương 5 dạy cách đo lường chính xác cả 4 câu hỏi.

### 4. Phân tích bản chất & Cơ chế hoạt động
Hiệu suất Frontend luôn bị chi phối bởi **3 nguồn tài nguyên hữu hạn** trên thiết bị người dùng:
1. **Băng thông & Độ trễ mạng (Network Bandwidth & Latency):** Trên mạng di động 3G/4G thực tế, độ trễ vòng lặp (RTT) mới là kẻ thù lớn nhất, không chỉ tốc độ tải Mbps.
2. **CPU & Main Thread:** Trình duyệt chạy HTML parsing, CSS calculation, JavaScript execution, Layout và Paint trên cùng một luồng chính (Main Thread). Bất cứ thứ gì chiếm Main Thread lâu đều gây đơ giao diện.
3. **Bộ nhớ (RAM) & GPU:** Ảnh quá lớn, DOM quá sâu hoặc animation sai thuộc tính CSS gây tiêu tốn bộ nhớ và rớt khung hình (jank).

::: details Góc nhìn thực tế: Trình duyệt hiện đại không chạy mọi thứ trên 1 luồng
Dù Main Thread vẫn gánh DOM, Style, Layout, ghi lệnh Paint và thực thi JavaScript, Chrome hiện đại đã đẩy nhiều việc nặng sang các luồng nền (worker/compositor/GPU): Preload Scanner, V8 streaming parse/compile JS, giải mã ảnh (Image Decoding), Rasterization và Compositing. Việc phân tách các luồng này sẽ được đào sâu trong chuỗi bài Chương 1, Chương 4 và khóa **Advanced**.
:::

### 5. Ví dụ minh họa cụ thể
::: info Nguồn tham khảo
Theo [web.dev - Web Vitals](https://web.dev/articles/vitals), bạn có thể đo các chỉ số Core Web Vitals thực tế của người dùng bằng thư viện chính thức `web-vitals`:
:::

```javascript
import { onCLS, onINP, onLCP } from 'web-vitals';

function sendToAnalytics(metric) {
  console.log(`[Web Vital] ${metric.name}: ${metric.value.toFixed(2)} (${metric.rating})`);
  // Thực tế: gửi về endpoint analytics bằng navigator.sendBeacon()
}

onLCP(sendToAnalytics);
onINP(sendToAnalytics);
onCLS(sendToAnalytics);
```

### 6. Ứng dụng trong thực tế
- **Quy trình tối ưu chuẩn (Performance Loop):** Không bao giờ đoán mò. Luôn đi theo vòng lặp 4 bước: **Đo baseline** (Lighthouse / DevTools / RUM) → **Xác định nút thắt lớn nhất** (ví dụ: LCP chậm do ảnh hero 2MB bị giấu sau JS) → **Áp dụng đúng kỹ thuật** → **Đo lại để chứng minh mức cải thiện**.

### 7. Những lỗi thường gặp và Best Practices
- **Lỗi thường gặp:** Chỉ test trên máy tính cá nhân cấu hình mạnh (MacBook/PC + Wi-Fi cáp quang) rồi kết luận "web chạy rất nhanh".
- **Best Practice:** Luôn kiểm thử với giả lập **Mobile + CPU 4x slowdown + Slow 4G** để nhìn thấy đúng trải nghiệm của đại đa số người dùng di động.

### 8. Bài tập thực hành
Mở 1 website bạn thường truy cập (hoặc dự án cá nhân), mở trang [PageSpeed Insights](https://pagespeed.web.dev/) hoặc Chrome DevTools Performance panel, ghi lại 3 giá trị LCP, INP (hoặc TBT), CLS hiện tại và xác định chỉ số nào đang ở mức "Needs Improvement" hoặc "Poor".

### 9. Tài liệu tham khảo
- [Web Vitals | web.dev](https://web.dev/articles/vitals)
- [How the Core Web Vitals metrics thresholds were defined | web.dev](https://web.dev/articles/defining-core-web-vitals-thresholds)
- [The most effective ways to improve Core Web Vitals | web.dev](https://web.dev/articles/top-cwv)
