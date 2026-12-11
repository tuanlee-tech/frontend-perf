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

### 1. Giới thiệu và mục tiêu bài học
Khi ứng dụng SPA (React, Vue, Angular) lớn lên tới 20 trang, nếu đóng gói toàn bộ vào một file `bundle.js` duy nhất nặng 1.5MB, người dùng chỉ vào **Trang chủ** cũng bị ép tải cả code của trang **Thanh toán**, **Cài đặt**, và **Biểu đồ Admin**. **Code Splitting** giải quyết triệt để vấn đề này.

::: tip Mục tiêu sau bài học
- Hiểu cơ chế hoạt động của Code Splitting và Dynamic `import()`.
- Biết áp dụng 3 chiến lược tách code phổ biến: Route-based, Component/Interaction-based, và Vendor/Common Chunk Splitting.
- Biết cách cấu hình cơ bản trong Vite và Webpack.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Code Splitting (Tách mã):** Kỹ thuật chia mã nguồn thành nhiều gói nhỏ (chunks) để trình duyệt chỉ tải phần cần thiết cho màn hình hiện tại và tải các phần còn lại theo nhu cầu (on-demand) ([webpack - Code Splitting](https://webpack.js.org/guides/code-splitting/)).
- **Bundle vs. Chunk:** **Bundle** thường dùng để chỉ tổng thể gói mã đầu ra sau quá trình đóng gói; **Chunk** là từng mảnh mã cụ thể mà bundler tách ra (*initial chunk* tải lúc đầu, *async chunk* tải động khi cần, *shared chunk* dùng chung) — mỗi chunk thường xuất ra một file JS (và CSS) riêng cho trình duyệt tải về.
- **Dynamic `import()`:** Cú pháp chuẩn ES2020 trả về một `Promise`, báo hiệu cho bundler (Webpack, Rollup/Vite) tự động tách module được import thành một file chunk riêng biệt ([web.dev - Reduce JavaScript payloads with code splitting](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting)).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [web.dev - Reduce JavaScript payloads with code splitting](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting) và [webpack - Code Splitting](https://webpack.js.org/guides/code-splitting/), có 3 cấp độ áp dụng Code Splitting từ dễ đến sâu:
:::

1. **Route-based Code Splitting (Tách theo trang/đường dẫn) — Hiệu quả cao nhất, ít rủi ro nhất:**
   Người dùng đang ở `/home` chỉ tải chunk của trang Home. Khi bấm sang `/checkout`, trình duyệt mới tải chunk của trang Checkout.
2. **Component / Interaction-based Code Splitting (Tách theo thành phần hoặc hành động người dùng):**
   Những tính năng nặng không xuất hiện ngay (Modal chỉnh sửa ảnh, Rich Text Editor, thư viện xuất PDF/Excel, biểu đồ thống kê nằm cuối trang) chỉ được tải khi người dùng bấm nút mở hoặc cuộn tới.
3. **Vendor / Common Chunk Splitting (Tách thư viện bên thứ 3 và mã dùng chung):**
   Tách các thư viện ít thay đổi (như `react`, `react-dom`) thành chunk riêng để tận dụng **HTTP Browser Cache**: khi bạn sửa 1 dòng code giao diện và deploy bản mới, hash của chunk `app.js` thay đổi nhưng hash của chunk `vendor.js` giữ nguyên, nên người dùng không phải tải lại thư viện!

### 4. Phân tích bản chất & Cơ chế hoạt động
::: info Phân tích & Tổng hợp chuyên sâu
Khi bundler (Vite/Rollup hoặc Webpack) quét mã nguồn và gặp câu lệnh `import('./heavy-chart.js')`:
1. Bundler tạo một điểm tách (split point) trên Dependency Graph.
2. Thay vì gộp mã của `heavy-chart.js` vào `main.js`, bundler xuất ra một file riêng (ví dụ `assets/heavy-chart-D8a3f1.js`) kèm theo file CSS riêng của nó nếu bật CSS Code Splitting ([Vite - Build Options](https://vite.dev/config/build-options)).
3. Trong `main.js`, **Webpack** sẽ thay `import(...)` bằng một hàm runtime chèn thẻ `<script>` để tải chunk; còn **Vite / Rollup** giữ nguyên `import()` ESM gốc của trình duyệt (bọc thêm helper nhỏ để preload song song CSS và chunk phụ thuộc qua `<link rel="modulepreload">`), rồi resolve `Promise` với module vừa tải.
:::

### 5. Ví dụ minh họa cụ thể

<DevToolsSim preset="ch2-code-splitting" />

**Ví dụ 1 — Vanilla JS (Interaction-based Splitting):**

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

::: details Góc nhìn thực tế: Bẫy Static + Dynamic Import, HTTP/2–3 & Vite 8 (Rolldown)
- **Bẫy Static + Dynamic Import:** Nếu một file khác nằm trong initial bundle vẫn dùng `import ... from './heavy-chart.js'` (static), bundler **không thể tách** file đó ra khỏi gói đầu dù nơi khác gọi `import('./heavy-chart.js')`.
- **HTTP/2–3 Multiplexing ≠ Tách càng vụn càng tốt:** Dù HTTP/2–3 tải song song nhiều file, tách thành quá nhiều chunk tí hon vẫn làm giảm hiệu quả nén Brotli/Gzip, tăng chi phí nạp module graph và dễ tạo chuỗi waterfall nếu thiếu `modulepreload`. Tương tự, gộp hết thư viện vào 1 `vendor` chunk duy nhất cũng khiến user mất sạch cache mỗi khi bạn nâng cấp dù chỉ 1 gói nhỏ.
- **Lưu ý Vite 8+ (2026):** Vite 8 chuyển sang bundler **Rolldown** (ưu tiên `rolldownOptions` / `codeSplitting`, vẫn tương thích `rollupOptions`). Ngoài ra, nếu `chart.js` chỉ được gọi qua dynamic `import()`, bundler tự tách chunk mà không cần khai báo thủ công trong `manualChunks`.
:::

### 8. Bài tập thực hành
Trong dự án `perf-lab`, tạo file `src/heavy-module.js` chứa một mảng dữ liệu lớn hoặc thư viện xử lý nặng. Gắn vào một nút bấm trong `index.html` bằng `await import('./heavy-module.js')`. Chạy `npm run build && npm run preview`, mở Network Tab và xác nhận file chunk chỉ được tải xuống **sau khi bạn bấm nút**.

### 9. Tài liệu tham khảo
- [Reduce JavaScript payloads with code splitting | web.dev](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting)
- [Code Splitting | webpack](https://webpack.js.org/guides/code-splitting/)
- [Build Options (`cssCodeSplit`) | Vite](https://vite.dev/config/build-options)
