---
title: "Bài 2.1: Giới thiệu tối ưu dung lượng Resource"
description: "Bài 2.1: Giới thiệu tối ưu dung lượng Resource — Chương 2: Tối ưu dung lượng Resource"
courseId: beginner
lessonId: ch2_l1
chapterTitle: "Chương 2: Tối ưu dung lượng Resource"
badges: ["Payload", "INP", "LCP"]
readingTime: "4 phút"
---

# Bài 2.1: Giới thiệu tối ưu dung lượng Resource

<div class="lesson-badges">
  <Badge type="info" text="Payload" /> <Badge type="info" text="INP" /> <Badge type="info" text="LCP" /> <Badge type="tip" text="~4 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Một sai lầm phổ biến của lập trình viên mới là nghĩ rằng *"100KB JavaScript tốn chi phí ngang với 100KB ảnh JPEG"*. Thực tế hoàn toàn khác: JavaScript là loại tài nguyên **đắt đỏ nhất theo từng byte** trên web.

::: tip Mục tiêu sau bài học
- Hiểu đầy đủ vòng đời chi phí của một file JavaScript (Download → Decompress → Parse → Compile → Execute).
- Nắm tư duy **Performance Budget (Ngân sách hiệu suất)** và cách kiểm kê tài nguyên của dự án.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Payload Size (Dung lượng truyền tải):** Kích thước dữ liệu thực tế truyền qua mạng sau khi nén (Transfer Size) so với kích thước sau khi giải nén (Resource Size).
- **JavaScript Start-up Cost:** Tổng chi phí tải, giải nén, phân tích cú pháp (parse), biên dịch (compile) và thực thi (execute) mã JS trên Main Thread ([web.dev - JavaScript start-up optimization](https://web.dev/articles/optimizing-content-efficiency-javascript-startup-optimization)).
- **Dependency Graph (Đồ thị phụ thuộc):** Cấu trúc mô tả mọi file và thư viện phụ thuộc lẫn nhau mà bundler (Webpack, Rollup, Vite) xây dựng từ entry point ([webpack - Glossary](https://webpack.js.org/glossary/)).
- **Performance Budget:** Giới hạn định lượng tối đa cho kích thước bundle JS/CSS, ảnh, hoặc thời gian LCP/TBT nhằm ngăn dự án phình to dần theo thời gian.

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [web.dev - JavaScript start-up optimization](https://web.dev/articles/optimizing-content-efficiency-javascript-startup-optimization), giảm dung lượng JavaScript mang lại lợi ích kép trên 3 mặt trận:
1. **Giảm thời gian truyền tải qua mạng (Network Transmission):** Ít byte hơn đồng nghĩa tải nhanh hơn trên mạng di động 3G/4G chập chờn.
2. **Giảm thời gian giải nén (Decompression):** Trình duyệt tốn ít CPU hơn để giải nén Gzip/Brotli.
3. **Giảm thời gian Parse & Compile:** Khác với ảnh (chỉ cần giải mã pixel trên luồng nền), JavaScript sau khi giải nén phải được engine (như V8 trong Chrome) phân tích cú pháp thành AST, biên dịch thành bytecode và thực thi trên Main Thread. Một file JS 200KB nén có thể bung ra thành 700KB–1MB mã thô cần parse!
:::

::: info Phân tích & Tổng hợp chuyên sâu
Vì vậy, thứ tự ưu tiên tối ưu dung lượng theo triết lý của các kỹ sư hiệu suất luôn là:
1. **Không gửi mã không cần dùng lúc này** → **Code Splitting** (Bài 2.2).
2. **Không gửi mã không bao giờ dùng** → **Tree Shaking** (Bài 2.3).
3. **Thu gọn và nén chặt nhất phần mã bắt buộc phải gửi** → **Minify & Compress** (Bài 2.4).
:::

### 4. Ví dụ minh họa cụ thể
Cùng dung lượng truyền tải 200KB qua mạng:
- **Ảnh 200KB (WebP):** Tải xong → giải mã ở background thread → vẽ lên màn hình. Hầu như không khóa Main Thread.
- **JavaScript 200KB (nén Brotli ≈ 800KB giải nén):** Tải xong → giải nén → V8 parse + compile → thực thi khởi tạo framework → chặn tương tác người dùng (tăng TBT/INP).

::: details Góc nhìn thực tế: V8 hiện đại không chờ tải xong mới Parse/Compile trên Main Thread
Trong Chrome hiện đại, V8 dùng **Script Streaming & Background Compilation**: vừa nhận các gói tin JS qua mạng, V8 đã đẩy việc Parse và biên dịch Bytecode (Ignition) sang **luồng nền (background threads)**, kết hợp **Lazy Parsing** (chưa parse hàm con chưa gọi) và **Bytecode Cache** cho lần ghé lại. Dù vậy, **bước Thực thi (Execute)** và khởi tạo framework vẫn chạy hoàn toàn trên Main Thread — nên giảm dung lượng JS vẫn là đòn bẩy mạnh nhất cho TBT và INP.
:::

### 5. Ứng dụng trong thực tế
- Kiểm tra kích thước thư viện trước khi cài `npm install` (dùng các công cụ phân tích bundle như `rollup-plugin-visualizer` với Vite hoặc `webpack-bundle-analyzer` với Webpack).
- Ví dụ thực tế: Thay `moment.js` (~300KB với toàn bộ locales) bằng `date-fns` (hỗ trợ tree-shaking), `dayjs` (~2KB), hoặc dùng API gốc của trình duyệt như `Intl.DateTimeFormat` / `Intl.RelativeTimeFormat` (**0KB JS**!) có thể cắt ngay hàng trăm KB khỏi bundle ban đầu.

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi:** Chỉ nhìn cột `Transferred` (đã nén) mà quên nhìn cột `Resource Size` (đã giải nén) trong DevTools — vì CPU của máy người dùng phải parse toàn bộ kích thước **đã giải nén**.
- **Best Practice:** Đặt mục tiêu ngân sách khởi điểm cho dự án mới: tổng JS ban đầu đã nén ≤ 150–200KB, CSS ban đầu ≤ 50KB, và kiểm tra bundle report sau mỗi lần thêm dependency mới.

### 7. Bài tập thực hành
Chạy `npm run build` trong dự án mẫu hoặc dự án cá nhân của bạn, quan sát bảng đầu ra của Vite/Webpack (cột kích thước gốc và cột `gzip`). Thử cài `lodash` và import toàn bộ, build lại để đo mức tăng dung lượng thực tế.

### 8. Tài liệu tham khảo
- [JavaScript start-up optimization | web.dev](https://web.dev/articles/optimizing-content-efficiency-javascript-startup-optimization)
- [Glossary (Code Splitting, Dependency Graph, Tree Shaking) | webpack](https://webpack.js.org/glossary/)
