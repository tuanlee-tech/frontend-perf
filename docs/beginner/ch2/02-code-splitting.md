---
title: "Bài 2.2: Code Splitting"
description: "Bài 2.2: Code Splitting — Chương 2: Tối ưu dung lượng Resource"
courseId: beginner
lessonId: ch2_l2
chapterTitle: "Chương 2: Tối ưu dung lượng Resource"
badges: ["Code Splitting", "Bundle"]
readingTime: "6 phút"
---

# Bài 2.2: Code Splitting

<div class="lesson-badges">
  <Badge type="info" text="Code Splitting" /> <Badge type="info" text="Bundle" /> <Badge type="tip" text="~6 phút đọc" />
</div>

::: warning Khách chỉ xem Trang chủ, tại sao phải tải cả trang Xuất Báo Cáo Admin?
Một ứng dụng React/Vite lớn có 25 màn hình nhưng đóng gói toàn bộ vào một file `bundle.js` duy nhất nặng `1.5 MB`. Kết quả là người dùng mới vào đọc Trang chủ đã bị ép tải cả code của trang Thanh toán, Cài đặt và thư viện biểu đồ Admin. Sau đó một thành viên sửa lại bằng cách... tách nhỏ thành **140 file chunk bé tí 2KB**, làm trình duyệt tải lắt nhắt còn tệ hơn.

*Làm sao chia nhỏ `bundle.js` 1.5MB một cách "vừa đủ" để trang đầu siêu nhẹ mà không dính bẫy chia vụn?*
:::

### Quan sát DevTools Simulator & Cơ chế của Dynamic `import()`

Hãy bấm **`▶ Xem hoạt họa`** trên Simulator dưới đây để xem initial bundle nhỏ đi và chunk phụ chỉ được tải đúng lúc người dùng bấm nút:

<DevToolsSim preset="ch2-code-splitting" />

Trước khi cấu hình, phân biệt nhanh 2 khái niệm hay bị dùng lẫn: **Bundle** là tổng thể gói mã đầu ra sau build; còn **Chunk** là từng mảnh mã cụ thể mà bundler tách ra (*initial chunk* tải lúc đầu, *async chunk* tải động khi cần, *shared chunk* dùng chung) — mỗi chunk thường xuất ra một file JS (và CSS) riêng.

Theo [web.dev - Reduce JavaScript payloads with code splitting](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting) và [webpack - Code Splitting](https://webpack.js.org/guides/code-splitting/), khi bundler (Vite/Rollup hoặc Webpack) quét cây phụ thuộc (*Dependency Graph*) và gặp **Dynamic `import('./heavy-chart.js')`** (cú pháp ES2020 trả về `Promise`):
1. **Lúc build (Tách file):** Bundler đánh dấu vị trí đó là một **split point** (điểm cắt). Thay vì nhồi `heavy-chart.js` vào `main.js`, nó xuất riêng thành file async chunk (VD: `assets/heavy-chart-D8a3f1.js`), kèm CSS riêng nếu bật `cssCodeSplit` ([Vite - Build Options](https://vite.dev/config/build-options)).
2. **Lúc chạy trên trình duyệt (Tải ngầm khi cần):** Dòng `import('./heavy-chart.js')` không chạy ngay lúc mở trang mà chờ đến khi người dùng kích hoạt (bấm nút, chuyển route...). Tùy bundler, cách đi lấy file chunk về sẽ khác nhau:
   - **Webpack:** Thay `import(...)` bằng hàm runtime gọi `document.createElement('script')` để chèn động thẻ `<script>` vào `<head>` tại thời điểm cần dùng. Vì thẻ này được tạo động lúc chạy (không nằm sẵn trong `index.html`) và mặc định tải bất đồng bộ, nó **tải ngầm mà không chặn HTML parser**. Tải xong, `Promise` hoàn tất (*resolve*) để code chạy tiếp.
   - **Vite / Rollup:** Giữ nguyên `import()` ES Module gốc của trình duyệt, nhưng bọc thêm một hàm helper nhỏ để dùng `<link rel="modulepreload">` tải song song CSS và các chunk phụ thuộc, rồi resolve `Promise` với module vừa tải.

      ::: details `<link rel="modulepreload">` là gì và tại sao Vite cần nó?
      Với ES Module gốc, nếu `heavy-chart.js` lại `import` thêm `chart-utils.js` bên trong, trình duyệt bình thường sẽ phải **tải nối đuôi**: tải xong `heavy-chart.js` -> đọc code mới biết cần `chart-utils.js` -> lúc đó mới bắt đầu tải `chart-utils.js` (gọi là *waterfall* — tải từng nấc một, khá chậm).

      `<link rel="modulepreload">` là thẻ HTML bảo trình duyệt **tải trước và chuẩn bị sẵn** các file JS module được chỉ định. Nhờ Vite biết trước `heavy-chart.js` cần những file nào khi build, helper của Vite sẽ tự động chèn các thẻ `<link rel="modulepreload">` để trình duyệt **tải song song cùng lúc** cả `heavy-chart.js`, `chart-utils.js` lẫn file CSS đi kèm, thay vì chờ từng bước.
      :::

::: code-group
```javascript [Code bạn viết]
button.addEventListener('click', async () => {
  // Chỉ tải chunk khi người dùng thực sự bấm nút
  const { renderChart } = await import('./heavy-chart.js');
  renderChart();
});
```

```javascript [Webpack (Minh họa lúc chạy)]
button.addEventListener('click', async () => {
  // Webpack thay import() bằng hàm runtime chèn <script> động
  const { renderChart } = await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/assets/heavy-chart-D8a3f1.js';
    script.onload = () => resolve(window.__webpack_modules__['heavy-chart']);
    script.onerror = reject;
    document.head.appendChild(script); // Tải ngầm, không chặn HTML parser
  });
  renderChart();
});
```

```javascript [Vite / Rollup (Minh họa lúc chạy)]
button.addEventListener('click', async () => {
  // Vite giữ nguyên import() ESM gốc, bọc thêm helper preload song song
  // Helper tự chèn <link rel="modulepreload"> & <link rel="stylesheet"> vào <head>
  const { renderChart } = await __vitePreload(
    () => import('./assets/heavy-chart-D8a3f1.js'),
    ['assets/heavy-chart-a1b2.css', 'assets/chart-utils-c3d4.js']
  );
  renderChart();
});
```
:::

```mermaid
flowchart LR
  App["App Entry (main.js)"] -->|"Tải ngay lúc mở trang"| Home["home.chunk.js (Nhẹ)"]
  App -.->|"Tách tại dynamic import()"| Split{{"Split Points"}}
  Split -.->|"Chỉ tải khi vào /checkout"| Checkout["checkout.chunk.js"]
  Split -.->|"Chỉ tải khi bấm Xuất PDF"| Export["export-pdf.chunk.js"]
```

### 3 cấp độ Code Splitting từ dễ đến sâu

| Chiến lược | Khi nào dùng? | Ưu điểm | Nhược điểm cần tránh |
| :--- | :--- | :--- | :--- |
| **1. Route-based** *(Hiệu quả cao nhất, ít rủi ro nhất)* | Mọi ứng dụng đa trang (SPA/MPA) | Giảm mạnh initial bundle (`/home` không tải code `/checkout`) | Độ trễ nhỏ khi chuyển trang (khắc phục bằng `prefetch` ở Bài 3.3) |
| **2. Component / Interaction-based** | Modal nặng, Rich Text Editor, Export PDF, Chart cuối trang | Không tốn 1 byte nào cho tính năng chỉ 3–5% user bấm vào | Tách quá vụn (component 2KB cũng tách) gây nhiều request nhỏ dư thừa |
| **3. Vendor / Common Chunking** | Thư viện lớn ổn định ít đổi phiên bản (`react`, `react-dom`) | Tối ưu HTTP Browser Cache khi sửa UI deploy lại | Gộp tất cả thư viện vào 1 `vendor.js` khổng lồ làm chậm lần tải đầu |

<QuickCheck id="ch2_l2" />

### Code minh họa thực chiến (Vanilla JS, React & Vite)

**Ví dụ 1 — Interaction-based Splitting (Vanilla JS):**

::: code-group
```javascript [❌ Trước tối ưu (Static Import)]
// Nặng ngay từ lúc tải trang dù user chưa từng bấm nút Export
import { exportToPdf } from './pdf-generator.js'; // [!code --]

const exportBtn = document.querySelector('#export-pdf-btn');
exportBtn.addEventListener('click', () => {
  exportToPdf(document.querySelector('#report'));
});
```

```javascript [✅ Sau tối ưu (Dynamic Import)]
// Chỉ tải pdf-generator.js khi user thực sự bấm nút
const exportBtn = document.querySelector('#export-pdf-btn');

exportBtn.addEventListener('click', async () => {
  exportBtn.disabled = true;
  exportBtn.textContent = 'Đang chuẩn bị...';
  try {
    const { exportToPdf } = await import('./pdf-generator.js'); // [!code ++]
    await exportToPdf(document.querySelector('#report'));
  } finally {
    exportBtn.disabled = false;
    exportBtn.textContent = 'Xuất PDF';
  }
});
```
:::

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

**Ví dụ 3 — Tách chunk thủ công trong `vite.config.js`:**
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

**Hình dung kết quả trong `dist/assets/` khi chạy `npm run build`:**
- **Nếu không dùng `manualChunks` (và không `import()` động):** Toàn bộ code bạn viết và thư viện (`react`, `chart.js`...) bị gộp vào 1 file duy nhất `index-a1b2c3.js`. Chỉ cần sửa 1 dòng code UI rồi deploy lại, hash file đổi khiến trình duyệt phải tải lại toàn bộ kể cả các thư viện không hề thay đổi.
- **Khi có `manualChunks` như trên:** Bundler xé thư viện ra thành các file riêng để tối ưu **Browser Cache**:
  ```text
  dist/assets/
  ├── index-a1b2c3.js    (Code app bạn viết — thay đổi mỗi lần deploy)
  ├── vendor-x7y8z9.js   (Chỉ chứa react, react-dom — ít đổi, cache lâu dài)
  ├── charts-m1n2o3.js   (Chỉ chứa chart.js — cache riêng)
  └── ...css             (Tách theo từng async chunk nhờ cssCodeSplit: true)
  ```
  Nhờ vậy, ở lần deploy sau khi bạn chỉ sửa code app, `index` đổi hash và được tải lại, còn `vendor` và `charts` giữ nguyên hash nên trình duyệt đọc thẳng từ Cache (`0 KB` qua mạng). Trong khi đó, `cssCodeSplit: true` giúp CSS của các trang `lazy()` (như `Dashboard.css`) chỉ được tải khi người dùng thực sự mở trang đó thay vì nhồi hết vào 1 file CSS ban đầu.

::: info Tránh nhầm lẫn giữa tách chunk và lazy-load
`manualChunks` chỉ **tách file để cache riêng**, không tự biến thư viện thành **lazy-load**. Nếu ở trang chủ bạn vẫn `import Chart from 'chart.js'` tĩnh, trình duyệt vẫn tải `charts-*.js` ngay từ đầu — muốn "khi nào dùng mới tải" thì vẫn cần kết hợp `lazy()` hoặc dynamic `import()`.
:::

### Lỗi thường gặp & Góc nhìn Production
- **Lỗi 1 (Over-splitting):** Tách hàng trăm file 1–2KB làm tăng chi phí quản lý request và giảm hiệu quả nén Brotli/Gzip.
- **Lỗi 2:** Quên `Suspense` fallback hoặc thiếu xử lý lỗi khi mạng rớt / server vừa deploy bản mới làm đổi hash chunk cũ.
- **Best Practice:** Tách theo **Route** trước, rồi dùng Chrome DevTools **Coverage Tab** (Bài 5.4) soi thư viện nặng chưa chạy lúc mở trang để tách tiếp bằng `import()`.

::: details  Vì sao tách quá nhiều file nhỏ lại làm nén Brotli/Gzip kém đi?
Trước khi gửi file `.js` qua mạng, server/CDN thường nén file bằng **Gzip** hoặc **Brotli** (chi tiết ở Bài 2.4). Nguyên lý của chúng là **tìm các đoạn chữ lặp đi lặp lại** trong cùng một file (như `function`, `return`, `const`, `className`...) rồi thay bằng ký hiệu viết tắt ngắn hơn:
1. **Không dùng chung "từ điển" giữa các file:** Mỗi file `.js` được nén độc lập. Trong 1 file 50 KB, các từ khóa lặp lại hàng trăm lần nên nén cực gọn (thường giảm 70–80%). Nếu bạn xé nhỏ thành 50 file 1 KB, mỗi file quá ngắn nên thuật toán **không đủ mẫu lặp lại để rút gọn hiệu quả**.
2. **Tốn thêm phần "bao bì" cho mỗi file:** Mỗi file khi gửi qua mạng đều phải kèm theo một ít dữ liệu phụ (như phần header / HTTP response headers). Tách ra 100 file nhỏ giống như gói lẻ từng viên kẹo vào 100 túi nilon riêng — **phần giấy gói** lặp đi lặp lại sẽ làm tổng dung lượng đội lên đáng kể.
:::

::: details Góc nhìn thực tế: Bẫy Static + Dynamic Import, HTTP/2–3 & Vite 8 (Rolldown)
- **Bẫy Static + Dynamic Import:** Nếu một file khác nằm trong initial bundle vẫn dùng `import ... from './heavy-chart.js'` (static), bundler **không thể tách** file đó ra khỏi gói đầu dù nơi khác gọi `import('./heavy-chart.js')`.
- **HTTP/2–3 Multiplexing ≠ Tách càng vụn càng tốt:** Dù HTTP/2–3 tải song song nhiều file, tách thành quá nhiều chunk tí hon vẫn làm giảm hiệu quả nén Brotli/Gzip, tăng chi phí nạp module graph và dễ tạo chuỗi waterfall nếu thiếu `modulepreload`. Tương tự, gộp hết thư viện vào 1 `vendor` chunk duy nhất cũng khiến user mất sạch cache mỗi khi bạn nâng cấp dù chỉ 1 gói nhỏ.
- **Lưu ý Vite 8+ (2026):** Vite 8 chuyển sang bundler **Rolldown** (ưu tiên `rolldownOptions` / `codeSplitting`, vẫn tương thích `rollupOptions`). Ngoài ra, nếu `chart.js` chỉ được gọi qua dynamic `import()`, bundler tự tách chunk mà không cần khai báo thủ công trong `manualChunks`.
:::

::: tip Chia sao cho gọn khối 1.5 MB mà không đẻ ra 140 chunks?
Giữ các UI component nhẹ trong gói route chính, tách theo **Route** (`/home`, `/checkout`, `/admin`) và chỉ dùng **Dynamic `import()`** cho những tính năng nặng hiếm bấm như Xuất Báo Cáo hay Biểu đồ Admin — thay vì tách từng component vài KB rời rạc.
:::

### Thực hành đối chiếu Dynamic Import trên Network Tab
Dưới đây là kết quả chạy `npm run build && npm run preview` với `await import('./heavy-module.js')`: lúc mới mở trang, `heavy-module.chunk.js` hoàn toàn chưa tải (`0 KB`); chỉ đúng khoảnh khắc người dùng bấm nút, trình duyệt mới gửi request tải chunk `145 KB` từ `main.js:14`:

<DevToolsSim preset="lab-ch2-l2" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
1. Trong `perf-lab`, tạo `src/heavy-module.js` chứa một mảng dữ liệu lớn và gắn vào nút bấm qua `await import('./heavy-module.js')`.
2. Chạy `npm run build && npm run preview` rồi mở **Network Tab**.
3. Xác nhận lúc mới mở trang chưa tải file chunk đó, và file chỉ xuất hiện **đúng lúc bạn bấm nút**.
:::

*Code Splitting chỉ tách những thứ ta chủ động hẹn tải sau. Thế còn hàng trăm hàm tiện ích trong thư viện bạn cài về nhưng không bao giờ gọi tới — vì sao đôi khi một file `index.js` quen thuộc lại vô tình ngăn bundler xóa bỏ chúng ở Bài 2.3?*

### Tài liệu tham khảo
- [Reduce JavaScript payloads with code splitting | web.dev](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting)
- [Code Splitting | webpack](https://webpack.js.org/guides/code-splitting/)
- [Build Options (`cssCodeSplit`) | Vite](https://vite.dev/config/build-options)
