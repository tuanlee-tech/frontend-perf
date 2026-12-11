---
title: "Bài 4.2: Tối ưu Long Task"
description: "Bài 4.2: Tối ưu Long Task — Chương 4: Tối ưu JS khi Runtime"
courseId: beginner
lessonId: ch4_l2
chapterTitle: "Chương 4: Tối ưu JS khi Runtime"
badges: ["Long Task", "scheduler.yield", "INP"]
readingTime: "7 phút"
---

# Bài 4.2: Tối ưu Long Task

<div class="lesson-badges">
  <Badge type="info" text="Long Task" /> <Badge type="info" text="scheduler.yield" /> <Badge type="info" text="INP" /> <Badge type="tip" text="~7 phút đọc" />
</div>

### 1. Giới thiệu và mục tiêu bài học
Từ nguyên lý Event Loop ở Bài 4.1, bất kỳ tác vụ nào chiếm giữ Main Thread quá **50 mili-giây (50ms)** đều được trình duyệt đánh dấu là một **Long Task**. Long Task chính là thủ phạm hàng đầu làm hỏng chỉ số **TBT** (lúc tải trang) và **INP** (khi người dùng tương tác).

::: tip Mục tiêu sau bài học
- Hiểu định nghĩa Long Task (> 50ms) và cách nó gây ra độ trễ tương tác (**Input Delay** → tăng INP).
- Làm chủ 4 kỹ thuật xử lý Long Task thực chiến:
  1. **Yielding to Main Thread** với `scheduler.yield()` (kèm fallback `setTimeout` và chiến lược gom lô theo ngưỡng an toàn ~40ms).
  2. **Debounce / Throttle & Hủy tác vụ cũ** (chống rage clicks và gõ phím liên tục).
  3. **Cắt giảm công việc không cần thiết** (bỏ JS thừa, tránh large rendering updates).
  4. **Đẩy tính toán nặng ra khỏi Main Thread** bằng **Web Workers**.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Long Task:** Bất kỳ tác vụ nào trên Main Thread có thời lượng thực thi **vượt quá 50ms** ([web.dev - Optimize long tasks](https://web.dev/articles/optimize-long-tasks)).
- **Yielding to the Main Thread (Nhường luồng chính):** Chủ động tạm dừng hàm đang chạy, trả quyền kiểm soát về cho Event Loop để trình duyệt kịp xử lý sự kiện người dùng (click/gõ phím) và vẽ khung hình mới, sau đó mới tiếp tục phần việc còn lại.
- **`scheduler.yield()`:** API trình duyệt chuyên dụng trả về một `Promise` giải phóng Main Thread và **ưu tiên tiếp tục (prioritized continuation)** phần việc còn lại trước các tác vụ không khẩn cấp khác (như third-party scripts) ([web.dev - Optimize long tasks](https://web.dev/articles/optimize-long-tasks)).
- **Web Worker:** Cơ chế tạo một luồng chạy nền riêng biệt (background thread) để chạy JavaScript tính toán nặng mà không chặn Main Thread (lưu ý: Web Worker không truy cập trực tiếp được DOM, giao tiếp qua `postMessage()` — [MDN - JavaScript performance optimization](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript)).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Theo [web.dev - Optimize long tasks](https://web.dev/articles/optimize-long-tasks) và [web.dev - Understanding INP](https://web.dev/codelabs/understanding-inp):
- **Tại sao `setTimeout(fn, 0)` có hạn chế khi dùng để yield?**
  Khi bạn chia nhỏ task bằng `setTimeout(..., 0)`, phần việc tiếp theo bị đẩy xuống **tận cuối hàng đợi Task Queue**. Nếu lúc đó có hàng loạt script bên thứ 3 (ads, analytics) đang chờ trong hàng đợi, mã của bạn phải xếp hàng chờ sau tất cả chúng.
- **Tại sao `scheduler.yield()` vượt trội?**
  `await scheduler.yield()` cho phép trình duyệt xử lý các thao tác người dùng khẩn cấp (`user-blocking` input/render) trước, nhưng xếp phần việc tiếp theo của bạn ở **độ ưu tiên continuation** — vẫn chạy **trước** các tác vụ thông thường khác (`setTimeout`, script bên thứ 3 chưa phân ưu tiên)! *(Lưu ý tương thích: `scheduler.yield()` đã hỗ trợ trên Chrome/Edge 129+ và Firefox 142+, nhưng **Safari vẫn chưa hỗ trợ** nên bắt buộc phải viết hàm helper có fallback).*
- **Chiến lược Deadline-based Yielding (Tối ưu overhead):**
  Yield sau *mỗi* vòng lặp nhỏ xíu (ví dụ lặp 10.000 phần tử, mỗi phần tử tốn 0.05ms) sẽ tạo ra 10.000 lần ngắt — chi phí chuyển ngữ cảnh (overhead) có thể còn lớn hơn chính công việc cần làm! Cách chuẩn của web.dev là **kiểm tra đồng hồ `performance.now()` và chỉ yield khi đã chạy quá khoảng ~35–40ms** (để giữ khoảng đệm an toàn dưới ngưỡng 50ms của Long Task).
:::

### 4. Ví dụ minh họa cụ thể

<DevToolsSim preset="ch4-long-task" />

**Ví dụ 1 — Hàm `yieldToMain()` chuẩn hỗ trợ đa trình duyệt + gom lô theo ngưỡng an toàn 40ms:**
```javascript
// Hàm helper hỗ trợ scheduler.yield() (kể cả trong Worker) và fallback về setTimeout cho Safari
function yieldToMain() {
  if ('scheduler' in globalThis && 'yield' in globalThis.scheduler) {
    return globalThis.scheduler.yield();
  }
  return new Promise(resolve => {
    setTimeout(resolve, 0);
  });
}

// Xử lý danh sách lớn mà KHÔNG tạo Long Task chặn người dùng
async function processLargeDataset(items) {
  const DEADLINE = 40; // Chọn 35–40ms để giữ khoảng đệm an toàn dưới ngưỡng 50ms của Long Task
  let lastYield = performance.now();

  for (const item of items) {
    doHeavyWorkOnItem(item);

    // Nhường Main Thread trước khi chạm ngưỡng 50ms
    if (performance.now() - lastYield >= DEADLINE) {
      await yieldToMain();
      lastYield = performance.now();
    }
  }
}
```

**Ví dụ 2 — Dùng Web Worker cho tính toán thuần CPU (lọc/sắp xếp 100.000 dòng, parse CSV, xử lý ảnh):**

::: code-group
```javascript [main.js]
const worker = new Worker(new URL('./sort-worker.js', import.meta.url), { type: 'module' });

worker.postMessage({ rows: bigDataArray, query: 'laptop' });
worker.onmessage = (event) => {
  renderFilteredTable(event.data.results); // Chỉ nhận kết quả cuối để cập nhật DOM // [!code highlight]
};
```

```javascript [sort-worker.js]
// Chạy trên luồng nền, KHÔNG BAO GIỜ khóa Main Thread!
self.onmessage = ({ data }) => {
  const results = data.rows
    .filter(row => row.name.toLowerCase().includes(data.query))
    .sort((a, b) => a.price - b.price);
  self.postMessage({ results });
};
```
:::

**Ví dụ 3 — Debounce cho ô tìm kiếm (chống lặp Long Task khi user gõ nhanh):**
```javascript
function debounce(fn, delay = 200) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
}

searchInput.addEventListener('input', debounce((e) => {
  filterProducts(e.target.value);
}, 200));
```

### 5. So sánh các kỹ thuật xử lý Long Task

| Kỹ thuật | Khi nào nên dùng? | Ưu điểm | Hạn chế |
| :--- | :--- | :--- | :--- |
| **`scheduler.yield()` + Deadline 40ms** | Khởi tạo ứng dụng, vòng lặp vừa cần cập nhật DOM từng phần | Giữ nguyên ngữ cảnh `async/await`, tiếp tục ưu tiên cao | Tổng thời gian hoàn tất có thể nhỉnh hơn vài ms do chia nhỏ; chưa có trên Safari |
| **`setTimeout(..., 0)`** | Fallback cho trình duyệt chưa hỗ trợ `scheduler.yield()` | Hỗ trợ 100% mọi trình duyệt | Bị xếp cuối Task Queue, dễ bị script khác chen ngang |
| **Debounce / Throttle** | Sự kiện bắn liên tục (`input`, `scroll`, `resize`, rage clicks) | Giảm số lần gọi hàm nặng xuống 1 lần cuối cùng | Có độ trễ chủ động (VD 150–300ms) |
| **Web Workers** | Xử lý dữ liệu cực lớn, mã hóa, parse JSON/CSV lớn, AI/Wasm | Giải phóng **100%** Main Thread | Không chạm được vào DOM; tốn chi phí copy dữ liệu qua `postMessage` |

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi 1:** Dùng `Promise.resolve().then(...)` để chia nhỏ Long Task → **KHÔNG CÓ TÁC DỤNG!** Vì Microtask vẫn xả sạch hết trong cùng 1 task trước khi trình duyệt kịp Render hay xử lý input.
- **Lỗi 2:** Không dùng `isInputPending()` một cách phức tạp thay vì `scheduler.yield()` — theo khuyến nghị mới nhất của [web.dev - Optimize long tasks](https://web.dev/articles/optimize-long-tasks), hãy ưu tiên `scheduler.yield()` kèm fallback thay vì `isInputPending()`.
- **Best Practice:** Ưu tiên số 1 luôn là **xóa bỏ công việc thừa** (đừng làm việc không cần thiết); ưu tiên số 2 là **chia nhỏ bằng `scheduler.yield()` theo ngưỡng ~40ms** hoặc **chuyển sang Web Worker** nếu là tác vụ CPU nặng độc lập DOM.

::: details Góc nhìn thực tế: 4ms Clamping, Transferable Objects & LoAF API
- **4ms Clamping ở `setTimeout(0)`:** Trên trình duyệt chưa có `scheduler.yield()` (như Safari), khi `setTimeout(resolve, 0)` chạy lồng nhau từ 5 lượt trở lên, trình duyệt ép độ trễ tối thiểu **4ms/lần** theo chuẩn HTML (thư viện tối ưu sâu thường dùng `MessageChannel` để tránh bị clamp 4ms).
- **Web Worker & Transferable Objects:** Ngoài chi phí copy dữ liệu qua `postMessage`, với dữ liệu nhị phân lớn (`ArrayBuffer`, `ImageBitmap`, `OffscreenCanvas`), bạn có thể chuyển quyền sở hữu tức thì O(1) không copy bằng `worker.postMessage(data, [buffer])`.
- **Long Tasks vs. Long Animation Frames (LoAF) API (Khóa Advanced):** Long Tasks API chỉ báo từng task đơn lẻ > 50ms và ít thông tin nguồn gốc. Từ Chrome 123+, **LoAF API** (`long-animation-frame`) đo trọn vẹn cả **khung hình** > 50ms (bao gồm nhiều task nhỏ cộng dồn + Style/Layout/Paint + chỉ đích danh script/hàm thủ phạm) để điều tra **INP** ngoài Production (RUM).
:::

### 7. Bài tập tổng hợp Chương 4
Xây dựng một trang demo có nút bấm "Xử lý 50.000 bản ghi" và một ô `<input type="text">` ngay bên cạnh:
1. Viết phiên bản đồng bộ chạy vòng lặp tốn ~600ms, bấm nút rồi lập tức gõ chữ vào ô `<input>` → ghi nhận hiện tượng đơ chữ và kiểm tra Long Task (tam giác đỏ) trong Performance Tab.
2. Nâng cấp lên phiên bản dùng `yieldToMain()` với `DEADLINE = 40` → bấm nút và gõ chữ lại để thấy ô `<input>` phản hồi mượt mà tức thì.

### 8. Tài liệu tham khảo
- [Optimize long tasks | web.dev](https://web.dev/articles/optimize-long-tasks)
- [Understanding Interaction to Next Paint (INP) | web.dev](https://web.dev/codelabs/understanding-inp)
- [JavaScript performance optimization | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript)
