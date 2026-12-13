---
title: "View Transitions API (SPA & MPA)"
description: "Giải thích cơ chế View Transitions API, demo tương tác chuyển danh sách sản phẩm sang chi tiết, và cách dùng trong SPA lẫn MPA."
deepDive: true
parentTitle: "Bài 1.2: Blocking Resource — Render Blocking"
parentPath: "/beginner/ch1/02-render-blocking"
parentAnchor: "blocking-render-attr"
parentSection: "View Transitions"
readingTime: "4 phút"
prev: false
next: false
---

# View Transitions API: Chuyển cảnh liền mạch giữa hai trạng thái giao diện

<div class="lesson-badges">
  <Badge type="info" text="CSS" />
  <Badge type="info" text="View Transitions" />
  <Badge type="info" text="SPA & MPA" />
  <Badge type="tip" text="~4 phút đọc" />
</div>

View Transitions API giúp trình duyệt chụp trạng thái giao diện cũ, cập nhật giao diện, rồi tự động tạo animation để chuyển sang trạng thái mới — ví dụ ảnh sản phẩm từ thumbnail nhỏ trong card phóng to mượt mà thành ảnh lớn ở trang chi tiết.

*Liên hệ với Bài 1.2:* Khi chuyển trang giữa 2 file HTML khác nhau (MPA), trình duyệt cần trang đích kịp parse xong phần tử chia sẻ (như `#hero`) trước khi chụp "snapshot mới" — đó là lúc `<link rel="expect" href="#hero" blocking="render">` phát huy tác dụng.

## 1. Trình duyệt làm gì khi bắt đầu View Transition?

Thay vì phải tự chụp ảnh hay tự tính tọa độ animation thủ công, bạn chỉ khai báo điểm chuyển tiếp để trình duyệt thực hiện 4 bước:

1. **Snapshot cũ:** Ghi nhận trạng thái hình ảnh của các vùng được đánh dấu trên giao diện hiện tại.
2. **Cập nhật DOM:** Callback thay đổi giao diện (trong SPA), hoặc điều hướng sang document mới (trong MPA).
3. **Snapshot mới:** Nhận diện các phần tử tương ứng ở giao diện mới.
4. **Animate:** Chuyển tiếp mượt mà giữa hai snapshot (vị trí, kích thước, độ mờ), sau đó trả lại giao diện tương tác bình thường.

::: info Shared Element Transition
Nếu cùng một phần tử trực quan mang cùng `view-transition-name` ở cả trạng thái cũ và mới, trình duyệt tạo hiệu ứng phần tử đó di chuyển/đổi kích thước nối liền hai vị trí. Tên này phải là **duy nhất trong từng trạng thái** — không gán cùng một tên cho nhiều card cùng lúc.
:::

## 2. Demo tương tác: Danh sách sản phẩm → Chi tiết

Nhấn vào một đôi giày bên dưới — hình ảnh minh họa sẽ phóng to từ card thành ảnh chi tiết. Ở màn hình chi tiết, bấm **← Quay lại danh sách** để xem chiều chuyển ngược lại *(nếu trình duyệt chưa hỗ trợ API, giao diện vẫn đổi bình thường ở chế độ fallback)*.

<ViewTransitionsDemo />

::: code-group
```js [SPA · startViewTransition]
function updateView() {
  // Thay đổi DOM tại đây
  renderProductDetail();
}

if (document.startViewTransition) {
  document.startViewTransition(updateView);
} else {
  // Fallback cho trình duyệt chưa hỗ trợ
  updateView();
}
```

```css [CSS · view-transition-name]
/* Chỉ gán tên cho phần tử đang được chuyển */
.shared-visual {
  view-transition-name: product-visual;
}

/* Tùy chỉnh thời lượng chuyển động */
::view-transition-group(product-visual) {
  animation-duration: 520ms;
}
```
:::

## 3. Hai chế độ chính: Same-document (SPA) và Cross-document (MPA)

::: code-group
```js [Same-document · SPA]
// Vẫn ở cùng 1 document: bọc thao tác đổi DOM trong startViewTransition()
document.startViewTransition(() => {
  app.replaceChildren(nextView);
});
```

```css [Cross-document · MPA]
/* Điều hướng giữa 2 trang HTML cùng origin: cả hai trang cùng opt-in bằng CSS */
@view-transition {
  navigation: auto;
}
```
:::

::: warning Phân biệt nhanh
`document.startViewTransition()` dùng cho chuyển trạng thái trong **cùng một document** (SPA). `@view-transition { navigation: auto; }` bật chuyển cảnh khi điều hướng **giữa hai document cùng origin** (MPA) — và nếu muốn trang đích chờ một khối nội dung chính parse xong mới chạy transition, có thể kết hợp `<link rel="expect" href="#hero" blocking="render">` trong `<head>`.
:::

## 4. Khi nào đáng dùng & Tài liệu xem thêm

- **Danh sách → chi tiết:** Product card, bài viết, hồ sơ người dùng, thư viện ảnh.
- **Tab / phân trang:** Chuyển nội dung giữa các khu vực trong dashboard hoặc ứng dụng.
- **Trạng thái UI:** Mở rộng card, giỏ hàng, xác nhận thao tác hoặc chuyển giao diện.
- **Điều hướng MPA:** Website nhiều trang HTML/SSR truyền thống vẫn có thể opt-in qua CSS.

::: tip Không nên lạm dụng
Chỉ dùng cho thay đổi có ý nghĩa về ngữ cảnh để định hướng mắt người dùng; giữ thời lượng ngắn (300–500ms), luôn có fallback và tôn trọng `prefers-reduced-motion`.
:::

- [Video giải thích View Transitions cơ bản (YouTube)](https://www.youtube.com/watch?v=nZtg-xzhy0g)
- [MDN · Using the View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using)
- [MDN · `document.startViewTransition()`](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)
- [MDN · `view-transition-name`](https://developer.mozilla.org/en-US/docs/Web/CSS/view-transition-name)
