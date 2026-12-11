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

::: warning Tình huống thực chiến: Trang chủ gọi Google Fonts nhưng phải chờ "bắt tay mạng" gần nửa giây!
Một website bán hàng tải font từ `fonts.gstatic.com` và ảnh từ `cdn.myshop.com`. Nhìn trên Waterfall của Chrome DevTools Network Tab (trước khi kịp thấy chữ), file font và ảnh đầu tiên mất hẳn **420ms màu xanh ngọc + tím + cam** chỉ cho khâu tìm IP và bắt tay bảo mật **trước khi byte dữ liệu đầu tiên kịp truyền về**! Thấy bài blog chỉ mẹo `preconnect`, một bạn liền gắn hẳn `preconnect` cho cả chính domain hiện tại lẫn **12 tên miền tracking/quảng cáo** ở `<head>`.

**Câu hỏi mở màn:** `preconnect` giúp tiết kiệm 100–500ms bắt tay như thế nào, và vì sao gắn `preconnect` bừa bãi cho 12 domain lại phản tác dụng?

Sau bài này bạn sẽ làm chủ:
- **3 bước thiết lập kết nối mạng** (`DNS Lookup → TCP Handshake → TLS Negotiation`) trên DevTools Simulator.
- Ranh giới **Preconnect** (cả 3 bước, tối đa 2–4 domain sống còn) vs **DNS-Prefetch** (chỉ bước 1 DNS, cực nhẹ).
- Quy tắc `crossorigin` bắt buộc với domain chứa Font/CORS và tránh gộp sai cú pháp thẻ `<link>`.
:::

### Nhìn xuyên 3 bước bắt tay mạng trên DevTools Simulator

Hãy bấm **▶ Xem hoạt họa** để quan sát các thanh kết nối tới domain bên thứ 3 được mở trước song song từ `0ms`:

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
| **Vai trò hiện đại** | Ưu tiên chính cho domain critical (đã Baseline Widely Available) | Dành cho domain phụ (trước đây còn dùng làm fallback trình duyệt rất cũ) |

**3 quy tắc vàng khi dùng `preconnect`:**
1. **KHÔNG bao giờ `preconnect` cho chính domain của trang hiện tại** (trình duyệt đã mở sẵn kết nối để tải HTML rồi!).
2. **Giới hạn 2–4 domain tối quan trọng:** Mở quá nhiều TLS handshake lúc 0ms gây nghẽn tài nguyên quan trọng hơn; ngoài ra Chrome sẽ **tự đóng kết nối `preconnect` nếu không dùng trong vòng ~10 giây**!
3. **Cảnh giác `crossorigin`:** Với domain trả tài nguyên cần CORS (như Web Fonts từ `fonts.gstatic.com`), bắt buộc thêm `crossorigin` vào `<link rel="preconnect">`; nếu thiếu, trình duyệt mở socket non-CORS rồi lúc tải font lại phải bắt tay mở thêm 1 kết nối CORS mới!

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
- **Socket Pools & Credential Partitioning:** Chrome phân tách socket theo Origin, Protocol và chế độ Credentials/CORS. Thiếu `crossorigin` sẽ mở socket vào ngăn non-CORS, khiến lúc tải font (CORS) trình duyệt phải bắt tay mở kết nối mới từ đầu. Giới hạn tự đóng sau **10 giây** không dùng cũng là cơ chế bảo vệ tài nguyên của Chromium.
- **HTTP/2 Connection Coalescing:** Nếu hai subdomain (VD: `static.example.com` và `img.example.com`) trỏ cùng IP và dùng chung chứng chỉ TLS (SAN/wildcard), trình duyệt có thể gộp chung 1 kết nối HTTP/2 — không cần `preconnect` dư thừa.
- **HTTP/3 (QUIC):** Chạy trên UDP, gộp transport + TLS 1.3 handshake còn 1-RTT (hoặc 0-RTT khi quay lại); `preconnect` cũng hỗ trợ mở sớm kết nối QUIC khi máy chủ quảng bá qua header `Alt-Svc` hoặc bản ghi DNS `HTTPS`.
:::

::: tip Giải mã tình huống đầu bài
Trên trang chủ đó, gắn `preconnect` cho **2 domain cốt lõi** (`https://fonts.googleapis.com` và `https://fonts.gstatic.com` kèm `crossorigin`, cộng `https://cdn.myshop.com`) là quá đủ để xóa sạch 420ms chờ bắt tay trước khi tải font và ảnh! Còn 12 domain tracking/quảng cáo tuyệt đối không gắn `preconnect` tràn lan — chỉ dùng tối đa `dns-prefetch` cho các domain phụ cần thiết.
:::

### Thử tay ngay 2 phút
Mở một website dùng Google Fonts hoặc CDN rời → DevTools **Network Tab** → click request đầu tiên tới domain đó → tab **Timing** để đo 3 dòng **DNS Lookup**, **Initial connection** và **SSL**. Thử gắn `preconnect` vào demo local của bạn để kiểm chứng 3 mục này rút ngắn hoặc dịch lên sớm hơn.

::: info Hé lộ bài tiếp theo
Bạn đã nắm hết vũ khí của Chương 3: `lazy`, `defer`, `preload`, `prefetch`, `preconnect`. Đến lúc lắp ghép toàn bộ thành **Ma trận Critical vs. Non-Critical Resources** ở **Bài 3.5** — kèm bí mật vì sao giới kỹ sư hay truyền tai nhau con số ma thuật **"14KB đầu tiên"** khi nhúng Critical CSS!
:::

### Tài liệu tham khảo
- [Establish network connections early to improve perceived page speed | web.dev](https://web.dev/articles/preconnect-and-dns-prefetch)
- [Assist the browser with resource hints | web.dev](https://web.dev/learn/performance/resource-hints)
- [Efficiently load third-party JavaScript | web.dev](https://web.dev/articles/efficiently-load-third-party-javascript)
