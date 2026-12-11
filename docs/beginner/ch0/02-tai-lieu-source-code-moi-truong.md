---
title: "Bài 0.2: Tài liệu, Source Code & Thiết lập môi trường thực hành"
description: "Bài 0.2: Tài liệu, Source Code & Thiết lập môi trường thực hành — Phần 0: Giới thiệu khóa học"
courseId: beginner
lessonId: ch0_l2
chapterTitle: "Phần 0: Giới thiệu khóa học"
badges: ["Môi trường đo", "Vite", "Incognito"]
readingTime: "3 phút"
---

# Bài 0.2: Tài liệu, Source Code & Thiết lập môi trường thực hành

<div class="lesson-badges">
  <Badge type="info" text="Môi trường đo" /> <Badge type="info" text="Vite" /> <Badge type="info" text="Incognito" /> <Badge type="tip" text="~3 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Để học hiệu suất Frontend một cách khoa học, bạn cần một môi trường đo đạc "sạch" (không bị nhiễu bởi extension trình duyệt, cache cũ, hay dev server chưa build).

::: tip Mục tiêu sau bài học
- Biết cách chuẩn bị trình duyệt sạch (Incognito Profile) để đo hiệu suất không nhiễu.
- Hiểu sự khác biệt sống còn giữa **Development Mode** và **Production Build** khi đánh giá hiệu suất.
- Tổ chức thư mục thực hành mẫu để dùng xuyên suốt từ Chương 1 đến Chương 5.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Clean Profiling Environment:** Môi trường trình duyệt không có tiện ích mở rộng (extensions) — vì AdBlock, React DevTools, Grammarly... đều tiêm thêm script vào trang và làm sai lệch số liệu Main Thread & Network. (Lưu ý: nếu mở Incognito, đảm bảo không có extension nào bật *Allow in Incognito*; sạch nhất là dùng **Guest Profile**).
- **Development Build vs. Production Build:** Bản dev chứa HMR (Hot Module Replacement), source map đầy đủ, mã chưa minify, cảnh báo runtime — dung lượng có thể lớn gấp 5–10 lần bản production.
- **Throttling:** Giả lập mạng chậm (Slow 4G, 3G) và CPU yếu (4x/6x slowdown hoặc chế độ hiệu chuẩn Low/Mid-tier mobile) trong DevTools.

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Hướng dẫn chính thức của [Chrome DevTools - Analyze runtime performance](https://developer.chrome.com/docs/devtools/performance) nhấn mạnh luôn mở Google Chrome ở **Incognito Mode** (hoặc **Guest Profile**) khi profile hiệu suất để tránh nhiễu từ extension, đồng thời bật **CPU 4x slowdown** để mô phỏng thiết bị di động.
:::

::: info Phân tích & Tổng hợp chuyên sâu
Quy tắc vàng khi đo dự án local:
- **KHÔNG BAO GIỜ** chạy Lighthouse hay đo bundle size trên `npm run dev` (`vite` / `webpack-dev-server`).
- **LUÔN LUÔN** chạy bản build sản phẩm:
```bash
npm run build
npm run preview   # hoặc npx serve dist -s
```
:::

::: details Góc nhìn thực tế khi đo trên localhost
- **Nén HTTP:** `vite preview` mặc định **không** bật nén Gzip/Brotli (còn `npx serve` chỉ bật Gzip qua HTTP/1.1), nên Transfer Size đo local thường lớn hơn khi deploy lên CDN/Nginx có Brotli/Zstd.
- **Hiệu chuẩn CPU (Calibrated Throttling):** Trên laptop đời mới (Apple M3/M4), mức cố định `4x slowdown` vẫn nhanh hơn điện thoại tầm trung. Chrome DevTools mới hỗ trợ **CPU Throttling Calibration** (*Mid-tier mobile* / *Low-tier mobile*) tự đo sức mạnh máy tính của bạn để giả lập sát thiết bị thực tế hơn.
:::

### 4. Thiết lập dự án thực hành mẫu xuyên suốt khóa học
Khởi tạo một workspace nhỏ bằng Node.js + Vite để thực hành mọi kỹ thuật trong khóa:
```bash
npm create vite@latest perf-lab -- --template vanilla
cd perf-lab
npm install
```
Cấu trúc thư mục đề xuất:
```text
perf-lab/
├── index.html          # Thực hành Chương 1 & 3 (CRP, blocking, preload, defer, lazy)
├── src/
│   ├── main.js         # Thực hành Chương 2 & 4 (code splitting, tree shaking, long task)
│   ├── heavy-chart.js  # Module nặng dùng để demo dynamic import()
│   └── utils.js        # Demo tree shaking (exported used vs unused functions)
└── vite.config.js      # Cấu hình build, minify, chunking
```

### 5. Những lỗi thường gặp và Best Practices
- **Lỗi:** Đo tốc độ trang trên localhost với mạng không throttle rồi thấy mọi file tải trong 2ms, từ đó bỏ qua việc tối ưu hình ảnh và nén Gzip/Brotli.
- **Best Practice:** Khi test local, luôn bật **Disable cache** trong Network Tab (để mô phỏng người dùng truy cập lần đầu — cold cache) và đặt Network Throttling ở mức **Slow 4G** hoặc **Fast 4G**.

### 6. Cách khai thác trọn vẹn nền tảng học tập này
Toàn bộ nội dung học tập, ôn luyện và kiểm chứng đã được tích hợp trong cùng một ứng dụng (hỗ trợ cài đặt PWA & học offline):
- **Bài giảng + Ghi chú cá nhân:** Đọc theo lộ trình 6 phần, đánh dấu hoàn thành từng bài và ghi chú ngay cuối mỗi trang (tự động lưu & có thể xuất ra file `.md`).
- **Flashcards & Trắc nghiệm:** Ôn tập chủ động 24 thẻ kiến thức và làm 20 câu trắc nghiệm kèm giải thích chi tiết cơ chế trình duyệt.
- **Hỏi đáp Tutor & Cheat Sheet:** Tra cứu nhanh câu hỏi phỏng vấn, bẫy hiệu suất thực tế và bảng quy tắc vàng 1 trang.
- **Phòng Lab Capstone & Checkpoint Backup:** Thực hành đo trực tiếp trên ShopFast (`v1-before` vs `v2-after`) và sao lưu/chuyển tiến độ học tập giữa các thiết bị tại mục **Checkpoint**.

### 7. Bài tập thực hành
Khởi tạo dự án `perf-lab`, chạy `npm run build && npm run preview`, mở URL preview trong cửa sổ **Chrome Incognito**, mở DevTools (`F12` hoặc `Cmd+Option+I`) và kiểm tra 4 tab sẽ dùng suốt khóa học: **Network**, **Lighthouse**, **Performance**, và **Coverage** (mở qua Command Menu `Ctrl/Cmd + Shift + P` → gõ `Show Coverage`).

### 8. Tài liệu tham khảo
- [Analyze runtime performance | Chrome DevTools](https://developer.chrome.com/docs/devtools/performance)
- [Why Vite - Why Bundle for Production | Vite](https://vite.dev/guide/why)
