# 02 — NỘI DUNG GIẢNG DẠY CHI TIẾT: OPTIMIZE FRONTEND FOR BEGINNER

> **Quy ước phân biệt nguồn tri thức trong toàn bộ tài liệu:**
> - **[Nguồn tham khảo]:** Các định nghĩa chuẩn, cơ chế trình duyệt, thông số ngưỡng và dữ liệu thực nghiệm được trích dẫn trực tiếp từ tài liệu chính thức (web.dev, MDN Web Docs, Chrome for Developers, Webpack/Vite Docs) kèm đường dẫn URL trực tiếp.
> - **[Phân tích & tổng hợp chuyên sâu]:** Phần diễn giải sư phạm, mô hình tư duy, ví dụ minh họa mã nguồn, bảng so sánh kỹ thuật và kinh nghiệm áp dụng thực tế được biên soạn tổng hợp nhằm giúp học viên tự học trọn vẹn.

---

# PHẦN 0: GIỚI THIỆU KHÓA HỌC

## Bài 0.1: Tổng quan khóa học & Tư duy tối ưu hiệu suất Web

### 1. Giới thiệu và mục tiêu bài học
Rất nhiều lập trình viên Frontend mới bắt đầu tối ưu bằng cách làm theo các mẹo rời rạc trên mạng: thêm `loading="lazy"` cho mọi ảnh, gắn `async` cho mọi script, hoặc cố gắng đạt 100 điểm Lighthouse bằng mọi giá mà không hiểu vì sao điểm số lại tăng hay giảm. Kết quả là đôi khi tối ưu sai chỗ còn khiến trang web chậm hơn.

**Mục tiêu sau bài học:**
- Hiểu rõ bản chất của hiệu suất Frontend theo góc nhìn **trải nghiệm người dùng (User-Centric Performance)** thay vì chỉ nhìn thời gian sự kiện `load`.
- Nắm vững 3 chỉ số **Core Web Vitals** (LCP, INP, CLS) cùng 3 chỉ số chẩn đoán bổ trợ (TTFB, FCP, TBT).
- Định hình bản đồ tư duy xuyên suốt 5 chương học.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Perceived Performance (Hiệu suất cảm nhận):** Cảm giác nhanh hay chậm của người dùng khi tương tác với trang, quan trọng không kém tốc độ đo bằng đồng hồ.
- **Core Web Vitals:** Bộ 3 chỉ số cốt lõi do Google chuẩn hóa nhằm đo lường chất lượng trải nghiệm người dùng thực tế về tốc độ tải, độ phản hồi và độ ổn định hình ảnh ([web.dev - Web Vitals](https://web.dev/articles/vitals)).
- **TTFB (Time to First Byte):** Thời gian từ lúc trình duyệt gửi yêu cầu trang đến khi nhận được byte dữ liệu đầu tiên từ máy chủ.
- **FCP (First Contentful Paint):** Thời điểm trình duyệt vẽ nội dung đầu tiên (văn bản, ảnh, SVG hoặc canvas không trắng) lên màn hình.
- **LCP (Largest Contentful Paint):** Thời điểm phần tử nội dung lớn nhất trong khung nhìn ban đầu (thường là ảnh hero hoặc tiêu đề lớn) được vẽ xong.
- **INP (Interaction to Next Paint):** Độ trễ từ lúc người dùng thực hiện tương tác (click, chạm, gõ phím) đến lúc trình duyệt vẽ khung hình phản hồi tiếp theo, đánh giá trên toàn bộ vòng đời trang ([web.dev - Web Vitals](https://web.dev/articles/vitals)).
- **CLS (Cumulative Layout Shift):** Tổng điểm dịch chuyển bố cục bất ngờ của các phần tử hiển thị trong suốt phiên truy cập.
- **TBT (Total Blocking Time):** Tổng thời gian giữa FCP và thời điểm trang sẵn sàng tương tác mà Main Thread bị chặn bởi các tác vụ kéo dài trên 50ms — đây là chỉ số thay thế (lab proxy) tốt nhất cho INP trong môi trường phòng thí nghiệm ([web.dev - Getting started with measuring Web Vitals](https://web.dev/articles/vitals-measurement-getting-started)).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [web.dev - Defining Core Web Vitals thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds), một trang web đạt chuẩn trải nghiệm tốt khi ít nhất **75% lượt truy cập thực tế (75th percentile)** thỏa mãn đồng thời 3 ngưỡng:
- **LCP $\le 2.5\text{s}$** (kém khi $> 4.0\text{s}$)
- **INP $\le 200\text{ms}$** (kém khi $> 500\text{ms}$)
- **CLS $\le 0.1$** (kém khi $> 0.25$)

**[Phân tích & tổng hợp chuyên sâu]** Hãy hình dung quá trình người dùng mở một trang thương mại điện tử qua 4 câu hỏi tâm lý:
1. *"Trang có đang phản hồi không?"* → Đo bằng **TTFB** và **FCP**.
2. *"Nội dung chính đã hiện ra chưa?"* → Đo bằng **LCP**.
3. *"Tôi bấm nút 'Mua ngay' trang có bị đơ không?"* → Đo bằng **INP** (và **TBT** khi test local).
4. *"Tôi định bấm nút mà tự nhiên banner tải ra đẩy nút nhảy xuống dưới?"* → Đo bằng **CLS**.

Mỗi chương trong khóa học giải quyết trực diện các nút thắt đằng sau 4 câu hỏi này: Chương 1–3 tối ưu chủ yếu cho FCP, LCP và CLS; Chương 4 tối ưu trực tiếp cho TBT và INP; Chương 5 dạy cách đo lường chính xác cả 4 câu hỏi.

### 4. Phân tích bản chất & Cơ chế hoạt động
Hiệu suất Frontend luôn bị chi phối bởi **3 nguồn tài nguyên hữu hạn** trên thiết bị người dùng:
1. **Băng thông & Độ trễ mạng (Network Bandwidth & Latency):** Trên mạng di động 3G/4G thực tế, độ trễ vòng lặp (RTT) mới là kẻ thù lớn nhất, không chỉ tốc độ tải Mbps.
2. **CPU & Main Thread:** Trình duyệt chạy HTML parsing, CSS calculation, JavaScript execution, Layout và Paint trên cùng một luồng chính (Main Thread). Bất cứ thứ gì chiếm Main Thread lâu đều gây đơ giao diện.
3. **Bộ nhớ (RAM) & GPU:** Ảnh quá lớn, DOM quá sâu hoặc animation sai thuộc tính CSS gây tiêu tốn bộ nhớ và rớt khung hình (jank).

### 5. Ví dụ minh họa cụ thể
**[Nguồn tham khảo]** Theo [web.dev - Web Vitals](https://web.dev/articles/vitals), bạn có thể đo các chỉ số Core Web Vitals thực tế của người dùng bằng thư viện chính thức `web-vitals`:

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

---

## Bài 0.2: Tài liệu, Source Code & Thiết lập môi trường thực hành

### 1. Giới thiệu và mục tiêu bài học
Để học hiệu suất Frontend một cách khoa học, bạn cần một môi trường đo đạc "sạch" (không bị nhiễu bởi extension trình duyệt, cache cũ, hay dev server chưa build).

**Mục tiêu sau bài học:**
- Biết cách chuẩn bị trình duyệt sạch (Incognito Profile) để đo hiệu suất không nhiễu.
- Hiểu sự khác biệt sống còn giữa **Development Mode** và **Production Build** khi đánh giá hiệu suất.
- Tổ chức thư mục thực hành mẫu để dùng xuyên suốt từ Chương 1 đến Chương 5.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Clean Profiling Environment:** Môi trường trình duyệt không có tiện ích mở rộng (extensions) — vì AdBlock, React DevTools, Grammarly... đều tiêm thêm script vào trang và làm sai lệch số liệu Main Thread & Network.
- **Development Build vs. Production Build:** Bản dev chứa HMR (Hot Module Replacement), source map đầy đủ, mã chưa minify, cảnh báo runtime — dung lượng có thể lớn gấp 5–10 lần bản production.
- **Throttling:** Giả lập mạng chậm (Slow 4G, 3G) và CPU yếu (4x/6x slowdown) trong DevTools.

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Hướng dẫn chính thức của [Chrome DevTools - Analyze runtime performance](https://developer.chrome.com/docs/devtools/performance) nhấn mạnh luôn mở Google Chrome ở **Incognito Mode** khi profile hiệu suất để tránh nhiễu từ extension, đồng thời bật **CPU 4x slowdown** để mô phỏng thiết bị di động.

**[Phân tích & tổng hợp chuyên sâu]** Quy tắc vàng khi đo dự án local:
- **KHÔNG BAO GIỜ** chạy Lighthouse hay đo bundle size trên `npm run dev` (`vite` / `webpack-dev-server`).
- **LUÔN LUÔN** chạy bản build sản phẩm:
```bash
npm run build
npm run preview   # hoặc npx serve dist -s
```

### 4. Thiết lập dự án thực hành mẫu xuyên suốt khóa học
Khởi tạo một workspace nhỏ bằng Node.js + Vite để thực hành mọi kỹ thuật trong khóa:
```bash
npm create vite@latest perf-lab -- --template vanilla
cd perf-lab
npm install
```
Cấu trúc thư mục đề xuất:
```text
perf-lab/
├── index.html          # Thực hành Chương 1 & 3 (CRP, blocking, preload, defer, lazy)
├── src/
│   ├── main.js         # Thực hành Chương 2 & 4 (code splitting, tree shaking, long task)
│   ├── heavy-chart.js  # Module nặng dùng để demo dynamic import()
│   └── utils.js        # Demo tree shaking (exported used vs unused functions)
└── vite.config.js      # Cấu hình build, minify, chunking
```

### 5. Những lỗi thường gặp và Best Practices
- **Lỗi:** Đo tốc độ trang trên localhost với mạng không throttle rồi thấy mọi file tải trong 2ms, từ đó bỏ qua việc tối ưu hình ảnh và nén Gzip/Brotli.
- **Best Practice:** Khi test local, luôn bật **Disable cache** trong Network Tab (để mô phỏng người dùng truy cập lần đầu — cold cache) và đặt Network Throttling ở mức **Slow 4G** hoặc **Fast 4G**.

### 6. Bài tập thực hành
Khởi tạo dự án `perf-lab`, chạy `npm run build && npm run preview`, mở URL preview trong cửa sổ **Chrome Incognito**, mở DevTools (`F12` hoặc `Cmd+Option+I`) và kiểm tra 4 tab sẽ dùng suốt khóa học: **Network**, **Lighthouse**, **Performance**, và **Coverage** (mở qua Command Menu `Ctrl/Cmd + Shift + P` → gõ `Show Coverage`).

### 7. Tài liệu tham khảo
- [Analyze runtime performance | Chrome DevTools](https://developer.chrome.com/docs/devtools/performance)
- [Why Vite - Why Bundle for Production | Vite](https://v5.vite.dev/guide/why)

---

# CHƯƠNG 1: GỐC RỄ TỐI ƯU

> **Mục tiêu tổng thể của Chương 1:** Hiểu tận gốc cách trình duyệt biến mã nguồn HTML, CSS, JavaScript thành điểm ảnh trên màn hình. Đây là nền tảng giải thích *tại sao* mọi kỹ thuật ở Chương 2–5 lại có tác dụng.

---

## Bài 1.1: Critical Rendering Path (CRP)

### 1. Giới thiệu và mục tiêu bài học
Khi người dùng gõ URL và nhấn Enter, máy chủ trả về các byte văn bản HTML. Trình duyệt không thể hiển thị trực tiếp chữ `<div class="card">` cho người dùng xem; nó phải trải qua một dây chuyền chuyển đổi nghiêm ngặt gọi là **Critical Rendering Path (CRP)**.

**Mục tiêu sau bài học:**
- Mô tả đầy đủ 6 bước trong chuỗi Critical Rendering Path.
- Hiểu rõ mối quan hệ giữa DOM, CSSOM và Render Tree.
- Phân biệt được giai đoạn nào tốn chi phí tính toán cao nhất (Layout/Reflow vs. Paint vs. Composite).

### 2. Các khái niệm và thuật ngữ quan trọng
- **Critical Rendering Path (CRP):** Chuỗi các bước mà trình duyệt thực hiện để chuyển đổi HTML, CSS và JavaScript thành các điểm ảnh (pixels) hiển thị trên màn hình ([MDN - Critical rendering path](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path)).
- **DOM (Document Object Model):** Cây đối tượng biểu diễn cấu trúc nội dung của tài liệu HTML.
- **CSSOM (CSS Object Model):** Cây đối tượng biểu diễn toàn bộ các quy tắc kiểu dáng (styles) áp dụng cho tài liệu.
- **Render Tree (Cây kết xuất):** Cây kết hợp từ DOM và CSSOM, chỉ chứa những nút **thực sự hiển thị** trên màn hình.
- **Layout (Reflow):** Bước tính toán hình học — xác định tọa độ $(x, y)$, chiều rộng (`width`) và chiều cao (`height`) chính xác của từng phần tử trong viewport.
- **Paint (Rasterization):** Bước điền màu sắc, văn bản, viền, bóng đổ, hình ảnh cho từng phần tử vào các lớp (layers).
- **Composite:** Bước ghép các lớp (layers) đã vẽ theo đúng thứ tự xếp chồng (`z-index`) lên màn hình (thường được tăng tốc bởi GPU).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [MDN - Critical rendering path](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path) và [MDN - How browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work), hành trình từ byte thô đến pixel diễn ra theo 6 bước chính:

1. **Xây dựng DOM (HTML Parsing):**
   Trình duyệt nhận luồng byte HTML → chuyển thành ký tự (theo UTF-8) → tách thành **Tokens** (`<html>`, `<head>`, `<body>`, `<p>`) → chuyển token thành **Nodes** → liên kết thành cây **DOM**.
   *Đặc điểm quan trọng:* DOM được xây dựng **tăng dần (incrementally)** — trình duyệt có thể bắt đầu parse ngay khi nhận được những gói tin (chunks) HTML đầu tiên mà không cần đợi toàn bộ file HTML tải xong.

2. **Xây dựng CSSOM (CSS Parsing):**
   Khi gặp thẻ `<link rel="stylesheet">` hoặc `<style>`, trình duyệt parse CSS thành cây **CSSOM**.
   *Đặc điểm quan trọng:* Khác với DOM, CSS có tính chất **Cascade (xếp tầng và ghi đè)** — một quy tắc viết ở cuối file CSS có thể ghi đè quy tắc ở đầu file. Vì vậy trình duyệt **không thể dùng CSSOM chưa hoàn chỉnh** để vẽ trang; nó buộc phải xây xong toàn bộ CSSOM trước khi bước sang giai đoạn tạo Render Tree.

3. **Tạo Render Tree (DOM + CSSOM):**
   Trình duyệt duyệt từ gốc cây DOM, bỏ qua các nút không hiển thị (như `<head>`, `<meta>`, `<script>`, và mọi phần tử có `display: none`), sau đó gắn các quy tắc CSSOM tương ứng vào từng nút hiển thị.
   *Lưu ý tinh tế:* Phần tử có `visibility: hidden` hoặc `opacity: 0` **vẫn nằm trong Render Tree** vì nó vẫn chiếm diện tích trong bố cục; chỉ `display: none` mới bị loại khỏi Render Tree.

4. **Layout (Reflow):**
   Trình duyệt dựa vào kích thước khung nhìn (viewport) để tính toán kích thước và vị trí chính xác của từng hộp (Box Model) trong Render Tree. Mọi đơn vị tương đối (`%`, `em`, `rem`, `vw`, `flex`, `grid`) đều được quy đổi thành pixel tuyệt đối ở bước này.

5. **Paint:**
   Chuyển đổi các hộp hình học từ bước Layout thành các điểm ảnh thực tế (nền, chữ, viền, đổ bóng, hình ảnh).

6. **Composite:**
   Vì một số phần tử có thể chồng lên nhau hoặc nằm trên các lớp riêng biệt (như `transform`, `opacity`, `position: fixed`, `will-change`), trình duyệt ghép các layer này lại theo đúng thứ tự để xuất ra khung hình cuối cùng trên màn hình.

### 4. Phân tích bản chất & Cơ chế hoạt động
**[Phân tích & tổng hợp chuyên sâu]** Vì sao hiểu 6 bước này lại là "chìa khóa vạn năng" của tối ưu Frontend?
- **Lần vẽ đầu tiên (Initial Render):** Tốc độ FCP và LCP bị quyết định bởi thời gian hoàn thành `DOM + CSSOM → Render Tree → Layout → Paint`. Bất kỳ tài nguyên nào làm chậm DOM hoặc CSSOM đều đẩy lùi thời điểm người dùng nhìn thấy trang.
- **Các lần cập nhật sau (Runtime Updates):** Khi JavaScript thay đổi CSS bằng `element.style.width = '200px'`, trình duyệt phải chạy lại từ bước **Layout → Paint → Composite** (rất tốn CPU). Ngược lại, nếu chỉ thay đổi `transform: translateX(100px)` hoặc `opacity`, trình duyệt có thể bỏ qua cả Layout và Paint, đi thẳng tới **Composite** trên GPU — đây là lý do animation bằng `transform`/`opacity` đạt 60fps mượt mà và không gây CLS.

### 5. Ví dụ minh họa cụ thể
Xét đoạn HTML + CSS tối giản sau:
```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="/styles.css" />
  <title>CRP Demo</title>
</head>
<body>
  <header class="hero">
    <h1>Tối ưu hiệu suất Web</h1>
    <p class="hidden-note">Ghi chú ẩn</p>
  </header>
</body>
</html>
```
```css
.hero { padding: 24px; color: #111; }
.hidden-note { display: none; }
```
- **DOM Tree:** Có cả `<head>`, `<header>`, `<h1>`, và `<p class="hidden-note">`.
- **Render Tree:** Chỉ còn `<body>` → `<header class="hero">` → `<h1>`. Cả `<head>` lẫn `<p class="hidden-note">` đều bị loại bỏ trước khi tính Layout.

### 6. Ứng dụng trong thực tế
- Giữ kích thước DOM gọn gàng (tránh lồng ghép hàng nghìn thẻ `<div>` dư thừa), vì DOM lớn làm chậm cả Style Recalculation lẫn Layout.
- Tránh đọc và ghi thuộc tính layout xen kẽ trong vòng lặp JavaScript (hiện tượng **Layout Thrashing / Forced Synchronous Layout**, ví dụ đọc `el.offsetHeight` ngay sau khi gán `el.style.height`).

### 7. Những lỗi thường gặp và Best Practices
- **Lỗi:** Nghĩ rằng ẩn một danh sách 5.000 item bằng `visibility: hidden` sẽ giúp trình duyệt không phải tính Layout cho chúng. (Thực tế: chúng vẫn nằm trong Render Tree và vẫn tốn Layout!)
- **Best Practice:** Với nội dung chưa cần hiển thị, dùng `display: none`, không render vào DOM, hoặc dùng `content-visibility: auto` để trình duyệt bỏ qua Layout/Paint cho phần tử ngoài màn hình.

### 8. Bài tập thực hành
Mở Chrome DevTools → tab **Performance** → bấm Record & Reload một trang web bất kỳ → phóng to khung thời gian đầu tiên (0–500ms) và xác định đúng vị trí các thanh màu tương ứng với: **Parse HTML**, **Parse Stylesheet**, **Recalculate Style**, **Layout**, **Paint**, và **Composite Layers**.

### 9. Tài liệu tham khảo
- [Critical rendering path | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path)
- [Populating the page: how browsers work | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work)
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)

---

## Bài 1.2: Blocking Resource — Render Blocking

### 1. Giới thiệu và mục tiêu bài học
Trong chuỗi CRP, một số tài nguyên buộc trình duyệt phải **tạm dừng việc vẽ (rendering)** cho đến khi chúng được tải xong và xử lý xong. Đó chính là **Render-Blocking Resources**.

**Mục tiêu sau bài học:**
- Định nghĩa chính xác Render-Blocking Resource và hiểu lý do trình duyệt bắt buộc phải chặn render với CSS.
- Hiểu hiện tượng FOUC (Flash of Unstyled Content).
- Biết cách giảm phạm vi Render-Blocking bằng thuộc tính `media` và hiểu cơ chế mới `blocking="render"`.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Render-Blocking Resource:** Tài nguyên mà trình duyệt phải tải và xử lý hoàn tất trước khi có thể hiển thị nội dung lên màn hình ([MDN - Render-blocking](https://developer.mozilla.org/en-US/docs/Glossary/Render_blocking)).
- **FOUC (Flash of Unstyled Content):** Hiện tượng trang web lóe lên dưới dạng chữ trắng đen thô sơ, vỡ bố cục trong tích tắc rồi mới đột ngột nhảy sang giao diện đã có CSS ([web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner)).
- **Media Query trên `<link>`:** Thuộc tính `media="..."` cho phép trình duyệt biết file CSS đó chỉ áp dụng cho điều kiện cụ thể (in ấn, màn hình ngang, v.v.).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [web.dev - Understand the critical path](https://web.dev/learn/performance/understanding-the-critical-path), mặc định các thẻ `<link rel="stylesheet">` đặt trong `<head>` là **render-blocking** — chúng chặn việc vẽ toàn bộ trang cho đến khi CSSOM được xây xong.
Tuy nhiên, **không phải mọi file CSS đều phải chặn render!** Nếu một stylesheet có thuộc tính `media` không khớp với thiết bị hiện tại (ví dụ `media="print"` khi người dùng đang xem trên màn hình, hoặc `media="(min-width: 1200px)"` khi đang xem trên điện thoại rộng 375px), trình duyệt **vẫn tải file CSS đó ở mức ưu tiên thấp**, nhưng **KHÔNG chặn việc render trang**.

Ngoài ra, Chrome 105+ giới thiệu thuộc tính chuẩn HTML `blocking="render"` cho phép lập trình viên chủ động đánh dấu một `<link>`, `<script>` hoặc `<style>` là render-blocking trong những trường hợp đặc biệt cần ngăn giao diện hiển thị trước khi tài nguyên đó sẵn sàng ([web.dev - Understand the critical path](https://web.dev/learn/performance/understanding-the-critical-path)).

### 4. Phân tích bản chất & Cơ chế hoạt động
**[Phân tích & tổng hợp chuyên sâu]** Tại sao CSS chặn **Render** nhưng **KHÔNG chặn HTML Parser** (trừ khi đằng sau nó có một thẻ `<script>` đồng bộ)?
- Khi gặp `<link rel="stylesheet" href="app.css">`, trình duyệt gửi request tải `app.css`, đồng thời **vẫn tiếp tục parse các thẻ HTML phía dưới** để xây DOM.
- Nhưng ngay cả khi DOM đã xây xong, giai đoạn **Render Tree** vẫn phải dừng lại chờ `app.css` tải xong và dựng xong CSSOM. Nếu cố vẽ trước khi có CSSOM, người dùng sẽ bị FOUC và trình duyệt sẽ tốn công Layout/Paint lại lần thứ 2 ngay sau đó.

### 5. Ví dụ minh họa cụ thể
```html
<!-- CHẶN RENDER trên mọi thiết bị -->
<link rel="stylesheet" href="/css/main.css" />

<!-- KHÔNG CHẶN RENDER trên màn hình (chỉ chặn khi in ấn) -->
<link rel="stylesheet" href="/css/print.css" media="print" />

<!-- KHÔNG CHẶN RENDER trên mobile (chỉ chặn khi viewport >= 1024px) -->
<link rel="stylesheet" href="/css/desktop-layout.css" media="(min-width: 1024px)" />
```

### 6. Ứng dụng trong thực tế
- Kiểm tra mọi thư viện UI (Bootstrap, Ant Design, Tailwind chưa purge, Google Fonts): một file CSS 300KB đặt trong `<head>` trên mạng 3G có thể trì hoãn FCP/LCP thêm 1–2 giây.
- Tách CSS chuyên biệt (print styles, desktop-only styles, theme phụ) ra file riêng kèm thuộc tính `media`, hoặc tải bất đồng bộ cho CSS không thuộc màn hình đầu tiên (chi tiết ở Bài 3.5).

### 7. Những lỗi thường gặp và Best Practices
- **Lỗi 1:** Dùng `@import url("other.css");` bên trong file CSS. Điều này tạo ra chuỗi tải nối tiếp (CSS cha tải xong → mới phát hiện CSS con → mới bắt đầu tải CSS con), kéo dài thời gian Render-Blocking gấp đôi.
- **Lỗi 2:** Nhúng nguyên bộ CSS của trang Admin hoặc trang Checkout vào file `global.css` tải ở Trang chủ.
- **Best Practice:** Tránh tuyệt đối `@import` trong CSS; luôn dùng `<link rel="stylesheet">` trực tiếp trong HTML và tách CSS theo trang/component.

### 8. Bài tập thực hành
Tạo 1 file HTML nhúng 2 file CSS: `base.css` (không có `media`) và `print.css` (có `media="print"`). Mở Chrome DevTools → Network Tab → kiểm tra cột **Priority** của hai file này (bạn sẽ thấy `base.css` có mức **Highest** còn `print.css` có mức **Lowest**).

### 9. Tài liệu tham khảo
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
- [Render-blocking - Glossary | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Glossary/Render_blocking)

---

## Bài 1.3: Blocking Resource — Parser Blocking

### 1. Giới thiệu và mục tiêu bài học
Nếu CSS là **Render-Blocking** (chặn vẽ, không chặn đọc HTML), thì JavaScript truyền thống (`<script src="..."></script>` không có `async`/`defer`) còn nghiêm trọng hơn: nó là **Parser-Blocking** — buộc trình duyệt phải dừng hẳn việc đọc HTML lại.

**Mục tiêu sau bài học:**
- Hiểu rõ tại sao `<script>` thông thường chặn HTML Parser.
- Hiểu "cái bẫy kép" nguy hiểm: mối quan hệ phụ thuộc giữa **CSSOM và JavaScript** (CSS có thể gián tiếp chặn thực thi JS, và JS chặn luôn HTML Parser!).

### 2. Các khái niệm và thuật ngữ quan trọng
- **HTML Parser:** Bộ phân tích cú pháp đọc luồng HTML từ trên xuống dưới để dựng cây DOM.
- **Parser-Blocking Resource:** Tài nguyên buộc HTML Parser phải dừng việc xây dựng DOM cho đến khi tài nguyên đó được tải về và thực thi xong ([web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner)).
- **Script-Blocked-by-CSSOM:** Hiện tượng trình duyệt không dám chạy đoạn `<script>` inline hoặc external nếu phía trên nó có một file CSS đang tải dở.

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner), khi HTML Parser gặp một thẻ `<script>` không có thuộc tính `async` hoặc `defer`, nó phải tạm dừng phân tích tài liệu HTML vì trình duyệt không thể đoán trước liệu đoạn JavaScript đó có gọi `document.write()` hoặc sửa đổi trực tiếp cấu trúc cây DOM hay không.

**[Phân tích & tổng hợp chuyên sâu]** Cơ chế **chặn dây chuyền (CSS → JS → HTML)** là điều rất nhiều lập trình viên bỏ sót:
Giả sử trong `<head>` bạn viết:
```html
<link rel="stylesheet" href="/slow-theme.css" />
<script>
  const color = getComputedStyle(document.body).color;
</script>
```
1. Trình duyệt gặp `slow-theme.css` → bắt đầu tải CSS (tốn 1.5 giây). HTML Parser vẫn đi tiếp.
2. HTML Parser gặp thẻ `<script>` ngay bên dưới.
3. Đoạn JS này có thể truy vấn style (như `getComputedStyle`), nên trình duyệt **không được phép chạy JS trước khi CSSOM hoàn tất**.
4. Thế là `<script>` phải chờ `slow-theme.css` tải xong → HTML Parser phải chờ `<script>` chạy xong → **Toàn bộ việc dựng DOM bị đóng băng 1.5 giây** chỉ vì một đoạn inline script nhỏ đặt ngay sau CSS!

### 4. So sánh Render-Blocking vs. Parser-Blocking

| Tiêu chí | Render-Blocking (VD: `<link rel="stylesheet">`) | Parser-Blocking (VD: `<script src="...">` không `async`/`defer`) |
| :--- | :--- | :--- |
| **Có dừng HTML Parser dựng DOM không?** | Không (trừ khi gặp `<script>` phía sau) | **Có**, dừng hẳn việc dựng DOM tại vị trí thẻ `<script>` |
| **Có dừng việc vẽ (Paint) lên màn hình không?** | **Có**, chờ CSSOM hoàn tất | **Có**, vì DOM chưa dựng xong và Main Thread đang bận chạy JS |
| **Mức độ nguy hiểm** | Cao (chặn FCP/LCP) | **Rất cao** (chặn DOM, chặn tải tài nguyên phía sau nếu không có Preload Scanner, chặn Main Thread) |
| **Cách hóa giải chính** | Tách Critical CSS, dùng `media`, thu gọn CSS | Dùng `defer`, `async`, `type="module"`, hoặc đặt cuối `<body>` |

### 5. Ví dụ minh họa cụ thể
```html
<!-- ANTI-PATTERN: Đặt script đồng bộ nặng trong <head> -->
<head>
  <link rel="stylesheet" href="/styles.css" />
  <script src="/vendor-heavy.js"></script> <!-- Chặn HTML Parser & chờ CSSOM! -->
</head>
<body>
  <h1>Nội dung người dùng muốn đọc ngay</h1>
</body>
```
Trong ví dụ trên, người dùng sẽ nhìn thấy màn hình trắng tinh cho tới khi: `styles.css` tải & parse xong → `vendor-heavy.js` tải, parse, compile & chạy xong → lúc đó trình duyệt mới đọc tới thẻ `<h1>`.

### 6. Ứng dụng trong thực tế
- Kiểm tra các script bên thứ 3 (như script A/B testing, analytics, chat widget): nếu nhúng dạng `<script src="..."></script>` trong `<head>`, chỉ cần máy chủ bên thứ 3 phản hồi chậm 3 giây là toàn bộ website của bạn trắng xóa 3 giây.

### 7. Những lỗi thường gặp và Best Practices
- **Lỗi:** Viết các đoạn `<script>` inline nhỏ (ví dụ khởi tạo biến global hay đọc cookie) đặt *sau* `<link rel="stylesheet">` trong `<head>`.
- **Best Practice:** Nếu bắt buộc có inline script không cần đọc CSS, hãy đặt nó **trước** thẻ `<link rel="stylesheet">`; với mọi external script thông thường, hãy dùng `defer` hoặc `type="module"`.

### 8. Bài tập thực hành
Trong dự án `perf-lab`, thử đặt một file JS nặng (hoặc một vòng lặp `for` tốn 300ms) trong `<head>` không có `defer`, rồi chuyển sang có `defer`. Ghi nhận sự thay đổi của sự kiện `DOMContentLoaded` (vạch xanh dương) trong Chrome DevTools Network Tab.

### 9. Tài liệu tham khảo
- [Don't fight the browser preload scanner | web.dev](https://web.dev/articles/preload-scanner)
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)

---

## Bài 1.4: Blocking Resource — Preload Scanner

### 1. Giới thiệu và mục tiêu bài học
Ở Bài 1.3 ta thấy HTML Parser bị dừng lại khi gặp `<script>` đồng bộ. Nếu trình duyệt cứ ngồi yên chờ script đó tải xong rồi mới đọc tiếp HTML phía dưới thì tốc độ web sẽ cực kỳ thảm họa. Để cứu vãn tình hình, các trình duyệt hiện đại đều tích hợp một "trợ lý siêu tốc" chạy song song: **Preload Scanner** (còn gọi là Speculative Parser).

**Mục tiêu sau bài học:**
- Hiểu bản chất hoạt động của Preload Scanner.
- Nhận diện các kỹ thuật code phổ biến vô tình **che giấu tài nguyên khỏi Preload Scanner** (khiến trang tải chậm đi đáng kể).

### 2. Các khái niệm và thuật ngữ quan trọng
- **Preload Scanner (Trình quét tải trước):** Một trình phân tích HTML phụ (secondary HTML parser) nhẹ hơn, chạy song song khi HTML Parser chính bị chặn, có nhiệm vụ quét trước mã HTML thô để phát hiện sớm URL của CSS, JS, ảnh, font và bắt đầu tải qua mạng ngay lập tức ([web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner)).
- **Discoverability (Khả năng phát hiện sớm):** Mức độ dễ dàng để trình duyệt tìm thấy URL của một tài nguyên ngay trong mã nguồn HTML ban đầu mà không cần chạy JS hay parse CSS.

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [web.dev - Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner) và [MDN - How browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work):
- Khi HTML Parser chính bị kẹt ở một thẻ `<script>` hoặc chờ tài nguyên, **Preload Scanner** không dựng DOM, không chạy JS; nó chỉ lướt nhanh qua luồng byte HTML tìm các thẻ có thuộc tính tài nguyên (`<img src>`, `<link href>`, `<script src>`) và đẩy chúng vào hàng đợi tải mạng ở chế độ nền.
- Nhờ vậy, khi HTML Parser chính được giải phóng và đi tới thẻ `<img src="hero.jpg">`, bức ảnh đó nhiều khả năng **đã tải xong hoặc đang tải giữa chừng**, thay vì lúc đó mới bắt đầu gửi request!

### 4. Phân tích bản chất: Khi nào lập trình viên "đánh nhau" với Preload Scanner?
**[Phân tích & tổng hợp chuyên sâu]** Preload Scanner cực nhanh nhưng lại **"mù" JavaScript và "mù" CSS**. Nó chỉ đọc được **HTML thô (raw HTML markup)**. Do đó, 4 sai lầm kinh điển sau đây khiến Preload Scanner hoàn toàn bó tay:

1. **Tạo thẻ bằng JavaScript (Client-Side Rendering / `document.createElement`):**
   Nếu ảnh Hero (LCP) chỉ được render sau khi React/Vue tải JS, chạy JS, gọi API rồi mới gắn `<img src="...">` vào DOM, Preload Scanner không hề biết sự tồn tại của bức ảnh đó trong HTML ban đầu ([web.dev - Optimize resource loading](https://web.dev/learn/performance/optimize-resource-loading)).
2. **Dùng `data-src` thay vì `src` cho ảnh quan trọng (Hero/LCP):**
   Các thư viện lazy-load cũ hay viết `<img data-src="hero.jpg">`. Preload Scanner chỉ nhìn `src`/`srcset`, không hiểu `data-src`! Theo thống kê của [web.dev - The most effective ways to improve Core Web Vitals](https://web.dev/articles/top-cwv), có tới 7% trang web vô tình giấu ảnh LCP sau `data-src`.
3. **Đặt ảnh Hero bằng CSS `background-image: url(...)`:**
   Preload Scanner không parse file CSS bên ngoài. Trình duyệt phải chờ tải HTML → tải CSS → parse CSS → dựng DOM + CSSOM → mới biết phần tử đó dùng `background-image` để đi tải ảnh!
4. **Dùng CSS `@import` hoặc tải font/ảnh giấu sâu trong chuỗi phụ thuộc:**
   Tạo ra **Critical Request Chain** dài nhiều bước nối tiếp nhau thay vì tải song song.

### 5. Ví dụ minh họa cụ thể
```html
<!-- TỆ: Preload Scanner KHÔNG nhìn thấy hero.webp -->
<div class="hero-banner"></div>
<!-- Trong style.css: .hero-banner { background-image: url('/images/hero.webp'); } -->

<!-- TỐT: Preload Scanner phát hiện và tải hero.webp NGAY LẬP TỨC -->
<img
  src="/images/hero.webp"
  width="1200"
  height="600"
  alt="Banner khóa học"
  fetchpriority="high"
/>
```

### 6. Ứng dụng trong thực tế
- **Ưu tiên SSR/SSG cho nội dung Above-the-fold:** Với các ứng dụng React/Vue lớn (Next.js, Nuxt), việc trả về HTML có sẵn thẻ `<img>` của phần tử LCP giúp Preload Scanner tải ảnh ngay khi nhận HTML, thường cải thiện LCP từ 0.5s đến hơn 1.5s.
- Nếu bắt buộc phải dùng `background-image` trong CSS cho ảnh Hero, hãy cứu vãn bằng `<link rel="preload" as="image" href="/images/hero.webp" fetchpriority="high">` trong `<head>` (sẽ học kỹ ở Bài 3.3).

### 7. Những lỗi thường gặp và Best Practices
- **Lỗi:** Chèn thẻ `<script>` bằng JavaScript (`document.head.appendChild(script)`) cho các script quan trọng — Preload Scanner không thấy được.
- **Best Practice:** Đảm bảo mọi tài nguyên quan trọng cho màn hình đầu tiên (CSS chính, ảnh LCP, JS cốt lõi) đều xuất hiện **tường minh trong mã nguồn HTML ban đầu** (hoặc được khai báo qua `<link rel="preload">`).

### 8. Bài tập thực hành
Tạo 2 bản demo trong `perf-lab`: Bản A hiển thị ảnh 500KB qua `background-image` trong một file `style.css` bên ngoài; Bản B hiển thị đúng ảnh đó qua thẻ `<img src="...">` trong HTML. Bật Network Throttling **Slow 4G** và so sánh thời điểm bắt đầu tải ảnh (Start Time trong Waterfall) giữa 2 bản.

### 9. Tài liệu tham khảo
- [Don't fight the browser preload scanner | web.dev](https://web.dev/articles/preload-scanner)
- [Optimize resource loading | web.dev](https://web.dev/learn/performance/optimize-resource-loading)
- [The most effective ways to improve Core Web Vitals | web.dev](https://web.dev/articles/top-cwv)

---

## Bài 1.5: Blocking Resource — Giải đáp lời khuyên

### 1. Giới thiệu và mục tiêu bài học
Trong cộng đồng Frontend có rất nhiều "lời khuyên truyền miệng" từ 10 năm trước như *"Luôn đặt CSS ở `<head>` và JS ở cuối `<body>`"* hay *"Inline hết CSS để giảm HTTP Request"*. Có lời khuyên vẫn đúng, có lời khuyên đã lỗi thời hoặc chỉ đúng trong điều kiện cụ thể.

**Mục tiêu sau bài học:**
- Giải mã cơ sở khoa học đằng sau 4 lời khuyên kinh điển về Blocking Resources.
- Biết cách chọn giải pháp hiện đại thay thế cho các thói quen cũ.

### 2. Phân tích từng lời khuyên kinh điển

#### Lời khuyên 1: "Luôn đặt `<link rel="stylesheet">` ở trong `<head>`"
- **Đánh giá:** **ĐÚNG và vẫn là chuẩn mực.**
- **Bản chất:** Nếu đặt `<link rel="stylesheet">` ở giữa hoặc cuối `<body>`, trình duyệt sẽ bắt đầu vẽ HTML trước khi thấy CSS, rồi khi gặp CSS lại phải dựng lại CSSOM và vẽ lại toàn bộ trang — gây ra hiện tượng **FOUC** giật màn hình cực kỳ khó chịu và tăng CLS. Đặt trong `<head>` giúp Preload Scanner tải sớm nhất và đảm bảo lần vẽ đầu tiên đã chuẩn giao diện.

#### Lời khuyên 2: "Luôn đặt `<script>` ngay trước thẻ đóng `</body>`"
- **Đánh giá:** **ĐÚNG với trình duyệt cổ xưa, nhưng CHƯA TỐI ƯU bằng `<script defer>` đặt trong `<head>` ở trình duyệt hiện đại.**
- **Phân tích so sánh:**
  - Nếu đặt `<script src="app.js"></script>` ở cuối `<body>`: Trình duyệt không bị chặn parse HTML ở phần trên, nhưng **tới tận cuối file HTML** mới nhìn thấy script (hoặc Preload Scanner phải quét tới cuối mới phát hiện ra), khiến việc tải JS bị trễ.
  - Nếu đặt `<script src="app.js" defer></script>` trong `<head>`: Trình duyệt phát hiện và tải song song **ngay từ những byte đầu tiên** trong `<head>`, KHÔNG chặn HTML Parser, và chỉ thực thi sau khi DOM đã parse xong (trước `DOMContentLoaded`), đồng thời giữ đúng thứ tự các script ([MDN - `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)).

#### Lời khuyên 3: "Inline toàn bộ CSS và JS vào HTML để giảm số lượng HTTP Request"
- **Đánh giá:** **SAI nếu làm đại trà, CHỈ ĐÚNG cho phần Critical siêu nhỏ.**
- **Bản chất:**
  - Nếu inline file CSS 100KB vào HTML, mỗi lần người dùng chuyển sang trang khác trong website, họ phải tải lại 100KB đó vì **HTML thường không được cache lâu dài**, trong khi file `.css` rời có thể cache 1 năm (`Cache-Control: immutable`).
  - Hơn nữa, trong kỷ nguyên HTTP/2 và HTTP/3 (hỗ trợ multiplexing — tải nhiều file song song trên 1 kết nối), việc tách file hợp lý không còn tốn chi phí kết nối như thời HTTP/1.1.
  - Chỉ nên inline **Critical CSS** nhỏ gọn (mục tiêu tổng HTML + Critical CSS nằm gọn trong ~14KB nén của vòng TCP slow-start đầu tiên — [web.dev - Extract critical CSS](https://web.dev/articles/extract-critical-css)).

#### Lời khuyên 4: "Cứ thêm `async` cho tất cả thẻ `<script>` là web sẽ nhanh"
- **Đánh giá:** **NGUY HIỂM — Dễ gây lỗi logic và vẫn có thể chặn HTML Parser.**
- **Bản chất:** Script gắn `async` tải song song, nhưng **ngay giây phút tải xong, nó lập tức ngắt ngang HTML Parser để chạy ngay** và **không đảm bảo thứ tự chạy** ([web.dev - Efficiently load third-party JavaScript](https://web.dev/articles/efficiently-load-third-party-javascript)). Nếu `app.js` phụ thuộc vào `vendor.js` mà cả hai đều gắn `async`, file nào nhỏ hơn tải xong trước sẽ chạy trước → lỗi `ReferenceError` ngẫu nhiên!

### 3. Bảng tổng kết quyết định nhanh

| Tình huống | Nên làm gì? | Tránh làm gì? |
| :--- | :--- | :--- |
| CSS cốt lõi của trang | `<link rel="stylesheet">` trong `<head>` | Đặt cuối `<body>` hoặc dùng `@import` |
| Script chính của ứng dụng | `<script defer>` hoặc `<script type="module">` trong `<head>` | `<script>` trần trong `<head>` |
| Script độc lập (Analytics, Ads) | `<script async>` (hoặc tải trễ sau khi trang ổn định) | `<script>` đồng bộ chặn parser |
| Critical CSS siêu nhỏ (<10KB) | Inline `<style>` trong `<head>` + tải phần còn lại bất đồng bộ | Inline toàn bộ 200KB CSS của cả app |

### 4. Bài tập thực hành
Kiểm tra mã nguồn `index.html` của một dự án bạn đã làm (hoặc một website bất kỳ bằng `View Page Source`). Liệt kê tất cả các thẻ `<link>` và `<script>` trong `<head>` và phân loại: thẻ nào đang là Render-Blocking, thẻ nào là Parser-Blocking, và đề xuất cách sửa lại theo bảng trên.

### 5. Tài liệu tham khảo
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
- [`<script>` HTML script element | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)
- [Extract critical CSS | web.dev](https://web.dev/articles/extract-critical-css)

---

## Bài 1.6: Liên kết việc Tối ưu — Tư duy hệ thống cho toàn khóa học

### 1. Giới thiệu và mục tiêu bài học
Bài học cuối Chương 1 đóng vai trò "bản đồ tổng hợp", kết nối toàn bộ lý thuyết CRP với các kỹ thuật thực chiến bạn sẽ học ở Chương 2, 3, 4 và 5.

**Mục tiêu sau bài học:**
- Nắm vững **3 biến số cốt lõi** để tối ưu Critical Rendering Path.
- Hiểu rõ mỗi kỹ thuật ở các chương sau tác động vào biến số nào.

### 2. Mô hình 3 đòn bẩy tối ưu CRP
**[Phân tích & tổng hợp chuyên sâu]** Để trình duyệt hiển thị pixel đầu tiên nhanh nhất có thể, mọi kỹ thuật tối ưu tải trang đều quy về việc tác động lên ít nhất 1 trong 3 biến số sau:

1. **Giảm số lượng Critical Resources (Tài nguyên nằm trên đường găng):**
   - Biến `<script>` đồng bộ thành `defer`/`async` (Chương 3).
   - Loại bỏ tài nguyên chưa cần cho màn hình đầu tiên bằng `loading="lazy"` và Code Splitting (Chương 2 & 3).
   - Đánh dấu CSS không áp dụng cho thiết bị hiện tại bằng `media="..."` (Chương 1).

2. **Giảm tổng số Critical Bytes (Dung lượng tải của đường găng):**
   - Tách gói mã nguồn (**Code Splitting**) để không tải mã của trang khác (Chương 2).
   - Xóa mã chết (**Tree Shaking**) và dọn CSS/JS thừa qua **Coverage Tab** (Chương 2 & 5).
   - Thu gọn và nén (**Minify + Brotli/Gzip**) (Chương 2).

3. **Rút ngắn Critical Path Length (Số vòng khứ hồi mạng — Round Trips):**
   - Thiết lập kết nối sớm tới domain quan trọng bằng `preconnect` / `dns-prefetch` (Chương 3).
   - Khai báo tài nguyên bị ẩn sâu bằng `preload` và tăng ưu tiên ảnh LCP bằng `fetchpriority="high"` (Chương 3).
   - Loại bỏ chuỗi tải nối tiếp (CSS `@import`, redirect nhiều bước, chuỗi JS → API → ảnh).

### 3. Cầu nối sang các chương tiếp theo
- Sau khi màn hình đầu tiên đã hiện ra nhanh (FCP/LCP tốt), trình duyệt còn phải **phản hồi mượt mà khi người dùng tương tác** — đó là bài toán của **Chương 4 (Event Loop & Long Task)** nhằm tối ưu INP.
- Và để biết chính xác dự án của mình đang nghẽn ở đòn bẩy số 1, số 2, số 3 hay nghẽn ở Main Thread, bạn sẽ dùng bộ tứ công cụ ở **Chương 5 (Network, Lighthouse, Coverage, Performance)**.

### 4. Bài tập tổng hợp Chương 1
Phân tích đoạn HTML sau và chỉ ra **ít nhất 5 vấn đề về CRP / Blocking Resources**, sau đó viết lại bản tối ưu:
```html
<!DOCTYPE html>
<html>
<head>
  <link rel="stylesheet" href="/all-styles.css" />
  <link rel="stylesheet" href="/print.css" />
  <script src="/analytics.js"></script>
  <script src="/app-bundle.js"></script>
</head>
<body>
  <div class="hero" style="background-image: url('/hero.jpg')">
    <h1>Chào mừng đến cửa hàng</h1>
  </div>
</body>
</html>
```
*(Gợi ý đáp án chi tiết nằm trong tài liệu `04PRACTICEANDPROJECTS.md`.)*

### 5. Tài liệu tham khảo
- [Understand the critical path | web.dev](https://web.dev/learn/performance/understanding-the-critical-path)
- [Optimize resource loading | web.dev](https://web.dev/learn/performance/optimize-resource-loading)


---

# CHƯƠNG 2: TỐI ƯU DUNG LƯỢNG RESOURCE HIỆU QUẢ

> **Mục tiêu tổng thể của Chương 2:** Hiểu rõ chi phí thật sự của từng kilobyte tài nguyên gửi xuống trình duyệt (đặc biệt là JavaScript) và làm chủ 3 chiến lược cốt lõi để thu nhỏ dung lượng: **Code Splitting** (tách nhỏ gói), **Tree Shaking** (loại bỏ mã chết), và **Minify & Compress** (thu gọn & nén truyền tải).

---

## Bài 2.1: Giới thiệu tối ưu dung lượng Resource

### 1. Giới thiệu và mục tiêu bài học
Một sai lầm phổ biến của lập trình viên mới là nghĩ rằng *"100KB JavaScript tốn chi phí ngang với 100KB ảnh JPEG"*. Thực tế hoàn toàn khác: JavaScript là loại tài nguyên **đắt đỏ nhất theo từng byte** trên web.

**Mục tiêu sau bài học:**
- Hiểu đầy đủ vòng đời chi phí của một file JavaScript (Download → Decompress → Parse → Compile → Execute).
- Nắm tư duy **Performance Budget (Ngân sách hiệu suất)** và cách kiểm kê tài nguyên của dự án.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Payload Size (Dung lượng truyền tải):** Kích thước dữ liệu thực tế truyền qua mạng sau khi nén (Transfer Size) so với kích thước sau khi giải nén (Resource Size).
- **JavaScript Start-up Cost:** Tổng chi phí tải, giải nén, phân tích cú pháp (parse), biên dịch (compile) và thực thi (execute) mã JS trên Main Thread ([web.dev - JavaScript start-up optimization](https://web.dev/articles/optimizing-content-efficiency-javascript-startup-optimization)).
- **Dependency Graph (Đồ thị phụ thuộc):** Cấu trúc mô tả mọi file và thư viện phụ thuộc lẫn nhau mà bundler (Webpack, Rollup, Vite) xây dựng từ entry point ([webpack - Glossary](https://webpack.js.org/glossary/)).
- **Performance Budget:** Giới hạn định lượng tối đa cho kích thước bundle JS/CSS, ảnh, hoặc thời gian LCP/TBT nhằm ngăn dự án phình to dần theo thời gian.

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [web.dev - JavaScript start-up optimization](https://web.dev/articles/optimizing-content-efficiency-javascript-startup-optimization), giảm dung lượng JavaScript mang lại lợi ích kép trên 3 mặt trận:
1. **Giảm thời gian truyền tải qua mạng (Network Transmission):** Ít byte hơn đồng nghĩa tải nhanh hơn trên mạng di động 3G/4G chập chờn.
2. **Giảm thời gian giải nén (Decompression):** Trình duyệt tốn ít CPU hơn để giải nén Gzip/Brotli.
3. **Giảm thời gian Parse & Compile:** Khác với ảnh (chỉ cần giải mã pixel trên luồng nền), JavaScript sau khi giải nén phải được engine (như V8 trong Chrome) phân tích cú pháp thành AST, biên dịch thành bytecode và thực thi trên Main Thread. Một file JS 200KB nén có thể bung ra thành 700KB–1MB mã thô cần parse!

**[Phân tích & tổng hợp chuyên sâu]** Vì vậy, thứ tự ưu tiên tối ưu dung lượng theo triết lý của các kỹ sư hiệu suất luôn là:
1. **Không gửi mã không cần dùng lúc này** → **Code Splitting** (Bài 2.2).
2. **Không gửi mã không bao giờ dùng** → **Tree Shaking** (Bài 2.3).
3. **Thu gọn và nén chặt nhất phần mã bắt buộc phải gửi** → **Minify & Compress** (Bài 2.4).

### 4. Ví dụ minh họa cụ thể
Cùng dung lượng truyền tải 200KB qua mạng:
- **Ảnh 200KB (WebP):** Tải xong → giải mã ở background thread → vẽ lên màn hình. Hầu như không khóa Main Thread.
- **JavaScript 200KB (nén Brotli ≈ 800KB giải nén):** Tải xong → giải nén → V8 parse + compile (~150–400ms trên điện thoại tầm trung) → thực thi khởi tạo framework → chặn tương tác người dùng (tăng TBT/INP).

### 5. Ứng dụng trong thực tế
- Kiểm tra kích thước thư viện trước khi cài `npm install` (dùng các công cụ phân tích bundle như `rollup-plugin-visualizer` với Vite hoặc `webpack-bundle-analyzer` với Webpack).
- Ví dụ thực tế: Thay `moment.js` (~300KB với toàn bộ locales) bằng `date-fns` (hỗ trợ tree-shaking) hoặc `dayjs` (~2KB) có thể cắt ngay hàng trăm KB khỏi bundle ban đầu.

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi:** Chỉ nhìn cột `Transferred` (đã nén) mà quên nhìn cột `Resource Size` (đã giải nén) trong DevTools — vì CPU của máy người dùng phải parse toàn bộ kích thước **đã giải nén**.
- **Best Practice:** Đặt mục tiêu ngân sách khởi điểm cho dự án mới: tổng JS ban đầu đã nén $\le 150\text{–}200\text{KB}$, CSS ban đầu $\le 50\text{KB}$, và kiểm tra bundle report sau mỗi lần thêm dependency mới.

### 7. Bài tập thực hành
Chạy `npm run build` trong dự án mẫu hoặc dự án cá nhân của bạn, quan sát bảng đầu ra của Vite/Webpack (cột kích thước gốc và cột `gzip`). Thử cài `lodash` và import toàn bộ, build lại để đo mức tăng dung lượng thực tế.

### 8. Tài liệu tham khảo
- [JavaScript start-up optimization | web.dev](https://web.dev/articles/optimizing-content-efficiency-javascript-startup-optimization)
- [Glossary (Code Splitting, Dependency Graph, Tree Shaking) | webpack](https://webpack.js.org/glossary/)

---

## Bài 2.2: Code Splitting

### 1. Giới thiệu và mục tiêu bài học
Khi ứng dụng SPA (React, Vue, Angular) lớn lên tới 20 trang, nếu đóng gói toàn bộ vào một file `bundle.js` duy nhất nặng 1.5MB, người dùng chỉ vào **Trang chủ** cũng bị ép tải cả code của trang **Thanh toán**, **Cài đặt**, và **Biểu đồ Admin**. **Code Splitting** giải quyết triệt để vấn đề này.

**Mục tiêu sau bài học:**
- Hiểu cơ chế hoạt động của Code Splitting và Dynamic `import()`.
- Biết áp dụng 3 chiến lược tách code phổ biến: Route-based, Component/Interaction-based, và Vendor/Common Chunk Splitting.
- Biết cách cấu hình cơ bản trong Vite và Webpack.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Code Splitting (Tách mã):** Kỹ thuật chia mã nguồn thành nhiều gói nhỏ (chunks) để trình duyệt chỉ tải phần cần thiết cho màn hình hiện tại và tải các phần còn lại theo nhu cầu (on-demand) ([webpack - Code Splitting](https://webpack.js.org/guides/code-splitting/)).
- **Bundle vs. Chunk:** Bundle là đầu ra cuối cùng trình duyệt tải về; Chunk là các mảnh mã được bundler chia ra trong quá trình đóng gói (initial chunk tải lúc đầu, async chunk tải động khi cần).
- **Dynamic `import()`:** Cú pháp chuẩn ES2020 trả về một `Promise`, báo hiệu cho bundler (Webpack, Rollup/Vite) tự động tách module được import thành một file chunk riêng biệt ([web.dev - Reduce JavaScript payloads with code splitting](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting)).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [web.dev - Reduce JavaScript payloads with code splitting](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting) và [webpack - Code Splitting](https://webpack.js.org/guides/code-splitting/), có 3 cấp độ áp dụng Code Splitting từ dễ đến sâu:

1. **Route-based Code Splitting (Tách theo trang/đường dẫn) — Hiệu quả cao nhất, ít rủi ro nhất:**
   Người dùng đang ở `/home` chỉ tải chunk của trang Home. Khi bấm sang `/checkout`, trình duyệt mới tải chunk của trang Checkout.
2. **Component / Interaction-based Code Splitting (Tách theo thành phần hoặc hành động người dùng):**
   Những tính năng nặng không xuất hiện ngay (Modal chỉnh sửa ảnh, Rich Text Editor, thư viện xuất PDF/Excel, biểu đồ thống kê nằm cuối trang) chỉ được tải khi người dùng bấm nút mở hoặc cuộn tới.
3. **Vendor / Common Chunk Splitting (Tách thư viện bên thứ 3 và mã dùng chung):**
   Tách các thư viện ít thay đổi (như `react`, `react-dom`) thành chunk riêng để tận dụng **HTTP Browser Cache**: khi bạn sửa 1 dòng code giao diện và deploy bản mới, hash của chunk `app.js` thay đổi nhưng hash của chunk `vendor.js` giữ nguyên, nên người dùng không phải tải lại thư viện!

### 4. Phân tích bản chất & Cơ chế hoạt động
**[Phân tích & tổng hợp chuyên sâu]** Khi bundler (Vite/Rollup hoặc Webpack) quét mã nguồn và gặp câu lệnh `import('./heavy-chart.js')`:
1. Bundler tạo một điểm tách (split point) trên Dependency Graph.
2. Thay vì gộp mã của `heavy-chart.js` vào `main.js`, bundler xuất ra một file riêng (ví dụ `assets/heavy-chart-D8a3f1.js`) kèm theo file CSS riêng của nó nếu bật CSS Code Splitting ([Vite - Build Options](https://vite.dev/config/build-options)).
3. Trong `main.js`, lời gọi `import(...)` được biến đổi thành một hàm runtime nhỏ có nhiệm vụ chèn thẻ `<script>` / tải ES module qua mạng khi dòng code đó thực sự chạy, rồi resolve `Promise` với module vừa tải.

### 5. Ví dụ minh họa cụ thể

**Ví dụ 1 — Vanilla JS (Interaction-based Splitting):**
```javascript
// TRƯỚC KHI TỐI ƯU: Nặng ngay từ lúc tải trang dù user chưa từng bấm nút Export
// import { exportToPdf } from './pdf-generator.js';

// SAU KHI TỐI ƯU: Chỉ tải pdf-generator.js khi user thực sự bấm nút
const exportBtn = document.querySelector('#export-pdf-btn');

exportBtn.addEventListener('click', async () => {
  exportBtn.disabled = true;
  exportBtn.textContent = 'Đang chuẩn bị...';
  try {
    const { exportToPdf } = await import('./pdf-generator.js');
    await exportToPdf(document.querySelector('#report'));
  } finally {
    exportBtn.disabled = false;
    exportBtn.textContent = 'Xuất PDF';
  }
});
```

**Ví dụ 2 — React Route-based Code Splitting:**
```jsx
import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

const HomePage = lazy(() => import('./pages/HomePage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div>Đang tải trang...</div>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
```

**Ví dụ 3 — Cấu hình tách chunk thủ công trong `vite.config.js`:**
```javascript
export default {
  build: {
    cssCodeSplit: true, // Tách CSS theo từng async chunk (mặc định true)
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          charts: ['chart.js'],
        },
      },
    },
  },
};
```

### 6. So sánh các chiến lược Code Splitting

| Chiến lược | Khi nào dùng? | Ưu điểm | Nhược điểm cần tránh |
| :--- | :--- | :--- | :--- |
| **Route-based** | Mọi ứng dụng đa trang (SPA/MPA) | Giảm mạnh initial bundle, dễ triển khai | Có độ trễ nhỏ khi chuyển trang (khắc phục bằng `prefetch` ở Bài 3.3) |
| **Component / Interaction** | Modal nặng, Chart, Editor, Export PDF | Không tốn byte cho tính năng ít dùng | Tách quá vụn (component 2KB cũng tách) gây nhiều request nhỏ dư thừa |
| **Vendor Chunking** | Thư viện lớn ổn định ít đổi phiên bản | Tối ưu Cache dài hạn cho lần truy cập sau | Gộp quá nhiều thư viện vào 1 file `vendor.js` khổng lồ làm chậm lần tải đầu |

### 7. Những lỗi thường gặp và Best Practices
- **Lỗi 1 (Over-splitting):** Tách quá nhỏ thành hàng trăm file 1–2KB khiến trình duyệt tốn chi phí xử lý nhiều request và nén kém hiệu quả (thuật toán nén nén tốt hơn trên file có kích thước vừa phải).
- **Lỗi 2:** Không xử lý trạng thái loading (`Suspense` fallback) hoặc lỗi mạng khi dynamic `import()` thất bại (ví dụ khi vừa deploy bản mới làm đổi hash file chunk cũ).
- **Best Practice:** Bắt đầu bằng Route-based Splitting trước, sau đó dùng Chrome DevTools **Coverage Tab** (Bài 5.4) để tìm các thư viện nặng chưa dùng lúc tải trang và tách tiếp bằng dynamic `import()`.

### 8. Bài tập thực hành
Trong dự án `perf-lab`, tạo file `src/heavy-module.js` chứa một mảng dữ liệu lớn hoặc thư viện xử lý nặng. Gắn vào một nút bấm trong `index.html` bằng `await import('./heavy-module.js')`. Chạy `npm run build && npm run preview`, mở Network Tab và xác nhận file chunk chỉ được tải xuống **sau khi bạn bấm nút**.

### 9. Tài liệu tham khảo
- [Reduce JavaScript payloads with code splitting | web.dev](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting)
- [Code Splitting | webpack](https://webpack.js.org/guides/code-splitting/)
- [Build Options (`cssCodeSplit`) | Vite](https://vite.dev/config/build-options)

---

## Bài 2.3: Tree Shaking

### 1. Giới thiệu và mục tiêu bài học
Giả sử bạn cài thư viện tiện ích có 100 hàm toán học, nhưng ứng dụng của bạn chỉ gọi đúng 1 hàm `formatCurrency()`. Nếu bundler đóng gói cả 99 hàm còn lại vào sản phẩm cuối, người dùng phải gánh hàng trăm KB mã chết (Dead Code). **Tree Shaking** (rung cây rụng lá khô) là cơ chế tự động cắt bỏ những phần mã không được sử dụng đó ngay ở bước build.

**Mục tiêu sau bài học:**
- Hiểu bản chất cơ chế phân tích tĩnh (Static Analysis) của ES Modules cho phép Tree Shaking hoạt động.
- Hiểu vai trò quyết định của thuộc tính `"sideEffects"` trong `package.json`.
- Nhận diện các cách viết code phổ biến vô tình **phá hỏng Tree Shaking**.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Tree Shaking (Dead Code Elimination / Live Code Importing):** Cơ chế phân tích các câu lệnh `import`/`export` để xác định chính xác phần mã nào thực sự được dùng và loại bỏ phần không dùng khỏi bundle cuối ([webpack - Tree Shaking](https://webpack.js.org/guides/tree-shaking/)).
- **ES Modules (ESM):** Hệ thống module chuẩn JavaScript dùng `import` / `export` tĩnh (cấu trúc phụ thuộc xác định ngay lúc phân tích cú pháp, trước khi chạy code).
- **CommonJS (CJS):** Hệ thống module cũ của Node.js dùng `require()` / `module.exports` mang tính động — rất khó hoặc không thể tree-shake hiệu quả.
- **Side Effect (Tác dụng phụ):** Đoạn mã khi được import vào sẽ thực hiện hành động thay đổi trạng thái bên ngoài phạm vi chính nó (ví dụ: polyfill gắn hàm vào `window`, file CSS import trực tiếp, hoặc thay đổi `Array.prototype`) ngay cả khi không có hàm nào được gọi ([webpack - Tree Shaking](https://webpack.js.org/guides/tree-shaking/)).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [webpack - Tree Shaking](https://webpack.js.org/guides/tree-shaking/), để Tree Shaking hoạt động trơn tru cần 4 điều kiện cốt lõi:
1. **Dùng cú pháp ES2015 Modules (`import` và `export`)** — không chuyển đổi ESM sang CommonJS trong cấu hình Babel/TypeScript trước khi đưa cho bundler!
2. **Khai báo `"sideEffects"` trong `package.json`** của thư viện hoặc dự án:
   - `"sideEffects": false` báo cho bundler biết toàn bộ module đều tinh khiết (pure), có thể mạnh tay xóa nếu export không được dùng.
   - Nếu dự án có import CSS (như `import './style.css'`), phải liệt kê ngoại lệ để bundler không xóa nhầm file CSS: `"sideEffects": ["*.css", "*.scss"]`.
3. **Chạy ở chế độ `production` mode** (Webpack/Vite chỉ thực hiện bước xóa bỏ mã chết hoàn chỉnh cùng minifier ở bản production build).
4. **Hỗ trợ chú thích `/*#__PURE__*/`** cho các lời gọi hàm top-level tinh khiết để minifier biết có thể loại bỏ an toàn nếu kết quả không được dùng.

### 4. Phân tích bản chất & Cơ chế hoạt động
**[Phân tích & tổng hợp chuyên sâu]** Quá trình Tree Shaking diễn ra qua 2 giai đoạn phối hợp giữa **Bundler** và **Minifier**:
- **Giai đoạn 1 — Mark (Đánh dấu bởi Bundler như Rollup/Webpack):** Bundler đọc cây AST của tất cả file ESM, truy vết từ `entry point` xem những biến/hàm `export` nào thực sự được `import` và sử dụng. Những hàm không dùng sẽ không được re-export ra ngoài (trở thành biến cục bộ không có ai gọi).
- **Giai đoạn 2 — Sweep (Quét xóa bởi Minifier như Terser/esbuild):** Khi nén code ở production build, minifier phát hiện các hàm/biến cục bộ không được tham chiếu tới và không có side-effect → xóa sạch khỏi file output!

### 5. Ví dụ minh họa cụ thể
```javascript
// utils.js
export function add(a, b) {
  return a + b;
}

export function heavyUnusedAlgorithm(data) {
  // 500 dòng code phức tạp không ai gọi
  return data.map(x => x * 2);
}

// main.js
import { add } from './utils.js';
console.log(add(2, 3));
// Khi chạy `npm run build`, hàm `heavyUnusedAlgorithm` sẽ BIẾN MẤT HOÀN TOÀN khỏi bundle!
```

**Ví dụ thư viện thực tế (Lodash):**
```javascript
// TỆ: `lodash` bản gốc dùng CommonJS → kéo theo TOÀN BỘ ~70KB thư viện!
import { debounce } from 'lodash';

// TỐT: Dùng `lodash-es` (chuẩn ESM) hoặc import trực tiếp từng hàm
import { debounce } from 'lodash-es';
// hoặc
import debounce from 'lodash/debounce';
```

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi 1 — Barrel File (`index.js` re-export tất cả) kết hợp thiếu `sideEffects: false`:** Khi bạn tạo `components/index.js` export 50 component và import `{ Button } from './components'`, nếu không cấu hình `sideEffects: false`, bundler có thể sợ 49 file còn lại có tác dụng phụ và giữ lại phần lớn chúng.
- **Lỗi 2 — Export một Object khổng lồ bằng `export default { fnA, fnB, fnC }`:** Bundler rất khó phân tích tĩnh xem thuộc tính nào của object sẽ bị truy cập động (`obj[key]`), nên thường giữ lại cả object.
- **Lỗi 3 — Cấu hình Babel biến ESM thành CommonJS:** Nếu `@babel/preset-env` để mặc định biên dịch `import` thành `require()` trước khi đưa vào Webpack, Tree Shaking lập tức mất tác dụng! Phải đặt `modules: false`.
- **Best Practice:** Luôn ưu tiên **Named Exports** (`export function fnA() {}`), chọn thư viện có hỗ trợ ESM (`lodash-es`, `date-fns`), và khai báo rõ `"sideEffects"` trong `package.json`.

### 7. Bài tập thực hành
Trong `perf-lab/src/utils.js`, viết 2 hàm: `usedFn()` và `unusedFn()` (chứa chuỗi văn bản đặc trưng `"SHOULD_BE_REMOVED_BY_TREE_SHAKING"`). Chỉ import `usedFn` trong `main.js`, chạy `npm run build`, sau đó tìm chuỗi `"SHOULD_BE_REMOVED_BY_TREE_SHAKING"` trong thư mục `dist/` để kiểm chứng Tree Shaking đã xóa sạch nó. Thử đổi sang `export default { usedFn, unusedFn }` và kiểm chứng lại sự khác biệt!

### 8. Tài liệu tham khảo
- [Tree Shaking | webpack](https://webpack.js.org/guides/tree-shaking/)
- [Features & Production Bundling | Vite](https://vite.dev/guide/features)

---

## Bài 2.4: Minify và Compress

### 1. Giới thiệu và mục tiêu bài học
Sau khi Code Splitting và Tree Shaking đã đảm bảo ta chỉ gửi đúng mã cần thiết, bước cuối cùng của Chương 2 là **thu gọn hình thức mã nguồn (Minification)** và **nén luồng byte truyền qua mạng (Text Compression)**. Nhiều người hay nhầm lẫn hai khái niệm này là một — bài học này sẽ phân định rạch ròi bản chất và cách kết hợp cả hai.

**Mục tiêu sau bài học:**
- Phân biệt rõ **Minification** (tối ưu ở bước build, giảm cả kích thước tải lẫn kích thước parse) và **Compression** (tối ưu ở bước truyền tải HTTP, dùng Gzip/Brotli).
- Hiểu sự khác nhau giữa **Gzip** và **Brotli**, cũng như **Nén động (Dynamic)** vs. **Nén tĩnh (Static Pre-compression)**.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Minification (Thu gọn mã):** Xóa bỏ các ký tự không cần thiết cho máy tính (khoảng trắng, xuống dòng, comment), rút ngắn tên biến cục bộ (mangling, ví dụ `calculateTotalPrice` → `a`), và rút gọn biểu thức mà không làm thay đổi logic chạy ([web.dev - Web performance made easy](https://web.dev/articles/web-performance-made-easy)).
- **Text Compression (Nén văn bản HTTP):** Áp dụng thuật toán nén không mất dữ liệu (lossless) như **Gzip** hoặc **Brotli** lên các tài nguyên dạng văn bản (HTML, CSS, JS, JSON, SVG) trước khi truyền qua mạng; trình duyệt sẽ tự giải nén khi nhận được ([web.dev - Optimize the encoding and transfer size of text-based assets](https://web.dev/articles/optimizing-content-efficiency-optimize-encoding-and-transfer)).
- **HTTP Headers liên quan:**
  - Request header từ trình duyệt: `Accept-Encoding: gzip, deflate, br`
  - Response header từ máy chủ: `Content-Encoding: br` (hoặc `gzip`)

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [web.dev - Minify and compress network payloads with brotli](https://web.dev/articles/codelab-text-compression-brotli) và [web.dev - Optimize encoding and transfer](https://web.dev/articles/optimizing-content-efficiency-optimize-encoding-and-transfer):
- **Brotli (`br`)** là thuật toán nén hiện đại do Google phát triển, vượt trội hơn Gzip trên tài nguyên văn bản web. Theo số liệu trích dẫn trên web.dev (CertSimple):
  - JavaScript nén Brotli nhỏ hơn **~14%** so với Gzip.
  - HTML nén Brotli nhỏ hơn **~21%** so với Gzip.
  - CSS nén Brotli nhỏ hơn **~17%** so với Gzip.
- **Điều kiện dùng Brotli:** Máy chủ bắt buộc phải chạy qua **HTTPS** (trình duyệt chỉ gửi `br` trong `Accept-Encoding` trên kết nối HTTPS).
- **Mức độ nén (Quality Levels):**
  - **Gzip:** mức `1` đến `9` (thường dùng mức `6` cho nén động).
  - **Brotli:** mức `0` đến `11`. Mức `11` nén chặt nhất nhưng tốn rất nhiều CPU (chậm), nên chỉ dùng cho **Static Compression** (nén sẵn lúc build). Với **Dynamic Compression** (nén tức thời khi có request, ví dụ HTML sinh động từ server), chỉ nên dùng mức trung bình (`4`–`5`) để không làm tăng TTFB!

### 4. So sánh Minify vs. Compress và Gzip vs. Brotli

| Tiêu chí | Minification (Terser / esbuild / cssnano) | Compression (Gzip / Brotli) |
| :--- | :--- | :--- |
| **Thực hiện ở đâu?** | Lúc Build (CI/CD, Vite, Webpack) | Ở Web Server / CDN (Nginx, Cloudflare, Vercel) hoặc Build (Static) |
| **Áp dụng cho** | JS, CSS, HTML | Mọi tài nguyên dạng text (HTML, CSS, JS, JSON, SVG) |
| **Có giảm kích thước tải qua mạng không?** | Có | Có (giảm rất mạnh, thường 60%–80%) |
| **Có giảm kích thước Parse/Compile trên CPU trình duyệt không?** | **Có** (vì file sau khi giải nén vẫn là file đã minify) | **Không** (trình duyệt phải giải nén lại nguyên gốc rồi mới parse) |
| **Có nên dùng cả hai không?** | **Bắt buộc kết hợp cả hai!** Minify trước rồi mới Compress. | **Bắt buộc kết hợp cả hai!** |

### 5. Ví dụ minh họa cụ thể
**Cấu hình Minify trong Vite (`vite.config.js`):**
```javascript
export default {
  build: {
    minify: 'esbuild', // Nhanh vượt trội; hoặc 'terser' nếu cần tùy biến drop console/debugger sâu hơn
    cssMinify: true,
  },
};
```
**Ví dụ cấu hình Static Compression trên Nginx (ưu tiên trả file `.br` đã nén sẵn ở mức 11 lúc build):**
```nginx
brotli on;
brotli_static on;
brotli_types text/plain text/css application/javascript application/json image/svg+xml;

gzip on;
gzip_static on;
gzip_types text/plain text/css application/javascript application/json image/svg+xml;
```

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi 1:** Nén Brotli mức 11 theo kiểu **Dynamic** (nén trực tiếp mỗi lần có request tới server) → CPU server quá tải và TTFB tăng vọt hàng trăm ms!
- **Lỗi 2:** Cố bật Gzip/Brotli cho các định dạng ảnh/video đã nén sẵn (`.jpg`, `.png`, `.webp`, `.avif`, `.mp4`, `.woff2`) → Không giảm thêm được dung lượng mà còn tốn CPU vô ích, thậm chí làm file nặng hơn vài byte.
- **Best Practice:**
  - Luôn minify JS/CSS bằng build tool hiện đại (`esbuild` / `terser`).
  - Nén sẵn tĩnh (Static pre-compression) bằng plugin (như `vite-plugin-compression`) tạo ra `.br` (mức 11) và `.gz` (mức 9) ngay lúc build cho các file JS/CSS tĩnh; dùng nén động mức vừa phải (`br` mức 4–5 hoặc `gzip` mức 5–6) cho HTML/API trả về động.
  - Luôn kiểm tra header `Content-Encoding: br` (hoặc `gzip`) trong Chrome DevTools Network Tab sau khi deploy production.

### 7. Bài tập tổng hợp Chương 2
Lấy 1 dự án React/Vite hoặc `perf-lab`, thực hiện kiểm toán 3 bước:
1. Ghi lại tổng kích thước JS ban đầu (chưa nén và sau gzip).
2. Áp dụng ít nhất 1 điểm **Code Splitting** (dynamic `import()`), đảm bảo **Tree Shaking** loại bỏ được hàm thừa, và bật **Minify + Compression**.
3. Lập bảng so sánh trước/sau về số lượng chunk, Transfer Size và Resource Size.

### 8. Tài liệu tham khảo
- [Optimize the encoding and transfer size of text-based assets | web.dev](https://web.dev/articles/optimizing-content-efficiency-optimize-encoding-and-transfer)
- [Minify and compress network payloads with brotli | web.dev](https://web.dev/articles/codelab-text-compression-brotli)
- [Build Options (`minify`) | Vite](https://vite.dev/config/build-options)


---

# CHƯƠNG 3: TỐI ƯU TẢI RESOURCE HIỆU QUẢ

> **Mục tiêu tổng thể của Chương 3:** Làm chủ nghệ thuật điều phối lịch trình và mức độ ưu tiên tải tài nguyên. Biết rõ tài nguyên nào cần **trì hoãn** (`lazy`, `defer`), tài nguyên nào cần **đẩy lên trước** (`preload`, `fetchpriority`, `preconnect`), và tài nguyên nào có thể **tải dự đoán** (`prefetch`).

---

## Bài 3.1: Lazy Loading

### 1. Giới thiệu và mục tiêu bài học
Một trang tin tức hoặc thương mại điện tử có thể chứa 50 hình ảnh và 3 video YouTube nhúng trải dài xuống phía dưới màn hình. Nếu trình duyệt tải tất cả 50 bức ảnh ngay khi người dùng vừa mở trang, các ảnh nằm tít dưới footer sẽ tranh giành băng thông với ảnh Hero và CSS quan trọng ở đầu trang. **Lazy Loading** (tải trì hoãn) giải quyết bài toán này.

**Mục tiêu sau bài học:**
- Áp dụng đúng chuẩn trình duyệt `loading="lazy"` cho `<img>` và `<iframe>`.
- Hiểu cơ chế khoảng cách ngưỡng (distance-from-viewport), phòng chống CLS khi lazy-load, và kỹ thuật **Facade Pattern** cho các embed nặng.
- Tránh tuyệt đối **cái bẫy kinh điển**: gắn `loading="lazy"` lên ảnh LCP (Above-the-fold).

### 2. Các khái niệm và thuật ngữ quan trọng
- **Above-the-fold (Trên đường gấp):** Phần nội dung hiển thị ngay trong khung nhìn ban đầu (initial viewport) mà người dùng chưa cần cuộn trang.
- **Below-the-fold (Dưới đường gấp):** Phần nội dung nằm bên dưới khung nhìn ban đầu, chỉ thấy khi người dùng cuộn xuống.
- **Browser-level Lazy Loading (`loading="lazy"`):** Thuộc tính chuẩn HTML (WHATWG) cho thẻ `<img>` và `<iframe>`, báo trình duyệt trì hoãn tải cho tới khi phần tử tiến gần đến viewport ([web.dev - Lazy load images and `<iframe>` elements](https://web.dev/learn/performance/lazy-load-images-and-iframe-elements)).
- **Facade Pattern (Mẫu mặt nạ):** Thay thế một widget/embed bên thứ 3 cực nặng (như YouTube iframe, Google Maps, Live Chat) bằng một ảnh tĩnh/nút bấm nhẹ hều, và chỉ nạp iframe thật khi người dùng di chuột hoặc click vào ([web.dev - Lazy load images and `<iframe>` elements](https://web.dev/learn/performance/lazy-load-images-and-iframe-elements)).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [web.dev - Lazy load images and `<iframe>` elements](https://web.dev/learn/performance/lazy-load-images-and-iframe-elements) và [web.dev - The performance effects of too much lazy loading](https://web.dev/articles/lcp-lazy-loading):
- Thuộc tính `loading` có 2 giá trị:
  - `loading="eager"` (mặc định): Tải ngay lập tức bất kể vị trí trên trang.
  - `loading="lazy"`: Trì hoãn tải cho tới khi phần tử nằm trong một khoảng cách ngưỡng tính từ viewport (khoảng cách này trình duyệt tự điều chỉnh linh hoạt theo tốc độ mạng — mạng 3G sẽ tải sớm hơn từ xa, mạng 4G/Wi-Fi tải gần hơn).
- **Nghiên cứu dữ liệu thực tế của Google (Chrome/HTTP Archive):** Thử nghiệm trên Chrome Android (mạng 4G) cho thấy 97.5% ảnh below-the-fold dùng `loading="lazy"` tải xong trong vòng 10ms kể từ khi vào viewport (gần như tương đương 97.6% của ảnh eager), **NHƯNG** nếu lạm dụng gắn `loading="lazy"` cho ảnh **nằm ngay trong viewport ban đầu (ảnh LCP)**, chỉ số LCP sẽ bị **chậm đi đáng kể**! Lý do: ảnh gắn `loading="lazy"` không được Preload Scanner ưu tiên tải ngay; trình duyệt buộc phải đợi tải xong CSS, tính xong Layout để biết ảnh có nằm trong viewport hay không rồi mới bắt đầu tải ảnh.

### 4. Phân tích bản chất & Cơ chế hoạt động
**[Phân tích & tổng hợp chuyên sâu]**
1. **Chống CLS khi dùng Lazy Loading:** Vì ảnh chưa tải ngay, trình duyệt chưa biết kích thước thật của ảnh. Nếu bạn không khai báo `width` và `height` (hoặc CSS `aspect-ratio`), khi người dùng cuộn tới và ảnh tải xong, nó đột ngột bung ra đẩy toàn bộ chữ bên dưới xuống → tăng **CLS**. Luôn đặt `width` và `height` trên mọi thẻ `<img>` và `<iframe>` ([web.dev - Browser-level lazy loading for CMSs](https://web.dev/articles/browser-level-lazy-loading-for-cmss)).
2. **Khi nào cần dùng JavaScript (`IntersectionObserver`) thay vì `loading="lazy"`?**
   - Thẻ `<video>` tự động phát (thay thế GIF) hoặc ảnh `poster` của `<video>` chưa hỗ trợ thuộc tính `loading="lazy"`.
   - Ảnh nền CSS (`background-image`) của các section nằm sâu bên dưới trang.

### 5. Ví dụ minh họa cụ thể
```html
<!-- ĐÚNG: Ảnh Hero (Above-the-fold / LCP) KHÔNG BAO GIỜ dùng loading="lazy" -->
<img
  src="/images/hero-banner.webp"
  width="1200"
  height="630"
  alt="Khóa học tối ưu Frontend"
  fetchpriority="high"
/>

<!-- ĐÚNG: Ảnh danh sách sản phẩm nằm bên dưới (Below-the-fold) -->
<img
  src="/images/product-12.webp"
  width="400"
  height="400"
  alt="Sản phẩm 12"
  loading="lazy"
  decoding="async"
/>

<!-- ĐÚNG: Nhúng bản đồ / video nằm dưới trang -->
<iframe
  src="https://www.youtube.com/embed/VIDEO_ID"
  width="560"
  height="315"
  title="Video giới thiệu"
  loading="lazy"
></iframe>
```

**Ví dụ Facade Pattern (nhúng YouTube siêu nhẹ bằng `lite-youtube-embed` hoặc tự viết):**
Thay vì nhúng trực tiếp `<iframe>` YouTube (tốn ~500KB–1MB JS ngay cả khi user không xem), hiển thị 1 thẻ `<button>` có ảnh thumbnail + nút Play; chỉ khi user `click` mới tạo `<iframe>` gán vào DOM.

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi số 1:** Dùng một component `<Image>` chung cho cả website và gắn cứng `loading="lazy"` vào mọi ảnh, vô tình làm chậm cả ảnh Hero LCP!
- **Lỗi số 2:** Gắn đồng thời `fetchpriority="high"` và `loading="lazy"` lên cùng một ảnh (mâu thuẫn logic — trình duyệt vẫn phải chờ CSS parse xong trước khi quyết định tải ảnh lazy).
- **Best Practice:** Mặc định chỉ lazy-load ảnh/iframe **below-the-fold**; luôn có `width` và `height`; dùng Facade Pattern cho các widget nặng (YouTube, Maps, Chat).

### 7. Bài tập thực hành
Tạo trang HTML có 1 ảnh Hero ở đầu trang và 15 ảnh lớn bên dưới (mỗi ảnh cách nhau đủ chiều cao màn hình). Gắn `loading="lazy"` cho 15 ảnh dưới, giữ nguyên ảnh Hero. Mở Chrome DevTools → Network Tab (lọc `Img`) → tải trang và quan sát chỉ những ảnh đầu được tải; sau đó cuộn từ từ xuống dưới để thấy các request ảnh mới tự động kích hoạt đúng lúc.

### 8. Tài liệu tham khảo
- [Lazy load images and `<iframe>` elements | web.dev](https://web.dev/learn/performance/lazy-load-images-and-iframe-elements)
- [The performance effects of too much lazy loading | web.dev](https://web.dev/articles/lcp-lazy-loading)
- [Browser-level lazy loading for CMSs | web.dev](https://web.dev/articles/browser-level-lazy-loading-for-cmss)

---

## Bài 3.2: Async và Defer

### 1. Giới thiệu và mục tiêu bài học
Ở Chương 1 ta đã biết `<script>` truyền thống chặn HTML Parser. HTML cung cấp hai thuộc tính `async` và `defer` (cùng với `type="module"`) để giải phóng HTML Parser. Tuy nhiên, chọn nhầm giữa `async` và `defer` có thể gây lỗi race condition khó lường.

**Mục tiêu sau bài học:**
- Nắm chắc sự khác biệt về **thời điểm tải**, **thời điểm thực thi**, và **thứ tự thực thi** giữa `<script>`, `<script async>`, `<script defer>`, và `<script type="module">`.
- Biết chọn đúng thuộc tính cho từng loại script trong dự án thực tế.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Synchronous `<script>`:** Dừng HTML parsing → tải script → chạy script → mới parse tiếp HTML.
- **`async`:** Tải script song song với HTML parsing; **tải xong lúc nào là dừng HTML parser để chạy ngay lúc đó**; không đảm bảo thứ tự thực thi giữa nhiều script ([MDN - `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)).
- **`defer`:** Tải script song song với HTML parsing; **KHÔNG bao giờ ngắt HTML parser**; chỉ thực thi **sau khi toàn bộ HTML đã parse xong** (ngay trước sự kiện `DOMContentLoaded`), và **đảm bảo đúng thứ tự khai báo trong HTML** ([MDN - `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)).
- **`type="module"`:** Các ES Module mặc định có hành vi **tương đương `defer`**! (Có thể kết hợp thêm `async` lên `type="module"` nếu muốn chạy ngay khi tải xong cả cây dependency của module đó).

### 3. Bảng so sánh chi tiết 4 chế độ tải `<script>`

| Chế độ | Tải song song với HTML? | Có chặn HTML Parser khi chạy không? | Đảm bảo thứ tự chạy? | Thời điểm thực thi | Ứng dụng chuẩn |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `<script src="...">` | Không | **Có** (chặn cả lúc tải lẫn lúc chạy) | Có | Ngay khi gặp thẻ | Hạn chế tối đa (chỉ dùng cho trường hợp cực hiếm cần chặn có chủ đích) |
| `<script async src="...">` | **Có** | **Có** (ngắt parser ngay khi tải xong) | **Không** (ai xong trước chạy trước) | Ngay khi tải xong (có thể trước hoặc sau `DOMContentLoaded`) | Script độc lập 100%, không cần DOM, không phụ thuộc script khác (Google Analytics, Ads pixel) |
| `<script defer src="...">` | **Có** | **Không** | **Có** (theo đúng thứ tự trong HTML) | Sau khi parse xong HTML, ngay trước `DOMContentLoaded` | **Mặc định tốt nhất** cho script ứng dụng cần DOM hoặc phụ thuộc nhau |
| `<script type="module" src="...">` | **Có** | **Không** (mặc định như `defer`) | **Có** | Sau khi parse xong HTML, ngay trước `DOMContentLoaded` | Ứng dụng JS hiện đại dùng ES Modules (Vite mặc định xuất ra dạng này) |

### 4. Phân tích bản chất & Lưu ý tinh tế
**[Phân tích & tổng hợp chuyên sâu]**
1. `async` và `defer` **chỉ có tác dụng với external script** (có thuộc tính `src`) — chúng bị bỏ qua đối với inline `<script>...</script>` (trừ `<script type="module">` inline vẫn có hành vi defer).
2. **`async` vẫn có thể gây hại cho LCP:** Vì `async` script tải với độ ưu tiên thấp hơn một chút nhưng lại ngắt ngang HTML Parser ngay khi tải xong, nếu file `async` lớn tải về đúng lúc trình duyệt đang parse HTML hoặc đang cần Main Thread cho việc vẽ khung hình đầu tiên, nó vẫn làm chậm quá trình hiển thị ([web.dev - Efficiently load third-party JavaScript](https://web.dev/articles/efficiently-load-third-party-javascript)).
3. **Kết hợp với Fetch Priority:** Nếu bạn có một script `async` thực sự quan trọng (cần tải nhanh nhưng không cần chặn parser), bạn có thể thêm `fetchpriority="high"` thay vì hack bằng `preload` ([web.dev - Fetch Priority API](https://web.dev/articles/fetch-priority)).

### 5. Ví dụ minh họa cụ thể
```html
<head>
  <!-- Script ứng dụng phụ thuộc lẫn nhau: DÙNG DEFER -->
  <script defer src="/js/vendor.js"></script>
  <script defer src="/js/app.js"></script> <!-- Luôn chạy SAU vendor.js -->

  <!-- Script ứng dụng hiện đại ESM: mặc định đã defer -->
  <script type="module" src="/assets/main.js"></script>

  <!-- Script đo lường độc lập hoàn toàn: DÙNG ASYNC -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>
</head>
```

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi:** Gắn `async` cho cả `jquery.js` và `my-plugin.js` → trên máy mạng nhanh thì chạy được, lên máy khách mạng yếu `my-plugin.js` nhỏ hơn tải xong trước `jquery.js` → crash `Uncaught ReferenceError: $ is not defined`.
- **Best Practice:** Hãy dùng **`defer`** (hoặc `type="module"`) làm lựa chọn mặc định cho gần như mọi script của bạn; chỉ dùng `async` cho script bên thứ 3 độc lập hoàn toàn.

### 7. Bài tập thực hành
Tạo 2 file JS: `a.js` (chứa `window.APP_CONFIG = { version: 1 }; console.log('A loaded');`) và `b.js` (chứa `console.log('B loaded', window.APP_CONFIG.version);`). Làm cho `a.js` nặng hơn `b.js` (thêm comment hoặc mảng lớn ~300KB vào `a.js`). Thử nhúng cả hai bằng `async` trên mạng Slow 4G để tận mắt thấy lỗi race condition xảy ra, rồi đổi sang `defer` để thấy thứ tự luôn ổn định.

### 8. Tài liệu tham khảo
- [`<script>` HTML script element | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)
- [Efficiently load third-party JavaScript | web.dev](https://web.dev/articles/efficiently-load-third-party-javascript)
- [JavaScript performance optimization | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript)

---

## Bài 3.3: Preload và Prefetch

### 1. Giới thiệu và mục tiêu bài học
Preload Scanner rất thông minh, nhưng nó không thể phát hiện các tài nguyên bị giấu bên trong file CSS (như `@font-face`, `background-image`) hoặc chỉ được gọi sau khi JS chạy. Mặt khác, đôi khi ta biết chắc 80% người dùng ở trang Đăng nhập sẽ bấm sang trang Dashboard kế tiếp. HTML cung cấp hai chỉ dẫn tài nguyên (**Resource Hints**) mạnh mẽ cho hai nhu cầu hoàn toàn khác nhau này: **`preload`** và **`prefetch`**.

**Mục tiêu sau bài học:**
- Phân biệt rạch ròi mục đích, mức độ ưu tiên mạng và phạm vi trang của `preload` vs. `prefetch`.
- Biết sử dụng `modulepreload` và kết hợp với `fetchpriority`.
- Tránh lỗi "preload quá tay" làm tắc nghẽn băng thông của chính trang hiện tại.

### 2. Các khái niệm và thuật ngữ quan trọng
- **`rel="preload"`:** Chỉ dẫn **bắt buộc (declarative fetch)** yêu cầu trình duyệt tải sớm với độ ưu tiên cao một tài nguyên **chắc chắn sẽ dùng trên trang hiện tại**, nhưng trình duyệt khó tự phát hiện sớm ([MDN - `rel="preload"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload)).
- **`rel="modulepreload"`:** Phiên bản chuyên dụng của `preload` dành riêng cho ES Modules — không chỉ tải file mà còn phân tích và tải trước cả cây dependency của module đó (Vite tự động sinh thẻ này cho entry chunks — [Vite - Features](https://vite.dev/guide/features)).
- **`rel="prefetch"`:** Chỉ dẫn **dự đoán (speculative)** ở mức ưu tiên **rất thấp (Lowest)**, yêu cầu trình duyệt tải trước tài nguyên có khả năng dùng cho **lần điều hướng sang trang kế tiếp** khi trình duyệt đang rảnh rỗi ([web.dev - Assist the browser with resource hints](https://web.dev/learn/performance/resource-hints)).
- **`fetchpriority` (`high` | `low` | `auto`):** Thuộc tính của Fetch Priority API cho phép điều chỉnh tinh vi mức độ ưu tiên tải tương đối của một tài nguyên (ví dụ nâng ưu tiên ảnh LCP lên `high`, hoặc hạ ảnh carousel ẩn xuống `low` — [web.dev - Fetch Priority API](https://web.dev/articles/fetch-priority)).

### 3. Bảng so sánh Preload vs. Prefetch

| Tiêu chí | `rel="preload"` | `rel="prefetch"` |
| :--- | :--- | :--- |
| **Dùng cho trang nào?** | **Trang hiện tại** (bắt buộc phải dùng trong vài giây đầu) | **Trang tiếp theo** (người dùng *có thể* sẽ bấm vào) |
| **Độ ưu tiên tải (Priority)** | Cao (tùy thuộc thuộc tính `as="..."`) | Rất thấp (`Lowest`) — nhường băng thông cho trang hiện tại |
| **Bắt buộc có thuộc tính `as`?** | **Có** (nếu thiếu, trình duyệt không gán đúng priority/headers và có thể tải trùng 2 lần!) | Không bắt buộc (có thể dùng `as` nếu muốn) |
| **Hệ quả nếu không dùng tới** | Trình duyệt báo cảnh báo trong Console sau ~3 giây và lãng phí băng thông nghiêm trọng cho trang hiện tại | Không cản trở trang hiện tại, nhưng tốn dung lượng mạng di động của người dùng |

### 4. Ví dụ minh họa cụ thể
```html
<head>
  <!-- 1. Preload font chữ chính bị ẩn trong file CSS (LƯU Ý: font BẮT BUỘC có crossorigin!) -->
  <link
    rel="preload"
    href="/fonts/inter-var.woff2"
    as="font"
    type="font/woff2"
    crossorigin
  />

  <!-- 2. Preload ảnh Hero LCP nếu ảnh này bị giấu trong CSS background-image -->
  <link
    rel="preload"
    href="/images/hero-desktop.webp"
    as="image"
    fetchpriority="high"
  />

  <!-- 3. Preload ES Module quan trọng -->
  <link rel="modulepreload" href="/assets/app-core.js" />

  <!-- 4. Prefetch chunk của trang Checkout khi user đang ở trang Giỏ hàng -->
  <link rel="prefetch" href="/assets/checkout-page.js" as="script" />
</head>
```

### 5. Những lỗi thường gặp và Best Practices
- **Lỗi 1 — Quên `crossorigin` khi preload Font:** Trình duyệt tải font theo chế độ anonymous CORS ngay cả khi font nằm trên cùng domain! Nếu bạn viết `<link rel="preload" as="font" href="/font.woff2">` mà **quên `crossorigin`**, trình duyệt sẽ **tải file font đó 2 LẦN**!
- **Lỗi 2 — Preload mọi thứ:** Gắn `preload` cho 10 ảnh và 5 font sẽ làm mất tác dụng ưu tiên — mọi thứ đều "khẩn cấp" thì không có thứ gì thực sự được ưu tiên, thậm chí còn đẩy lùi CSS quan trọng.
- **Best Practice:** Chỉ dùng `preload` cho **1–3 tài nguyên cực kỳ quan trọng nhưng khó phát hiện sớm** (ảnh LCP nằm trong CSS/JS, font tiêu đề chính). Nếu ảnh LCP đã nằm sẵn trong thẻ `<img src>` ở HTML, hãy dùng `fetchpriority="high"` trực tiếp trên thẻ `<img>` thay vì lặp lại bằng `<link rel="preload">`.

### 6. Bài tập thực hành
Thêm một thẻ `<link rel="preload" href="/demo.woff2" as="font" type="font/woff2">` (cố tình thiếu `crossorigin`) vào `index.html`, dùng font đó trong CSS, rồi mở Network Tab để quan sát hiện tượng tải trùng 2 lần. Sau đó thêm `crossorigin` và kiểm chứng số request giảm từ 2 xuống 1.

### 7. Tài liệu tham khảo
- [Assist the browser with resource hints | web.dev](https://web.dev/learn/performance/resource-hints)
- [`rel="preload"` | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload)
- [Optimize resource loading with the Fetch Priority API | web.dev](https://web.dev/articles/fetch-priority)

---

## Bài 3.4: Preconnect và DNS-Prefetch

### 1. Giới thiệu và mục tiêu bài học
Trước khi trình duyệt có thể tải byte đầu tiên từ một tên miền bên thứ 3 (như CDN ảnh `cdn.example.com`, API `api.shop.com`, hay `fonts.gstatic.com`), nó phải đi qua 3 bước thiết lập kết nối mạng tốn 100–500ms trên mạng di động: **DNS Lookup → TCP Handshake → TLS/SSL Negotiation**. **Preconnect** và **DNS-Prefetch** giúp thực hiện sớm các bước này ngay từ lúc trình duyệt mới nhận HTML.

**Mục tiêu sau bài học:**
- Hiểu rõ 3 bước bắt tay mạng và biết `preconnect` vs. `dns-prefetch` rút ngắn bước nào.
- Biết quy tắc giới hạn số lượng `preconnect`, cách dùng `crossorigin`, và cách kết hợp fallback chuẩn.

### 2. Các khái niệm và thuật ngữ quan trọng
- **DNS Lookup:** Phân giải tên miền (VD: `fonts.gstatic.com`) sang địa chỉ IP.
- **TCP Handshake:** Bắt tay 3 bước thiết lập kết nối tin cậy giữa client và server.
- **TLS/SSL Negotiation:** Đàm phán mã hóa bảo mật cho kết nối HTTPS.
- **`rel="preconnect"`:** Thực hiện sớm **cả 3 bước** (DNS + TCP + TLS) tới một cross-origin server quan trọng ([web.dev - Establish network connections early](https://web.dev/articles/preconnect-and-dns-prefetch)).
- **`rel="dns-prefetch"`:** Chỉ thực hiện sớm **bước 1 (DNS Lookup)** — cực nhẹ về CPU và mạng ([web.dev - Establish network connections early](https://web.dev/articles/preconnect-and-dns-prefetch)).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [web.dev - Establish network connections early](https://web.dev/articles/preconnect-and-dns-prefetch) và [web.dev - Efficiently load third-party JavaScript](https://web.dev/articles/efficiently-load-third-party-javascript):
- Thiết lập sớm kết nối bằng `preconnect` có thể tiết kiệm **100–500ms** cho các tài nguyên tải từ domain quan trọng bên thứ 3.
- **Lưu ý cực kỳ quan trọng về giới hạn:**
  1. **Không bao giờ dùng `preconnect` cho chính domain của trang web hiện tại** (trình duyệt đã kết nối sẵn để tải HTML rồi!).
  2. **Giới hạn tối đa 2–4 domain quan trọng nhất:** Mở quá nhiều kết nối TCP/TLS cùng lúc chiếm dụng CPU và băng thông của các tài nguyên quan trọng hơn. Hơn nữa, trình duyệt sẽ **tự động đóng kết nối `preconnect` nếu không được sử dụng trong vòng 10 giây** — gây lãng phí công sức thiết lập kết nối.
  3. **Bắt buộc chú ý `crossorigin`:** Đối với các tài nguyên tải qua chế độ CORS (như Web Fonts từ `fonts.gstatic.com`), phải gắn thuộc tính `crossorigin` vào thẻ `<link rel="preconnect">`. Nếu không gắn `crossorigin`, trình duyệt mở kết nối non-CORS rồi khi tải font lại phải mở thêm 1 kết nối CORS khác!

### 4. So sánh Preconnect vs. DNS-Prefetch

| Tiêu chí | `rel="preconnect"` | `rel="dns-prefetch"` |
| :--- | :--- | :--- |
| **Các bước thực hiện trước** | DNS Lookup + TCP Handshake + TLS Negotiation | Chỉ DNS Lookup |
| **Mức tiết kiệm thời gian** | Rất cao (100–500ms) | Nhẹ hơn (~20–120ms) |
| **Chi phí CPU & băng thông** | Đáng kể (giữ socket & TLS handshake) | Rất nhỏ |
| **Số lượng khuyến nghị** | Chỉ **2–4 origin tối quan trọng** dùng ngay | Có thể dùng cho nhiều third-party origin ít khẩn cấp hơn |
| **Vai trò kết hợp** | Ưu tiên chính cho domain critical | Làm **fallback** bổ trợ cho trình duyệt cũ hoặc cho domain thứ yếu |

### 5. Ví dụ minh họa cụ thể
```html
<head>
  <!-- Ví dụ kinh điển của Google Fonts:
       1. fonts.googleapis.com trả về file CSS (non-CORS)
       2. fonts.gstatic.com trả về file .woff2 (CORS -> bắt buộc có crossorigin!) -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />

  <!-- Kết hợp preconnect + dns-prefetch fallback an toàn bằng 2 thẻ riêng biệt -->
  <link rel="preconnect" href="https://cdn.myshop.com" />
  <link rel="dns-prefetch" href="https://cdn.myshop.com" />

  <!-- Các domain ít khẩn cấp hơn (ví dụ analytics, chat): chỉ dùng dns-prefetch -->
  <link rel="dns-prefetch" href="https://www.google-analytics.com" />
</head>
```
*Lưu ý:* Không gộp `rel="preconnect dns-prefetch"` trong cùng 1 thẻ `<link>` vì một số trình duyệt cũ xử lý sai thuộc tính kép; hãy tách thành 2 thẻ `<link>` riêng như hướng dẫn của [web.dev](https://web.dev/articles/efficiently-load-third-party-javascript).

### 6. Bài tập thực hành
Mở một trang web dùng Google Fonts hoặc ảnh từ CDN rời trong Chrome DevTools → **Network Tab** → click vào request đầu tiên tới domain đó → mở sub-tab **Timing** để đo thời gian của 3 mục **DNS Lookup**, **Initial connection**, và **SSL**. Thử thêm `<link rel="preconnect">` trong bản demo local của bạn và đo lại xem 3 thanh thời gian đó có biến mất (hoặc chuyển sang chạy song song sớm hơn) hay không.

### 7. Tài liệu tham khảo
- [Establish network connections early to improve perceived page speed | web.dev](https://web.dev/articles/preconnect-and-dns-prefetch)
- [Assist the browser with resource hints | web.dev](https://web.dev/learn/performance/resource-hints)
- [Efficiently load third-party JavaScript | web.dev](https://web.dev/articles/efficiently-load-third-party-javascript)

---

## Bài 3.5: Critical và Non-Critical Resources

### 1. Giới thiệu và mục tiêu bài học
Toàn bộ Chương 3 quy về một nghệ thuật tối thượng: **Phân loại rạch ròi tài nguyên nào là Critical (cần ngay cho khung hình đầu tiên) và tài nguyên nào là Non-Critical (có thể chờ sau)**. Bài học này hướng dẫn cách phân loại thực chiến và đi sâu vào kỹ thuật **Critical CSS**.

**Mục tiêu sau bài học:**
- Xây dựng ma trận phân loại Critical vs. Non-Critical cho mọi loại tài nguyên (CSS, JS, Image, Font, Third-party).
- Hiểu nguyên lý **TCP Slow-Start (~14KB)** và cơ chế trích xuất, inline **Critical CSS** cùng cách tải bất đồng bộ phần CSS còn lại.
- Biết khi nào nên và *không nên* dùng Critical CSS.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Critical Resources:** Những tài nguyên bắt buộc phải có để vẽ trọn vẹn vùng **Above-the-fold** (Header, Hero banner, tiêu đề chính, bố cục khung).
- **Non-Critical Resources:** Những tài nguyên phục vụ vùng Below-the-fold, tương tác về sau (Modal, Footer, Comment, Analytics, Chat widget).
- **Critical CSS:** Kỹ thuật trích xuất riêng phần CSS dùng cho vùng Above-the-fold để inline trực tiếp vào `<style>` trong `<head>`, còn toàn bộ file CSS đầy đủ được tải bất đồng bộ mà không chặn render ([web.dev - Extract critical CSS](https://web.dev/articles/extract-critical-css)).
- **TCP Slow-Start (~14KB):** Khi một kết nối TCP mới được mở, máy chủ không gửi ồ ạt toàn bộ dữ liệu ngay mà chỉ gửi khoảng 10 gói tin đầu tiên (~**14KB** đã nén) trong vòng khứ hồi (round-trip) đầu tiên để thăm dò nghẽn mạng ([web.dev - Extract critical CSS](https://web.dev/articles/extract-critical-css)). Nếu HTML + Critical CSS nằm gọn trong ~14KB nén, trình duyệt có thể vẽ trang ngay chỉ sau **1 round-trip**!

### 3. Ma trận phân loại & Chiến lược xử lý tài nguyên

| Loại tài nguyên | Nếu là Critical (Above-the-fold) | Nếu là Non-Critical (Below-the-fold / Tương tác sau) |
| :--- | :--- | :--- |
| **CSS** | Inline Critical CSS (<10–14KB) hoặc `<link rel="stylesheet">` gọn nhẹ | Tải bất đồng bộ (hoặc tách bằng `media="..."` / CSS Code Splitting) |
| **JavaScript** | `<script defer>` / `type="module"`, giữ bundle ban đầu nhỏ | Code Splitting (`import()`), tải khi user tương tác hoặc cuộn tới |
| **Hình ảnh** | `<img src>` tường minh + `fetchpriority="high"` + `width`/`height` | `loading="lazy"` + `decoding="async"` + `width`/`height` |
| **Web Fonts** | Tự host `.woff2`, `font-display: swap`, `preload` 1–2 font chính | Tải mặc định khi CSS dùng tới, subset ký tự tiếng Việt/Latin |
| **Third-party (Chat, Maps, Video)** | Hạn chế tối đa trên đường găng | Facade Pattern, `loading="lazy"`, hoặc trì hoãn tới sau sự kiện `load` / tương tác |

### 4. Ví dụ minh họa kỹ thuật Critical CSS & Tải CSS bất đồng bộ
```html
<head>
  <!-- 1. Inline Critical CSS tối giản cho phần Header & Hero -->
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; }
    .hero { min-height: 60vh; display: grid; place-items: center; background: #0f172a; color: #fff; }
  </style>

  <!-- 2. Tải file CSS đầy đủ ở chế độ KHÔNG chặn render bằng kỹ thuật preload + onload -->
  <link
    rel="preload"
    href="/assets/full-styles.css"
    as="style"
    onload="this.onload=null;this.rel='stylesheet'"
  />
  <!-- Fallback cho trường hợp trình duyệt tắt JavaScript -->
  <noscript><link rel="stylesheet" href="/assets/full-styles.css" /></noscript>
</head>
```
**[Nguồn tham khảo]** Theo [web.dev - Extract critical CSS](https://web.dev/articles/extract-critical-css), trong dự án lớn không nên trích xuất Critical CSS bằng tay mà dùng các công cụ tự động trong bước build như **`critical`** (npm module), **`criticalCSS`**, hoặc **`Penthouse`** (chạy Puppeteer phân tích DOM theo nhiều kích thước viewport như 300×500 và 1280×720).

### 5. Những lỗi thường gặp và Best Practices
- **Cảnh báo quan trọng từ web.dev:** Critical CSS là kỹ thuật **nâng cao** — dễ phát sinh lỗi vỡ giao diện nhẹ khi chuyển trạng thái hoặc tăng độ phức tạp build pipeline. Hầu hết các website có thể đạt chuẩn Core Web Vitals tốt chỉ bằng việc giữ CSS gọn nhẹ (Tailwind CSS purge, CSS Modules, không nhúng thư viện CSS thừa) mà **chưa cần** trích xuất Critical CSS phức tạp ([web.dev - Extract critical CSS](https://web.dev/articles/extract-critical-css)).
- **Best Practice:** Chỉ áp dụng Critical CSS khi file CSS của bạn lớn (ví dụ >50–100KB chưa thể cắt nhỏ hơn nữa) và FCP/LCP đang bị chặn rõ rệt bởi CSS trên mạng di động.

### 6. Bài tập tổng hợp Chương 3
Thiết kế một trang Landing Page mẫu gồm:
- 1 ảnh Hero LCP (`fetchpriority="high"`, tuyệt đối không lazy)
- 1 font Google Fonts (`preconnect` đúng chuẩn có `crossorigin`)
- 1 file JS chính (`defer`), 1 script analytics giả lập (`async`)
- 10 ảnh sản phẩm phía dưới (`loading="lazy"`, có `width`/`height`)
- 1 link tới trang `/pricing` được gắn `prefetch` cho chunk của trang đó.
Kiểm tra bằng Chrome DevTools Network Tab để xác nhận thứ tự ưu tiên (Priority) và thời điểm tải của từng nhóm tài nguyên.

### 7. Tài liệu tham khảo
- [Extract critical CSS | web.dev](https://web.dev/articles/extract-critical-css)
- [Extract and inline critical CSS with Critical | web.dev](https://web.dev/articles/codelab-extract-and-inline-critical-css)
- [Optimize resource loading | web.dev](https://web.dev/learn/performance/optimize-resource-loading)


---

# CHƯƠNG 4: TỐI ƯU JAVASCRIPT KHI RUNTIME

> **Mục tiêu tổng thể của Chương 4:** Giải quyết bài toán **độ mượt và tốc độ phản hồi sau khi trang đã tải** (Runtime Performance & Core Web Vital **INP**). Hiểu sâu cơ chế vận hành của **Event Loop** trên Main Thread để nhận diện và bẻ gãy các **Long Tasks** gây đơ giao diện.

---

## Bài 4.1: Event Loop

### 1. Giới thiệu và mục tiêu bài học
Rất nhiều lập trình viên dùng `setTimeout`, `Promise`, `async/await` và `requestAnimationFrame` hàng ngày nhưng vẫn bối rối khi giao diện bị khựng dù chỉ xử lý một mảng dữ liệu vài nghìn phần tử, hoặc không hiểu tại sao `setTimeout(fn, 0)` lại chạy sau `Promise.resolve().then(...)`. Câu trả lời nằm hoàn toàn ở **Event Loop** (Vòng lặp sự kiện) của trình duyệt.

**Mục tiêu sau bài học:**
- Hiểu mô hình thực thi đơn luồng (Single-threaded) trên Main Thread của trình duyệt.
- Phân biệt rõ các thành phần: **Call Stack**, **Heap**, **Web APIs**, **Task Queue (Macrotask)**, **Microtask Queue**, và **Rendering Pipeline** (`requestAnimationFrame` → Style → Layout → Paint).
- Hiểu vì sao một đoạn JS đồng bộ hoặc chuỗi Microtask dài có thể đóng băng hoàn toàn việc vẽ khung hình (60fps = 16.67ms/frame) và phản hồi thao tác người dùng.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Main Thread (Luồng chính):** Luồng trung tâm nơi trình duyệt thực hiện gần như mọi việc liên quan tới người dùng: chạy JavaScript, parse HTML, tính Style/Layout, Paint và xử lý sự kiện (click, scroll, keypress) ([web.dev - Optimize long tasks](https://web.dev/articles/optimize-long-tasks)).
- **Call Stack (Ngăn xếp gọi hàm):** Cấu trúc LIFO lưu các Execution Context (stack frames) của các hàm đang thực thi ([MDN - JavaScript execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)).
- **Run-to-completion:** Nguyên tắc bất di bất dịch của JavaScript: mỗi task khi đã được đẩy vào Call Stack sẽ **chạy đến khi hoàn tất hoàn toàn** (stack rỗng) trước khi trình duyệt có thể xử lý bất kỳ task nào khác hay vẽ lại màn hình ([MDN - JavaScript execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)).
- **Task (Macrotask) Queue:** Hàng đợi chứa các tác vụ độc lập như `setTimeout`, `setInterval`, sự kiện người dùng (`click`, `input`), sự kiện mạng (`fetch` hoàn tất), parse HTML.
- **Microtask Queue:** Hàng đợi ưu tiên cao hơn Task Queue, chứa callback của `Promise.then/catch/finally`, `queueMicrotask()`, `MutationObserver`, và phần mã sau `await`.
- **Render Steps (Bước vẽ khung hình):** Chuỗi `requestAnimationFrame` → Recalculate Style → Layout → Paint → Composite, thường diễn ra theo tần số quét màn hình (ví dụ mỗi ~16.67ms ở màn hình 60Hz, hoặc ~8.33ms ở 120Hz).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Dựa trên chuẩn HTML Event Loop và bài thuyết trình kinh điển **"In The Loop"** của Jake Archibald ([YouTube - JSConf.Asia](https://www.youtube.com/watch?v=cCOL7MC4Pl0)) cùng [MDN - JavaScript execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model), một vòng quay chuẩn của Event Loop trong trình duyệt diễn ra theo trình tự sau:

1. **Lấy ĐÚNG 1 Task (Macrotask)** từ Task Queue và thực thi nó trên Call Stack cho tới khi Call Stack rỗng (Run-to-completion).
2. **Xả SẠCH (Drain) toàn bộ Microtask Queue:** Thực thi mọi Microtask đang chờ. *Nguy hiểm tiềm ẩn:* Nếu trong lúc chạy Microtask, nó lại sinh thêm Microtask mới, Event Loop sẽ tiếp tục chạy sạch chúng **trước khi** bước sang bước Render! (Một vòng lặp đệ quy `Promise.resolve().then(loop)` sẽ treo cứng tab trình duyệt!).
3. **Kiểm tra xem đã đến nhịp vẽ khung hình (Render opportunity) chưa:**
   - Nếu đến nhịp (thường mỗi 16.67ms trên màn hình 60Hz) và giao diện có thay đổi:
     - Chạy các callback của **`requestAnimationFrame`** (rAF).
     - Chạy **Style → Layout → Paint → Composite** để cập nhật pixel lên màn hình.
4. Quay lại Bước 1 để lấy Task tiếp theo!

### 4. Phân tích bản chất: Tại sao hiểu Event Loop giúp tối ưu hiệu suất?
**[Phân tích & tổng hợp chuyên sâu]**
Hãy tưởng tượng bạn viết một hàm xử lý sự kiện `click` nút "Lọc danh sách" mất **400ms** để chạy trên Call Stack:
- Ở mili-giây thứ 50, người dùng bấm nút "Đóng" hoặc cuộn chuột. Sự kiện đó bị xếp vào Task Queue.
- Ở mili-giây thứ 16.67, trình duyệt muốn chạy Render Step để hiển thị spinner loading hay hiệu ứng hover nút bấm.
- Nhưng vì nguyên tắc **Run-to-completion**, trình duyệt **KHÔNG THỂ** vẽ khung hình mới và **KHÔNG THỂ** xử lý cú click mới cho tới khi hết 400ms! Giao diện bị "đóng băng" 400ms — và người dùng cảm nhận rõ rệt sự giật lag (**INP > 400ms**).

### 5. Ví dụ minh họa cụ thể (Thứ tự thực thi chuẩn)
```javascript
console.log('1. Sync start');

setTimeout(() => {
  console.log('5. Macrotask (setTimeout)');
}, 0);

Promise.resolve().then(() => {
  console.log('3. Microtask (Promise 1)');
}).then(() => {
  console.log('4. Microtask (Promise 2)');
});

requestAnimationFrame(() => {
  console.log('6. Render step (rAF - chạy trước lần paint kế tiếp)');
});

console.log('2. Sync end');
// Kết quả: 1 -> 2 -> 3 -> 4 -> (5 và 6 tùy nhịp vsync, thường 5 hoặc 6)
```

**Ứng dụng thực tế — Tại sao cập nhật DOM xong vẫn không thấy spinner hiện ra trước khi chạy tác vụ nặng?**
```javascript
// SAI: Spinner KHÔNG BAO GIỜ kịp hiện lên trước khi blockFor(1000) chạy!
button.addEventListener('click', () => {
  spinner.style.display = 'block'; // Chỉ mới đổi DOM, CHƯA tới bước Render!
  heavySyncWork(1000);             // Khóa Main Thread 1 giây -> 1 giây sau spinner mới hiện!
});

// ĐÚNG: Nhường Main Thread để trình duyệt vẽ spinner ở khung hình tiếp theo trước khi chạy việc nặng
function nextPaint() {
  return new Promise(resolve => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
  });
}

button.addEventListener('click', async () => {
  spinner.style.display = 'block';
  await nextPaint();               // Đợi trình duyệt hoàn tất Paint spinner lên màn hình
  heavySyncWork(1000);             // (Lý tưởng hơn: chia nhỏ việc này ở Bài 4.2!)
});
```

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi 1:** Nghĩ rằng dùng `Promise` hoặc `async/await` là "chạy đa luồng" nên không chặn giao diện. *Sự thật:* Code trong `Promise` vẫn chạy hoàn toàn trên **Main Thread**; thậm chí đẩy quá nhiều việc nặng vào chuỗi `.then()` (Microtasks) còn chặn bước Render tệ hơn `setTimeout`!
- **Lỗi 2:** Dùng `setInterval(animate, 16)` để làm animation thay vì `requestAnimationFrame` → dễ lệch nhịp làm tươi màn hình (vsync) và vẫn chạy tốn CPU khi tab đang ẩn.
- **Best Practice:** Dùng `requestAnimationFrame` cho cập nhật thị giác đồng bộ khung hình; hiểu rõ vị trí của Render Step để đảm bảo UI luôn kịp phản hồi trước khi chạy logic nền.

### 7. Bài tập thực hành
Chạy đoạn code `spinner.style.display = 'block'` kèm vòng lặp bận `while (performance.now() - start < 800) {}` trong dự án `perf-lab`. Quan sát sự khác biệt trực quan trên màn hình giữa phiên bản đồng bộ và phiên bản có `await nextPaint()`.

### 8. Tài liệu tham khảo
- [JavaScript execution model | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)
- [Using promises | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
- [Jake Archibald: "In The Loop" (JSConf.Asia) | YouTube](https://www.youtube.com/watch?v=cCOL7MC4Pl0)

---

## Bài 4.2: Tối ưu Long Task

### 1. Giới thiệu và mục tiêu bài học
Từ nguyên lý Event Loop ở Bài 4.1, bất kỳ tác vụ nào chiếm giữ Main Thread quá **50 mili-giây (50ms)** đều được trình duyệt đánh dấu là một **Long Task**. Long Task chính là thủ phạm hàng đầu làm hỏng chỉ số **TBT** (lúc tải trang) và **INP** (khi người dùng tương tác).

**Mục tiêu sau bài học:**
- Hiểu định nghĩa Long Task ($> 50\text{ms}$) và cách nó gây ra độ trễ tương tác (**Input Delay** → tăng INP).
- Làm chủ 4 kỹ thuật xử lý Long Task thực chiến:
  1. **Yielding to Main Thread** với `scheduler.yield()` (kèm fallback `setTimeout` và chiến lược gom lô theo deadline 50ms).
  2. **Debounce / Throttle & Hủy tác vụ cũ** (chống rage clicks và gõ phím liên tục).
  3. **Cắt giảm công việc không cần thiết** (bỏ JS thừa, tránh large rendering updates).
  4. **Đẩy tính toán nặng ra khỏi Main Thread** bằng **Web Workers**.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Long Task:** Bất kỳ tác vụ nào trên Main Thread có thời lượng thực thi **vượt quá 50ms** ([web.dev - Optimize long tasks](https://web.dev/articles/optimize-long-tasks)).
- **Yielding to the Main Thread (Nhường luồng chính):** Chủ động tạm dừng hàm đang chạy, trả quyền kiểm soát về cho Event Loop để trình duyệt kịp xử lý sự kiện người dùng (click/gõ phím) và vẽ khung hình mới, sau đó mới tiếp tục phần việc còn lại.
- **`scheduler.yield()`:** API trình duyệt chuyên dụng trả về một `Promise` giải phóng Main Thread và **ưu tiên tiếp tục (prioritized continuation)** phần việc còn lại trước các tác vụ không khẩn cấp khác (như third-party scripts) ([web.dev - Optimize long tasks](https://web.dev/articles/optimize-long-tasks)).
- **Web Worker:** Cơ chế tạo một luồng chạy nền riêng biệt (background thread) để chạy JavaScript tính toán nặng mà không chặn Main Thread (lưu ý: Web Worker không truy cập trực tiếp được DOM, giao tiếp qua `postMessage()` — [MDN - JavaScript performance optimization](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript)).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [web.dev - Optimize long tasks](https://web.dev/articles/optimize-long-tasks) và [web.dev - Understanding INP](https://web.dev/codelabs/understanding-inp):
- **Tại sao `setTimeout(fn, 0)` có hạn chế khi dùng để yield?**
  Khi bạn chia nhỏ task bằng `setTimeout(..., 0)`, phần việc tiếp theo bị đẩy xuống **tận cuối hàng đợi Task Queue**. Nếu lúc đó có hàng loạt script bên thứ 3 (ads, analytics) đang chờ trong hàng đợi, mã của bạn phải xếp hàng chờ sau tất cả chúng.
- **Tại sao `scheduler.yield()` vượt trội?**
  `await scheduler.yield()` cho phép trình duyệt xử lý các thao tác người dùng và render ngay lập tức, nhưng **xếp phần việc tiếp theo của bạn vào đầu hàng đợi ưu tiên**, không bị các script bên thứ 3 chen ngang!
- **Chiến lược Deadline-based Yielding (Tối ưu overhead):**
  Yield sau *mỗi* vòng lặp nhỏ xíu (ví dụ lặp 10.000 phần tử, mỗi phần tử tốn 0.05ms) sẽ tạo ra 10.000 lần ngắt — chi phí chuyển ngữ cảnh (overhead) có thể còn lớn hơn chính công việc cần làm! Cách chuẩn của web.dev là **kiểm tra đồng hồ `performance.now()` và chỉ yield khi đã chạy quá ngưỡng ~50ms**.

### 4. Ví dụ minh họa cụ thể

**Ví dụ 1 — Hàm `yieldToMain()` chuẩn hỗ trợ đa trình duyệt + gom lô theo ngưỡng 50ms:**
```javascript
// Hàm helper hỗ trợ scheduler.yield() và fallback về setTimeout cho trình duyệt chưa hỗ trợ
function yieldToMain() {
  if ('scheduler' in window && 'yield' in window.scheduler) {
    return window.scheduler.yield();
  }
  return new Promise(resolve => {
    setTimeout(resolve, 0);
  });
}

// Xử lý danh sách lớn mà KHÔNG tạo Long Task chặn người dùng
async function processLargeDataset(items) {
  const DEADLINE = 50; // ms
  let lastYield = performance.now();

  for (const item of items) {
    doHeavyWorkOnItem(item);

    // Chỉ nhường Main Thread khi đã tiêu thụ quá 50ms liên tiếp
    if (performance.now() - lastYield >= DEADLINE) {
      await yieldToMain();
      lastYield = performance.now();
    }
  }
}
```

**Ví dụ 2 — Dùng Web Worker cho tính toán thuần CPU (lọc/sắp xếp 100.000 dòng, parse CSV, xử lý ảnh):**
```javascript
// main.js
const worker = new Worker(new URL('./sort-worker.js', import.meta.url), { type: 'module' });

worker.postMessage({ rows: bigDataArray, query: 'laptop' });
worker.onmessage = (event) => {
  renderFilteredTable(event.data.results); // Chỉ nhận kết quả cuối để cập nhật DOM
};

// sort-worker.js (chạy trên luồng nền, KHÔNG BAO GIỜ khóa Main Thread!)
self.onmessage = ({ data }) => {
  const results = data.rows
    .filter(row => row.name.toLowerCase().includes(data.query))
    .sort((a, b) => a.price - b.price);
  self.postMessage({ results });
};
```

**Ví dụ 3 — Debounce cho ô tìm kiếm (chống lặp Long Task khi user gõ nhanh):**
```javascript
function debounce(fn, delay = 200) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
}

searchInput.addEventListener('input', debounce((e) => {
  filterProducts(e.target.value);
}, 200));
```

### 5. So sánh các kỹ thuật xử lý Long Task

| Kỹ thuật | Khi nào nên dùng? | Ưu điểm | Hạn chế |
| :--- | :--- | :--- | :--- |
| **`scheduler.yield()` + Deadline 50ms** | Khởi tạo ứng dụng, vòng lặp vừa cần cập nhật DOM từng phần | Giữ nguyên ngữ cảnh `async/await`, tiếp tục ưu tiên cao | Tổng thời gian hoàn tất có thể nhỉnh hơn vài ms do chia nhỏ |
| **`setTimeout(..., 0)`** | Fallback cho trình duyệt chưa hỗ trợ `scheduler.yield()` | Hỗ trợ 100% mọi trình duyệt | Bị xếp cuối Task Queue, dễ bị script khác chen ngang |
| **Debounce / Throttle** | Sự kiện bắn liên tục (`input`, `scroll`, `resize`, rage clicks) | Giảm số lần gọi hàm nặng xuống 1 lần cuối cùng | Có độ trễ chủ động (VD 150–300ms) |
| **Web Workers** | Xử lý dữ liệu cực lớn, mã hóa, parse JSON/CSV lớn, AI/Wasm | Giải phóng **100%** Main Thread | Không chạm được vào DOM; tốn chi phí copy dữ liệu qua `postMessage` |

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi 1:** Dùng `Promise.resolve().then(...)` để chia nhỏ Long Task → **KHÔNG CÓ TÁC DỤNG!** Vì Microtask vẫn xả sạch hết trong cùng 1 task trước khi trình duyệt kịp Render hay xử lý input.
- **Lỗi 2:** Không dùng `isInputPending()` một cách phức tạp thay vì `scheduler.yield()` — theo khuyến nghị mới nhất của [web.dev - Optimize long tasks](https://web.dev/articles/optimize-long-tasks), hãy ưu tiên `scheduler.yield()` kèm fallback thay vì `isInputPending()`.
- **Best Practice:** Ưu tiên số 1 luôn là **xóa bỏ công việc thừa** (đừng làm việc không cần thiết); ưu tiên số 2 là **chia nhỏ bằng `scheduler.yield()` theo ngưỡng 50ms** hoặc **chuyển sang Web Worker** nếu là tác vụ CPU nặng độc lập DOM.

### 7. Bài tập tổng hợp Chương 4
Xây dựng một trang demo có nút bấm "Xử lý 50.000 bản ghi" và một ô `<input type="text">` ngay bên cạnh:
1. Viết phiên bản đồng bộ chạy vòng lặp tốn ~600ms, bấm nút rồi lập tức gõ chữ vào ô `<input>` → ghi nhận hiện tượng đơ chữ và kiểm tra Long Task (tam giác đỏ) trong Performance Tab.
2. Nâng cấp lên phiên bản dùng `yieldToMain()` với `DEADLINE = 50` → bấm nút và gõ chữ lại để thấy ô `<input>` phản hồi mượt mà tức thì.

### 8. Tài liệu tham khảo
- [Optimize long tasks | web.dev](https://web.dev/articles/optimize-long-tasks)
- [Understanding Interaction to Next Paint (INP) | web.dev](https://web.dev/codelabs/understanding-inp)
- [JavaScript performance optimization | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript)


---

# CHƯƠNG 5: CÔNG CỤ TỐI ƯU (CHROME DEVTOOLS & LIGHTHOUSE)

> **Mục tiêu tổng thể của Chương 5:** Chuyển hóa toàn bộ kiến thức từ Chương 1 đến Chương 4 thành kỹ năng **chẩn đoán định lượng thực chiến** bằng 4 công cụ mạnh nhất tích hợp sẵn trong Chrome DevTools: **Network Tab**, **Lighthouse Tab**, **Coverage Tab**, và **Performance Tab**.

---

## Bài 5.1: Network Tab (Cơ bản & Đọc Waterfall)

### 1. Giới thiệu và mục tiêu bài học
**Network Tab** là "kính hiển vi mạng" cho phép bạn nhìn thấy từng yêu cầu HTTP/HTTPS mà trang web gửi đi, dung lượng thực tải, thời điểm bắt đầu, và chính xác mili-giây nào đang bị lãng phí ở khâu DNS, SSL, TTFB hay tải nội dung.

**Mục tiêu sau bài học:**
- Thiết lập đúng môi trường đo trong Network Tab (`Disable cache`, `Network Throttling`, `Preserve log`).
- Đọc hiểu chính xác các cột cốt lõi: **Status**, **Type**, **Size (Transferred vs. Resource)**, **Time**, và **Waterfall**.
- Phân tích được 6 giai đoạn thời gian trong tab **Timing** của một request.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Waterfall (Biểu đồ thác nước):** Thanh ngang trực quan hóa toàn bộ vòng đời của từng request theo trục thời gian, giúp phát hiện nhanh các chuỗi tải nối tiếp (blocking chains) và các tài nguyên tải chậm ([Chrome DevTools - Network panel overview](https://developer.chrome.com/docs/devtools/network/overview)).
- **Transferred Size vs. Resource Size:** Khi bật chế độ *Big request rows* (hoặc xem cột Size), dòng trên là **dung lượng nén thực sự truyền qua mạng** (Transferred), dòng dưới là **dung lượng gốc sau khi giải nén** (Resource).
- **Vạch xanh dương & Vạch đỏ trên Waterfall:**
  - **Đường dọc xanh dương:** Thời điểm sự kiện **`DOMContentLoaded`** (HTML đã parse xong + các script `defer` đã chạy xong).
  - **Đường dọc đỏ:** Thời điểm sự kiện **`load`** (toàn bộ tài nguyên ban đầu gồm ảnh, CSS, iframe đã tải xong).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [Chrome DevTools - Network panel overview](https://developer.chrome.com/docs/devtools/network/overview), quy trình đọc nhanh một lần tải trang trong Network Tab gồm 4 bước:
1. **Bật `Disable cache`** (mô phỏng khách truy cập lần đầu) và chọn **Throttling** (VD: `Slow 4G` hoặc `Fast 4G`), sau đó tải lại trang (`Ctrl+R` / `Cmd+R`).
2. **Đọc thanh trạng thái dưới cùng (Summary Bar):** Tổng số requests, tổng `kB transferred`, tổng `MB resources`, thời gian `Finish`, `DOMContentLoaded` và `Load`.
3. **Sắp xếp theo cột `Size` và `Time`:** Nhanh chóng tóm gọn các "thủ phạm" lớn nhất (ảnh 3MB chưa nén, file `vendor.js` 800KB, hoặc API mất 2 giây).
4. **Phân tích sub-tab `Timing` của các request chậm nhất:**
   - **Queueing / Stalled:** Request phải xếp hàng chờ vì trình duyệt giới hạn kết nối (đặc biệt trên HTTP/1.1: tối đa 6 kết nối/domain) hoặc bị chặn bởi tài nguyên ưu tiên cao hơn.
   - **DNS Lookup:** Thời gian phân giải tên miền → *Cách chữa:* `dns-prefetch` hoặc `preconnect` (Bài 3.4).
   - **Initial connection & SSL:** Thời gian bắt tay TCP & TLS → *Cách chữa:* `preconnect` (Bài 3.4), dùng HTTP/2–HTTP/3, giảm số domain thừa.
   - **Waiting for server response (TTFB):** Thời gian chờ máy chủ xử lý và trả byte đầu tiên → *Cách chữa:* CDN, caching phía server, tối ưu truy vấn DB, giảm redirect.
   - **Content Download:** Thời gian tải phần thân dữ liệu → *Cách chữa:* Code Splitting, Tree Shaking, Minify, Brotli/Gzip, nén ảnh WebP/AVIF (Chương 2).

### 4. Ví dụ minh họa thực tế
Khi kiểm tra một file `app.js` trong Network Tab:
- **Headers → Response Headers:** Kiểm tra `content-encoding: br` (hoặc `gzip`) và `cache-control: public, max-age=31536000, immutable`.
- **Size:** Nếu thấy `250 kB / 250 kB` (hai số bằng nhau) → File đó **CHƯA ĐƯỢC NÉN** Gzip/Brotli! Nếu thấy `62 kB / 250 kB` → Đã nén rất tốt (~75%).

### 5. Những lỗi thường gặp và Best Practices
- **Lỗi:** Quên tích `Disable cache`, thấy cột Size ghi `(memory cache)` hoặc `(disk cache)` rồi tưởng trang tải trong 20ms!
- **Best Practice:** Luôn kiểm tra cả **Cold Cache** (tích `Disable cache` để đo khách mới) và **Warm Cache** (bỏ tích để xác minh chiến lược `Cache-Control` có hoạt động đúng với khách quay lại không).

### 6. Bài tập thực hành
Mở 1 website bán hàng bất kỳ → mở Network Tab → tích `Disable cache`, bật `Slow 4G` → Reload → ghi lại: (1) Tổng số request, (2) Tổng Transferred vs. Resource size, (3) 3 tài nguyên nặng nhất và xem chúng có `Content-Encoding: br` hoặc `gzip` hay không.

### 7. Tài liệu tham khảo
- [Network panel: Analyze network load and resources | Chrome DevTools](https://developer.chrome.com/docs/devtools/network/overview)

---

## Bài 5.2: Network Tab (Bổ sung — Chẩn đoán chuyên sâu)

### 1. Giới thiệu và mục tiêu bài học
Ngoài việc xem bảng kích thước và tốc độ cơ bản, Network Tab còn chứa các tính năng nâng cao cực kỳ lợi hại giúp kỹ sư Frontend truy vết **chuỗi yêu cầu đường găng (Critical Request Chain)**, kiểm chứng **mức độ ưu tiên tải**, và thử nghiệm **giả lập chặn tài nguyên** mà không cần sửa code.

**Mục tiêu sau bài học:**
- Biết bật và đọc các cột ẩn quan trọng: **Priority**, **Protocol** (`h2`, `h3`, `http/1.1`), và **Initiator**.
- Biết dùng **Request Blocking** và **Local Overrides** để kiểm chứng giả thuyết tối ưu ngay trên trang production.
- Biết dùng bộ lọc nâng cao (`larger-than:`, `-domain:`, `is:running`) và xuất file **HAR**.

### 2. Các kỹ thuật nâng cao cần làm chủ
**[Nguồn tham khảo]** Dựa trên [Chrome DevTools - Network panel overview](https://developer.chrome.com/docs/devtools/network/overview):

1. **Bật cột `Priority` và `Protocol`:**
   Chuột phải vào thanh tiêu đề bảng request → tích chọn **Priority** và **Protocol**.
   - Kiểm tra xem ảnh Hero LCP có đang ở mức `High` (khi gắn `fetchpriority="high"`) hay bị tụt xuống `Low`/`Medium`.
   - Kiểm tra xem server đã chạy `h2` (HTTP/2) hoặc `h3` (HTTP/3) chưa thay vì `http/1.1`.
2. **Đọc cột `Initiator` (Truy vết nguyên nhân):**
   Giữ phím **`Shift`** và di chuột qua một request trong bảng:
   - Các request tô **màu xanh lá** là **người khởi tạo** (tải trước nó — ví dụ `index.html` khởi tạo `app.css`, `app.css` khởi tạo `hero.jpg`).
   - Các request tô **màu đỏ** là **các tài nguyên phụ thuộc** do request này sinh ra.
   → Đây là cách nhanh nhất để nhìn ra một **Critical Request Chain** dài nhiều bước cần cắt ngắn!
3. **Bộ lọc nhanh (Filter Box Syntax):**
   - `larger-than:200k` → Chỉ hiện các file nặng hơn 200KB.
   - `status-code:404` hoặc `status-code:301` → Tìm nhanh ảnh lỗi hoặc chuỗi redirect lãng phí TTFB.
   - `-domain:google-analytics.com` → Ẩn bớt request từ domain nhất định.
   - `has-response-header:content-encoding` → Kiểm tra các file đã bật nén.
4. **Block Network Requests (Chặn thử tài nguyên):**
   Chuột phải vào một script bên thứ 3 (VD: chat widget, analytics nặng) → chọn **Block request URL** (hoặc **Block request domain**) → tải lại trang để đo chính xác xem nếu bỏ/trì hoãn script đó thì trang nhanh lên bao nhiêu giây!
5. **Local Overrides & Export HAR:**
   - **Local Overrides:** Sửa trực tiếp file HTML/CSS/JS của website thật ngay trong DevTools (ví dụ thử thêm `<link rel="preload">` hoặc `fetchpriority="high"`) và giữ nguyên thay đổi sau khi Reload để kiểm chứng hiệu quả trước khi sửa vào repo.
   - **Export HAR:** Xuất toàn bộ log mạng thành file `.har` để gửi cho đồng đội hoặc lưu làm bằng chứng đối chiếu trước/sau tối ưu.

### 3. Bài tập thực hành
Trên một trang web bất kỳ:
1. Bật 2 cột `Priority` và `Protocol`.
2. Gõ `larger-than:100k` vào ô Filter để tìm mọi tài nguyên trên 100KB.
3. Giữ phím `Shift` di chuột vào 1 file Web Font hoặc ảnh Hero để vẽ ra chuỗi Initiator (file nào đã gọi file nào).
4. Thử **Block request domain** của một script quảng cáo/tracking và so sánh tổng thời gian `Load` trước và sau khi chặn.

### 4. Tài liệu tham khảo
- [Network panel: Analyze network load and resources | Chrome DevTools](https://developer.chrome.com/docs/devtools/network/overview)

---

## Bài 5.3: Lighthouse Tab

### 1. Giới thiệu và mục tiêu bài học
**Lighthouse** là công cụ kiểm toán (audit) tự động của Google đánh giá trang web trên 4 trụ cột: **Performance**, **Accessibility**, **Best Practices**, và **SEO** ([Chrome DevTools - Lighthouse](https://developer.chrome.com/docs/devtools/lighthouse)). Tuy nhiên, rất nhiều lập trình viên hiểu sai điểm Lighthouse (chạy 1 lần ra 95, lần sau ra 78) vì không nắm cơ chế Lab Data.

**Mục tiêu sau bài học:**
- Biết cách chạy Lighthouse đúng chuẩn để số liệu ổn định và đáng tin cậy.
- Phân biệt rõ **Lab Data (Dữ liệu phòng thí nghiệm)** vs. **Field Data / RUM / CrUX (Dữ liệu người dùng thực tế)**.
- Biết cách đọc bảng trọng số Performance và chuyển hóa các mục **Diagnostics / Insights** thành hành động tối ưu cụ thể.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Lab Data (Synthetic Data):** Dữ liệu đo trong môi trường giả lập cố định (Lighthouse, WebPageTest) — rất tốt để debug và kiểm thử trước khi release, nhưng không đo được tương tác thực (INP) nên dùng **TBT** làm chỉ số thay thế ([web.dev - Getting started with measuring Web Vitals](https://web.dev/articles/vitals-measurement-getting-started)).
- **Field Data (Real User Monitoring - RUM / CrUX):** Dữ liệu thu thập từ người dùng thật (Chrome User Experience Report — hiển thị trên PageSpeed Insights và Google Search Console) ([web.dev - Core Web Vitals workflows](https://web.dev/articles/vitals-tools)).
- **Navigation Mode vs. Timespan Mode vs. Snapshot Mode:**
  - *Navigation (mặc định):* Đo toàn bộ quá trình tải trang ban đầu.
  - *Timespan:* Đo hiệu suất trong một khoảng thời gian bạn tự thao tác click/scroll (dùng để đo INP & CLS sau tương tác!).
  - *Snapshot:* Kiểm tra trạng thái hiện tại của trang (thường dùng cho Accessibility/SEO).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
**[Nguồn tham khảo]** Theo [Chrome DevTools - Lighthouse](https://developer.chrome.com/docs/devtools/lighthouse) và [Chrome for Developers - Introduction to Lighthouse](https://developer.chrome.com/docs/lighthouse/overview):
- **Điểm Performance của Lighthouse (Lighthouse 10+)** được tổng hợp từ 5 chỉ số với trọng số rõ rệt (tập trung mạnh nhất vào **TBT 30%**, **LCP 25%**, **CLS 25%**, tiếp theo là **FCP 10%** và **Speed Index 10%**).
- **Chính vì TBT (30%) + LCP (25%) + CLS (25%) chiếm tới 80% tổng điểm**, mọi kỹ thuật bạn đã học ở Chương 1–4 đều đánh thẳng vào 80% điểm số này:
  - Giảm Blocking Resources + Preload/Fetchpriority ảnh Hero + Minify/Compress → kéo **LCP** và **FCP** xuống.
  - Code Splitting + Tree Shaking + Chia nhỏ Long Task → kéo **TBT** xuống.
  - Đặt `width`/`height` cho ảnh & iframe, tránh chèn banner đẩy nội dung → kéo **CLS** về `0`.
- **Lighthouse vs. Performance Panel:** Tài liệu Chrome DevTools hiện đại khuyến nghị dùng Lighthouse để có cái nhìn tổng quan 4 hạng mục (và tích hợp CI/CD bằng **Lighthouse CI** nhằm chặn tụt điểm trên mỗi Pull Request), còn khi cần đào sâu nguyên nhân hiệu suất hãy chuyển sang **Performance Panel** (Bài 5.5) vì Performance Panel hiện đã tích hợp trực tiếp **Live Metrics** và **Performance Insights** ([Chrome DevTools - Lighthouse](https://developer.chrome.com/docs/devtools/lighthouse)).

### 4. Quy trình chạy Lighthouse chuẩn không bị nhiễu
1. Mở cửa sổ **Chrome Incognito** (không có extension).
2. Chọn Device: **Mobile** (luôn ưu tiên tối ưu Mobile trước, vì Desktop thường dễ đạt điểm cao hơn nhiều).
3. Trong Settings (biểu tượng bánh răng): bật **Clear storage** (để đo cold cache), chế độ **Simulated throttling**.
4. **Chạy ít nhất 3 lần liên tiếp** và lấy giá trị trung vị (median) thay vì tin vào một lần chạy duy nhất (vì tải CPU nền của máy tính hoặc mạng có thể gây dao động ±5 điểm).
5. Không để cửa sổ bị thu nhỏ hoặc chuyển sang tab khác trong lúc Lighthouse đang chạy!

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

---

## Bài 5.4: Coverage Tab

### 1. Giới thiệu và mục tiêu bài học
Làm sao biết chính xác file `main.js` hay `styles.css` của bạn đang chứa bao nhiêu phần trăm mã nguồn **không hề được chạy** khi người dùng mở Trang chủ? **Coverage Tab** trả lời câu hỏi này chính xác đến từng dòng code và từng byte!

**Mục tiêu sau bài học:**
- Mở, ghi nhận (instrument) và đọc báo cáo của Coverage Tab.
- Phân tích tỷ lệ **Used Bytes** (màu xanh/teal) vs. **Unused Bytes** (màu đỏ/xám) theo từng file và từng dòng trong Sources panel.
- Biết cách liên kết phát hiện từ Coverage Tab với đúng giải pháp ở Chương 2 & 3 (Code Splitting, Tree Shaking, Critical CSS).

### 2. Các khái niệm và thuật ngữ quan trọng
- **Code Coverage (Độ phủ mã nguồn):** Tỷ lệ phần trăm byte của một file JavaScript hoặc CSS thực sự được trình duyệt thực thi (hoặc áp dụng) trong suốt phiên ghi nhận ([Chrome DevTools - Coverage](https://developer.chrome.com/docs/devtools/coverage)).
- **Unused Bytes:** Số byte đã bị trình duyệt tải về (và parse đối với JS/CSS) nhưng chưa hề được sử dụng trong màn hình hiện tại.
- **Ngưỡng cảnh báo của Lighthouse:** Lighthouse gắn cờ mọi file JavaScript có **trên 20 KiB** mã chưa được sử dụng ([Chrome for Developers - Remove unused JavaScript](https://developer.chrome.com/docs/lighthouse/performance/unused-javascript)).

### 3. Quy trình sử dụng Coverage Tab từng bước
**[Nguồn tham khảo]** Theo [Chrome DevTools - Coverage](https://developer.chrome.com/docs/devtools/coverage):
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

### 4. Cách ra quyết định tối ưu từ số liệu Coverage
**[Phân tích & tổng hợp chuyên sâu]** **CẢNH BÁO QUAN TRỌNG:** Đừng bao giờ thấy vạch đỏ là xóa ngay đoạn code đó! Một dòng code "đỏ" trên Trang chủ có thể rơi vào 1 trong 3 trường hợp:
1. **Mã dùng cho trạng thái/tương tác khác trên cùng trang** (VD: Modal đặt hàng, màn hình báo lỗi, trạng thái Mobile/Desktop) → **KHÔNG XÓA**, mà xem xét **Code Splitting** (tải bằng `import()` khi người dùng mở Modal) hoặc tách media query cho CSS.
2. **Mã của trang khác bị gộp chung vào bundle Trang chủ** (VD: thư viện vẽ biểu đồ của trang Admin bị nhúng vào `main.js`) → **Áp dụng Route-based Code Splitting** (Bài 2.2).
3. **Mã chết thực sự (Dead Code / thư viện không còn dùng)** → **Xóa bỏ hoặc sửa cấu hình Tree Shaking** (Bài 2.3).

### 5. Bài tập thực hành
Mở Coverage Tab trên 1 website tin tức hoặc thương mại điện tử bất kỳ, chạy Reload để ghi coverage. Lọc riêng **CSS** và riêng **JS**, ghi lại tổng % mã chưa dùng ở thanh trạng thái phía dưới, rồi click vào file JS có `Unused Bytes` cao nhất để kiểm tra xem phần vạch đỏ là loại nào trong 3 trường hợp trên.

### 6. Tài liệu tham khảo
- [Coverage: Find unused JavaScript and CSS | Chrome DevTools](https://developer.chrome.com/docs/devtools/coverage)
- [Remove unused JavaScript | Lighthouse](https://developer.chrome.com/docs/lighthouse/performance/unused-javascript)

---

## Bài 5.5: Performance Tab

### 1. Giới thiệu và mục tiêu bài học
Nếu Network Tab soi mạng và Coverage Tab soi mã thừa, thì **Performance Tab** chính là máy chụp MRI toàn diện nhất của trình duyệt — cho phép bạn nhìn thấy **từng mili-giây** chuyện gì đang xảy ra trên CPU, Main Thread, Network, GPU, và từng lần dịch chuyển bố cục (Layout Shift).

**Mục tiêu sau bài học:**
- Sử dụng màn hình **Live Metrics** để theo dõi tức thời LCP, CLS và INP ngay khi thao tác trên trang.
- Biết cách cấu hình ghi trace chuẩn (`CPU 4x slowdown`, `Network throttling`, `Screenshots`) và đọc **Flame Chart** trên Main Thread.
- Phát hiện chính xác **Long Tasks** (góc đỏ), phân biệt màu sắc hoạt động (Scripting / Rendering / Painting), đọc **Bottom-Up / Call Tree**, và tận dụng **Performance Insights** sidebar.

### 2. Các khái niệm và thuật ngữ quan trọng
- **Live Metrics View:** Giao diện mở đầu của Performance Panel hiện đại, hiển thị ngay giá trị **LCP**, **CLS**, và **INP** cục bộ theo thời gian thực (và so sánh với dữ liệu CrUX của người dùng thật nếu có) ([Chrome DevTools - Performance panel overview](https://developer.chrome.com/docs/devtools/performance/overview)).
- **Flame Chart (Biểu đồ ngọn lửa):** Biểu diễn Call Stack của Main Thread theo trục ngang (thời gian) và trục dọc (độ sâu hàm gọi hàm — hàm cha ở trên, hàm con được gọi nằm ngay bên dưới). Thanh càng **rộng** theo chiều ngang thì hàm đó chạy càng **lâu**!
- **Mã màu chuẩn của Chrome Performance Panel:**
  - **Vàng (Scripting):** Thực thi JavaScript (Parse, Compile, Function Call, GC).
  - **Tím (Rendering):** Recalculate Style, Layout (Reflow).
  - **Xanh lá (Painting):** Paint, Composite Layers.
  - **Xám (System / Idle):** Thời gian hệ thống hoặc Main Thread đang rảnh.
- **Long Task Indicator:** Mọi task kéo dài $> 50\text{ms}$ trên track **Main** được gạch chéo đỏ ở phần vượt quá 50ms kèm **tam giác đỏ ở góc trên bên phải**.
- **Insights Sidebar:** Bảng gợi ý chẩn đoán tự động tích hợp sẵn trong Performance Panel (hiển thị LCP breakdown, Render-blocking requests, Layout shift culprits, Long animation frames...).

### 3. Quy trình phân tích một Performance Trace chuyên nghiệp
**[Nguồn tham khảo]** Dựa trên [Chrome DevTools - Analyze runtime performance](https://developer.chrome.com/docs/devtools/performance) và [Performance panel overview](https://developer.chrome.com/docs/devtools/performance/overview):

1. **Chuẩn bị:** Mở Chrome Incognito → Performance Tab → bấm biểu tượng bánh răng (Capture Settings) → bật **Screenshots**, chọn **CPU: 4x slowdown** (mô phỏng điện thoại tầm trung).
2. **Ghi hình theo mục tiêu:**
   - Muốn tối ưu **Tải trang (FCP/LCP/TBT):** Bấm nút **Record and reload page** (`Ctrl+Shift+E` / `Cmd+Shift+E`).
   - Muốn tối ưu **Tương tác (INP/Animation):** Bấm nút **Record** (`Ctrl+E`), thực hiện click/gõ phím/cuộn trang, rồi bấm **Stop**.
3. **Đọc từ tổng quan xuống chi tiết (Top-Down Inspection):**
   - Nhìn thanh **Timeline Overview** trên cùng: các khối màu vàng cao vút là nơi JS đang đốt CPU; đường đỏ trên thanh FPS là nơi bị rớt khung hình.
   - Nhìn track **Network** ngay bên dưới để đối chiếu xem tài nguyên nào tải chậm gây rỗng Main Thread.
   - Nhìn track **Layout Shifts**: click vào từng hình thoi đỏ/tím để xem chính xác phần tử nào bị nhảy và phần tử nào đẩy nó nhảy (CLS).
   - Nhìn track **Interactions** (khi test INP): xem thời gian tương tác bị chia làm 3 phần: *Input Delay* (chờ Long Task cũ) + *Processing Duration* (chạy event handler) + *Presentation Delay* (Style/Layout/Paint).
4. **Khoanh vùng 1 Long Task (tam giác đỏ) trên track Main:**
   - Phóng to vào khối đó, đi từ trên xuống dưới theo Flame Chart để tìm hàm con rộng nhất gây tốn thời gian.
   - Chuyển xuống tab **Bottom-Up** ở khung dưới cùng, sắp xếp theo **Self Time** (thời gian riêng hàm đó tiêu tốn) hoặc **Total Time** (tổng thời gian gồm cả hàm con nó gọi) → click trực tiếp vào link `file.js:dòng` để nhảy thẳng tới dòng code thủ phạm!

### 4. Ví dụ chẩn đoán thực tế (Đọc 1 tương tác chậm INP = 420ms)
Khi ghi trace và click vào thanh tương tác trong track **Interactions**:
- **Input Delay = 280ms:** Nhìn ngay phía trên ở track **Main**, thấy một Long Task của script bên thứ 3 đang chạy đúng lúc user click → *Giải pháp:* Trì hoãn/chia nhỏ Long Task khởi tạo đó (Bài 4.2).
- **Processing Duration = 110ms:** Nhìn vào Bottom-Up, thấy hàm `filterAndSort()` tốn 105ms → *Giải pháp:* Debounce hoặc đẩy sang Web Worker / tối ưu thuật toán (Bài 4.2).
- **Presentation Delay = 30ms:** Nhìn thấy `Recalculate Style` + `Layout` trên 4.000 DOM nodes → *Giải pháp:* Dùng virtualization (chỉ render các dòng đang thấy trong viewport) để giảm kích thước DOM (Bài 1.1).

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
