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

::: warning Tình huống thực chiến: Bóng ma `ReferenceError` chỉ xuất hiện trên mạng 3G/4G!
Một đội làm web gắn `<script async>` cho hai file trong `<head>`: `vendor-config.js` (`280 KB`) và `app-plugin.js` (`12 KB`, dùng biến `window.APP_CONFIG` do `vendor-config.js` khởi tạo). Ở văn phòng mạng cáp quang, 10 lần test chạy mượt cả 10. Nhưng vừa đưa lên production, hàng loạt khách hàng mạng 4G yếu bị trắng trang vì lỗi **`Uncaught ReferenceError: APP_CONFIG is not defined`**!

**Câu hỏi mở màn:** Vì sao đổi tốc độ mạng lại làm đảo lộn thứ tự chạy của 2 thẻ `<script async>` — và `defer` hay `type="module"` giải quyết triệt để chuyện này thế nào?

Sau bài này bạn sẽ làm chủ:
- Trực quan hóa **thời điểm tải**, **thời điểm chạy** và **thứ tự thực thi** giữa `<script>`, `async`, `defer` và `type="module"`.
- Những cái bẫy ít người biết về `async` làm hại LCP và inline module scripts.
:::

### Nhìn tận mắt bằng Hoạt họa 3 Làn Tải Script

Hãy bấm **▶ Xem hoạt họa** ngay trên sơ đồ tương tác dưới đây để theo dõi từng mili-giây của 3 chế độ tải script:

<ScriptLoadingDiagram />

Nhìn vào 3 làn chạy trên sơ đồ, bạn sẽ nhớ suốt đời bản chất của 4 chế độ tải `<script>` ([MDN - `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)):

| Chế độ | Tải song song với HTML? | Có chặn HTML Parser khi chạy không? | Đảm bảo thứ tự chạy? | Thời điểm thực thi | Ứng dụng chuẩn |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `<script src="...">` *(Đồng bộ)* | Không *(Parser chính dừng lại; chỉ Preload Scanner vẫn quét tải trước tài nguyên phía sau)* | **Có** (chặn cả lúc tải lẫn lúc chạy) | Có | Ngay khi gặp thẻ | Hạn chế tối đa |
| `<script async src="...">` | **Có** | **Có** (ngắt parser ngay khi tải xong) | **Không** (ai xong trước chạy trước!) | Ngay khi tải xong (trước hoặc sau `DOMContentLoaded`) | Script độc lập 100% (Analytics, Ads pixel) |
| `<script defer src="...">` | **Có** | **Không** | **Có** (đúng thứ tự trong HTML) | Sau khi parse xong HTML, ngay trước `DOMContentLoaded` | **Mặc định tốt nhất** cho script ứng dụng cần DOM / phụ thuộc nhau |
| `<script type="module" src="...">` | **Có** | **Không** (mặc định như `defer`) | **Có** | Sau khi parse xong HTML, ngay trước `DOMContentLoaded` | Ứng dụng JS hiện đại dùng ES Modules (Vite mặc định xuất ra dạng này; thêm `async` nếu muốn chạy ngay khi xong dependency) |

<QuickCheck id="ch3_l2" />

### Lưu ý tinh tế & Code chuẩn Production

- **`async` và `defer` chỉ có tác dụng với external script** (có `src`) — trình duyệt bỏ qua chúng với inline `<script>...</script>` *(riêng inline `<script type="module">` mặc định mang hành vi `defer` và có thể gắn thêm `async` nếu nó `import` module ngoài)*.
- **`async` vẫn có thể gây hại LCP:** Nếu file `async` tải về đúng lúc trình duyệt đang parse HTML hoặc đang dùng Main Thread vẽ khung hình đầu tiên, nó lập tức ngắt ngang Parser để chạy ([web.dev](https://web.dev/articles/efficiently-load-third-party-javascript)). Nếu một script `async` thực sự khẩn cấp, hãy gắn thêm `fetchpriority="high"` ([web.dev - Fetch Priority API](https://web.dev/articles/fetch-priority)).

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

::: details Góc nhìn thực tế: Script tạo động, độ ưu tiên mạng & Top-Level await
- **Script tạo động bằng JS:** Thẻ tạo qua `document.createElement('script')` mặc định có `async = true` (chạy bất chấp thứ tự), trừ khi bạn gán tường minh `script.async = false`.
- **Độ ưu tiên & TBT:** Trên Chrome, cả `<script async>` và `<script defer>` đều được hạ độ ưu tiên mạng xuống `Low` so với sync `<script>` ở `<head>` (`High`). Ngoài ra, `defer` không chặn HTML Parser nhưng **vẫn trì hoãn `DOMContentLoaded`** và vẫn thực thi trên Main Thread (góp vào TBT nếu script nặng).
- **ES Module (`type="module"`):** Luôn fetch qua **CORS** (server khác domain cần header `Access-Control-Allow-Origin`) và nếu dùng **Top-Level `await`** có thể làm trễ dây chuyền các module phụ thuộc phía sau.
:::

::: tip Giải mã tình huống đầu bài
Trên mạng 4G chậm, file nhỏ `app-plugin.js` (`12 KB`) tải xong trước file nặng `vendor-config.js` (`280 KB`) rất nhiều. Vì cả hai đều gắn `async`, `app-plugin.js` lập tức ngắt Parser để chạy trước khi `window.APP_CONFIG` kịp tồn tại! Chuyển cả hai sang **`defer`** (hoặc gộp sang **`type="module"`**) đảm bảo vừa tải song song từ `<head>`, vừa chạy đúng thứ tự `vendor-config.js → app-plugin.js` sau khi HTML parse xong.
:::

### Thử tay ngay 2 phút
Tạo `a.js` (nặng ~300KB, gán `window.APP_CONFIG = { version: 1 }`) và `b.js` (đọc `window.APP_CONFIG.version`). Nhúng cả hai bằng `async` rồi tải trên mạng **Slow 4G** để tận mắt chứng kiến lỗi race condition; sau đó đổi sang `defer` để thấy mọi lần chạy đều ổn định 100%.

::: info Hé lộ bài tiếp theo
Bạn đã biết cách trì hoãn ảnh dưới trang (`lazy`) và sắp xếp `<script>` (`defer`/`async`). Vậy làm sao đi theo chiều ngược lại: ép trình duyệt **tải trước ngay lập tức** một font chữ hay ảnh Hero bị chôn sâu trong CSS — hoặc chuẩn bị ngầm cho trang kế tiếp trước khi khách kịp bấm? Cẩn thận, dùng sai một chữ `crossorigin` ở **Bài 3.3** có thể khiến trình duyệt... tải trùng file font 2 lần qua mạng!
:::

### Tài liệu tham khảo
- [`<script>` HTML script element | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)
- [Efficiently load third-party JavaScript | web.dev](https://web.dev/articles/efficiently-load-third-party-javascript)
- [JavaScript performance optimization | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript)
