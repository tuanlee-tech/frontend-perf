---
title: "Paint, Rasterization & Compositor Layer"
description: "Giải thích trực quan cách trình duyệt tách Paint, Rasterization và Compositing qua hình ảnh tấm kính trong suốt và mô phỏng tương tác."
deepDive: true
parentTitle: "Bài 1.1: Critical Rendering Path (CRP)"
parentPath: "/beginner/ch1/01-critical-rendering-path"
parentAnchor: "crp-paint-composite"
parentSection: "Bước 5–6: Paint, Rasterization & Composite"
readingTime: "3 phút"
prev: false
next: false
---

# Compositor Layer là gì và tại sao trình duyệt cần chúng?

<div class="lesson-badges">
  <Badge type="info" text="CRP" />
  <Badge type="info" text="Paint" />
  <Badge type="info" text="Rasterization" />
  <Badge type="info" text="Composite" />
  <Badge type="tip" text="~3 phút đọc" />
</div>

Hãy hình dung mỗi layer như một bề mặt hình ảnh riêng. Compositor sắp xếp các bề mặt đó và ghép chúng thành khung hình cuối cùng hiển thị trên màn hình.

## 1. Phân biệt ba khái niệm trước

Đừng đồng nhất **DOM Node**, **bitmap** và **Compositor Layer**. Chúng thuộc ba tầng khái niệm khác nhau:

1. **DOM Node:** Đại diện cho một phần tử trong cấu trúc tài liệu HTML, ví dụ `<div>` hoặc `<img>`.
2. **Bitmap / pixel data:** Dữ liệu hình ảnh đã được raster hóa — màu sắc của từng pixel tạo nên nội dung được vẽ.
3. **Compositor Layer:** Một đơn vị bề mặt hình ảnh được quản lý để có thể ghép với các bề mặt khác.

::: info Ý chính
Một thẻ HTML không mặc định tương ứng với một Compositor Layer. Trình duyệt quyết định cách gom hoặc tách nội dung thành các layer dựa trên cấu trúc hiển thị và nhu cầu compositing.
:::

## 2. Layer giống như những tấm kính có hình ảnh

Hãy tưởng tượng trang web có nền, một khối nội dung và avatar. Để minh họa, ta giả sử trình duyệt quản lý chúng thành ba bề mặt riêng. Mỗi bề mặt có thể chứa pixel ở vùng có nội dung và trong suốt ở vùng còn lại.

<ConceptFigure
  src="/images/concepts/compositor-layers-metaphor.webp"
  alt="Minh họa các layer trong suốt nằm chồng lên nhau, bên cạnh là bảng Layers gồm bolt, circle, rectangle và Background"
  caption="Hình dung các layer như những tấm phim trong suốt: mỗi tấm giữ một phần hình ảnh, khi xếp chồng sẽ tạo thành hình hoàn chỉnh. Đây là phép so sánh trực quan; layer trong trình duyệt không nhất thiết tương ứng một-một với layer trong Photoshop."
/>

Kéo thanh trượt dưới đây để thấy khi avatar dịch chuyển, chỉ **Layer 3** thay đổi vị trí còn hai tấm bên dưới được tái sử dụng nguyên vẹn:

<CompositorLayersDemo />

## 3. Vì sao chia layer có thể giúp animation mượt hơn?

Giả sử avatar chạy sang phải bằng `transform`. Nếu nội dung avatar đã có bề mặt compositing riêng và trình duyệt có thể xử lý thay đổi đó ở compositor, trình duyệt có thể giữ nguyên pixel đã raster hóa rồi chỉ cập nhật cách đặt layer khi ghép frame mới:

```css [avatar-layer.css]
.avatar {
  transform: translateX(200px);
  transition: transform 1s;
}
```

1. **A. Bitmap đã có:** Avatar đã được vẽ và raster hóa thành dữ liệu pixel.
2. **B. Đổi vị trí layer:** Compositor cập nhật `transform` của bề mặt avatar.
3. **C. Ghép frame mới:** Avatar xuất hiện ở vị trí mới; những phần không đổi có thể được tái sử dụng.

::: tip Điểm lợi
Không cần chạy lại toàn bộ pipeline từ đầu cho mỗi frame. Trong trường hợp compositor xử lý được animation, trình duyệt tránh phải chạy **Layout** và **Paint** lặp đi lặp lại cho phần nội dung không đổi.
:::

::: warning Lưu ý thực tế
Đây là **khả năng tối ưu**, không phải lời hứa rằng mọi animation dùng `transform` hay `opacity` chắc chắn chỉ chạy trên GPU. Trình duyệt tự quyết định có tạo layer riêng hay không; `will-change` chỉ là gợi ý, không phải lệnh bắt buộc tạo layer — lạm dụng hàng loạt sẽ tốn VRAM GPU (*layer explosion*).
:::

## 4. Nhớ đúng vai trò của từng bước

| Bước | Nhiệm vụ | Kết quả / đầu ra khái niệm |
| :--- | :--- | :--- |
| **Paint** | Ghi lại các thao tác cần vẽ: tô nền, vẽ chữ, viền, bóng... | Display List / Paint Records |
| **Rasterization** | Thực thi nội dung vẽ thành dữ liệu pixel. | Bitmap hoặc các tile / bề mặt raster |
| **Composite** | Sắp xếp, biến đổi và ghép các bề mặt hình ảnh thành frame. | Final Frame |

::: tip Câu ghi nhớ
**Paint** ghi kế hoạch vẽ → **Rasterization** tạo pixel → **Composite** ghép các bề mặt hình ảnh thành khung hình hoàn chỉnh.
:::
