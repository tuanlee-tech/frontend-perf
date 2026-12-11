---
title: Cheat Sheet Tổng Hợp Toàn Khóa
description: Bảng tra cứu nhanh mọi ngưỡng Core Web Vitals, quy tắc vàng và lệnh chẩn đoán Chrome DevTools của 5 chương.
courseId: beginner
---

# Cheat Sheet Tổng Hợp — Optimize Frontend for Beginner

> Bảng tra cứu nhanh mọi ngưỡng số liệu, quy tắc vàng và lệnh chẩn đoán cốt lõi của toàn bộ 5 chương.

<CwvMeter />

## 1. Ngưỡng Core Web Vitals (Phân vị 75% người dùng thực)

| Chỉ số | Đo lường | Tốt (Good) | Cần cải thiện | Kém (Poor) | Đòn bẩy tối ưu mạnh nhất |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **LCP** | Tốc độ tải nội dung chính | ≤ 2.5s | 2.5s – 4.0s | > 4.0s | Không lazy-load ảnh LCP, dùng `<img src>` + `fetchpriority="high"`, giảm render-blocking CSS, CDN giảm TTFB |
| **INP** | Độ mượt khi tương tác | ≤ 200ms | 200ms – 500ms | > 500ms | Chia nhỏ Long Task (> 50ms) bằng `scheduler.yield()`, giảm JS thừa, Debounce, Web Worker |
| **CLS** | Độ ổn định bố cục | ≤ 0.1 | 0.1 – 0.25 | > 0.25 | Đặt `width`/`height` (hoặc `aspect-ratio`) cho mọi `<img>`/`<iframe>`, animate bằng `transform`/`opacity` |
| **TBT** *(Lab)* | Tổng thời gian chặn Main Thread | ≤ 200ms | 200ms – 600ms | > 600ms | Code Splitting, Tree Shaking, xóa/hoãn third-party script, chia nhỏ tác vụ khởi tạo |

---

## 2. Chương 1 — Critical Rendering Path & Blocking Resources

- **Chuỗi 6 bước CRP:** `DOM` + `CSSOM` → `Render Tree` (bỏ `display: none`) → `Layout (Reflow)` → `Paint` → `Composite`.
- **Render-Blocking:** `<link rel="stylesheet">` trong `<head>` chặn vẽ (chống FOUC). Hóa giải bằng `media="print"`, `media="(min-width: ...)"`, không dùng `@import` trong CSS.
- **Parser-Blocking:** `<script src="...">` không `async`/`defer` chặn đọc HTML và bị chặn bởi CSSOM phía trên nó.
- **Preload Scanner:** Chỉ đọc được **HTML thô** (`<img src>`, `<link href>`, `<script src>`). Đừng giấu ảnh LCP trong CSS `background-image`, `data-src`, hay render bằng JS thuần (CSR).

---

## 3. Chương 2 — Tối ưu dung lượng Resource

1. **Code Splitting:** Tách theo **Route** (`React.lazy` / Vue async routes) và theo **Interaction** (`await import('./heavy.js')` khi bấm nút).
2. **Tree Shaking:** Bắt buộc dùng **ES Modules** (`import`/`export`), ưu tiên **Named Exports**, khai báo `"sideEffects": ["*.css"]` trong `package.json`, build ở `production` mode.
3. **Minify + Compress:** Luôn làm **cả hai**. Minify (`esbuild`/`terser`) giảm cả dung lượng tải lẫn dung lượng CPU phải parse. Nén tĩnh **Brotli mức 11** (chạy trên HTTPS / localhost, nhỏ hơn Gzip 14–21%) cho file tĩnh lúc build; nén động mức 4–5 cho HTML/API.

---

## 4. Chương 3 — Chiến lược tải Resource (Chọn đúng thuộc tính)

| Tình huống | Code chuẩn |
| :--- | :--- |
| Script ứng dụng chính (cần DOM / đúng thứ tự) | `<script defer src="/app.js"></script>` hoặc `<script type="module" src="/main.js"></script>` |
| Script độc lập hoàn toàn (Analytics, Pixel) | `<script async src="https://..."></script>` |
| Ảnh Hero LCP (Above-the-fold) | `<img src="/hero.webp" width="1200" height="600" fetchpriority="high" alt="...">` *(KHÔNG `loading="lazy"`)* |
| Ảnh & iframe nằm dưới trang (Below-the-fold) | `<img src="/item.webp" width="400" height="400" loading="lazy" decoding="async" alt="...">` |
| Font chính bị ẩn trong CSS | `<link rel="preload" href="/font.woff2" as="font" type="font/woff2" crossorigin>` |
| Tài nguyên cho **trang tiếp theo** | `<link rel="prefetch" href="/next-chunk.js" as="script">` |
| Domain bên thứ 3 tối quan trọng (tối đa 2–4) | `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>` |
| Domain bên thứ 3 ít khẩn cấp / fallback | `<link rel="dns-prefetch" href="https://cdn.example.com">` |

---

## 5. Chương 4 — Event Loop & Chia nhỏ Long Task

- **1 vòng Event Loop:** `1 Macrotask (Run-to-completion)` → `Xả sạch toàn bộ Microtasks (Promise)` → `Render Step nếu đến nhịp vsync (rAF → Style → Layout → Paint → Composite)` *(~16.67ms ở 60Hz)*.
- **Long Task:** Bất kỳ task nào > 50ms trên Main Thread.
- **Snippet `yieldToMain()` chuẩn đa trình duyệt:**

```javascript
const yieldToMain = () =>
  'scheduler' in globalThis && 'yield' in globalThis.scheduler
    ? globalThis.scheduler.yield()
    : new Promise(r => setTimeout(r, 0));
```

- Luôn gom lô theo ngưỡng an toàn `DEADLINE = 40` ms (`performance.now() - lastYield >= 40`) để tránh overhead mà vẫn dưới ngưỡng 50ms của Long Task; đẩy tính toán thuần CPU sang **Web Worker**.

---

## 6. Chương 5 — Bộ 4 công cụ Chrome DevTools (Luôn mở Incognito!)

- **Network Tab:** Tích `Disable cache`, bật `Slow 4G`, bật cột `Priority` & `Protocol`, giữ `Shift` di chuột xem `Initiator`, lọc `larger-than:100k`, kiểm tra `Content-Encoding: br/gzip`.
- **Lighthouse Tab:** Chọn `Mobile`, `Clear storage`, chạy **3 lần lấy trung vị** trên bản `npm run build && npm run preview`.
- **Coverage Tab:** `Ctrl/Cmd+Shift+P` → `Show Coverage` → Reload → xem % Unused Bytes (đỏ = chưa chạy, xanh = đã chạy) → tách chunk hoặc xóa dead code.
- **Performance Tab:** Bật `CPU 4x slowdown` + `Screenshots` + `Insights` → tìm tam giác đỏ **Long Tasks** trên track `Main`, đọc `Bottom-Up` (Self Time) để tìm chính xác dòng JS thủ phạm.
