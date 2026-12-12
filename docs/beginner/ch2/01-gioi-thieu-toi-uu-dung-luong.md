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

::: warning "File JS chỉ 200KB thôi mà, nhẹ hơn bức ảnh Banner 300KB!"
Khi trưởng nhóm đề nghị cắt bớt bundle JavaScript trang chủ đang nặng `220 KB` (nén gzip), một bạn dev phản bác: *"Ảnh banner đầu trang còn nặng tới 300KB chưa ai kêu, sao cứ soi mãi file JS có 200KB?"*. Thế nhưng khi đo trên chiếc điện thoại Android tầm trung, bức ảnh 300KB tải xong vẽ ra bình thường, còn file JS 200KB kia khiến máy khựng đứng gần 1 giây bấm nút không ăn.

*Vì sao cùng dung lượng `200 KB` qua mạng, JavaScript lại tốn tài nguyên hơn hình ảnh gấp nhiều lần?*
:::

### Byte-for-Byte không bằng nhau: Vòng đời đắt đỏ của JavaScript

Một sai lầm phổ biến là nhìn mọi kilobyte qua mạng đều như nhau. Theo [web.dev - JavaScript start-up optimization](https://web.dev/articles/optimizing-content-efficiency-javascript-startup-optimization), giảm dung lượng JavaScript mang lại lợi ích kép trên 3 mặt trận:

1. **Giảm thời gian tải qua mạng (Payload / Transfer Size):** Ít byte hơn giúp tải nhanh hơn trên mạng di động 3G/4G chập chờn.
2. **Giảm thời gian giải nén (Decompression):** CPU tốn ít chu kỳ hơn để giải nén Gzip/Brotli.
3. **Giảm chi phí Parse, Compile & Execute — điểm khác biệt sống còn!**
   - Với **200KB ảnh WebP**: Tải xong → giải mã pixel trên luồng nền (background thread) → vẽ lên màn hình. Hầu như không khóa Main Thread.
   - Với **200KB JavaScript (nén Brotli)**: Giải nén ra có thể phình thành **700KB–1MB mã nguồn thô (`Resource Size`)**! Sau đó engine V8 phải phân tích cú pháp (AST), biên dịch thành bytecode và chạy khởi tạo toàn bộ **Dependency Graph** (đồ thị phụ thuộc) trên **Main Thread** → trực tiếp chặn tương tác người dùng (tăng TBT/INP)!

Vì thế, chiến lược cắt giảm **JavaScript Start-up Cost** trong Chương 2 luôn đi theo đúng 3 tầng:
1. **Không gửi mã chưa cần dùng ngay** → **Code Splitting** (Bài 2.2).
2. **Không gửi mã không bao giờ dùng** → **Tree Shaking** (Bài 2.3).
3. **Thu gọn và nén chặt nhất phần mã bắt buộc phải gửi** → **Minify & Compress** (Bài 2.4).

<ConceptFigure src="/images/concepts/js-vs-image-cost.jpg" alt="So sánh chi phí xử lý 200KB JS vs 300KB ảnh WebP" caption="Cùng dung lượng nhưng chi phí CPU hoàn toàn khác nhau: 200 KB JS phải giải nén, parse, compile và chạy ngay trên Main Thread, trong khi 300 KB ảnh WebP được giải mã ở luồng nền." />

<QuickCheck id="ch2_l1" />

### Góc nhìn V8 hiện đại & Quy tắc tiết kiệm ngay từ `npm install`

::: details Góc nhìn thực tế: V8 hiện đại không chờ tải xong mới Parse/Compile trên Main Thread
Trong Chrome hiện đại, V8 dùng **Script Streaming & Background Compilation**: vừa nhận các gói tin JS qua mạng, V8 đã đẩy việc Parse và biên dịch Bytecode (Ignition) sang **luồng nền (background threads)**, kết hợp **Lazy Parsing** (chưa parse hàm con chưa gọi) và **Bytecode Cache** cho lần ghé lại. Dù vậy, **bước Thực thi (Execute)** và khởi tạo framework vẫn chạy hoàn toàn trên Main Thread — nên giảm dung lượng JS vẫn là đòn bẩy mạnh nhất cho TBT và INP.
:::

- **Soi kích thước trước khi `npm install`:** Luôn đo bundle bằng `rollup-plugin-visualizer` (Vite) hoặc `webpack-bundle-analyzer`. Chỉ riêng việc thay `moment.js` (~300KB cả locales) bằng `date-fns` (tree-shake được), `dayjs` (~2KB), hoặc API gốc của trình duyệt như `Intl.DateTimeFormat` / `Intl.RelativeTimeFormat` (**0KB JS!**) có thể cắt ngay hàng trăm KB khỏi bundle ban đầu.
- **Lỗi cần tránh:** Chỉ nhìn cột `Transferred` (đã nén) mà quên cột `Resource Size` (đã giải nén) trong DevTools — vì CPU của máy người dùng phải xử lý toàn bộ kích thước đã giải nén.
- **Performance Budget tham khảo:** Giữ JS ban đầu đã nén **≤ 150–200KB**, CSS ban đầu **≤ 50KB**, và kiểm tra bundle report mỗi khi thêm thư viện mới.

::: tip Quay lại cuộc tranh luận 200KB JS vs 300KB ảnh Banner
File `220 KB` JS gzip sau khi giải nén bung thành hơn ~`850 KB` mã thô. Chiếc điện thoại tầm trung không chỉ mất thời gian tải, mà còn phải gồng mình giải nén và thực thi gần 1MB JS khởi tạo framework ngay trên Main Thread, khóa cứng giao diện gần 1 giây — trong khi ảnh 300KB giải mã ở luồng nền và vẽ ra êm ru.
:::

### Thực hành đối chiếu dung lượng sau `npm run build`
Dưới đây là kết quả đầu ra `npm run build` của Vite trên dự án mẫu khi **chưa tách thư viện** (`import { debounce } from 'lodash'`) vs. **đã đổi sang `lodash-es`** — cột kích thước gốc và `gzip` phình gấp hơn 7 lần chỉ vì một dòng import:

```text [❌ Import CJS toàn cục (import { debounce } from 'lodash')]
dist/index.html                  0.48 kB │ gzip:  0.31 kB
dist/assets/index-9a1b2c.js    114.60 kB │ gzip: 39.85 kB  ← Kéo cả 70KB+ lodash!
```

```text [✅ Đổi sang lodash-es hoặc import lẻ (lodash/debounce)]
dist/index.html                  0.48 kB │ gzip:  0.31 kB
dist/assets/index-4f8e1a.js     15.20 kB │ gzip:  5.42 kB  ← Giảm ~86% JS bundle!
```

::: details Muốn tự làm lại trên terminal để đối chiếu?
1. Chạy `npm run build` trong dự án mẫu hoặc dự án cá nhân của bạn và quan sát bảng đầu ra của Vite/Webpack (cột kích thước gốc và cột `gzip`).
2. Thử cài `lodash` và import theo cú pháp CommonJS (`import { debounce } from 'lodash'`).
3. Chạy `npm run build` lại để tận mắt thấy dung lượng bundle tăng vọt.
:::

*Nếu ứng dụng lớn tới 20 trang, người dùng mới vào Trang chủ có đáng phải tải cả code của trang Thanh toán và Biểu đồ Admin không? Bài 2.2 sẽ chỉ cách chia nhỏ bundle đúng liều lượng mà không rơi vào bẫy tách quá vụn.*

### Tài liệu tham khảo
- [JavaScript start-up optimization | web.dev](https://web.dev/articles/optimizing-content-efficiency-javascript-startup-optimization)
- [Glossary (Code Splitting, Dependency Graph, Tree Shaking) | webpack](https://webpack.js.org/glossary/)
