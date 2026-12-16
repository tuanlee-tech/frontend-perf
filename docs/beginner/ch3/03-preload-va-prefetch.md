---
title: "Bài 3.3: Preload và Prefetch"
description: "Bài 3.3: Preload và Prefetch — Chương 3: Tối ưu tải Resource"
courseId: beginner
lessonId: ch3_l3
chapterTitle: "Chương 3: Tối ưu tải Resource"
badges: ["preload", "prefetch", "fetchpriority"]
readingTime: "5 phút"
---

# Bài 3.3: Preload và Prefetch

<div class="lesson-badges">
  <Badge type="info" text="preload" /> <Badge type="info" text="prefetch" /> <Badge type="info" text="fetchpriority" /> <Badge type="tip" text="~5 phút đọc" />
</div>

::: warning Gắn `preload` cho Font xong, file Font lại bị tải tới 2 lần qua mạng
Thấy chữ tiêu đề nháy chậm khi tải Web Font giấu trong file CSS, một lập trình viên liền chèn `<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2">` vào `<head>`. Mở DevTools Network kiểm tra thì thấy file `inter.woff2` xuất hiện **2 dòng tải song song**, tốn gấp đôi băng thông. Trong khi đó, một bạn khác lại gắn `preload` cho cả 12 bức ảnh dưới trang khiến CSS chính bị chậm theo.

*Vì sao thẻ `preload` font kia lại tải trùng 2 lần, và ranh giới đúng giữa `preload` với `prefetch` nằm ở đâu?*
:::

### Phân định rạch ròi 4 công cụ Resource Hints

Preload Scanner rất nhanh, nhưng nó không tự tìm được URL nằm sâu trong file CSS ngoài (`@font-face`, `background-image`) hay do JS nạp động. Mặt khác, đôi khi ta dự đoán 80% khách ở Giỏ hàng sẽ bấm sang Thanh toán. HTML cho bạn bộ công cụ chỉ dẫn (**Resource Hints**) tách rõ 2 mục đích:

| Tiêu chí | `rel="preload"` ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload)) | `rel="prefetch"` ([web.dev](https://web.dev/learn/performance/resource-hints)) |
| :--- | :--- | :--- |
| **Phục vụ trang nào?** | **Trang hiện tại** (lệnh tải sớm bắt buộc cho thứ chắc chắn dùng ngay trong vài giây đầu) | **Trang tiếp theo** (gợi ý dự đoán khi người dùng có khả năng bấm chuyển trang) |
| **Độ ưu tiên mạng** | Theo đúng độ ưu tiên của `as="..."` (VD: `font`/`style` là Cao; `image` mặc định vẫn `Low` trừ khi kèm `fetchpriority="high"`), nhưng phát hiện ngay từ `<head>` | Rất thấp (`Lowest`) — nhường đường hoàn toàn cho tài nguyên trang hiện tại |
| **Bắt buộc thuộc tính `as`?** | **Có** (thiếu `as` trình duyệt không gán đúng priority/headers và dễ tải trùng!) | Không bắt buộc |
| **Nếu không dùng tới?** | Console cảnh báo sau ~3 giây **kể từ sự kiện `load` của trang**, lãng phí băng thông trang hiện tại | Không cản trở trang hiện tại, nhưng tốn dữ liệu 4G của người dùng |

Hai vũ khí đi kèm rất hay dùng trong app hiện đại:
- **`rel="modulepreload"`:** Phiên bản chuyên cho ES Modules — không chỉ tải file mà còn parse và biên dịch sẵn vào *module map* (trình duyệt tự chọn có tải tiếp dependency lồng nhau hay không, nên Vite thường xuất sẵn danh sách `modulepreload` phẳng cho các chunk chính — [Vite](https://vite.dev/guide/features)).
- **`fetchpriority` (`high` | `low` | `auto`):** Tinh chỉnh mức ưu tiên tương đối của tài nguyên ([web.dev - Fetch Priority API](https://web.dev/articles/fetch-priority)), ví dụ tăng ưu tiên cho ảnh Hero `<img fetchpriority="high">` hoặc hạ ảnh carousel ẩn xuống `low`.

```mermaid
flowchart TD
  Q1{"Tài nguyên có cần ngay\ncho TRANG HIỆN TẠI?"}
  Q1 -->|"Có"| Q2{"Đã thấy URL trong HTML thô?"}
  Q1 -->|"Không (cho trang kế)"| Prefetch["Dùng rel='prefetch'\n(Tải nền mức Lowest)"]
  Q2 -->|"Thấy sẵn (img Hero)"| FP["Thêm fetchpriority='high'\n(Không cần preload)"]
  Q2 -->|"Bị ẩn trong CSS / JS"| Preload["Dùng rel='preload' + as='...'\n(Font nhớ thêm crossorigin)"]
  Q3{"Chỉ biết cần kết nối tới\nDOMAIN bên thứ 3 sớm?"} -->|"Domain chính"| Preconnect["Dùng rel='preconnect'"]
  Q3 -->|"Domain phụ"| DNS["Dùng rel='dns-prefetch'"]
```

<QuickCheck id="ch3_l3" />

### Code chuẩn Production & Những lỗi chết người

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

- **Lỗi 1 — Quên `crossorigin` khi preload Font:** Trình duyệt luôn tải font qua CSS `@font-face` ở chế độ `anonymous` CORS ngay cả khi font nằm cùng domain! Thiếu `crossorigin` ở thẻ `preload` = trình duyệt tải font đó **2 LẦN**!

  ::: details Vì sao thiếu crossorigin lại làm trình duyệt tải font 2 lần?
  - **Cơ chế gây tải đúp (Không khớp Cache):** Thẻ `<link rel="preload" as="font">` thiếu `crossorigin` sẽ tải file font ở chế độ **non-CORS** (không gửi kèm thông tin CORS). Sau đó, khi đọc tới `@font-face` trong CSS, trình duyệt buộc phải tải font ở chế độ **CORS ẩn danh (`anonymous`, không kèm cookies)**. Do 2 loại request khác chế độ nhau, trình duyệt **không khớp được vào cache của lượt preload trước**, nên đành bỏ qua file vừa tải và gửi thêm một request thứ hai, đồng thời in cảnh báo *"was preloaded using link preload but not used..."* ở Console.
  - **Cách sửa chuẩn:** Luôn thêm `crossorigin` (tương đương `crossorigin="anonymous"`), và **không** dùng `crossorigin="use-credentials"` vì cũng gây lệch chế độ tương tự. Kiểm tra lại ở DevTools **Network Tab** (chỉ còn 1 request font) và **Console** (hết cảnh báo).
  :::
- **Lỗi 2 — Preload tràn lan:** Gắn `preload` cho 10 ảnh và 5 font sẽ làm mất ý nghĩa ưu tiên — mọi thứ đều khẩn cấp thì thứ quan trọng thật (CSS chính, ảnh LCP) lại bị nghẽn!
- **Best Practice:** Chỉ dùng `preload` cho **1–3 tài nguyên cực quan trọng nhưng khó phát hiện sớm** (font chính, ảnh Hero nằm trong CSS/JS). Nếu ảnh LCP đã nằm sẵn trong `<img src>` ở HTML, dùng `fetchpriority="high"` ngay trên thẻ `<img>` là đủ, không cần lặp lại bằng `<link rel="preload">`.

:::: details Góc nhìn thực tế: Tương thích Safari của prefetch & Speculation Rules API
- **Safari chưa hỗ trợ `rel="prefetch"` mặc định:** Tính đến 2025–2026, `rel="prefetch"` chạy ổn định trên Chromium và Firefox nhưng vẫn tắt mặc định trên Safari/WebKit (chỉ bật được thủ công trong *Feature Flags* trên máy cá nhân, website không tự bật bằng code cho người dùng được). Vì vậy trên thực tế, với người dùng Safari bình thường, hãy coi như `rel="prefetch"` không chạy.
- **Cẩn thận bẫy `HTTP Cache Partitioning` khi prefetch khác domain:** Để chống theo dõi chéo trang, trình duyệt hiện đại **chia kho Cache thành từng ngăn riêng theo trang đang mở**. Nếu bạn đang ở `blog.com` và prefetch file cho `shop.com` (*cross-site*), file tải về bị cất vào ngăn Cache của `blog.com`; khi người dùng bấm sang `shop.com`, trình duyệt mở ngăn Cache mới của `shop.com` nên **không dùng lại được** mà phải tải lại từ đầu. *(Prefetch các trang **cùng một site** như `shop.com/cart` → `shop.com/checkout.js` vẫn dùng lại Cache bình thường.)*
- **Chuẩn mới cho chuyển trang tức thì (Advanced):** Để tải trước hoặc dựng trước (*prerender*) toàn bộ trang HTML kế tiếp trên Chromium hiện đại, chuẩn mới là **Speculation Rules API** (`<script type="speculationrules">`) thay thế cho `rel="prerender"` cũ đã bị khai tử.

  ::: details Giới thiệu nhanh: `rel="prerender"` cũ vs `<script type="speculationrules">`
  - **`prerender` khác gì `prefetch`?**
    - `prefetch` chỉ **tải sẵn file** cất vào Cache — khi bấm link, trình duyệt vẫn phải parse HTML, chạy JS và vẽ lại giao diện.
    - `prerender` **dựng sẵn cả trang trong một tab ẩn chạy ngầm** (tải đủ HTML, CSS, JS, ảnh và chạy sẵn JS). Khi người dùng bấm link, trang mới hiện ra **tức thì (0ms)**!
  - **Vì sao `<link rel="prerender">` cũ bị khai tử?** Vì nó ép dựng trước một URL cố định ngay khi mở trang, rất dễ **tốn RAM, CPU và dữ liệu mạng oan** nếu người dùng không bấm vào link đó.
  - **Cơ chế của `<script type="speculationrules">`:** Cho phép khai báo luật bằng JSON để trình duyệt chỉ dựng trước khi có tín hiệu rõ ràng — ví dụ `eagerness: "moderate"` sẽ **chỉ bắt đầu `prerender` khi người dùng rê chuột (hover) vào link**, vừa nhanh tức thì vừa tiết kiệm tài nguyên:

    ```html
    <script type="speculationrules">
    {
      "prerender": [
        {
          "where": { "href_matches": "/products/*" },
          "eagerness": "moderate"
        }
      ]
    }
    </script>
    ```
  :::
::::

::: tip Vì sao file font bị tải 2 lần?
File `inter.woff2` bị tải đúp chỉ vì thiếu duy nhất thuộc tính **`crossorigin`** trên thẻ `<link rel="preload">`: một lượt non-CORS do `preload` gọi và một lượt CORS anonymous do `@font-face` gọi lại. Thêm `crossorigin` vào thẻ `preload` và giữ `preload` tối đa 1–3 tài nguyên then chốt sẽ dẹp sạch request trùng lặp.
:::

### Thực hành kiểm chứng lỗi Preload thiếu `crossorigin` trên Network Tab
Thử gắn `<link rel="preload" href="/demo.woff2" as="font" type="font/woff2">` nhưng cố tình bỏ quên `crossorigin`: Chrome tải trùng `demo.woff2` **2 lần** và báo cảnh báo vàng ngay trong **Console Drawer**. Bổ sung đủ `crossorigin` lập tức gom lại còn **1 request** duy nhất:

<DevToolsSim preset="lab-ch3-l3" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
1. Thêm `<link rel="preload" href="/demo.woff2" as="font" type="font/woff2">` (cố tình thiếu `crossorigin`) vào `index.html` và gọi font đó trong CSS.
2. Mở **Network Tab + Console Drawer** để quan sát 2 request tải trùng kèm cảnh báo vàng.
3. Bổ sung `crossorigin` vào thẻ preload rồi Reload lại để thấy chỉ còn đúng 1 request.
:::

*Khi tài nguyên như font hoặc ảnh CDN nằm ở một tên miền khác, trình duyệt còn mất thêm `100–500ms` chỉ để dò IP và bắt tay bảo mật TLS trước khi kịp gửi request. Làm sao rút ngắn khoảng chờ bắt tay này ngay từ đầu — xem ở Bài 3.4.*

### Tài liệu tham khảo
- [Assist the browser with resource hints | web.dev](https://web.dev/learn/performance/resource-hints)
- [`rel="preload"` | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload)
- [Optimize resource loading with the Fetch Priority API | web.dev](https://web.dev/articles/fetch-priority)
