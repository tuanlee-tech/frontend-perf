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

::: details Giải thích nhanh: Scope-hoisting & Live-code inclusion là gì?
- **Scope-hoisting (Gộp phạm vi):** Thay vì bọc mỗi file thành một hàm riêng rồi gọi qua lại giữa các module (tốn thêm mã bọc thừa), Rollup/Vite **trải phẳng các file dùng chung vào một phạm vi (scope)** (tự động đổi tên biến nếu trùng). Kết quả là bundle ít mã thừa hơn và chạy gọn hơn.
- **Live-code inclusion (Chỉ nhặt phần đang "sống"):** Thay vì gom hết mọi thứ rồi mới đi "xóa code chết" ở bước sau, Rollup/Vite bắt đầu từ file gốc (`main.js`), lần theo các `import` thực sự được dùng và **chỉ nhặt đúng những hàm/biến có chạy tới** để đưa vào file output. Code thừa không bao giờ được viết ra bundle ngay từ đầu.
:::

::: code-group
```javascript [Code gốc]
// math.js
export function add(a, b) { return a + b; }
export function unusedMultiply(a, b) { return a * b; }

// main.js
import { add } from './math.js';
console.log(add(2, 3));
```

```javascript [Output Webpack (tắt Minifier)]
// Chưa chạy pha Sweep nên code thừa vẫn nằm lại, mỗi file bị bọc trong 1 hàm riêng
const __webpack_modules__ = {
  './math.js': (module, exports) => {
    /* unused harmony export unusedMultiply */ // <-- Pha Mark mới chỉ đánh dấu!
    function add(a, b) { return a + b; }
    function unusedMultiply(a, b) { return a * b; } // <-- Chờ Terser xóa ở prod
    exports.add = add;
  },
  './main.js': () => {
    const math = __webpack_require__('./math.js');
    console.log(math.add(2, 3));
  }
};
```

```javascript [Output Rollup / Vite (tắt Minifier)]
// 1. Scope-hoisting: gộp phẳng vào 1 scope, không có hàm bọc __webpack_modules__
// 2. Live-code inclusion: chỉ nhặt `add`, hàm `unusedMultiply` KHÔNG HỀ TỒN TẠI
function add(a, b) { return a + b; }
console.log(add(2, 3));
```
:::

```mermaid
flowchart LR
  SRC["ESM Source (AST)"] --> WP["Webpack: Pha Mark (Đánh dấu export thừa)"]
  WP --> WP_DEV["Dev: Vẫn giữ code thừa trong bundle"]
  WP_DEV --> WP_PROD["Prod: Pha Sweep (Terser xóa xác code)"]

  SRC --> RL["Rollup / Vite: Scope-hoisting & Live-code"]
  RL --> RL_OUT["Bundle sạch ngay (Không cần chờ Minifier)"]
```

| Tiêu chí Trade-off | Webpack (Mark → Sweep) | Rollup / Rolldown (Vite) |
| :--- | :--- | :--- |
| **Lúc tắt Minifier (Dev)** | Vẫn còn code thừa trong bundle | Đã loại bỏ hàm không dùng ngay từ đầu |
| **Gộp phạm vi (Scope)** | Bọc từng module trong hàm riêng (dễ HMR, debug từng file) | Gộp chung scope phẳng hơn, giảm mã bọc thừa |
| **Tương thích dự án cũ** | Dễ "chịu" hệ sinh thái pha trộn CommonJS/ESM cũ | Tối ưu nhất khi code và thư viện dùng chuẩn ESM |

Để phép màu này hoạt động trơn tru, dự án phải hội đủ **4 điều kiện cốt lõi**:
1. **Dùng cú pháp tĩnh ES Modules (`import` / `export`)**: Không để Babel/TS chuyển ngược ESM thành **CommonJS (`require()` / `module.exports`)** mang tính động trước khi đưa cho bundler!
2. **Khai báo `"sideEffects"` trong `package.json`**: Một đoạn mã có **Side Effect (tác dụng phụ)** là mã làm thay đổi trạng thái bên ngoài ngay khi import (VD: polyfill gắn hàm vào `window`, `import './style.css'`, sửa `Array.prototype`). Đặt `"sideEffects": false` để báo mọi module đều tinh khiết (hoặc `"sideEffects": ["*.css", "*.scss"]` nếu có import CSS để không bị xóa nhầm CSS!).

   ```javascript
   // Trong main.js — không hề lấy biến/hàm nào từ 2 dòng import này:
   import './button.css';   // Tự áp dụng CSS lên trang (có Side Effect!)
   import './analytics.js'; // Nếu bên trong tự chạy window.initTracker = true -> có Side Effect!
   ```
   Vì không thấy bạn gọi hàm nào từ các dòng `import` trên, bundler sẽ phân vân không dám xóa vì sợ làm hỏng giao diện hoặc mất tính năng. Khai báo `"sideEffects": ["*.css", "*.scss"]` trong `package.json` giống như "giấy cam kết": mọi file JS không dùng `export` đều xóa được, **riêng `.css`/`.scss` thì bắt buộc giữ lại**.
3. **Build ở chế độ `production` mode.**
4. **Hỗ trợ chú thích `/*#__PURE__*/`** cho lời gọi hàm top-level tinh khiết để minifier biết có thể bỏ an toàn nếu kết quả không được dùng.

   ```javascript
   const FancyButton = /*#__PURE__*/ createButton({ color: 'blue' });
   ```
   Nếu thiếu `/*#__PURE__*/`, dù không có ai dùng biến `FancyButton`, minifier vẫn không dám xóa dòng trên vì thấy có **lời gọi hàm `createButton(...)`** — nó sợ bên trong hàm lén làm việc gì đó bên ngoài (như ghi log, sửa `window`...). Nhãn `/*#__PURE__*/` báo cho minifier biết hàm này **tinh khiết**, có thể xóa sạch cả dòng nếu `FancyButton` không được dùng. *(Thường bạn không cần tự gõ tay chú thích này — các thư viện UI và trình biên dịch như Babel/TypeScript/JSX tự chèn vào code đầu ra để Tree Shaking dọn được các component không dùng.)*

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

  ```javascript
  // components/index.js (Barrel File gom cả kho)
  export { Button } from './Button';
  export { HeavyChart } from './HeavyChart';       // <-- Không dùng tới
  export { RichTextEditor } from './RichTextEditor'; // <-- Không dùng tới

  // App.js
  import { Button } from './components';
  ```
  Khi mở `components/index.js`, bundler thấy nó nối sang cả `HeavyChart` và `RichTextEditor`. Nếu `package.json` thiếu `"sideEffects": false`, bundler không dám chắc các file kia có chạy ngầm gì lúc import không nên giữ lại luôn. Khắc phục bằng cách thêm `"sideEffects": false` (hoặc `["*.css", "*.scss"]`), hoặc import thẳng `import { Button } from './components/Button'`.
- **Lỗi 2 — Export một Object khổng lồ bằng `export default { fnA, fnB, fnC }`:** Bundler không dám tách lẻ thuộc tính của một object động (`obj[key]`), nên giữ lại nguyên cả object. Hãy dùng **Named Exports** (`export function fnA() {}`).
- **Lỗi 3 — Babel cấu hình mặc định chuyển ESM sang CommonJS:** Phải đặt `modules: false` trong `@babel/preset-env`.

  ```json
  // babel.config.json
  {
    "presets": [
      // ❌ Mặc định (hoặc "modules": "commonjs"): biến import/export thành require() → hỏng Tree Shaking
      // ✅ Giữ nguyên ESM để Webpack/Rollup tự phân tích và loại bỏ code thừa
      ["@babel/preset-env", { "modules": false }]
    ]
  }
  ```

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
Để kiểm tra xem bundler có thực sự xóa code thừa không, ta tạo file `utils.js` với 2 hàm `usedFn()` và `unusedFn()` (đặt chuỗi đánh dấu `"SHOULD_BE_REMOVED_BY_TREE_SHAKING"` bên trong `unusedFn`), chỉ import `usedFn()` ở `main.js`:

::: code-group
```javascript [❌ Cách viết lỗi (export default)]
// utils.js
function usedFn() { return 'Đang được dùng'; }
function unusedFn() { return 'SHOULD_BE_REMOVED_BY_TREE_SHAKING'; }

export default { usedFn, unusedFn }; // <-- Gom vào 1 object

// main.js
import utils from './utils.js';
console.log(utils.usedFn());
```

```javascript [✅ Cách viết đúng (Named Exports)]
// utils.js
export function usedFn() { return 'Đang được dùng'; }
export function unusedFn() { return 'SHOULD_BE_REMOVED_BY_TREE_SHAKING'; }

// main.js
import { usedFn } from './utils.js'; // <-- Chỉ import hàm cần dùng
console.log(usedFn());
```
:::

Sau đó chạy `npm run build` và dùng lệnh `grep -rn` *(tìm xuyên mọi thư mục con `-r` và in kèm số dòng `-n`)* để rà xem chuỗi đánh dấu còn sót trong `dist/` không:

::: code-group
```bash [❌ Dùng export default { usedFn, unusedFn }]
$ npm run build && grep -rn "SHOULD_BE_REMOVED_BY_TREE_SHAKING" dist/
dist/assets/index-7c21d.js:1: ...const o="SHOULD_BE_REMOVED_BY_TREE_SHAKING"...  # ← Vẫn còn trong bundle!
```

```bash [✅ Dùng Named Exports (export function ...)]
$ npm run build && grep -rn "SHOULD_BE_REMOVED_BY_TREE_SHAKING" dist/
# (Không in ra kết quả nào — bundler đã xóa sạch unusedFn() khỏi bundle!)
```
:::

::: details Muốn tự làm lại để đối chiếu? (Kèm cách làm trên Windows)
1. Trong `perf-lab/src/utils.js`, viết 2 hàm `usedFn()` và `unusedFn()` (bên trong `unusedFn` chứa chuỗi `"SHOULD_BE_REMOVED_BY_TREE_SHAKING"`).
2. Chỉ import `usedFn` vào `main.js`, chạy `npm run build`, rồi dùng `grep -rn "SHOULD_BE_REMOVED_BY_TREE_SHAKING" dist/` (hoặc mở **Git Bash** / bấm `Ctrl + Shift + F` trong VS Code tìm trong thư mục `dist/` nếu dùng Windows) để xác nhận chuỗi đã biến mất.
3. Đổi sang `export default { usedFn, unusedFn }` rồi build lại để thấy chuỗi đó bị giữ lại trong `dist/assets/`.
:::

*Code Splitting và Tree Shaking đã lọc sạch mã thừa, nhưng phần code bắt buộc phải gửi vẫn còn đầy khoảng trắng, tên biến dài và chưa nén HTTP. Liệu cứ bật mức nén cao nhất lên server có phải lúc nào cũng tốt? Ta sẽ kiểm chứng ở Bài 2.4.*

### Tài liệu tham khảo
- [Tree Shaking | webpack](https://webpack.js.org/guides/tree-shaking/)
- [Features & Production Bundling | Vite](https://vite.dev/guide/features)
