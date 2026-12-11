---
title: "Bài 4.1: Event Loop"
description: "Bài 4.1: Event Loop — Chương 4: Tối ưu JS khi Runtime"
courseId: beginner
lessonId: ch4_l1
chapterTitle: "Chương 4: Tối ưu JS khi Runtime"
badges: ["Event Loop", "INP"]
readingTime: "6 phút"
---

# Bài 4.1: Event Loop

<div class="lesson-badges">
  <Badge type="info" text="Event Loop" /> <Badge type="info" text="INP" /> <Badge type="tip" text="~6 phút đọc" />
</div>

<EventLoopDiagram />

### 1. Giới thiệu và mục tiêu bài học
Rất nhiều lập trình viên dùng `setTimeout`, `Promise`, `async/await` và `requestAnimationFrame` hàng ngày nhưng vẫn bối rối khi giao diện bị khựng dù chỉ xử lý một mảng dữ liệu vài nghìn phần tử, hoặc không hiểu tại sao `setTimeout(fn, 0)` lại chạy sau `Promise.resolve().then(...)`. Câu trả lời nằm hoàn toàn ở **Event Loop** (Vòng lặp sự kiện) của trình duyệt.

::: tip Mục tiêu sau bài học
- Hiểu mô hình thực thi đơn luồng (Single-threaded) trên Main Thread của trình duyệt.
- Phân biệt rõ các thành phần: **Call Stack**, **Heap**, **Web APIs**, **Task Queue (Macrotask)**, **Microtask Queue**, và **Rendering Pipeline** (`requestAnimationFrame` → Style → Layout → Paint).
- Hiểu vì sao một đoạn JS đồng bộ hoặc chuỗi Microtask dài có thể đóng băng hoàn toàn việc vẽ khung hình (60fps = 16.67ms/frame) và phản hồi thao tác người dùng.
:::

### 2. Các khái niệm và thuật ngữ quan trọng
- **Main Thread (Luồng chính):** Luồng trung tâm nơi trình duyệt thực hiện gần như mọi việc liên quan tới người dùng: chạy JavaScript, parse HTML, tính Style/Layout, Paint và xử lý sự kiện (click, scroll, keypress) ([web.dev - Optimize long tasks](https://web.dev/articles/optimize-long-tasks)).
- **Call Stack (Ngăn xếp gọi hàm):** Cấu trúc LIFO lưu các Execution Context (stack frames) của các hàm đang thực thi ([MDN - JavaScript execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)).
- **Run-to-completion:** Nguyên tắc bất di bất dịch của JavaScript: mỗi task khi đã được đẩy vào Call Stack sẽ **chạy đến khi hoàn tất hoàn toàn** (stack rỗng) trước khi trình duyệt có thể xử lý bất kỳ task nào khác hay vẽ lại màn hình ([MDN - JavaScript execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)).
- **Task (Macrotask) Queue:** Hàng đợi chứa các tác vụ độc lập như `setTimeout`, `setInterval`, sự kiện người dùng (`click`, `input`), sự kiện mạng/I/O (VD: `XMLHttpRequest` `onload`; lưu ý callback `.then()` của `fetch()` chạy ở Microtask Queue), parse HTML.
- **Microtask Queue:** Hàng đợi ưu tiên cao hơn Task Queue, chứa callback của `Promise.then/catch/finally`, `queueMicrotask()`, `MutationObserver`, và phần mã sau `await`.
- **Render Steps (Bước vẽ khung hình):** Chuỗi `requestAnimationFrame` → Recalculate Style → Layout → Paint → Composite, thường diễn ra theo tần số quét màn hình (ví dụ mỗi ~16.67ms ở màn hình 60Hz, hoặc ~8.33ms ở 120Hz).

### 3. Giải thích kiến thức từ cơ bản đến chuyên sâu
::: info Nguồn tham khảo
Dựa trên chuẩn HTML Event Loop và bài thuyết trình kinh điển **"In The Loop"** của Jake Archibald ([YouTube - JSConf.Asia](https://www.youtube.com/watch?v=cCOL7MC4Pl0)) cùng [MDN - JavaScript execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model), một vòng quay chuẩn của Event Loop trong trình duyệt diễn ra theo trình tự sau:
:::

1. **Lấy ĐÚNG 1 Task (Macrotask)** từ Task Queue và thực thi nó trên Call Stack cho tới khi Call Stack rỗng (Run-to-completion).
2. **Xả SẠCH (Drain) toàn bộ Microtask Queue:** Thực thi mọi Microtask đang chờ. *Nguy hiểm tiềm ẩn:* Nếu trong lúc chạy Microtask, nó lại sinh thêm Microtask mới, Event Loop sẽ tiếp tục chạy sạch chúng **trước khi** bước sang bước Render! (Một vòng lặp đệ quy `Promise.resolve().then(loop)` sẽ treo cứng tab trình duyệt!).
3. **Kiểm tra xem đã đến nhịp vẽ khung hình (Render opportunity) chưa:**
   - Nếu đến nhịp (thường mỗi 16.67ms trên màn hình 60Hz) và giao diện có thay đổi:
     - Chạy các callback của **`requestAnimationFrame`** (rAF).
     - Chạy **Style → Layout → Paint → Composite** để cập nhật pixel lên màn hình.
4. Quay lại Bước 1 để lấy Task tiếp theo!

::: details Góc nhìn thực tế: Multi-Queue Scheduler, nhịp Vsync 120Hz & cạm bẫy nextPaint()
- **Không chỉ có 1 hàng đợi FIFO:** Theo chuẩn WHATWG HTML, trình duyệt có **nhiều Task Queue phân loại theo nguồn tác vụ (Task Source)** như User Interaction, Network, Timers, DOM. Bộ lập lịch trong Chrome (Blink Scheduler) chủ động ưu tiên sự kiện `click`/`keydown` trước `setTimeout` để giữ UI mượt (trong chuẩn gọi là *Task*, còn "Macrotask" là tên gọi cộng đồng).
- **Render Step KHÔNG chạy ở mọi vòng lặp:** Trình duyệt chỉ vẽ khi đến **nhịp làm tươi màn hình (vsync)** — ~16.67ms ở 60Hz, ~8.33ms ở 120Hz — và bỏ qua hẳn nếu tab đang ẩn hoặc không có thay đổi hình ảnh. Bước *Composite* cuối cùng chạy trên **Compositor Thread / GPU**, tách khỏi Main Thread.
- **Cạm bẫy của `nextPaint()` (`rAF + setTimeout(0)`):** Dùng `rAF + setTimeout(0)` giúp code chạy tiếp ngay sau lần Paint đầu tiên (nhanh hơn *Double-rAF* vốn đợi trôi thêm 1 khung hình). Tuy nhiên, hãy lưu ý 2 điểm: (1) `setTimeout(0)` lồng ≥ 5 cấp bị ép trễ tối thiểu **4ms**, (2) khi người dùng chuyển sang tab nền, `rAF` bị **tạm dừng hoàn toàn** khiến `await nextPaint()` có thể treo vô hạn nếu không kiểm tra `document.visibilityState === 'hidden'` hoặc đặt timeout dự phòng.
:::

### 4. Phân tích bản chất: Tại sao hiểu Event Loop giúp tối ưu hiệu suất?
::: info Phân tích & Tổng hợp chuyên sâu
Hãy tưởng tượng bạn viết một hàm xử lý sự kiện `click` nút "Lọc danh sách" mất **400ms** để chạy trên Call Stack:
- Ở mili-giây thứ 50, người dùng bấm nút "Đóng" hoặc cuộn chuột. Sự kiện đó bị xếp vào Task Queue.
- Ở mili-giây thứ 16.67, trình duyệt muốn chạy Render Step để hiển thị spinner loading hay hiệu ứng hover nút bấm.
- Nhưng vì nguyên tắc **Run-to-completion**, trình duyệt **KHÔNG THỂ** vẽ khung hình mới và **KHÔNG THỂ** xử lý cú click mới cho tới khi hết 400ms! Giao diện bị "đóng băng" 400ms — và người dùng cảm nhận rõ rệt sự giật lag (**INP > 400ms**).
:::

### 5. Ví dụ minh họa cụ thể (Thứ tự thực thi chuẩn)
```javascript
console.log('1. Sync start');

setTimeout(() => {
  console.log('5. Macrotask (setTimeout)');
}, 0);

Promise.resolve().then(() => {
  console.log('3. Microtask (Promise 1)');
}).then(() => {
  console.log('4. Microtask (Promise 2)');
});

requestAnimationFrame(() => {
  console.log('6. Render step (rAF - chạy trước lần paint kế tiếp)');
});

console.log('2. Sync end');
// Kết quả: 1 -> 2 -> 3 -> 4 -> (5 và 6 tùy nhịp vsync, thường 5 hoặc 6)
```

**Ứng dụng thực tế — Tại sao cập nhật DOM xong vẫn không thấy spinner hiện ra trước khi chạy tác vụ nặng?**
```javascript
// SAI: Spinner KHÔNG BAO GIỜ kịp hiện lên trước khi blockFor(1000) chạy!
button.addEventListener('click', () => {
  spinner.style.display = 'block'; // Chỉ mới đổi DOM, CHƯA tới bước Render!
  heavySyncWork(1000);             // Khóa Main Thread 1 giây -> 1 giây sau spinner mới hiện!
});

// ĐÚNG: Nhường Main Thread để trình duyệt vẽ spinner ở khung hình tiếp theo trước khi chạy việc nặng
function nextPaint() {
  return new Promise(resolve => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
  });
}

button.addEventListener('click', async () => {
  spinner.style.display = 'block';
  await nextPaint();               // Đợi trình duyệt hoàn tất Paint spinner lên màn hình
  heavySyncWork(1000);             // (Lý tưởng hơn: chia nhỏ việc này ở Bài 4.2!)
});
```

### 6. Những lỗi thường gặp và Best Practices
- **Lỗi 1:** Nghĩ rằng dùng `Promise` hoặc `async/await` là "chạy đa luồng" nên không chặn giao diện. *Sự thật:* Code trong `Promise` vẫn chạy hoàn toàn trên **Main Thread**; thậm chí đẩy quá nhiều việc nặng vào chuỗi `.then()` (Microtasks) còn chặn bước Render tệ hơn `setTimeout`!
- **Lỗi 2:** Dùng `setInterval(animate, 16)` để làm animation thay vì `requestAnimationFrame` → dễ lệch nhịp làm tươi màn hình (vsync) và vẫn chạy tốn CPU khi tab đang ẩn.
- **Best Practice:** Dùng `requestAnimationFrame` cho cập nhật thị giác đồng bộ khung hình; hiểu rõ vị trí của Render Step để đảm bảo UI luôn kịp phản hồi trước khi chạy logic nền.

### 7. Bài tập thực hành
Chạy đoạn code `spinner.style.display = 'block'` kèm vòng lặp bận `while (performance.now() - start < 800) {}` trong dự án `perf-lab`. Quan sát sự khác biệt trực quan trên màn hình giữa phiên bản đồng bộ và phiên bản có `await nextPaint()`.

### 8. Tài liệu tham khảo
- [JavaScript execution model | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)
- [Using promises | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
- [Jake Archibald: "In The Loop" (JSConf.Asia) | YouTube](https://www.youtube.com/watch?v=cCOL7MC4Pl0)
