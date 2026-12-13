---
title: "Bài 0.2: Tài liệu, Source Code & Thiết lập môi trường thực hành"
description: "Bài 0.2: Tài liệu, Source Code & Thiết lập môi trường thực hành — Phần 0: Giới thiệu khóa học"
courseId: beginner
lessonId: ch0_l2
chapterTitle: "Phần 0: Giới thiệu khóa học"
badges: ["Môi trường đo", "Vite", "Incognito"]
readingTime: "4 phút"
---

# Bài 0.2: Tài liệu, Source Code & Thiết lập môi trường thực hành

<div class="lesson-badges">
  <Badge type="info" text="Môi trường đo" /> <Badge type="info" text="Vite" /> <Badge type="info" text="Incognito" /> <Badge type="tip" text="~4 phút đọc" />
</div>

::: warning Cùng một trang web: sáng đo 95 điểm, chiều tụt còn 62
Một lập trình viên bối rối vì không đụng dòng code nào nhưng sáng chạy Lighthouse được 95 điểm, buổi chiều mở đo lại thì rớt thẳng xuống 62. Kiểm tra lại mới thấy: buổi chiều anh chạy ngay trên cửa sổ Chrome thường đang bật tiện ích dịch tự động, AdBlock, và server lúc đó vẫn đang chạy ở chế độ `npm run dev`.

*Tiện ích trình duyệt và môi trường dev làm sai lệch kết quả đo nhiều đến mức nào?*
:::

### 3 nguyên tắc dựng "Phòng Lab Sạch"

Theo hướng dẫn chính thức của [Chrome DevTools - Analyze runtime performance](https://developer.chrome.com/docs/devtools/performance), số liệu hiệu suất chỉ có giá trị khi kết quả lặp lại ổn định qua nhiều lần đo. Để làm được điều đó, bạn cần kiểm soát 3 yếu tố:

1. **Cách ly Extension bằng Incognito hoặc Guest Profile:** Tiện ích như AdBlock, Grammarly, React DevTools... đều tiêm thêm script vào mọi trang bạn mở, gây nhiễu cả Network lẫn Main Thread. Sạch nhất là dùng **Guest Profile** của Chrome (hoặc Incognito đảm bảo mọi extension đã tắt quyền *Allow in Incognito*).
2. **Không bao giờ đo trên `npm run dev`:** Bản **Development Build** chứa HMR (Hot Module Replacement), source map khổng lồ, mã chưa minify và cảnh báo debug — dung lượng có thể phình gấp 5–10 lần **Production Build**.
3. **Bật Throttling để không bị localhost đánh lừa:** Trên `localhost`, tốc độ mạng gần như vô hạn nên file 2MB cũng tải trong 2ms. Luôn bật **Disable cache** + **Slow 4G** (hoặc Fast 4G) và **CPU 4x slowdown** trong DevTools để nhìn thấy trải nghiệm thật của người dùng mobile.

Quy tắc vàng mỗi lần đo dự án local:

```bash
# KHÔNG BAO GIỜ đo hiệu suất trên npm run dev
npm run build
npm run preview   # hoặc npx serve dist -s
```

<QuickCheck id="ch0_l2" />

::: details Góc nhìn thực tế khi đo trên localhost
- **Nén HTTP:** `vite preview` mặc định **không** bật nén Gzip/Brotli (còn `npx serve` chỉ bật Gzip qua HTTP/1.1), nên Transfer Size đo local thường lớn hơn khi deploy lên CDN/Nginx có Brotli/Zstd.
- **Hiệu chuẩn CPU (Calibrated Throttling):** Trên laptop đời mới (Apple M3/M4), mức cố định `4x slowdown` vẫn nhanh hơn điện thoại tầm trung. Chrome DevTools mới hỗ trợ **CPU Throttling Calibration** (*Mid-tier mobile* / *Low-tier mobile*) tự đo sức mạnh máy tính của bạn để giả lập sát thiết bị thực tế hơn.
:::

### Thiết lập xưởng thực hành `perf-lab` & Khai thác nền tảng học tập

Bạn có thể tạo nhanh một workspace nhỏ bằng Node.js + Vite để thực hành mọi kỹ thuật từ Chương 1 đến Chương 5 (hoặc học trực tiếp ngay trên các DevTools Simulator và Phòng Lab ShopFast tích hợp sẵn trong khóa học này mà không cần mở máy tính):

```bash
npm create vite@latest perf-lab -- --template vanilla
cd perf-lab
npm install
```

```text
perf-lab/
├── index.html          # Thực hành Chương 1 & 3 (CRP, blocking, preload, defer, lazy)
├── src/
│   ├── main.js         # Thực hành Chương 2 & 4 (code splitting, tree shaking, long task)
│   ├── heavy-chart.js  # Module nặng dùng để demo dynamic import()
│   └── utils.js        # Demo tree shaking (exported used vs unused functions)
└── vite.config.js      # Cấu hình build, minify, chunking
```

Ngay tại nền tảng học tập All-in-One này (hỗ trợ cài đặt PWA & đọc offline):
- Mỗi bài đều có câu hỏi trắc nghiệm nhanh giữa bài, thẻ ôn tập cuối trang và ô ghi chú cá nhân tự lưu vào **Checkpoint**.
- Menu **Ôn tập** chứa trọn bộ 27 Flashcards, 20 câu Trắc nghiệm, 14 câu Hỏi đáp Tutor, Cheat Sheet 1 trang và **Phòng Lab Capstone ShopFast** (`v1-before` vs `v2-after`).

::: tip Vì sao điểm sáng và chiều chênh nhau tới 33 điểm?
Điểm tụt từ 95 xuống 62 không phải do code đổi, mà vì đo trên profile chính chứa extension cộng với dev server (`HMR`, mã chưa minify/tree-shake). Khi chuyển sang **Guest Profile** + `npm run build && npm run preview` + **Slow 4G**, đường baseline lập tức sạch và ổn định trở lại.
:::

### Bảng chuẩn bị Phòng Lab Sạch (Đã thiết lập sẵn)
Thay vì tự dò từng công tắc, bảng dưới đây chốt sẵn cấu hình chuẩn mà toàn bộ các bài mô phỏng DevTools trong khóa học đang sử dụng:

| Hạng mục môi trường | Cấu hình sai dễ nhiễu ❌ | Cấu hình Phòng Lab Sạch ✅ | Vai trò trong suốt khóa học |
| :--- | :--- | :--- | :--- |
| **Hồ sơ trình duyệt** | Chrome cá nhân có extension | **Guest Profile** hoặc **Incognito** | Chặn extension chèn script lạ làm tăng TBT |
| **Bản chạy code** | `npm run dev` (HMR, chưa minify) | `npm run build && npm run preview` | Đo đúng bundle production thu gọn & tree-shake |
| **Giả lập mạng & CPU** | Wi-Fi văn phòng + CPU không giới hạn | **Slow 4G** + **CPU 4x slowdown** | Phơi bày rõ điểm nghẽn trên máy tầm trung |
| **4 Tab DevTools chính** | Chạy mặc định chưa bật `Disable cache` | **Network**, **Lighthouse**, **Performance**, **Coverage** | Soi tách bạch từng lớp Mạng → Điểm → CPU → Mã thừa |

::: details Muốn tự làm lại trên Chrome thật để đối chiếu?
1. Mở cửa sổ **Chrome Guest Profile** (hoặc Incognito không extension).
2. Bấm `F12` (Windows) hoặc `Cmd+Option+I` (macOS) để mở DevTools.
3. Làm quen vị trí 4 tab dùng xuyên suốt khóa học: **Network**, **Lighthouse**, **Performance**, và **Coverage** (`Ctrl/Cmd + Shift + P` → gõ `Show Coverage`).
:::

*Môi trường đo đã sạch, nhưng khi trình duyệt nhận về những dòng HTML đầu tiên như `<div class="card">`, bên trong nó thực sự trải qua những công đoạn nào để vẽ lên màn hình — và bước nào dễ làm trang khựng nhất? Ta bắt đầu mổ xẻ cơ chế này ở Bài 1.1.*

### Tài liệu tham khảo
- [Analyze runtime performance | Chrome DevTools](https://developer.chrome.com/docs/devtools/performance)
- [Why Vite - Why Bundle for Production | Vite](https://vite.dev/guide/why)
