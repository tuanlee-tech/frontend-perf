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

::: warning Chỉ gọi đúng 1 hàm `debounce`, bundle vẫn tăng thêm ~70KB
Một lập trình viên cài thêm thư viện tiện ích và tự tin chỉ import đúng 1 hàm: `import { debounce } from 'lodash'`, nghĩ rằng bundler sẽ bỏ 99 hàm còn lại. Ai dè mở bảng build production, bundle vẫn tăng thêm gần **~70KB** y như lúc chưa cắt. Một bạn khác tự viết file `utils/index.js` gom 40 hàm bằng `export default { ... }`, và cả 40 hàm cũng bị đóng gói sạch dù chỉ dùng 2 hàm.

*Tại sao bundler hiện đại lại bó tay trước `import { debounce } from 'lodash'` và `export default { ... }`?*
:::

### Cơ chế "Rung cây rụng lá khô" & Quan sát trên DevTools Simulator

Hãy bấm **`▶ Xem hoạt họa`** để xem Tree Shaking loại bỏ code thừa từ nguồn tới gói bundle cuối:

<DevToolsSim preset="ch2-tree-shaking" />

**Tree Shaking** (*Dead Code Elimination / Live Code Importing*) phân tích tĩnh các câu lệnh `import`/`export` để giữ lại phần thực sự dùng và loại bỏ phần chết khỏi bundle cuối ([webpack - Tree Shaking](https://webpack.js.org/guides/tree-shaking/)). Nhưng tại sao hai bundler khác nhau làm việc hơi khác nhau?
- **Webpack (mô hình 2 pha Mark → Sweep):** Pha *Mark* đọc cây AST các file ESM để đánh dấu export không dùng; pha *Sweep* (chỉ chạy ở `production`) mới nhờ minifier như Terser xóa bỏ code thừa đó.
- **Rollup / Rolldown (Vite):** Thực hiện **scope-hoisting & live-code inclusion ngay trên AST** lúc đóng gói — hàm không dùng thậm chí **không được xuất ra file** ngay cả khi tắt minifier!

Để phép màu này hoạt động trơn tru, dự án phải hội đủ **4 điều kiện cốt lõi**:
1. **Dùng cú pháp tĩnh ES Modules (`import` / `export`)**: Không để Babel/TS chuyển ngược ESM thành **CommonJS (`require()` / `module.exports`)** mang tính động trước khi đưa cho bundler!
2. **Khai báo `"sideEffects"` trong `package.json`**: Một đoạn mã có **Side Effect (tác dụng phụ)** là mã làm thay đổi trạng thái bên ngoài ngay khi import (VD: polyfill gắn hàm vào `window`, `import './style.css'`, sửa `Array.prototype`). Đặt `"sideEffects": false` để báo mọi module đều tinh khiết (hoặc `"sideEffects": ["*.css", "*.scss"]` nếu có import CSS để không bị xóa nhầm CSS!).
3. **Build ở chế độ `production` mode.**
4. **Hỗ trợ chú thích `/*#__PURE__*/`** cho lời gọi hàm top-level tinh khiết để minifier biết có thể bỏ an toàn nếu kết quả không được dùng.

<QuickCheck id="ch2_l3" />

### Ví dụ code thực chiến & 3 cạm bẫy kinh điển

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

```javascript
// TỆ: `lodash` bản gốc dùng CommonJS → kéo theo TOÀN BỘ ~70KB chưa nén (~24KB gzip)!
import { debounce } from 'lodash';

// TỐT: Dùng `lodash-es` (chuẩn ESM) hoặc import trực tiếp từng hàm
import { debounce } from 'lodash-es';
// hoặc
import debounce from 'lodash/debounce';
```

**3 lỗi phá hỏng Tree Shaking hay gặp nhất:**
- **Lỗi 1 — Barrel File (`index.js` re-export cả kho) thiếu `sideEffects: false`:** Import `{ Button } from './components'` dễ kéo theo hàng chục component khác nếu bundler sợ file kia có side effect.
- **Lỗi 2 — Export một Object khổng lồ bằng `export default { fnA, fnB, fnC }`:** Bundler không dám tách lẻ thuộc tính của một object động (`obj[key]`), nên giữ lại nguyên cả object. Hãy dùng **Named Exports** (`export function fnA() {}`).
- **Lỗi 3 — Babel cấu hình mặc định chuyển ESM sang CommonJS:** Phải đặt `modules: false` trong `@babel/preset-env`.

::: details Góc nhìn thực tế: 4 "góc khuất" khiến Tree Shaking thất bại dù đã dùng ESM
1. **Lời gọi hàm top-level thiếu `/*#__PURE__*/`:** Ví dụ `export const Comp = withTheme(Base)` — bundler không thể chứng minh `withTheme()` vô hại nên sẽ giữ lại trừ khi thư viện gắn chú thích `/*#__PURE__*/` (hoặc `/*@__PURE__*/`).
2. **Method bên trong `class`:** Nếu một `class` được sử dụng, các method không dùng bên trong nó thường **không** bị tree-shake (ưu tiên tách hàm độc lập thay vì gom vào 1 class tiện ích lớn).
3. **CommonJS hiện đại:** Webpack 5 có thể tree-shake hạn chế một số mẫu CJS tĩnh (`exports.fn = ...`), nhưng vẫn kém xa ESM về độ tin cậy.
4. **Barrel file & tốc độ Dev/Build:** Dù đã khai báo `"sideEffects": false`, file `index.js` re-export hàng trăm icon/component vẫn buộc bundler phải mở và phân tích toàn bộ đồ thị module, làm chậm rõ rệt dev server và thời gian build.
:::

::: tip Cắt sạch ~70KB thừa bằng ESM & Named Exports
Thư viện `lodash` bản gốc phát hành dưới dạng **CommonJS**, nên `import { debounce } from 'lodash'` không phân tích tĩnh nổi và kéo theo toàn bộ `70KB`. Đổi sang `lodash-es` (ESM) hoặc `import debounce from 'lodash/debounce'`, đồng thời chuyển `utils/index.js` từ `export default { ... }` sang **Named Exports** kèm `"sideEffects": false` là cắt sạch mã chết ngay lúc build.
:::

### Thực hành kiểm chứng Tree Shaking trong thư mục `dist/`
Dưới đây là kết quả build thực tế khi xuất `usedFn()` và `unusedFn()` (chứa chuỗi đánh dấu `"SHOULD_BE_REMOVED_BY_TREE_SHAKING"`), nhưng `main.js` chỉ import `usedFn`:

```text [❌ Dùng export default { usedFn, unusedFn }]
$ npm run build && grep -rn "SHOULD_BE_REMOVED_BY_TREE_SHAKING" dist/
dist/assets/index-7c21d.js:1: ...const o="SHOULD_BE_REMOVED_BY_TREE_SHAKING"...  ← Bị giữ lại!
```

```text [✅ Dùng Named Exports (export function usedFn / unusedFn)]
$ npm run build && grep -rn "SHOULD_BE_REMOVED_BY_TREE_SHAKING" dist/
(0 kết quả — bundler đã xóa sạch unusedFn() khỏi bundle!)
```

::: details Muốn tự làm lại trên terminal để đối chiếu?
1. Trong `perf-lab/src/utils.js`, viết 2 hàm `usedFn()` và `unusedFn()` (bên trong có chuỗi `"SHOULD_BE_REMOVED_BY_TREE_SHAKING"`).
2. Chỉ import `usedFn` vào `main.js`, chạy `npm run build` và tìm chuỗi kia trong thư mục `dist/` để xác nhận đã biến mất.
3. Đổi sang `export default { usedFn, unusedFn }` rồi build lại để thấy chuỗi đó bị giữ lại trong bundle.
:::

*Code Splitting và Tree Shaking đã lọc sạch mã thừa, nhưng phần code bắt buộc phải gửi vẫn còn đầy khoảng trắng, tên biến dài và chưa nén HTTP. Liệu cứ bật mức nén cao nhất lên server có phải lúc nào cũng tốt? Ta sẽ kiểm chứng ở Bài 2.4.*

### Tài liệu tham khảo
- [Tree Shaking | webpack](https://webpack.js.org/guides/tree-shaking/)
- [Features & Production Bundling | Vite](https://vite.dev/guide/features)
