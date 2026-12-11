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

### 1. Giới thiệu và mục tiêu bài học
Trước khi trình duyệt có thể tải byte đầu tiên từ một tên miền bên thứ 3 (như CDN ảnh `cdn.example.com`, API `api.shop.com`, hay `fonts.gstatic.com`), nó phải đi qua 3 bước thiết lập kết nối mạng tốn 100–500ms trên mạng di động: **DNS Lookup → TCP Handshake → TLS/SSL Negotiation**. **Preconnect** và **DNS-Prefetch** giúp thực hiện sớm các bước này ngay từ lúc trình duyệt mới nhận HTML.

::: tip Mục tiêu sau bài học
- Hiểu rõ 3 bước bắt tay mạng và biết `preconnect` vs. `dns-prefetch` rút ngắn bước nào.
- Biết quy tắc giới hạn số lượng `preconnect`, cách dùng `crossorigin`, và cách kết hợp fallback chuẩn.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **DNS Lookup:** Phân giải tên miền (VD: `fonts.gstatic.com`) sang địa chỉ IP.
- **TCP Handshake:** Bắt tay 3 bước thiết lập kết nối tin cậy giữa client và server.
- **TLS/SSL Negotiation:** Đàm phán mã hóa bảo mật cho kết nối HTTPS.
- **`rel="preconnect"`:** Thực hiện sớm **cả 3 bước** (DNS + TCP + TLS) tới một cross-origin server quan trọng ([web.dev - Establish network connections early](https://web.dev/articles/preconnect-and-dns-prefetch)).
- **`rel="dns-prefetch"`:** Chỉ thực hiện sớm **bước 1 (DNS Lookup)** — cực nhẹ về CPU và mạng ([web.dev - Establish network connections early](https://web.dev/articles/preconnect-and-dns-prefetch)).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [web.dev - Establish network connections early](https://web.dev/articles/preconnect-and-dns-prefetch) và [web.dev - Efficiently load third-party JavaScript](https://web.dev/articles/efficiently-load-third-party-javascript):
- Thiết lập sớm kết nối bằng `preconnect` có thể tiết kiệm **100–500ms** cho các tài nguyên tải từ domain quan trọng bên thứ 3.
- **Lưu ý cực kỳ quan trọng về giới hạn:**
  1. **Không bao giờ dùng `preconnect` cho chính domain của trang web hiện tại** (trình duyệt đã kết nối sẵn để tải HTML rồi!).
  2. **Giới hạn tối đa 2–4 domain quan trọng nhất:** Mở quá nhiều kết nối TCP/TLS cùng lúc chiếm dụng CPU và băng thông của các tài nguyên quan trọng hơn. Hơn nữa, trình duyệt sẽ **tự động đóng kết nối `preconnect` nếu không được sử dụng trong vòng 10 giây** — gây lãng phí công sức thiết lập kết nối.
  3. **Bắt buộc chú ý `crossorigin`:** Đối với các tài nguyên tải qua chế độ CORS (như Web Fonts từ `fonts.gstatic.com`), phải gắn thuộc tính `crossorigin` vào thẻ `<link rel="preconnect">`. Nếu không gắn `crossorigin`, trình duyệt mở kết nối non-CORS rồi khi tải font lại phải mở thêm 1 kết nối CORS khác!
:::

### 4. So sánh Preconnect vs. DNS-Prefetch

| Tiêu chí | `rel="preconnect"` | `rel="dns-prefetch"` |
| :--- | :--- | :--- |
| **Các bước thực hiện trước** | DNS Lookup + TCP Handshake + TLS Negotiation | Chỉ DNS Lookup |
| **Mức tiết kiệm thời gian** | Rất cao (100–500ms) | Nhẹ hơn (~20–120ms) |
| **Chi phí CPU & băng thông** | Đáng kể (giữ socket & TLS handshake) | Rất nhỏ |
| **Số lượng khuyến nghị** | Chỉ **2–4 origin tối quan trọng** dùng ngay | Có thể dùng cho nhiều third-party origin ít khẩn cấp hơn |
| **Vai trò kết hợp** | Ưu tiên chính cho domain critical (đã đạt Baseline Widely Available trên mọi trình duyệt hiện đại) | Dành cho nhiều domain phụ ít khẩn cấp hơn (trước đây cũng từng dùng làm fallback cho trình duyệt rất cũ) |

### 5. Ví dụ minh họa cụ thể

<DevToolsSim preset="ch3-preconnect" />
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
*Lưu ý:* Không gộp `rel="preconnect dns-prefetch"` trong cùng 1 thẻ `<link>` vì một số trình duyệt cũ xử lý sai thuộc tính kép; nếu cần dùng cả hai hãy tách thành 2 thẻ `<link>` riêng như hướng dẫn của [web.dev](https://web.dev/articles/efficiently-load-third-party-javascript).

::: details Góc nhìn thực tế: Socket Pool, HTTP/2 Coalescing & HTTP/3 (QUIC)
- **Socket Pools & Credential Partitioning:** Chrome phân tách socket theo Origin, Protocol và chế độ Credentials/CORS. Thiếu `crossorigin` sẽ mở socket vào ngăn non-CORS, khiến lúc tải font (CORS) trình duyệt phải bắt tay mở kết nối mới từ đầu. Giới hạn tự đóng sau **10 giây** không dùng cũng là cơ chế bảo vệ tài nguyên của Chromium.
- **HTTP/2 Connection Coalescing:** Nếu hai subdomain (VD: `static.example.com` và `img.example.com`) trỏ cùng IP và dùng chung chứng chỉ TLS (SAN/wildcard), trình duyệt có thể gộp chung 1 kết nối HTTP/2 — không cần `preconnect` dư thừa.
- **HTTP/3 (QUIC):** Chạy trên UDP, gộp transport + TLS 1.3 handshake còn 1-RTT (hoặc 0-RTT khi quay lại); `preconnect` cũng hỗ trợ mở sớm kết nối QUIC khi máy chủ quảng bá qua header `Alt-Svc` hoặc bản ghi DNS `HTTPS`.
:::

### 6. Bài tập thực hành
Mở một trang web dùng Google Fonts hoặc ảnh từ CDN rời trong Chrome DevTools → **Network Tab** → click vào request đầu tiên tới domain đó → mở sub-tab **Timing** để đo thời gian của 3 mục **DNS Lookup**, **Initial connection**, và **SSL**. Thử thêm `<link rel="preconnect">` trong bản demo local của bạn và đo lại xem 3 thanh thời gian đó có biến mất (hoặc chuyển sang chạy song song sớm hơn) hay không.

### 7. Tài liệu tham khảo
- [Establish network connections early to improve perceived page speed | web.dev](https://web.dev/articles/preconnect-and-dns-prefetch)
- [Assist the browser with resource hints | web.dev](https://web.dev/learn/performance/resource-hints)
- [Efficiently load third-party JavaScript | web.dev](https://web.dev/articles/efficiently-load-third-party-javascript)
