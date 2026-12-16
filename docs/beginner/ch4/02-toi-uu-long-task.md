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

::: warning Gõ vào ô tìm kiếm 50.000 sản phẩm nhưng chữ nhảy ra chậm nửa giây
Ở trang danh mục 50.000 sản phẩm, mỗi lần người dùng gõ một chữ vào ô Search, giao diện khựng đứng ~`450ms` mới hiện ký tự đó lên màn hình (`INP > 450ms`). Một lập trình viên thử chia nhỏ vòng lặp bằng `setTimeout(..., 0)` sau từng phần tử, thế nhưng hàm xử lý lại bị script quảng cáo chen ngang làm chậm gấp đôi.

*Vì sao "yield mỗi phần tử" và `setTimeout(fn, 0)` đều có điểm yếu — và `scheduler.yield()` cùng ngưỡng `40ms` giải quyết bài toán này thế nào?*
:::

### Nhìn Long Task bị bẻ nhỏ trên DevTools Simulator

Bất kỳ tác vụ nào chiếm Main Thread **vượt quá 50ms** đều là một **Long Task** ([web.dev - Optimize long tasks](https://web.dev/articles/optimize-long-tasks)). Hãy bấm **`▶ Xem hoạt họa`** để xem một khối đỏ `450ms` khóa cứng Input bị tách nhỏ ra để cú click của người dùng lọt qua êm ru thế nào:

<DevToolsSim preset="ch4-long-task" />

Theo [web.dev - Optimize long tasks](https://web.dev/articles/optimize-long-tasks) và [Understanding INP](https://web.dev/codelabs/understanding-inp):
- **Vì sao `setTimeout(fn, 0)` có nhược điểm?** Khi bạn nhường luồng bằng `setTimeout(..., 0)`, phần việc còn lại bị đá xuống **tận cuối Task Queue**. Nếu các script bên thứ 3 (ads, tracking) cũng đang xếp hàng, code của bạn bị kẹt sau tất cả chúng.
- **Tại sao `scheduler.yield()` vượt trội?** `await scheduler.yield()` trả quyền về Event Loop để trình duyệt xử lý **input khẩn cấp của user và render khung hình mới**, rồi xếp phần việc còn lại của bạn ở mức **ưu tiên tiếp tục (prioritized continuation)** — chạy trước các macrotask thông thường khác! *(Lưu ý: `scheduler.yield()` đã có trên Chrome/Edge 129+ và Firefox 142+, **Safari chưa hỗ trợ** nên luôn phải viết fallback `setTimeout`).*
- **Chiến lược Deadline-based Yielding (~35–40ms):** Nếu yield sau *mỗi* vòng lặp `0.05ms` cho 10.000 phần tử, chi phí chuyển ngữ cảnh còn nặng hơn cả vòng lặp! Cách chuẩn là kiểm tra `performance.now()` và chỉ yield khi đã chạy đủ **~40ms** (chừa 10ms đệm an toàn dưới ngưỡng 50ms).

<ConceptFigure src="/images/concepts/inp-anatomy-webdev.svg" alt="Cấu trúc 3 pha của một tương tác INP trên Main Thread" caption="Giải phẫu 1 tương tác INP: Input Delay (chờ Long Task chạy xong) + Processing Duration (chạy event handler) + Presentation Delay (Layout & Paint khung hình tiếp theo)." source-label="web.dev (CC BY 4.0)" source-url="https://web.dev/articles/inp" />

<QuickCheck id="ch4_l2" />

### Bộ 3 Mẫu Code Giải phóng Main Thread Chuẩn Production

**1. Hàm `yieldToMain()` đa trình duyệt + gom lô theo ngưỡng an toàn 40ms:**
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

**2. Web Worker cho tính toán thuần CPU (lọc/sắp xếp 100.000 dòng, parse CSV) — [MDN](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript):**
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

**3. Debounce cho ô tìm kiếm (tránh chạy lọc liên tục ở từng phím bấm):**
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

### Bảng chọn vũ khí & Lỗi cần tránh

| Kỹ thuật | Khi nào nên dùng? | Ưu điểm | Hạn chế |
| :--- | :--- | :--- | :--- |
| **`scheduler.yield()` + Deadline 40ms** | Khởi tạo app, vòng lặp vừa xử lý vừa chạm DOM | Giữ `async/await` sạch, ưu tiên continuation | Chưa hỗ trợ trên Safari (cần fallback) |
| **`setTimeout(..., 0)`** | Fallback cho trình duyệt chưa hỗ trợ `scheduler.yield()` | Hỗ trợ 100% trình duyệt | Bị xếp cuối Task Queue, dễ bị script khác chen ngang |
| **Debounce / Throttle** | Sự kiện bắn liên tục (`input`, `scroll`, `resize`, rage clicks) | Cắt số lần chạy hàm nặng | Có độ trễ chủ động (VD 150–300ms) |
| **Web Workers** | Lọc/tính toán dữ liệu khổng lồ, mã hóa, parse JSON/CSV | Giải phóng **100%** Main Thread | Không chạm trực tiếp được DOM; tốn chi phí `postMessage` |

- **Lỗi cấm kỵ:** Dùng `Promise.resolve().then(...)` để chia nhỏ Long Task → **vô tác dụng** vì Microtask xả hết trong cùng task! Và theo khuyến nghị mới nhất của web.dev, hãy dùng `scheduler.yield()` kèm fallback thay vì `isInputPending()` phức tạp.

::: details Góc nhìn thực tế: 4ms Clamping, Transferable Objects & LoAF API
- **4ms Clamping ở `setTimeout(0)` (và cách `MessageChannel` né nó):**
  Trên trình duyệt chưa có `scheduler.yield()` (như Safari), nếu bạn chia việc nặng thành **100 mảnh** và dùng `setTimeout(resolve, 0)` để nghỉ giữa mỗi mảnh:
  - **4 mảnh đầu:** `setTimeout(0)` chạy gần như ngay lập tức (~`0ms`).
  - **Từ mảnh thứ 5 trở đi:** trình duyệt tự động **phạt chờ tối thiểu `4ms` mỗi mảnh** (gọi là *4ms Clamping* — luật chống code lặp vô hạn đốt CPU).
  - → 95 mảnh còn lại bị mất oan `95 × 4ms = 380ms` chỉ để ngồi chờ đồng hồ!

  Để né luật phạt `4ms` này, các thư viện (như React) dùng **`MessageChannel`** — tạo 1 kênh nhắn tin nội bộ (`port1` ↔ `port2`):
  1. Khi gọi `port2.postMessage(null)`, trình duyệt **không** chạy `port1.onmessage` ngay lập tức, mà **xếp nó vào hàng đợi Macrotask** (lượt sau) rồi thoát hàm hiện tại ra ngay.
  2. Nhờ Main Thread vừa được trống ra, trình duyệt tranh thủ **vẽ lại UI hoặc nhận cú click** của người dùng.
  3. Ngay sau đó (~`0ms`), Event Loop lấy `port1.onmessage` ra chạy (`resolve()`) để làm tiếp mảnh tiếp theo — vì không phải đồng hồ `setTimeout`, nó **không bao giờ bị phạt chờ `4ms`**:

  ```javascript
  const channel = new MessageChannel();

  function yieldFast() {
    return new Promise((resolve) => {
      channel.port1.onmessage = () => resolve(); // 3. Chạy tiếp ở lượt sau (~0ms)
      channel.port2.postMessage(null);           // 1. Đẩy sang hàng đợi Macrotask
    });
  }

  // Ứng dụng thực tế: chia nhỏ vòng lặp 10.000 phần tử
  async function processItems(items) {
    for (let i = 0; i < items.length; i++) {
      heavyCompute(items[i]);
      // Cứ xong 100 phần tử thì nhường Main Thread 1 nhịp (~0ms, không bị kẹt 4ms)
      if (i % 100 === 0) await yieldFast();
    }
  }
  ```
- **Web Worker & Transferable Objects:** Mặc định `worker.postMessage(buffer)` sẽ **copy (nhân bản)** toàn bộ dữ liệu từ Main Thread sang Worker (tốn thời gian copy và tốn gấp đôi RAM). Với dữ liệu nhị phân lớn (`ArrayBuffer`, `ImageBitmap`, `OffscreenCanvas`), truyền thêm `[buffer]` ở tham số thứ 2 để **chuyển thẳng quyền sở hữu tức thì `O(1)`** (giống đưa luôn chìa khóa thay vì xây phòng mới) — không copy, không tốn thêm RAM, nhưng sau đó Main Thread không còn đọc được `buffer` cũ nữa:

  ```javascript
  // Main Thread → gửi sang Worker (O(1))
  const buffer = new ArrayBuffer(50 * 1024 * 1024); // 50 MB
  worker.postMessage(buffer, [buffer]);             // Chuyển quyền sở hữu tức thì O(1)
  console.log(buffer.byteLength);                   // 0 (đã bàn giao hẳn cho Worker)

  // Trong worker.js → xử lý xong, bàn giao ngược về Main Thread
  self.onmessage = (e) => {
    const data = e.data;
    // ... xử lý dữ liệu nặng ...
    self.postMessage(data, [data]);                 // Trả quyền sở hữu lại cho Main Thread
  };
  ```
- **Long Tasks vs. Long Animation Frames (LoAF) API (Khóa Advanced):**
  - **Long Tasks API (cũ):** Chỉ bắt từng task đơn lẻ > `50ms` và thường chỉ báo chung chung (`'self'`), không chỉ rõ hàm nào gây đơ. Nếu có 3 task nhỏ `25ms` chạy liền nhau + `15ms` Layout/Paint = tổng **`90ms` đơ màn hình**, Long Tasks API **bỏ sót hoàn toàn**.
  - **LoAF API (`long-animation-frame`, từ Chrome 123+):** Đo **trọn vẹn cả khung hình** > `50ms` (gồm nhiều task nhỏ cộng dồn + Style/Layout/Paint) và **chỉ đích danh URL script + tên hàm thủ phạm** để điều tra **INP** ngoài Production (RUM):

  ::: code-group
  ```javascript [Long Tasks API (Cũ)]
  // Chỉ bắt từng task đơn lẻ > 50ms; thông tin nguồn gốc rất mờ nhạt
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      console.warn('Long Task:', Math.round(entry.duration), 'ms', {
        name: entry.name, // Thường chỉ hiện 'self' hoặc 'unknown'
        attribution: entry.attribution,
      });
    }
  }).observe({ type: 'longtask', buffered: true });
  ```

  ```javascript [LoAF API (Chrome 123+)]
  // Đo trọn cả khung hình > 50ms & chỉ đích danh file + hàm thủ phạm
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const culprits = entry.scripts.map((s) => ({
        file: s.sourceURL,
        fn: s.sourceFunctionName || '(anonymous)',
        duration: Math.round(s.duration),
      }));

      console.warn('LoAF:', Math.round(entry.duration), 'ms', {
        blockingMs: Math.round(entry.blockingDuration),
        culprits,
      });
    }
  }).observe({ type: 'long-animation-frame', buffered: true });
  ```

  ```javascript [Ứng dụng thực tế (Gửi RUM)]
  // Đặt trong file khởi chạy app (VD: src/main.js hoặc src/utils/rum.js) khi chạy Production
  // Gửi dữ liệu LoAF về server để điều tra hàm nào làm chậm INP của user thật
  if ('PerformanceObserver' in window && PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame')) {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.blockingDuration <= 50 || entry.scripts.length === 0) continue;

        // Lấy script tốn thời gian nhất trong khung hình bị đơ
        const worstScript = entry.scripts.reduce((a, b) => (b.duration > a.duration ? b : a));
        navigator.sendBeacon('/api/rum-loaf', JSON.stringify({
          page: location.pathname,
          frameMs: Math.round(entry.duration),
          blockingMs: Math.round(entry.blockingDuration),
          script: worstScript.sourceURL,
          fn: worstScript.sourceFunctionName || '(anonymous)',
        }));
      }
    }).observe({ type: 'long-animation-frame', buffered: true });
  }
  ```
  
:::

::: tip Giữ ô tìm kiếm mượt dưới 50ms ở mọi mili-giây
Ô Search bị đơ 450ms vì gõ mỗi ký tự lại chạy đồng bộ hàm lọc 50.000 dòng ngay trên Main Thread. Kết hợp **Debounce 200ms** với việc chuyển khâu lọc/sắp xếp sang **Web Worker** (hoặc dùng `yieldToMain()` với `DEADLINE = 40` khi cần chạm DOM) giúp Main Thread luôn rảnh dưới 50ms, kéo INP về mức phản hồi tức thì.
:::

### Bài tập tổng hợp Chương 4 (Đo độ trễ gõ phím khi xử lý 50.000 bản ghi)
Kết quả trên Performance Tab khi bấm nút "Xử lý 50.000 bản ghi" (`600ms`) và gõ vào ô `input` ở mốc `100ms`: bản đồng bộ treo phím **`540ms`**; bản chia lô `~45ms` + `scheduler.yield()` vẽ ký tự ngay sau **`46ms`**:

<DevToolsSim preset="lab-ch4-l2" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
Dựng trang demo có nút "Xử lý 50.000 bản ghi" bên cạnh 1 ô `<input type="text">`:
1. Bấm nút ở bản đồng bộ 600ms rồi gõ chữ ngay để thấy chữ bị treo và soi tam giác đỏ trong **Performance Tab**.
2. Nâng cấp lên `yieldToMain()` (`DEADLINE = 40`) và kiểm chứng ô `input` gõ mượt ngay trong lúc vòng lặp đang chạy.
:::

*Nắm trọn 4 chương từ CRP, Bundle, Delivery đến Event Loop rồi, nhưng trong dự án thật làm sao biết chính xác trang đang tắc ở mạng, ở dung lượng code hay ở Main Thread thay vì đoán mò? Chương 5 sẽ mở hộp đồ nghề Chrome DevTools — bắt đầu từ Network Tab ở Bài 5.1.*

### Tài liệu tham khảo
- [Optimize long tasks | web.dev](https://web.dev/articles/optimize-long-tasks)
- [Understanding Interaction to Next Paint (INP) | web.dev](https://web.dev/codelabs/understanding-inp)
- [JavaScript performance optimization | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript)
