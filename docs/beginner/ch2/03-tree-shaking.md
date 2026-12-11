---
title: "Bài 2.3: Tree Shaking"
description: "Bài 2.3: Tree Shaking — Chương 2: Tối ưu dung lượng Resource"
courseId: beginner
lessonId: ch2_l3
chapterTitle: "Chương 2: Tối ưu dung lượng Resource"
badges: ["Tree Shaking", "ESM"]
readingTime: "5 phút"
---

# Bài 2.3: Tree Shaking

<div class="lesson-badges">
  <Badge type="info" text="Tree Shaking" /> <Badge type="info" text="ESM" /> <Badge type="tip" text="~5 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Giả sử bạn cài thư viện tiện ích có 100 hàm toán học, nhưng ứng dụng của bạn chỉ gọi đúng 1 hàm `formatCurrency()`. Nếu bundler đóng gói cả 99 hàm còn lại vào sản phẩm cuối, người dùng phải gánh hàng trăm KB mã chết (Dead Code). **Tree Shaking** (rung cây rụng lá khô) là cơ chế tự động cắt bỏ những phần mã không được sử dụng đó ngay ở bước build.

::: tip Mục tiêu sau bài học
- Hiểu bản chất cơ chế phân tích tĩnh (Static Analysis) của ES Modules cho phép Tree Shaking hoạt động.
- Hiểu vai trò quyết định của thuộc tính `"sideEffects"` trong `package.json`.
- Nhận diện các cách viết code phổ biến vô tình **phá hỏng Tree Shaking**.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Tree Shaking (Dead Code Elimination / Live Code Importing):** Cơ chế phân tích các câu lệnh `import`/`export` để xác định chính xác phần mã nào thực sự được dùng và loại bỏ phần không dùng khỏi bundle cuối ([webpack - Tree Shaking](https://webpack.js.org/guides/tree-shaking/)).
- **ES Modules (ESM):** Hệ thống module chuẩn JavaScript dùng `import` / `export` tĩnh (cấu trúc phụ thuộc xác định ngay lúc phân tích cú pháp, trước khi chạy code).
- **CommonJS (CJS):** Hệ thống module cũ của Node.js dùng `require()` / `module.exports` mang tính động — rất khó hoặc không thể tree-shake hiệu quả.
- **Side Effect (Tác dụng phụ):** Đoạn mã khi được import vào sẽ thực hiện hành động thay đổi trạng thái bên ngoài phạm vi chính nó (ví dụ: polyfill gắn hàm vào `window`, file CSS import trực tiếp, hoặc thay đổi `Array.prototype`) ngay cả khi không có hàm nào được gọi ([webpack - Tree Shaking](https://webpack.js.org/guides/tree-shaking/)).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [webpack - Tree Shaking](https://webpack.js.org/guides/tree-shaking/), để Tree Shaking hoạt động trơn tru cần 4 điều kiện cốt lõi:
1. **Dùng cú pháp ES2015 Modules (`import` và `export`)** — không chuyển đổi ESM sang CommonJS trong cấu hình Babel/TypeScript trước khi đưa cho bundler!
2. **Khai báo `"sideEffects"` trong `package.json`** của thư viện hoặc dự án:
   - `"sideEffects": false` báo cho bundler biết toàn bộ module đều tinh khiết (pure), có thể mạnh tay xóa nếu export không được dùng.
   - Nếu dự án có import CSS (như `import './style.css'`), phải liệt kê ngoại lệ để bundler không xóa nhầm file CSS: `"sideEffects": ["*.css", "*.scss"]`.
3. **Chạy ở chế độ `production` mode** (Webpack/Vite chỉ thực hiện bước xóa bỏ mã chết hoàn chỉnh cùng minifier ở bản production build).
4. **Hỗ trợ chú thích `/*#__PURE__*/`** cho các lời gọi hàm top-level tinh khiết để minifier biết có thể loại bỏ an toàn nếu kết quả không được dùng.
:::

### 4. Phân tích bản chất & Cơ chế hoạt động
::: info Phân tích & Tổng hợp chuyên sâu
Cơ chế thực tế khác nhau tùy bundler bạn đang dùng:
- **Webpack (mô hình 2 pha Mark → Sweep):** Ở pha *Mark*, bundler đọc cây AST các file ESM để đánh dấu những export không được dùng; sau đó ở pha *Sweep* (production build), minifier như Terser mới quét xóa các biến/hàm cục bộ không được tham chiếu tới.
- **Rollup / Rolldown (Vite):** Thực hiện **scope-hoisting & live-code inclusion ngay trên AST** trong bước đóng gói — các hàm không dùng thậm chí **không được xuất ra file** ngay cả khi tắt minifier; minifier chỉ dọn tiếp mã thừa nội bộ trong hàm.
:::

### 5. Ví dụ minh họa cụ thể

<DevToolsSim preset="ch2-tree-shaking" />
```javascript
// utils.js
export function add(a, b) {
  return a + b;
}

export function heavyUnusedAlgorithm(data) {
  // 500 dòng code phức tạp không ai gọi
  return data.map(x => x * 2);
}

// main.js
import { add } from './utils.js';
console.log(add(2, 3));
// Khi chạy `npm run build`, hàm `heavyUnusedAlgorithm` sẽ BIẾN MẤT HOÀN TOÀN khỏi bundle!
```

**Ví dụ thư viện thực tế (Lodash):**
```javascript
// TỆ: `lodash` bản gốc dùng CommonJS → kéo theo TOÀN BỘ ~70KB chưa nén (~24KB gzip)!
import { debounce } from 'lodash';

// TỐT: Dùng `lodash-es` (chuẩn ESM) hoặc import trực tiếp từng hàm
import { debounce } from 'lodash-es';
// hoặc
import debounce from 'lodash/debounce';
```

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi 1 — Barrel File (`index.js` re-export tất cả) kết hợp thiếu `sideEffects: false`:** Khi bạn tạo `components/index.js` export 50 component và import `{ Button } from './components'`, nếu không cấu hình `sideEffects: false`, bundler có thể sợ 49 file còn lại có tác dụng phụ và giữ lại phần lớn chúng.
- **Lỗi 2 — Export một Object khổng lồ bằng `export default { fnA, fnB, fnC }`:** Bundler rất khó phân tích tĩnh xem thuộc tính nào của object sẽ bị truy cập động (`obj[key]`), nên thường giữ lại cả object.
- **Lỗi 3 — Cấu hình Babel biến ESM thành CommonJS:** Nếu `@babel/preset-env` để mặc định biên dịch `import` thành `require()` trước khi đưa vào Webpack, Tree Shaking lập tức mất tác dụng! Phải đặt `modules: false`.
- **Best Practice:** Luôn ưu tiên **Named Exports** (`export function fnA() {}`), chọn thư viện có hỗ trợ ESM (`lodash-es`, `date-fns`), và khai báo rõ `"sideEffects"` trong `package.json`.

::: details Góc nhìn thực tế: 4 "góc khuất" khiến Tree Shaking thất bại dù đã dùng ESM
1. **Lời gọi hàm top-level thiếu `/*#__PURE__*/`:** Ví dụ `export const Comp = withTheme(Base)` — bundler không thể chứng minh `withTheme()` vô hại nên sẽ giữ lại trừ khi thư viện gắn chú thích `/*#__PURE__*/` (hoặc `/*@__PURE__*/`).
2. **Method bên trong `class`:** Nếu một `class` được sử dụng, các method không dùng bên trong nó thường **không** bị tree-shake (ưu tiên tách hàm độc lập thay vì gom vào 1 class tiện ích lớn).
3. **CommonJS hiện đại:** Webpack 5 có thể tree-shake hạn chế một số mẫu CJS tĩnh (`exports.fn = ...`), nhưng vẫn kém xa ESM về độ tin cậy.
4. **Barrel file & tốc độ Dev/Build:** Dù đã khai báo `"sideEffects": false`, file `index.js` re-export hàng trăm icon/component vẫn buộc bundler phải mở và phân tích toàn bộ đồ thị module, làm chậm rõ rệt dev server và thời gian build.
:::

### 7. Bài tập thực hành
Trong `perf-lab/src/utils.js`, viết 2 hàm: `usedFn()` và `unusedFn()` (chứa chuỗi văn bản đặc trưng `"SHOULD_BE_REMOVED_BY_TREE_SHAKING"`). Chỉ import `usedFn` trong `main.js`, chạy `npm run build`, sau đó tìm chuỗi `"SHOULD_BE_REMOVED_BY_TREE_SHAKING"` trong thư mục `dist/` để kiểm chứng Tree Shaking đã xóa sạch nó. Thử đổi sang `export default { usedFn, unusedFn }` và kiểm chứng lại sự khác biệt!

### 8. Tài liệu tham khảo
- [Tree Shaking | webpack](https://webpack.js.org/guides/tree-shaking/)
- [Features & Production Bundling | Vite](https://vite.dev/guide/features)
