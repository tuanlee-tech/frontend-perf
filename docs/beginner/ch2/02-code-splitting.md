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

Theo [web.dev - Reduce JavaScript payloads with code splitting](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting) và [webpack - Code Splitting](https://webpack.js.org/guides/code-splitting/), khi bundler (Vite/Rollup hoặc Webpack) quét Dependency Graph và gặp **Dynamic `import('./heavy-chart.js')`** (cú pháp ES2020 trả về `Promise`):
1. Bundler tạo một **split point**, xuất `heavy-chart.js` thành file async chunk riêng (VD: `assets/heavy-chart-D8a3f1.js`) kèm CSS riêng nếu bật CSS Code Splitting ([Vite - Build Options](https://vite.dev/config/build-options)).
2. Trong `main.js`, **Webpack** thay `import(...)` bằng hàm runtime chèn thẻ `<script>` để tải chunk; còn **Vite / Rollup** giữ nguyên `import()` ESM gốc của trình duyệt (bọc helper nhỏ preload song song CSS và chunk phụ thuộc qua `<link rel="modulepreload">`), rồi resolve `Promise` với module vừa tải.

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

### Lỗi thường gặp & Góc nhìn Production
- **Lỗi 1 (Over-splitting):** Tách hàng trăm file 1–2KB làm tăng chi phí quản lý request và giảm hiệu quả nén Brotli/Gzip.
- **Lỗi 2:** Quên `Suspense` fallback hoặc thiếu xử lý lỗi khi mạng rớt / server vừa deploy bản mới làm đổi hash chunk cũ.
- **Best Practice:** Tách theo **Route** trước, rồi dùng Chrome DevTools **Coverage Tab** (Bài 5.4) soi thư viện nặng chưa chạy lúc mở trang để tách tiếp bằng `import()`.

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
