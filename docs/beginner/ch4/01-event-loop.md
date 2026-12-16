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

::: warning "Đã bật `spinner.style.display = 'block'` rồi mà bấm nút vẫn không thấy xoay?"
Trên trang giỏ hàng, khi khách bấm nút "Áp dụng mã giảm giá" (chạy lọc 30.000 mã trong ~800ms), lập trình viên đã cẩn thận bật `spinner.style.display = 'block'` ngay dòng đầu tiên của `click` listener. Thế nhưng thực tế khi bấm, màn hình đứng im suốt 800ms rồi spinner mới nháy lên đúng lúc xong việc. Một đồng nghiệp khác thử dùng `Promise.resolve().then(...)` để "chạy bất đồng bộ cho đỡ đơ", kết quả tab Chrome lại treo cứng luôn.

*Vì sao sửa DOM xong vẫn chưa hiện ra màn hình ngay, và `Promise` tại sao vẫn khóa cứng giao diện?*
:::

### Bản đồ Phòng máy Trình duyệt & Nhịp quay của Event Loop

<EventLoopDiagram />

Mọi câu trả lời cho các ca "đơ giao diện" đều nằm ở **Event Loop** trên **Main Thread** (luồng chạy JS, parse HTML, tính Style/Layout, ghi Paint và bắt sự kiện click/scroll — [web.dev](https://web.dev/articles/optimize-long-tasks)):
- **Call Stack:** Ngăn xếp LIFO chứa các hàm đang chạy. JavaScript tuân thủ luật thép **Run-to-completion**: hễ một task đã vào Call Stack, nó **chạy một mạch cho tới khi stack rỗng** rồi trình duyệt mới được làm việc khác hay vẽ khung hình mới ([MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)).
- **Task (Macrotask) Queue:** Chứa các tác vụ độc lập như `setTimeout`, `setInterval`, sự kiện người dùng (`click`, `input`), sự kiện I/O (`XMLHttpRequest` `onload`; lưu ý callback `.then()` của `fetch()` chạy ở Microtask Queue), parse HTML.
- **Microtask Queue:** Hàng đợi ưu tiên cao hơn, chứa `Promise.then/catch/finally`, `queueMicrotask()`, `MutationObserver` và phần code sau `await`.

Dựa trên bài thuyết trình kinh điển *"In The Loop"* của Jake Archibald ([JSConf.Asia](https://www.youtube.com/watch?v=cCOL7MC4Pl0)) và chuẩn WHATWG HTML, mỗi vòng quay Event Loop chạy theo đúng nhịp:
1. **Lấy ĐÚNG 1 Task (Macrotask)** và chạy sạch Call Stack (Run-to-completion).
2. **Xả SẠCH (Drain) toàn bộ Microtask Queue.** *(Cảnh báo chết người: Nếu Microtask này đẻ thêm Microtask mới, Event Loop cứ chạy mãi cho sạch Microtask trước khi chịu sang bước vẽ! Một hàm đệ quy `Promise.resolve().then(loop)` sẽ treo cứng tab!)*
3. **Kiểm tra đã đến nhịp vẽ khung hình (vsync — ~16.67ms ở 60Hz, ~8.33ms ở 120Hz) chưa:** Nếu đến nhịp và giao diện có thay đổi → chạy **`requestAnimationFrame` (rAF)** → **Style → Layout → Paint → Composite**.
4. Quay lại Bước 1!

<QuickCheck id="ch4_l1" />

### Khi nào Spinner mới kịp vẽ & Ví dụ thứ tự thực thi

Hãy tưởng tượng một hàm `click` tốn **400ms** trên Call Stack: ở mili-giây thứ 50 user bấm nút "Đóng", ở mili-giây `16.67` trình duyệt muốn vẽ hiệu ứng hover. Nhưng vì **Run-to-completion**, trình duyệt bất lực không thể vẽ cũng không thể nhận cú click mới cho tới hết 400ms → giao diện đứng hình (**INP > 400ms**).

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

**Sửa lỗi Spinner không kịp hiện trước tác vụ nặng:**

<ConceptFigure src="/images/concepts/spinner-blocked-event-loop.jpg" alt="So sánh Spinner bị nuốt khi chạy while đồng bộ vs hiện ngay ở 16ms nhờ await nextPaint()" caption="Vòng lặp đồng bộ 800ms khóa bước Paint khiến Spinner không bao giờ kịp hiện ra (trái); nhường 1 nhịp Event Loop giúp Spinner vẽ ngay ở 16ms (phải)." />

Một khung hình (*frame*) diễn ra theo đúng thứ tự này:

**`rAF` → `Style / Layout / Paint` (vẽ lên màn hình) → `Macrotask tiếp theo (setTimeout)`**

```javascript
// SAI: Spinner KHÔNG BAO GIỜ kịp hiện lên trước khi heavySyncWork(1000) chạy!
button.addEventListener('click', () => {
  spinner.style.display = 'block'; // Chỉ mới đổi DOM, CHƯA tới bước Render!
  heavySyncWork(1000);             // Khóa Main Thread 1 giây -> 1 giây sau spinner mới hiện!
});

// ĐÚNG: Trì hoãn `resolve` sang ngay SAU khi trình duyệt vẽ xong spinner
function nextPaint() {
  return new Promise(resolve => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
    // 1. rAF chạy ngay TRƯỚC bước vẽ (Paint)
    // 2. Đặt setTimeout(..., 0) để đẩy `resolve` sang lượt SAU khi Paint xong
    //    để Browser có cơ hội vẽ spinner trước khi đi vào `heavySyncWork` và tốn 1 giây để xử lí nó 
  });
}

button.addEventListener('click', async () => {
  spinner.style.display = 'block';
  await nextPaint();               // Tạm dừng ở đây cho tới khi resolve xong `nextPaint` spinner đã hiện lên màn hình
  heavySyncWork(1000);             // (Lý tưởng hơn: chia nhỏ việc này ở Bài 4.2!)
});
```



::: details Góc nhìn thực tế: Multi-Queue Scheduler, nhịp Vsync 120Hz & cạm bẫy nextPaint()
- **Không chỉ có 1 hàng đợi FIFO:** Theo chuẩn WHATWG HTML, trình duyệt có **nhiều Task Queue phân loại theo nguồn tác vụ (Task Source)** như User Interaction, Network, Timers, DOM. Bộ lập lịch trong Chrome (Blink Scheduler) chủ động ưu tiên sự kiện `click`/`keydown` trước `setTimeout` để giữ UI mượt (trong chuẩn gọi là *Task*, còn "Macrotask" là tên gọi cộng đồng).
- **Render Step KHÔNG chạy ở mọi vòng lặp:** Trình duyệt chỉ vẽ khi đến **nhịp làm tươi màn hình (vsync)** — ~16.67ms ở 60Hz, ~8.33ms ở 120Hz — và bỏ qua hẳn nếu tab đang ẩn hoặc không có thay đổi hình ảnh. Bước *Composite* cuối cùng chạy trên **Compositor Thread / GPU**, tách khỏi Main Thread.
- **Cạm bẫy của `nextPaint()` (`rAF + setTimeout(0)`):** Dùng `rAF + setTimeout(0)` giúp code chạy tiếp ngay sau lần Paint đầu tiên (nhanh hơn *Double-rAF* vốn đợi trôi thêm 1 khung hình). Tuy nhiên, hãy lưu ý 2 điểm: (1) `setTimeout(0)` lồng ≥ 5 cấp bị ép trễ tối thiểu **4ms**, (2) khi người dùng chuyển sang tab nền, `rAF` bị **tạm dừng hoàn toàn** khiến `await nextPaint()` có thể treo vô hạn nếu không kiểm tra `document.visibilityState === 'hidden'` hoặc đặt timeout dự phòng.
:::

- **Lỗi hay gặp:** Nghĩ `Promise` / `async-await` là "đa luồng" (thực ra vẫn chạy 100% trên Main Thread); hoặc dùng `setInterval(animate, 16)` thay cho `requestAnimationFrame` khiến lệch nhịp vsync và chạy ngầm tốn pin lúc tab ẩn.

::: tip Vì sao Spinner đứng hình 800ms và `Promise` lại làm treo tab?
Gắn `spinner.style.display = 'block'` mới chỉ sửa DOM trong Call Stack hiện tại; hàm lọc `800ms` chạy ngay sau đó giữ chặt Main Thread theo luật **Run-to-completion** nên Event Loop không tới được bước Render để vẽ spinner. Nhường một nhịp bằng `await nextPaint()` giúp spinner hiện ra tức thì — còn đệ quy `Promise.resolve().then(...)` đã vắt kiệt Event Loop bằng Microtask khiến bước vẽ bị khóa vĩnh viễn.
:::

### Thực hành soi hiện tượng Spinner bị nuốt trong `perf-lab`
Bản ghi Performance Tab dưới đây đối chiếu trực tiếp hai phiên bản: khi chạy ngay vòng lặp `while` 800ms sau `spinner.style.display = 'block'`, bước **Paint** bị kẹt tới **830ms**; khi nhường 1 nhịp qua `await nextPaint()`, **Spinner hiện ra ngay ở `16ms`**:

<DevToolsSim preset="lab-ch4-l1" />

::: details Muốn tự làm lại trên DevTools thật để đối chiếu?
1. Chạy đoạn code `spinner.style.display = 'block'` kèm vòng lặp bận `while (performance.now() - start < 800) {}` trong `perf-lab`.
2. Bấm nút ở phiên bản đồng bộ và phiên bản có `await nextPaint()`.
3. Ghi **Performance Tab** để so sánh thời điểm bước **Paint** của Spinner giữa 2 phiên bản.
:::

*`nextPaint()` mới chỉ giúp spinner kịp hiện trước khi đứng hình — chứ lúc hàm `800ms` chạy thì trang vẫn đơ không bấm hủy được. Bài 4.2 sẽ chỉ cách chia nhỏ tác vụ hoặc đẩy việc nặng sang luồng nền để giao diện luôn mượt dưới 50ms.*

### Tài liệu tham khảo
- [JavaScript execution model | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)
- [Using promises | MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
- [Jake Archibald: "In The Loop" (JSConf.Asia) | YouTube](https://www.youtube.com/watch?v=cCOL7MC4Pl0)
