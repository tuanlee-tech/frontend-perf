---
title: "Bài 3.4: Preconnect và DNS-Prefetch"
description: "Bài 3.4: Preconnect và DNS-Prefetch — Chương 3: Tối ưu tải Resource"
courseId: beginner
lessonId: ch3_l4
chapterTitle: "Chương 3: Tối ưu tải Resource"
badges: ["preconnect", "dns-prefetch"]
readingTime: "4 phút"
---

# Bài 3.4: Preconnect và DNS-Prefetch

<div class="lesson-badges">
  <Badge type="info" text="preconnect" /> <Badge type="info" text="dns-prefetch" /> <Badge type="tip" text="~4 phút đọc" />
</div>

::: warning Mất gần nửa giây chỉ để "bắt tay" với tên miền chứa Font và CDN ảnh
Một trang bán hàng tải font từ `fonts.gstatic.com` và ảnh từ `cdn.myshop.com`. Nhìn trên Waterfall của Chrome DevTools Network Tab, file font và ảnh đầu tiên mất hẳn **420ms màu xanh ngọc + tím + cam** chỉ cho khâu tìm IP và bắt tay bảo mật trước khi byte dữ liệu đầu tiên kịp truyền về. Thấy mẹo `preconnect`, một lập trình viên gắn thẳng nó cho cả domain hiện tại lẫn **12 tên miền tracking/quảng cáo** ở `<head>`.

*`preconnect` tiết kiệm 100–500ms bằng cách nào, và vì sao gắn cho 12 domain lại phản tác dụng?*
:::

### Nhìn xuyên 3 bước bắt tay mạng trên DevTools Simulator

Hãy bấm **`▶ Xem hoạt họa`** để quan sát các thanh kết nối tới domain bên thứ 3 được mở trước song song từ `0ms`:

<DevToolsSim preset="ch3-preconnect" />

Mỗi lần trình duyệt lần đầu gọi tới một **cross-origin server** (như `cdn.myshop.com` hay `fonts.gstatic.com`), nó phải đi qua 3 chặng tốn **100–500ms** trên mạng di động ([web.dev - Establish network connections early](https://web.dev/articles/preconnect-and-dns-prefetch)):
1. **DNS Lookup:** Phân giải tên miền ra địa chỉ IP.
2. **TCP Handshake:** Bắt tay 3 bước thiết lập kết nối với máy chủ.
3. **TLS/SSL Negotiation:** Đàm phán mã hóa bảo mật HTTPS.

| Tiêu chí | `rel="preconnect"` | `rel="dns-prefetch"` |
| :--- | :--- | :--- |
| **Các bước thực hiện trước** | **Cả 3 bước** (DNS + TCP + TLS) | **Chỉ bước 1** (DNS Lookup) |
| **Thời gian tiết kiệm** | Rất cao (**100–500ms**) | Nhẹ hơn (~20–120ms) |
| **Chi phí CPU & băng thông** | Đáng kể (giữ socket mở & tính toán TLS) | Cực kỳ nhỏ |
| **Giới hạn khuyến nghị** | **Tối đa 2–4 origin quan trọng nhất** dùng ngay lập tức | Dùng được cho nhiều domain phụ ít khẩn cấp hơn |
| **Vai trò hiện đại** | Ưu tiên chính cho domain **critical** (tải font, ảnh Hero, API chính) — đã được mọi trình duyệt lớn hỗ trợ ổn định (*Baseline Widely Available*) | Dùng cho **domain phụ** ít khẩn cấp hơn (analytics, chat, thanh toán...) — không cần dùng làm dự phòng (*fallback*) cho `preconnect` nữa |

::: details Giải thích chi tiết: "Baseline Widely Available" là gì & vai trò mới của `dns-prefetch`
- **Baseline Widely Available là gì?** Đây là nhãn chính thức của chuẩn web hiện đại, đánh dấu một tính năng **đã được hỗ trợ ổn định trên tất cả các trình duyệt lớn (Chrome, Edge, Safari, Firefox) ít nhất 30 tháng trở lên**. `rel="preconnect"` đã đạt mức này từ lâu, nên bạn có thể yên tâm dùng trực tiếp cho người dùng phổ thông mà không sợ trình duyệt không hiểu.
- **Vì sao trước đây `dns-prefetch` làm fallback, còn nay chỉ dùng cho domain phụ?**
  - **Trước đây (thời IE11 / Safari cũ):** Không phải trình duyệt nào cũng hỗ trợ `preconnect`, nên dev thường gắn thêm `dns-prefetch` để "đỡ" cho trình duyệt cũ.
  - **Ngày nay:** Vì `preconnect` đã chạy tốt trên mọi trình duyệt hiện đại, bạn **không cần viết `dns-prefetch` dự phòng cho cùng một domain đã `preconnect`** nữa. Thay vào đó, hãy dành `dns-prefetch` cho các **domain phụ** (ít khẩn cấp, không muốn tốn chi phí giữ kết nối TLS như `preconnect`, nhưng vẫn muốn tra trước DNS để tiết kiệm ~20–120ms).
:::

**3 quy tắc vàng khi dùng `preconnect`:**
1. **KHÔNG bao giờ `preconnect` cho chính domain của trang hiện tại** (trình duyệt đã mở sẵn kết nối để tải HTML rồi!).
2. **Giới hạn 2–4 domain tối quan trọng:** Mở quá nhiều TLS handshake lúc 0ms gây nghẽn tài nguyên quan trọng hơn; ngoài ra Chrome sẽ **tự đóng kết nối `preconnect` nếu không dùng trong vòng ~10 giây**!
3. **Cảnh giác `crossorigin`:** Với domain trả tài nguyên cần CORS (như Web Fonts từ `fonts.gstatic.com`), bắt buộc thêm `crossorigin` vào `<link rel="preconnect">`; nếu thiếu, trình duyệt mở socket non-CORS rồi lúc tải font lại phải bắt tay mở thêm 1 kết nối CORS mới!

**Khi nào chọn `preconnect`, khi nào chọn `preload` cho tài nguyên?**

| Tiêu chí | `rel="preconnect"` | `rel="preload" as="..."` |
| :--- | :--- | :--- |
| **Việc trình duyệt làm** | Chỉ **mở sẵn kết nối** tới domain (DNS + TCP + TLS), chưa tải file nào | **Tải ngay file cụ thể** về trước khi trình duyệt kịp phát hiện trong CSS/JS |
| **Có cần biết URL file cụ thể?** | **Không** — chỉ cần biết tên domain (VD: `https://fonts.gstatic.com`, `https://api.shop.com`) | **Có** — bắt buộc biết chính xác đường dẫn file (`as="font"`, `as="image"`, `as="style"`...) |
| **Khi nào nên chọn?** | Tài nguyên ở **domain ngoài** có URL động hoặc gọi nhiều file (Google Fonts, API backend, CDN ảnh/video) | **1–3 file cực quan trọng bị ẩn sâu** trong CSS/JS (font tự host `/fonts/inter.woff2`, ảnh Hero trong CSS) |

> **Quy tắc nhớ nhanh:** Biết chính xác URL file quan trọng bị ẩn trong CSS/JS → **`preload`**. Chỉ biết trước **domain ngoài** sắp gọi tới (hoặc URL thay đổi động) → **`preconnect`**.

<QuickCheck id="ch3_l4" />

### Code chuẩn Production & Góc nhìn Giao thức hiện đại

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
*Lưu ý:* Không gộp `rel="preconnect dns-prefetch"` trong cùng 1 thẻ `<link>`; nếu muốn kết hợp cả hai hãy tách thành 2 thẻ riêng theo hướng dẫn của [web.dev](https://web.dev/articles/efficiently-load-third-party-javascript).

::: details Góc nhìn thực tế: Socket Pool, HTTP/2 Coalescing & HTTP/3 (QUIC)
- **1. Socket Pool & "chia ngăn" CORS (vì sao thiếu `crossorigin` lại mở nhầm ống):**
  Trình duyệt quản lý các kết nối đã mở trong một "bể chứa" (*Socket Pool*) và **chia tách riêng ngăn non-CORS và ngăn CORS**. Nếu không dùng trong ~**10 giây**, Chrome tự đóng để tiết kiệm tài nguyên.
  ```html
  <!-- ❌ Thiếu crossorigin: mở kết nối vào ngăn non-CORS -->
  <link rel="preconnect" href="https://fonts.gstatic.com" />
  <!-- Lúc CSS @font-face tải font (luôn dùng CORS) → KHÔNG dùng lại được ống trên, phải bắt tay lại! -->

  <!-- ✅ Đúng: mở sẵn đúng ngăn CORS để @font-face dùng lại ngay -->
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  ```

- **2. HTTP/2 Connection Coalescing (2 subdomain cùng nhà dùng chung 1 kết nối):**
  Nếu `static.example.com` và `img.example.com` trỏ **cùng một IP server** và dùng chung chứng chỉ SSL (wildcard `*.example.com`), trình duyệt có thể **gộp chung 1 kết nối HTTP/2** cho cả hai:
  ```html
  <!-- Nếu static.example.com và img.example.com cùng IP + cùng SSL: -->
  <link rel="preconnect" href="https://static.example.com" />
  <!-- Không cần gắn thêm preconnect cho img.example.com nữa (tránh dư thừa) -->
  ```

- **3. HTTP/3 (QUIC) — Bắt tay nhanh hơn & Bật ở đâu?**
  HTTP/3 chạy trên giao thức UDP (QUIC), gộp bước mở kết nối + TLS 1.3 lại chỉ còn **1 lượt đi về (1-RTT)**, thậm chí **0-RTT** khi quay lại.
  - **Cấu hình ở đâu?** Không set trong HTML/JS mà ở **CDN hoặc Web Server**: Vercel, Netlify, GitHub Pages, Cloudflare thường bật sẵn; nếu tự chạy Nginx trên VPS (1.25.0+) mới cần bật trong file cấu hình server:
    ```nginx
    server {
      listen 443 ssl;
      listen 443 quic reuseport; # QUIC chạy trên UDP 443 (nhớ mở UDP 443 ở Firewall!)
      http2 on;
      http3 on;
      # Báo cho trình duyệt biết server hỗ trợ HTTP/3 ở lần kết nối sau
      add_header Alt-Svc 'h3=":443"; ma=86400';
    }
    ```
  - **Cách kiểm tra:** Mở DevTools → **Network Tab** → chuột phải vào thanh tiêu đề cột → bật cột **`Protocol`** (`h2` = HTTP/2, `h3` = HTTP/3, `http/1.1` = HTTP/1.1). Trên production HTTPS không nên dùng `http/1.1` cho người dùng cuối (vì chỉ tải tuần tự từng file trên mỗi kết nối TCP); `http/1.1` chỉ dùng làm fallback cho thiết bị quá cũ hoặc khi chạy dev trên `http://localhost`.
:::

::: tip Cắt gọn 420ms bắt tay mà không làm nghẽn socket
Chỉ cần gắn `preconnect` cho **2–3 domain cốt lõi** (`fonts.googleapis.com`, `fonts.gstatic.com` kèm `crossorigin`, và `cdn.myshop.com`) là đã xóa sạch 420ms chờ bắt tay trước khi tải font và ảnh. Còn 12 domain tracking/quảng cáo tuyệt đối không gắn `preconnect` tràn lan — nếu cần chỉ dùng `dns-prefetch` cho các domain phụ cần thiết.
:::

### Thực hành đo 3 pha DNS, TCP, SSL trong sub-tab Timing
Bấm trực tiếp vào request font tới `fonts.gstatic.com` và mở sub-tab **Timing**: khi thiếu `preconnect`, request phải gánh thêm **210ms** bắt tay mạng (`DNS 45ms + TCP 70ms + SSL 95ms`); khi gắn đủ `<link rel="preconnect" ... crossorigin>`, cả 3 pha về **`0 ms`**:

<DevToolsSim preset="lab-ch3-l4" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
1. Mở một website dùng Google Fonts hoặc CDN rời → DevTools **Network Tab**.
2. Click request đầu tiên tới domain đó → mở sub-tab **Timing** để đo 3 dòng **DNS Lookup**, **Initial connection** và **SSL**.
3. Thử gắn `preconnect` vào demo local của bạn rồi đo lại để kiểm chứng 3 mục này rút ngắn hoặc dịch lên sớm hơn.
:::

*Đến đây ta đã đi qua đủ `lazy`, `defer`, `preload`, `prefetch`, `preconnect`. Bài 3.5 sẽ ghép toàn bộ thành một ma trận phân loại rạch ròi cho trang web — kèm câu chuyện phía sau con số ~14KB thường được nhắc tới khi nói về Critical CSS.*

### Tài liệu tham khảo
- [Establish network connections early to improve perceived page speed | web.dev](https://web.dev/articles/preconnect-and-dns-prefetch)
- [Assist the browser with resource hints | web.dev](https://web.dev/learn/performance/resource-hints)
- [Efficiently load third-party JavaScript | web.dev](https://web.dev/articles/efficiently-load-third-party-javascript)
