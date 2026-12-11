---
title: "Bài 3.2: Async và Defer"
description: "Bài 3.2: Async và Defer — Chương 3: Tối ưu tải Resource"
courseId: beginner
lessonId: ch3_l2
chapterTitle: "Chương 3: Tối ưu tải Resource"
badges: ["async", "defer", "module"]
readingTime: "5 phút"
---

# Bài 3.2: Async và Defer

<div class="lesson-badges">
  <Badge type="info" text="async" /> <Badge type="info" text="defer" /> <Badge type="info" text="module" /> <Badge type="tip" text="~5 phút đọc" />
</div>

<ScriptLoadingDiagram />

### 1. Giới thiệu và mục tiêu bài học
Ở Chương 1 ta đã biết `<script>` truyền thống chặn HTML Parser. HTML cung cấp hai thuộc tính `async` và `defer` (cùng với `type="module"`) để giải phóng HTML Parser. Tuy nhiên, chọn nhầm giữa `async` và `defer` có thể gây lỗi race condition khó lường.

::: tip Mục tiêu sau bài học
- Nắm chắc sự khác biệt về **thời điểm tải**, **thời điểm thực thi**, và **thứ tự thực thi** giữa `<script>`, `<script async>`, `<script defer>`, và `<script type="module">`.
- Biết chọn đúng thuộc tính cho từng loại script trong dự án thực tế.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Synchronous `<script>`:** Dừng HTML parsing → tải script → chạy script → mới parse tiếp HTML.
- **`async`:** Tải script song song với HTML parsing; **tải xong lúc nào là dừng HTML parser để chạy ngay lúc đó**; không đảm bảo thứ tự thực thi giữa nhiều script ([MDN - `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)).
- **`defer`:** Tải script song song với HTML parsing; **KHÔNG bao giờ ngắt HTML parser**; chỉ thực thi **sau khi toàn bộ HTML đã parse xong** (ngay trước sự kiện `DOMContentLoaded`), và **đảm bảo đúng thứ tự khai báo trong HTML** ([MDN - `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)).
- **`type="module"`:** Các ES Module mặc định có hành vi **tương đương `defer`**! (Có thể kết hợp thêm `async` lên `type="module"` nếu muốn chạy ngay khi tải xong cả cây dependency của module đó).

### 3. Bảng so sánh chi tiết 4 chế độ tải `<script>`

| Chế độ | Tải song song với HTML? | Có chặn HTML Parser khi chạy không? | Đảm bảo thứ tự chạy? | Thời điểm thực thi | Ứng dụng chuẩn |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `<script src="...">` | Không *(Parser chính dừng lại; chỉ Preload Scanner vẫn quét tải trước các tài nguyên phía sau)* | **Có** (chặn cả lúc tải lẫn lúc chạy) | Có | Ngay khi gặp thẻ | Hạn chế tối đa (chỉ dùng cho trường hợp cực hiếm cần chặn có chủ đích) |
| `<script async src="...">` | **Có** | **Có** (ngắt parser ngay khi tải xong) | **Không** (ai xong trước chạy trước) | Ngay khi tải xong (có thể trước hoặc sau `DOMContentLoaded`) | Script độc lập 100%, không cần DOM, không phụ thuộc script khác (Google Analytics, Ads pixel) |
| `<script defer src="...">` | **Có** | **Không** | **Có** (theo đúng thứ tự trong HTML) | Sau khi parse xong HTML, ngay trước `DOMContentLoaded` | **Mặc định tốt nhất** cho script ứng dụng cần DOM hoặc phụ thuộc nhau |
| `<script type="module" src="...">` | **Có** | **Không** (mặc định như `defer`) | **Có** | Sau khi parse xong HTML, ngay trước `DOMContentLoaded` | Ứng dụng JS hiện đại dùng ES Modules (Vite mặc định xuất ra dạng này) |

### 4. Phân tích bản chất & Lưu ý tinh tế
::: info Phân tích & Tổng hợp chuyên sâu
1. `async` và `defer` **chỉ có tác dụng với external script** (có thuộc tính `src`) — chúng bị bỏ qua đối với inline `<script>...</script>` (trừ inline `<script type="module">` mặc định có hành vi `defer` và vẫn hỗ trợ gắn thêm `async` nếu có `import` file ngoài).
2. **`async` vẫn có thể gây hại cho LCP:** Vì `async` script tải với độ ưu tiên thấp hơn một chút nhưng lại ngắt ngang HTML Parser ngay khi tải xong, nếu file `async` lớn tải về đúng lúc trình duyệt đang parse HTML hoặc đang cần Main Thread cho việc vẽ khung hình đầu tiên, nó vẫn làm chậm quá trình hiển thị ([web.dev - Efficiently load third-party JavaScript](https://web.dev/articles/efficiently-load-third-party-javascript)).
3. **Kết hợp với Fetch Priority:** Nếu bạn có một script `async` thực sự quan trọng (cần tải nhanh nhưng không cần chặn parser), bạn có thể thêm `fetchpriority="high"` thay vì hack bằng `preload` ([web.dev - Fetch Priority API](https://web.dev/articles/fetch-priority)).
:::

::: details Góc nhìn thực tế: Script tạo động, độ ưu tiên mạng & Top-Level await
- **Script tạo động bằng JS:** Thẻ tạo qua `document.createElement('script')` mặc định có `async = true` (chạy bất chấp thứ tự), trừ khi bạn gán tường minh `script.async = false`.
- **Độ ưu tiên & TBT:** Trên Chrome, cả `<script async>` và `<script defer>` đều được hạ độ ưu tiên mạng xuống `Low` so với sync `<script>` ở `<head>` (`High`). Ngoài ra, `defer` không chặn HTML Parser nhưng **vẫn trì hoãn `DOMContentLoaded`** và vẫn thực thi trên Main Thread (góp vào TBT nếu script nặng).
- **ES Module (`type="module"`):** Luôn fetch qua **CORS** (server khác domain cần header `Access-Control-Allow-Origin`) và nếu dùng **Top-Level `await`** có thể làm trễ dây chuyền các module phụ thuộc phía sau.
:::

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
