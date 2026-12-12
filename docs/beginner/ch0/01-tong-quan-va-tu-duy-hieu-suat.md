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

::: warning Web 98 điểm Lighthouse nhưng khách vẫn kêu chậm
Đội dự án vừa ra mắt trang bán hàng mới. Ai trong công ty mở trên MacBook Wi-Fi văn phòng cũng khen mượt, Lighthouse chạy ở máy dev báo xanh `98/100`. Hai tuần sau, sếp gửi ảnh chụp báo cáo Google Search Console: *"Tỷ lệ thoát trên mobile tăng 40%, chỉ số trải nghiệm người dùng báo ĐỎ!"*. Bạn áp dụng đủ mẹo tìm được trên mạng — gắn `loading="lazy"` cho mọi ảnh, thêm `async` cho mọi script — thế nhưng tốc độ chẳng cải thiện mà trang còn chậm hơn.

*Vì sao điểm Lighthouse trên máy dev rất cao mà khách hàng dùng điện thoại ngoài đời vẫn thấy chậm và rời đi?*
:::

### Người dùng cảm nhận tốc độ trang web qua 4 câu hỏi nào?

Khi một người bấm vào đường link trên điện thoại, trải nghiệm của họ thực chất xoay quanh 4 câu hỏi nối tiếp nhau — và Google đã chuẩn hóa chúng thành các chỉ số đo lường cụ thể ([web.dev - Web Vitals](https://web.dev/articles/vitals)):

<CwvMeter />

1. **"Trang có đang phản hồi không?"** → Đo bằng **TTFB** (*Time to First Byte* — thời gian từ lúc gửi request tới khi nhận byte đầu tiên từ server) và **FCP** (*First Contentful Paint* — thời điểm pixel nội dung đầu tiên như chữ hoặc ảnh hiện lên thay vì màn hình trắng).

   <ConceptFigure src="/images/concepts/fcp-timeline-webdev.png" alt="Minh họa FCP trên web.dev" caption="Biểu hiện FCP: khoảnh khắc màn hình thoát khỏi trang trắng và vẽ ra nội dung đầu tiên (chữ hoặc logo)." source-label="web.dev (CC BY 4.0)" source-url="https://web.dev/articles/fcp" />

2. **"Nội dung chính đã hiện ra chưa?"** → Đo bằng **LCP** (*Largest Contentful Paint*): thời điểm phần tử lớn nhất trong khung nhìn ban đầu (thường là ảnh banner hero hoặc tiêu đề lớn) vẽ xong hoàn toàn. Lưu ý: LCP chỉ tính phần diện tích nằm trong viewport và dừng ghi nhận ngay khi người dùng tương tác.

   <ConceptFigure src="/images/concepts/lcp-timeline-webdev.png" alt="Minh họa chuỗi khung hình LCP trên cnn.com" caption="Biểu hiện LCP: khung màu xanh lá đánh dấu phần tử lớn nhất trong khung nhìn (ảnh hero/tiêu đề chính) hoàn tất hiển thị." source-label="web.dev (CC BY 4.0)" source-url="https://web.dev/articles/lcp" />

3. **"Tôi bấm nút 'Mua ngay' trang có bị đơ không?"** → Đo bằng **INP** (*Interaction to Next Paint*): độ trễ của **tương tác chậm nhất** (loại trừ ~2% ngoại lệ cực đoan ở phân vị 98) từ lúc click/chạm/gõ phím tới khi khung hình phản hồi được vẽ ra, gồm 3 pha: *Input Delay + Processing Duration + Presentation Delay*. Trong môi trường test tự động không có người bấm thật, Lighthouse dùng **TBT** (*Total Blocking Time* — tổng **phần thời gian vượt quá 50ms** của mọi Long Task giữa FCP và TTI; ví dụ tác vụ 70ms chỉ cộng **20ms** vào TBT) làm chỉ số dự đoán thay thế ([web.dev - Measuring Web Vitals](https://web.dev/articles/vitals-measurement-getting-started)).

   <ConceptFigure video="/images/concepts/inp-responsiveness-webdev.mp4" alt="So sánh INP kém (đơ giao diện) vs INP tốt (phản hồi tức thì)" caption="Biểu hiện INP: bên trái bấm nút bị khựng trễ rõ rệt rồi mới mở; bên phải giao diện phản hồi gần như tức thì." source-label="web.dev (CC BY 4.0)" source-url="https://web.dev/articles/inp" />

4. **"Tôi vừa định bấm nút thì banner quảng cáo bật ra đẩy nút tụt xuống dưới?"** → Đo bằng **CLS** (*Cumulative Layout Shift*): điểm dịch chuyển bố cục bất ngờ lớn nhất trong một cụm cửa sổ phiên (*session window* — chuỗi các lần dịch chuyển cách nhau dưới 1 giây, kéo dài tối đa 5 giây) chứ không cộng dồn vô hạn cả phiên.

   <ConceptFigure video="/images/concepts/cls-shift-webdev.mp4" alt="Minh họa lỗi dịch chuyển bố cục CLS đẩy nhầm nút bấm" caption="Biểu hiện kinh điển của CLS: người dùng định bấm 'No, go back' thì banner tải muộn đẩy tụt nút 'Yes, place my order' vào đúng ngón tay!" source-label="web.dev (CC BY 4.0)" source-url="https://web.dev/articles/cls" />

Theo [web.dev - Defining Core Web Vitals thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds), trang web chỉ đạt chuẩn **Tốt (Good)** khi ít nhất **75% lượt truy cập thực tế (p75)** đạt đồng thời: **LCP ≤ 2.5s** (kém > 4.0s), **INP ≤ 200ms** (kém > 500ms) và **CLS ≤ 0.1** (kém > 0.25). Đạt được điều đó tạo ra **Perceived Performance (Hiệu suất cảm nhận)** — cảm giác trang phản hồi tức thì, đáng tin cậy.

<QuickCheck id="ch0_l1" />

### 3 nguồn tài nguyên hữu hạn & Cách đo ngoài đời thực

Mọi kỹ thuật từ Chương 1 đến Chương 5 đều xoay quanh việc tiết kiệm **3 tài nguyên hữu hạn** trên máy người dùng:
1. **Băng thông & Độ trễ mạng (Bandwidth & RTT):** Trên mạng 4G di động, số vòng khứ hồi mạng (Round-Trip Time) mới là kẻ thù lớn nhất khiến TTFB và LCP đội lên hàng giây.
2. **CPU & Main Thread:** Trình duyệt chạy HTML parsing, CSS calculation, JavaScript execution, Layout và ghi lệnh Paint trên cùng một luồng chính. Bất cứ thứ gì chiếm Main Thread > 50ms đều làm đơ nút bấm (hỏng TBT/INP).

   <ConceptFigure src="/images/concepts/tbt-blocking-webdev.svg" alt="Biểu đồ Main Thread phân biệt thời gian chạy bình thường và Blocking Time (TBT)" caption="Biểu hiện TBT trên Main Thread: phần vượt quá mốc 50ms của mỗi Long Task (tô đỏ) cộng dồn lại thành Total Blocking Time làm đơ nút bấm." source-label="web.dev (CC BY 4.0)" source-url="https://web.dev/articles/tbt" />
3. **RAM & GPU:** Ảnh giải nén khổng lồ, DOM quá sâu hoặc animation sai thuộc tính khiến điện thoại tầm trung rớt khung hình (jank).

::: details Góc nhìn thực tế: Trình duyệt hiện đại không chạy mọi thứ trên 1 luồng
Dù Main Thread vẫn gánh DOM, Style, Layout, ghi lệnh Paint và thực thi JavaScript, Chrome hiện đại đã đẩy nhiều việc nặng sang các luồng nền (worker/compositor/GPU): Preload Scanner, V8 streaming parse/compile JS, giải mã ảnh (Image Decoding), Rasterization và Compositing. Việc phân tách các luồng này sẽ được đào sâu trong chuỗi bài Chương 1, Chương 4 và khóa **Advanced**.
:::

Bạn có thể tự đo 3 chỉ số Core Web Vitals từ người dùng thật bằng thư viện chính thức `web-vitals`:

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

### Quy trình chuẩn & Lỗi cần tránh
- **Lỗi thường gặp:** Chỉ test trên máy tính cấu hình mạnh + Wi-Fi cáp quang rồi kết luận "web chạy rất nhanh", hoặc tối ưu theo tin đồn mà không đo lại.
- **Best Practice (Performance Loop 4 bước):** **Đo baseline** (giả lập **Mobile + CPU 4x slowdown + Slow 4G**) → **Xác định nút thắt lớn nhất** → **Áp dụng đúng kỹ thuật** → **Đo lại để kiểm chứng mức cải thiện**.

::: tip Quay lại báo cáo CrUX đỏ của sếp
Nghịch lý "Lighthouse 98 nhưng CrUX đỏ" xảy ra vì bạn đang đo trong môi trường máy tính quá khỏe (Lab Data) và chưa nhìn tới phản hồi tương tác thật (`INP`). Ngoài thực tế, phần lớn khách hàng dùng điện thoại tầm trung qua mạng 4G yếu — chỉ một ảnh banner bị `loading="lazy"` nhầm chỗ hoặc vài trăm KB JavaScript đồng bộ lập tức kéo LCP và INP xuống mức đỏ.
:::

### Thực hành đo mẫu trong 2 phút
Ta lấy ngay một trang sản phẩm thương mại điện tử mẫu chạy ở chế độ **Mobile (Navigation Mode)** trên Lighthouse để đọc 3 chỉ số Core Web Vitals (**LCP = 3.4s**, **TBT = 410ms** đại diện độ bận cho INP, **CLS = 0.18**) — cả 3 đều đang chạm ngưỡng *Needs Improvement*:

<DevToolsSim preset="lab-ch0-l1" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
1. Mở [PageSpeed Insights](https://pagespeed.web.dev/) hoặc Chrome DevTools (tab **Lighthouse**).
2. Nhập một website bạn hay truy cập (hoặc dự án cá nhân) và chạy phân tích ở chế độ **Mobile**.
3. Ghi lại 3 giá trị LCP, INP/TBT, CLS rồi đối chiếu xem chỉ số nào đang ở mức *Needs Improvement* hoặc *Poor*.
:::

*Tuy nhiên, trước khi lao vào đo dự án của mình trên trình duyệt mở sẵn hằng ngày, có một chi tiết nhỏ đủ làm sai lệch kết quả hàng trăm mili-giây mà nhiều người hay bỏ qua — đó là môi trường đo ở Bài 0.2.*

### Tài liệu tham khảo
- [Web Vitals | web.dev](https://web.dev/articles/vitals)
- [How the Core Web Vitals metrics thresholds were defined | web.dev](https://web.dev/articles/defining-core-web-vitals-thresholds)
- [The most effective ways to improve Core Web Vitals | web.dev](https://web.dev/articles/top-cwv)
