---
title: 'Thuộc tính blocking="render" (3 ví dụ)'
description: 'Hiểu cơ chế thuộc tính HTML blocking="render" qua 3 tình huống thực tế: A/B Testing chống nhấp nháy, link rel="expect", và CSS chèn động.'
deepDive: true
parentTitle: "Bài 1.2: Blocking Resource — Render Blocking"
parentPath: "/beginner/ch1/02-render-blocking"
parentAnchor: "blocking-render-attr"
parentSection: 'Thuộc tính blocking="render"'
readingTime: "4 phút"
prev: false
next: false
---

# Render Blocking: 3 tình huống thực tế với `blocking="render"`

<div class="lesson-badges">
  <Badge type="info" text="HTML" />
  <Badge type="info" text="Render Blocking" />
  <Badge type="info" text="A/B Testing" />
  <Badge type="info" text='rel="expect"' />
  <Badge type="tip" text="~4 phút đọc" />
</div>

`blocking="render"` là cơ chế yêu cầu trình duyệt tạm hoãn việc vẽ nội dung lên màn hình cho đến khi một điều kiện quan trọng được đáp ứng — để người dùng không nhìn thấy trạng thái giao diện chưa hoàn chỉnh. Nó không đồng nghĩa với việc dừng tải toàn bộ trang hay đóng băng HTML Parser trong mọi trường hợp.

::: info Quy tắc bắt buộc
Phần tử gắn `blocking="render"` phải nằm trong `<head>` để có thể tham gia chặn lần render đầu tiên. Tính năng này hiện hỗ trợ trên **Chromium 105+** và **Safari 18.2+**, chưa hỗ trợ Firefox.
:::

## 1. Chống nhấp nháy khi chạy A/B Testing

Ví dụ website đang thử hai phiên bản CTA: nhóm A thấy nút xanh, nhóm B thấy nút đỏ. Nếu trang render trước khi script xác định nhóm, người dùng có thể thấy nút xanh rồi nó đột ngột đổi sang đỏ — đó là một dạng **flicker / FOUC**.

- **Không chặn render:** 1. Render nút mặc định màu xanh → 2. Script chạy và biết người dùng thuộc nhóm B → 3. Đổi giao diện sang màu đỏ *(người dùng thấy nhấp nháy)*.
- **Có `blocking="render"`:** 1. Tải script song song với HTML → 2. Script gắn `data-experiment="A"` hoặc `"B"` → 3. Render trang trực tiếp với biến thể cuối *(tránh lộ trạng thái trung gian)*.

::: code-group
```html [HTML trong head]
<head>
  <script
    async
    src="/ab-testing.js"
    blocking="render">
  </script>
</head>
```

```js [ab-testing.js]
// Thực tế có thể lấy variant từ cookie, localStorage,
// server hoặc experiment service.
const variant = Math.random() < 0.5 ? "A" : "B";
document.documentElement.dataset.experiment = variant;
```

```css [ab-variant.css]
html[data-experiment="A"] .cta { background: #1877f2; }
html[data-experiment="B"] .cta { background: #de4a42; }
```
:::

Thử chuyển đổi giữa hai chế độ bên dưới để quan sát sự khác biệt lúc first paint:

<BlockingRenderDemo />

::: warning Đánh đổi cần cân nhắc
Script có thể mất thời gian tải qua mạng. Chặn render quá lâu sẽ khiến người dùng nhìn màn hình trắng lâu hơn — chỉ dùng cho logic thực sự cần hoàn tất trước first paint, giữ script nhỏ, nhanh và luôn có fallback.
:::

## 2. Kiểm soát thời điểm hiển thị bằng `link rel="expect"`

Giả sử phần đầu trang có một vùng `#hero` gồm tiêu đề và mô tả. Bạn muốn chắc chắn cả cụm nội dung này đã có mặt trong DOM trước lần vẽ đầu tiên, thay vì cho trình duyệt render quá sớm khi mới parse được một phần:

1. **Khai báo kỳ vọng:** Trong `<head>`, dùng `<link rel="expect" href="#hero" blocking="render">` trỏ đến ID mục tiêu.
2. **Parse HTML:** Parser đọc tiếp xuống `<body>` đến hết phần tử `#hero`.
3. **Cho phép render:** Chỉ khi `#hero` đã được parse và kết nối vào document, trình duyệt mới mở khóa render.

```html [expect-hero.html]
<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <title>Trang giới thiệu</title>

  <!-- Chờ phần tử #hero được parse xong trong DOM -->
  <link
    rel="expect"
    href="#hero"
    blocking="render">
</head>
<body>
  <header>Logo · Menu</header>

  <main id="hero">
    <h1>Chào mừng đến với cửa hàng</h1>
    <p>Khám phá bộ sưu tập mới.</p>
  </main>

  <section>Các nội dung tiếp theo...</section>
</body>
</html>
```

::: tip Phân biệt rất quan trọng
`rel="expect"` chỉ chờ phần tử đích được **parse và kết nối vào DOM**. Nó **không** đợi ảnh trong phần tử tải xong, không chờ API dữ liệu, và không đảm bảo mọi font/ảnh/video đã sẵn sàng.
:::

::: info Vì sao phải đặt link trong head?
Phần tử `<link>` muốn tham gia render-blocking phải được khai báo trong `<head>`. Thuộc tính `href="#hero"` mới là phần trỏ tới phần tử nằm trong `<body>`.
:::

## 3. CSS chèn động nhưng vẫn muốn chặn render

Ví dụ trang cần đọc cấu hình theme của người dùng rồi mới nạp stylesheet bằng JavaScript. Nếu CSS thêm quá muộn, trang có thể lóe lên màu mặc định rồi mới đổi sang theme thật. Khi chèn đủ sớm trong giai đoạn khởi tạo ở `<head>`, bạn có thể gắn `blocking="render"` cho `<link>` hoặc `<style>`:

::: code-group
```html [Chèn link động trong head]
<head>
  <script>
    // Ví dụ: theme đã xác định từ cấu hình sẵn có
    const themeLink = document.createElement("link");
    themeLink.rel = "stylesheet";
    themeLink.href = "/themes/dark.css";
    themeLink.setAttribute("blocking", "render");

    // Chèn vào head trước khi trình duyệt render lần đầu
    document.head.append(themeLink);
  </script>
</head>
```

```js [Chèn style nội tuyến động]
const style = document.createElement("style");
style.setAttribute("blocking", "render");
style.textContent = `
  body { background: #101828; color: white; }
`;
document.head.append(style);
```
:::

::: warning Điều kiện thời điểm
Phải thêm phần tử vào `<head>` đủ sớm, khi trình duyệt vẫn còn có thể bổ sung render-blocking resource trước lần vẽ đầu tiên. Nếu trang đã paint rồi, thêm `blocking="render"` không thể quay ngược thời gian để chặn lần paint đã xảy ra.
:::

::: tip Không phải mẹo để nạp mọi CSS
Với stylesheet quan trọng đã biết trước, khai báo tĩnh `<link rel="stylesheet">` trong `<head>` luôn đơn giản, dễ cho Preload Scanner phát hiện và dễ tối ưu hơn. Chỉ dùng cách động khi thực sự cần quyết định stylesheet lúc khởi tạo.
:::

## 4. Tóm tắt & Tài liệu tham khảo

| Cơ chế | Chờ điều gì? | Ví dụ |
| :--- | :--- | :--- |
| `<script async blocking="render">` | Script tải và thực thi | Gán nhóm A/B trước first paint |
| `<link rel="expect" blocking="render">` | Phần tử đích được parse vào DOM | Chờ vùng `#hero` quan trọng |
| `<link>` / `<style blocking="render">` | CSS chèn động được áp dụng | Nạp theme động trước khi hiển thị |

- [MDN · `script` `blocking` attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script#blocking)
- [MDN · `rel="expect"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel#expect)
- [MDN · `link` `blocking` attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/link#blocking)
- [HTML Standard · Link type `expect`](https://html.spec.whatwg.org/multipage/links.html#link-type-expect)
