# 04 — BÀI TẬP THỰC HÀNH, CASE STUDIES & DỰ ÁN CUỐI KHÓA

> **Mục đích tài liệu:** Cung cấp hệ thống bài tập thực hành có lời giải chi tiết theo từng chương, các tình huống phân tích thực tế (Case Studies), và một **Dự án tổng kết cuối khóa (Capstone Project)** hoàn chỉnh để học viên vận dụng trọn vẹn kiến thức từ Chương 1 đến Chương 5.

---

# PHẦN 1: BÀI TẬP TỔNG HỢP THEO TỪNG CHƯƠNG (CÓ ĐÁP ÁN PHÂN TÍCH)

## Bài tập tổng hợp Chương 1: Phẫu thuật Critical Rendering Path

### Đề bài
Bạn nhận bàn giao file `index.html` của một trang Landing Page đang có **FCP = 3.2s** và **LCP = 4.8s** trên mạng 4G chậm:
```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="/css/all-styles.css" />
  <link rel="stylesheet" href="/css/print.css" />
  <script src="https://analytics.example.com/tracker.js"></script>
  <script src="/js/app-bundle.js"></script>
</head>
<body>
  <div class="hero" style="background-image: url('/images/hero.jpg')">
    <h1>Chào mừng đến cửa hàng</h1>
  </div>
</body>
</html>
```
**Yêu cầu:**
1. Chỉ ra **5 nút thắt hiệu suất** liên quan đến CRP, Render-Blocking, Parser-Blocking và Preload Scanner.
2. Viết lại file `index.html` tối ưu và giải thích lý do từng thay đổi.

### Lời giải & Phân tích chuẩn
**5 nút thắt được phát hiện:**
1. `print.css` không có `media="print"` → vô tình trở thành **Render-Blocking** trên màn hình máy tính và điện thoại.
2. `tracker.js` đặt trong `<head>` không có `async`/`defer` → trở thành **Parser-Blocking**; nếu server bên thứ 3 phản hồi chậm, toàn bộ trang bị đóng băng.
3. `app-bundle.js` đặt trong `<head>` không có `defer` → vừa chặn HTML Parser, vừa bị **CSSOM của `all-styles.css` và `print.css` chặn thực thi** (chặn dây chuyền).
4. Ảnh Hero `/images/hero.jpg` nằm trong thuộc tính inline CSS `background-image` → **Preload Scanner không phát hiện được**, phải đợi HTML + CSS parse xong mới bắt đầu tải ảnh LCP.
5. Thiếu kích thước ảnh tường minh (`width`/`height`) và ưu tiên tải cao cho ảnh LCP (`fetchpriority="high"`).

**Phiên bản tối ưu:**
```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <!-- Kết nối sớm tới domain analytics nếu cần -->
  <link rel="dns-prefetch" href="https://analytics.example.com" />

  <!-- Chỉ CSS cốt lõi chặn render; print.css không chặn màn hình -->
  <link rel="stylesheet" href="/css/all-styles.css" />
  <link rel="stylesheet" href="/css/print.css" media="print" />

  <!-- Script ứng dụng tải song song và chạy sau khi parse xong HTML -->
  <script defer src="/js/app-bundle.js"></script>
  <!-- Script analytics độc lập dùng async -->
  <script async src="https://analytics.example.com/tracker.js"></script>
</head>
<body>
  <section class="hero">
    <!-- Đưa ảnh LCP ra thẻ <img> tường minh để Preload Scanner tải ngay ở ưu tiên cao -->
    <img
      src="/images/hero.webp"
      width="1200"
      height="600"
      alt="Banner cửa hàng"
      fetchpriority="high"
    />
    <h1>Chào mừng đến cửa hàng</h1>
  </section>
</body>
</html>
```

---

## Bài tập tổng hợp Chương 2: Cắt giảm 60% dung lượng Bundle

### Đề bài
Một dự án Vite/React hiện có bundle ban đầu `index.js` nặng **680KB (chưa nén)** vì:
- Import trực tiếp `import { format } from 'moment'` chỉ để định dạng ngày `DD/MM/YYYY`.
- Import tĩnh `import ChartModal from './ChartModal'` (sử dụng thư viện `chart.js` nặng 220KB) ở đầu file dù chỉ 5% người dùng bấm nút "Xem biểu đồ".
- File `src/helpers/index.js` export 40 hàm tiện ích bằng `export default { ... }` và `package.json` chưa khai báo `"sideEffects"`.
- Nginx hiện chỉ bật `gzip` mức 1 và chưa nén tĩnh Brotli.

**Yêu cầu:** Viết kế hoạch tái cấu trúc mã nguồn và cấu hình build/server để cắt giảm ít nhất 60% dung lượng tải ban đầu.

### Lời giải & Checklist triển khai
1. **Thay thư viện nặng bằng thư viện ESM gọn nhẹ:** Đổi `moment` sang `date-fns` (`import { format } from 'date-fns'`) hoặc `dayjs` (~2KB), tiết kiệm ngay ~250–300KB.
2. **Áp dụng Interaction-based Code Splitting:**
   ```jsx
   const ChartModal = lazy(() => import('./ChartModal'));
   // Chỉ render bên trong <Suspense> khi state isModalOpen === true
   ```
   Tách toàn bộ 220KB của `chart.js` khỏi initial bundle!
3. **Sửa lỗi phá hỏng Tree Shaking:**
   - Đổi `src/helpers/index.js` sang **Named Exports** (`export function fnA() {}`).
   - Thêm `"sideEffects": ["*.css", "*.scss"]` vào `package.json`.
4. **Minify & Static Brotli Compression:**
   - Giữ `build.minify: 'esbuild'` trong `vite.config.js`.
   - Sinh sẵn file `.br` (quality 11) và `.gz` (quality 9) lúc build, cấu hình Nginx `brotli_static on;` và `gzip_static on;` trên HTTPS.

---

## Bài tập tổng hợp Chương 3: Thiết kế chiến lược tải Resource chuẩn mực

### Đề bài
Cho danh sách 7 tài nguyên trên một trang Chi tiết Sản phẩm (Product Detail Page):
1. Ảnh sản phẩm chính lớn nhất ở đầu trang (`product-main.webp`).
2. 12 ảnh đánh giá khách hàng nằm ở cuối trang (`review-1.webp` → `review-12.webp`).
3. Video YouTube hướng dẫn sử dụng nằm ở giữa trang.
4. File font thương hiệu `BrandSans-Bold.woff2` được khai báo trong `@font-face` bên trong `main.css`.
5. Script `product-gallery.js` (cần DOM và chạy sau `vendor.js`).
6. Script `facebook-pixel.js` (bên thứ 3, độc lập).
7. File `checkout-chunk.js` của trang Thanh toán (60% user sẽ bấm "Mua ngay").

**Yêu cầu:** Gán đúng kỹ thuật tải tối ưu cho từng tài nguyên (kèm thuộc tính HTML cụ thể).

### Đáp án chuẩn
1. **Ảnh sản phẩm chính (LCP):** `<img src="product-main.webp" width="800" height="800" fetchpriority="high" alt="...">` — **KHÔNG** dùng `loading="lazy"`.
2. **12 ảnh đánh giá cuối trang:** `<img src="review-1.webp" width="300" height="300" loading="lazy" decoding="async" alt="...">`.
3. **Video YouTube giữa trang:** Dùng **Facade Pattern** (hiển thị thumbnail + nút Play, chỉ tạo `<iframe>` khi user click), hoặc tối thiểu `<iframe loading="lazy" width="560" height="315">`.
4. **Font `BrandSans-Bold.woff2`:** Vì bị ẩn trong CSS, dùng `<link rel="preload" href="/fonts/BrandSans-Bold.woff2" as="font" type="font/woff2" crossorigin>` + CSS `font-display: swap`.
5. **`product-gallery.js` & `vendor.js`:** Cả hai đặt trong `<head>` với thuộc tính **`defer`** theo đúng thứ tự `vendor.js` trước, `product-gallery.js` sau.
6. **`facebook-pixel.js`:** Dùng **`async`** kèm `<link rel="dns-prefetch" href="https://connect.facebook.net">` (hoặc trì hoãn nạp sau sự kiện `load`).
7. **`checkout-chunk.js`:** Dùng `<link rel="prefetch" href="/assets/checkout-chunk.js" as="script">` để tải âm thầm ở mức ưu tiên `Lowest` khi trình duyệt rảnh.

---

## Bài tập tổng hợp Chương 4: Giải cứu INP bằng Event Loop & Yielding

### Đề bài
Một tính năng "Gắn thẻ hàng loạt" (Bulk Tagging) xử lý 10.000 mục khi người dùng bấm nút **Áp dụng**. Đo trên Performance Tab (CPU 4x slowdown) thấy 1 Long Task đỏ rực kéo dài **780ms**, khiến trang đơ hoàn toàn và INP đạt **820ms (Poor)**.

```javascript
// Mã nguồn hiện tại gây Long Task 780ms
applyBtn.addEventListener('click', () => {
  statusText.textContent = 'Đang xử lý 10.000 mục...';
  const results = [];
  for (let i = 0; i < items.length; i++) {
    results.push(computeTagScore(items[i])); // Mỗi mục ~0.078ms
  }
  renderSummary(results);
  statusText.textContent = 'Hoàn tất!';
});
```

**Yêu cầu:** Viết lại hàm trên theo 2 phương án tối ưu:
- **Phương án A:** Giữ trên Main Thread nhưng cập nhật được dòng trạng thái ngay lập tức và chia nhỏ Long Task theo ngưỡng 50ms bằng `scheduler.yield()` (kèm fallback).
- **Phương án B:** Đẩy toàn bộ tính toán sang Web Worker.

### Đáp án chuẩn — Phương án A (Main Thread + `nextPaint` + Deadline Yielding)
```javascript
function yieldToMain() {
  if ('scheduler' in window && 'yield' in window.scheduler) {
    return window.scheduler.yield();
  }
  return new Promise(resolve => setTimeout(resolve, 0));
}

function nextPaint() {
  return new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
}

applyBtn.addEventListener('click', async () => {
  applyBtn.disabled = true;
  statusText.textContent = 'Đang xử lý 10.000 mục...';
  await nextPaint(); // Cho phép trình duyệt kịp Paint trạng thái trước khi chạy vòng lặp!

  const results = [];
  const DEADLINE = 50;
  let lastYield = performance.now();

  for (let i = 0; i < items.length; i++) {
    results.push(computeTagScore(items[i]));

    if (performance.now() - lastYield >= DEADLINE) {
      statusText.textContent = `Đang xử lý ${i + 1}/${items.length}...`;
      await yieldToMain(); // Nhường Main Thread để xử lý input & render!
      lastYield = performance.now();
    }
  }

  renderSummary(results);
  statusText.textContent = 'Hoàn tất!';
  applyBtn.disabled = false;
});
```
*Ghi chú Phương án B:* Nếu `computeTagScore()` là hàm tính toán thuần (không chạm DOM), tách nó vào `tag-worker.js`, gửi `items` qua `worker.postMessage(items)` và chỉ gọi `renderSummary(results)` trong `worker.onmessage` — giữ Main Thread gần như 0% tải trong suốt quá trình tính toán!

---

## Bài tập tổng hợp Chương 5: Bộ 4 chẩn đoán Chrome DevTools

### Kịch bản kiểm toán thực chiến
Chọn **1 website thật** (hoặc dự án bạn đang làm) và hoàn thành Phiếu Kiểm Toán 4 công cụ trong Chrome Incognito:

| Công cụ | Thiết lập chuẩn | Dữ liệu cần ghi lại | Câu hỏi chẩn đoán cần trả lời |
| :--- | :--- | :--- | :--- |
| **1. Network Tab** | `Disable cache`, `Slow 4G`, bật cột `Priority` & `Protocol` | Tổng requests, Transferred vs Resource KB, Top 3 file nặng nhất | Có file JS/CSS nào chưa bật `br`/`gzip` không? Ảnh LCP có đang `Priority: High` không? |
| **2. Lighthouse Tab** | `Mobile`, `Navigation`, `Clear storage` (chạy 3 lần lấy trung vị) | Score, FCP, LCP, TBT, CLS | Trong 3 chỉ số LCP/TBT/CLS, chỉ số nào đang kéo tụt điểm nhiều nhất? |
| **3. Coverage Tab** | Reload & instrument | Tổng % Unused JS và % Unused CSS; Top 2 file có Unused Bytes lớn nhất | Phần mã đỏ là code trang khác (cần Code Split) hay mã chết (cần Tree Shake)? |
| **4. Performance Tab** | `CPU 4x slowdown`, bật `Screenshots` & `Insights` | Số lượng Long Tasks (>50ms), thời lượng Long Task dài nhất, số Layout Shifts | Hàm JS nào đứng đầu bảng `Bottom-Up` (Self Time)? Phần tử nào gây CLS? |

---

# PHẦN 2: CASE STUDIES THỰC TẾ (PHÂN TÍCH TÌNH HUỐNG)

## Case Study 1: Tại sao trang Google Flights giảm được LCP từ 2.6s xuống 1.9s?
- **Nguồn dữ liệu:** [web.dev - Optimize resource loading with the Fetch Priority API](https://web.dev/articles/fetch-priority).
- **Vấn đề:** Trên trang chủ Google Flights, ảnh nền hero (phần tử LCP) ban đầu không được ưu tiên tải sớm nhất so với các tài nguyên khác cạnh tranh băng thông.
- **Giải pháp:** Gắn thuộc tính `fetchpriority="high"` cho tài nguyên ảnh LCP để gợi ý trình duyệt đẩy yêu cầu tải ảnh lên đầu hàng đợi.
- **Kết quả:** Thời gian LCP giảm trực tiếp từ **2.6 giây** xuống **1.9 giây** (cải thiện 700ms — chuyển thẳng từ mức *Needs Improvement* sang mức *Good* $\le 2.5\text{s}$).
- **Bài học rút ra:** Đôi khi không cần viết lại cả hệ thống; chỉ cần giúp trình duyệt **phát hiện sớm và ưu tiên đúng** phần tử LCP là đã tạo ra bước nhảy vọt về trải nghiệm.

## Case Study 2: Nghịch lý "Càng Lazy Load, LCP càng chậm" trong hệ sinh thái CMS
- **Nguồn dữ liệu:** [web.dev - The performance effects of too much lazy loading](https://web.dev/articles/lcp-lazy-loading).
- **Vấn đề:** Khi `loading="lazy"` ra mắt, nhiều nền tảng CMS (như WordPress giai đoạn đầu) tự động gắn `loading="lazy"` lên *tất cả* thẻ `<img>` trong trang, bao gồm cả ảnh đại diện đầu bài viết (ảnh LCP).
- **Cơ chế gây lỗi:** Ảnh gắn `loading="lazy"` bị loại khỏi danh sách tải sớm của Preload Scanner; trình duyệt phải đợi tải CSS và tính Layout xong mới biết ảnh nằm trong viewport để đi tải.
- **Giải pháp & Kết quả:** Không gắn `loading="lazy"` cho ảnh đầu tiên nằm trong khung nhìn (Above-the-fold), đồng thời vẫn giữ `loading="lazy"` cho mọi ảnh bên dưới (Below-the-fold) → đạt được lợi ích kép: vừa tiết kiệm băng thông, vừa cải thiện rõ rệt LCP.

## Case Study 3: Tác động kinh doanh của việc tối ưu Core Web Vitals tại T-Mobile
- **Nguồn dữ liệu:** [web.dev - Case studies](https://web.dev/case-studies).
- **Bối cảnh:** T-Mobile triển khai quy trình tối ưu dựa trên dữ liệu người dùng thực tế (Real User Core Web Vitals) thay vì chỉ tối ưu cảm tính.
- **Kết quả đo lường:** Giảm **20%** sự cố người dùng gặp phải trên trang và tăng **60%** tỷ lệ chuyển đổi từ lượt truy cập sang đơn hàng (visit-to-order rate).
- **Bài học rút ra:** Hiệu suất Frontend là bài toán sản phẩm & kinh doanh trực tiếp — luôn gắn báo cáo tối ưu kỹ thuật (ms, KB) với chỉ số trải nghiệm (LCP, INP, CLS) và mục tiêu người dùng.

---

# PHẦN 3: DỰ ÁN TỔNG KẾT CUỐI KHÓA (CAPSTONE PROJECT)

## Tên dự án: Tối ưu hóa toàn diện ứng dụng thương mại điện tử "ShopFast"

### 1. Bối cảnh & Bài toán
Bạn được giao vai trò **Frontend Performance Engineer** để "cấp cứu" một ứng dụng web thương mại điện tử mẫu (**ShopFast**) xây dựng bằng Vite + Vanilla JS (hoặc React/Vue tùy chọn). Phiên bản hiện tại (v1.0 — "Trước tối ưu") cố tình chứa đủ **5 nhóm bệnh hiệu suất kinh điển** tương ứng 5 chương của khóa học:
1. **Trang chủ (`index.html`):**
   - Nhúng 2 file CSS lớn (`all-ui.css` và `print.css` không có `media`), có `@import` bên trong CSS.
   - Nhúng 2 script đồng bộ trong `<head>` (`analytics-sim.js` và `app.js`).
   - Ảnh Hero (LCP) nặng 1.8MB định dạng PNG, đặt bằng CSS `background-image` và thiếu kích thước.
2. **Đóng gói mã nguồn (Bundle):**
   - Nhúng toàn bộ thư viện tiện ích nặng vào `main.js` dù chỉ dùng 1 hàm (lỗi Tree Shaking).
   - Gộp luôn mã của trang "So sánh sản phẩm" và Modal "Biểu đồ lịch sử giá" vào bundle Trang chủ (chưa Code Splitting).
3. **Chiến lược tải tài nguyên:**
   - 24 ảnh sản phẩm phía dưới tải `eager` cùng lúc, thiếu `width`/`height` (gây CLS).
   - Nhúng thẳng 1 `<iframe>` YouTube ở cuối trang.
   - Chưa có `preconnect` cho Google Fonts.
4. **Runtime JavaScript:**
   - Ô tìm kiếm sản phẩm lọc trực tiếp trên mảng 20.000 sản phẩm ở mỗi sự kiện `input` không debounce, kèm vòng lặp tính điểm gợi ý nặng ~350ms gây **Long Task** và đơ bàn phím (**INP > 400ms**).

### 2. Yêu cầu đầu ra & Tiêu chí nghiệm thu (KPI Targets)
Học viên thực hiện tối ưu tuần tự từ bản v1.0 sang bản **v2.0 (Optimized)** và đo đạc trên **Production Build (`npm run build && npm run preview`)** bằng Chrome Incognito (Mobile, CPU 4x slowdown, Slow 4G):

| Hạng mục đo lường | Mục tiêu bắt buộc (KPI v2.0) | Công cụ kiểm chứng |
| :--- | :--- | :--- |
| **Lighthouse Performance (Mobile)** | $\ge 90 / 100$ (trung vị 3 lần chạy) | Lighthouse Tab |
| **LCP (Largest Contentful Paint)** | $\le 2.5\text{s}$ | Performance Live Metrics / Lighthouse |
| **CLS (Cumulative Layout Shift)** | $\le 0.05$ (lý tưởng `0.00`) | Performance Tab / Lighthouse |
| **TBT (Total Blocking Time)** | $\le 150\text{ms}$ | Lighthouse Tab |
| **INP khi gõ tìm kiếm & lọc** | $\le 200\text{ms}$, không có Long Task $> 50\text{ms}$ chặn gõ phím | Performance Tab (Interactions track) |
| **Dung lượng JS ban đầu (Transferred)** | Giảm tối thiểu **50%** so với v1.0 | Network Tab |
| **Tỷ lệ mã thừa (Unused JS/CSS)** | Giảm rõ rệt (bằng chứng chụp ảnh trước/sau) | Coverage Tab |

### 3. Quy trình 5 giai đoạn thực hiện dự án
- **Giai đoạn 1 — Đo Baseline (Chương 5):** Dựng bản v1.0, chạy đủ 4 công cụ DevTools (Network, Lighthouse, Coverage, Performance) và lưu lại bảng số liệu Baseline kèm file `.har` và ảnh chụp Flame Chart.
- **Giai đoạn 2 — Dọn sạch Critical Rendering Path (Chương 1):** Xóa `@import`, tách `media="print"`, chuyển `<script>` sang `defer`/`async`, đưa ảnh Hero ra thẻ `<img src>` tường minh dạng WebP kèm `width`, `height`, `fetchpriority="high"`.
- **Giai đoạn 3 — Tối ưu dung lượng Payload (Chương 2):** Áp dụng Code Splitting (dynamic `import()`) cho Modal biểu đồ & trang phụ, sửa Tree Shaking (Named Exports + `sideEffects`), bật Minify và kiểm tra nén Gzip/Brotli.
- **Giai đoạn 4 — Điều phối tải Resource (Chương 3):** Gắn `loading="lazy"` + `width`/`height` cho 24 ảnh sản phẩm below-the-fold, áp dụng Facade Pattern cho YouTube embed, thêm `preconnect` + `crossorigin` cho Fonts, và `prefetch` cho trang kế tiếp.
- **Giai đoạn 5 — Giải phóng Main Thread & Nghiệm thu (Chương 4 & 5):** Áp dụng Debounce + `scheduler.yield()` (hoặc Web Worker) cho tính năng tìm kiếm/lọc 20.000 sản phẩm; đo lại toàn bộ 4 công cụ DevTools và lập **Báo cáo So sánh Hiệu suất (Before vs. After Performance Report)**.

### 4. Mẫu Báo cáo Nghiệm thu (Performance Audit Report Template)
```markdown
# BÁO CÁO TỐI ƯU HIỆU SUẤT — SHOPFAST (v1.0 → v2.0)

## 1. Bảng so sánh chỉ số (Mobile | CPU 4x | Slow 4G | Median of 3 runs)
| Chỉ số | Trước (v1.0) | Sau (v2.0) | Mức cải thiện |
| :--- | :--- | :--- | :--- |
| Lighthouse Performance | ___ / 100 | ___ / 100 | +___ điểm |
| FCP | ___ s | ___ s | -___ % |
| LCP | ___ s | ___ s | -___ % |
| TBT | ___ ms | ___ ms | -___ % |
| CLS | ___ | ___ | -___ % |
| INP (Search Interaction) | ___ ms | ___ ms | -___ % |
| Initial JS (Transferred) | ___ KB | ___ KB | -___ % |
| Unused JS (Coverage) | ___ % | ___ % | -___ % |

## 2. Các kỹ thuật đã áp dụng & Tác động lớn nhất
- (Liệt kê top 5 thay đổi tạo ra cải thiện mạnh nhất và lý giải cơ chế trình duyệt đứng sau)

## 3. Bài học kinh nghiệm & Đề xuất giám sát lâu dài
- (Thiết lập Performance Budget, Lighthouse CI trong pipeline, theo dõi RUM bằng `web-vitals`)
```
