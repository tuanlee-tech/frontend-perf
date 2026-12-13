# Cẩm Nang Trình Bày Bài Giảng Chuyên Nghiệp Trên VitePress

> Tài liệu chuẩn hóa toàn bộ cú pháp VitePress native, kỹ thuật kể chuyện trực quan, quy tắc thiết kế Dark-first / Mobile PWA và danh sách kiểm tra chất lượng trước khi xuất bản một bài giảng kỹ thuật.

---

## 1. Cấu trúc chuẩn đầu mỗi file bài giảng (`.md`)

Mỗi bài học là **1 file Markdown độc lập** để tối ưu URL, thanh Outline mục lục phải, Local Search và theo dõi tiến độ Checkpoint theo `lessonId`:

```markdown
---
title: "Bài 1.2: Blocking Resource — Render Blocking"
description: "Mô tả 1 câu chuẩn SEO cho thẻ meta description"
courseId: beginner
lessonId: ch1_l2
chapterTitle: "Chương 1: Gốc rễ tối ưu"
badges: ["CSS", "Render Blocking", "LCP"]
readingTime: "4 phút"
---

# Bài 1.2: Blocking Resource — Render Blocking

<div class="lesson-badges">
  <Badge type="info" text="CSS" />
  <Badge type="info" text="Render Blocking" />
  <Badge type="tip" text="~4 phút đọc" />
</div>
```

**Lưu ý thực tế:**
- Dùng `lessonId` ổn định (`ch1_l2`), không đổi ID khi sửa tiêu đề bài.
- Đặt `<Badge>` ngay dưới `# H1` để người học nắm ngay bài này tác động vào chỉ số/kỹ năng nào và tốn bao nhiêu phút đọc.

---

## 2. Nghệ thuật dùng Custom Containers (0 KB Runtime)

VitePress biên dịch toàn bộ container thành HTML tĩnh lúc build — cực nhanh và sắc nét. Quy ước phân vai rõ ràng:

| Cú pháp | Mục đích sử dụng | Màu sắc / Cảm nhận |
| :--- | :--- | :--- |
| `::: tip Mục tiêu sau bài học` | Danh sách 2–4 đầu ra rõ ràng ngay phần mở đầu bài | Xanh lá / Xanh dương tích cực |
| `::: info Nguồn tham khảo` | Trích dẫn tài liệu chính thức (MDN, web.dev, RFC, Docs) | Xanh dịu tin cậy |
| `::: info Phân tích & Tổng hợp chuyên sâu` | Giải thích cơ chế nhân quả đằng sau vấn đề | Nhấn mạnh trọng tâm |
| `::: warning Lỗi thường gặp` | Bẫy thực tế hay mắc phải khi triển khai | Vàng cảnh báo |
| `::: danger Anti-pattern` | Thói quen sai gây sập hiệu năng / lỗ hổng nghiêm trọng | Đỏ cảnh báo mạnh |
| `::: details Xem Lời giải...` | Ẩn gợi ý / đáp án bài tập để học viên tự suy nghĩ trước | Đóng gọn mặc định |
| `::: details Góc nhìn thực tế: ...` | **Progressive Disclosure** — lưu ý chuẩn senior (Blink, V8, HTTP/3...) | Viền trái **tím Indigo** (`.deep-dive`) |

### Quy tắc lồng Container (Bắt buộc nhớ!)
Nếu bên trong `::: details` có chứa `::: code-group` (hoặc một container `:::` khác), **container ngoài BẮT BUỘC dùng 4 dấu hai chấm (`::::`)** — nếu cùng dùng 3 dấu `:::`, trình biên dịch Markdown sẽ đóng nhầm container ngoài sớm và in ra chữ `:::` thừa trên giao diện!

```markdown
:::: details Xem Lời giải & Phân tích chuẩn
Giải thích ngắn gọn trước...

::: code-group
```html [❌ Trước tối ưu]
<!-- code -->
```

```html [✅ Sau tối ưu]
<!-- code -->
```
:::
::::
```

---

## 3. Trình bày Code Block như tài liệu chính thức (Shiki + Group Icons)

Tận dụng bộ biến đổi Shiki tích hợp sẵn của VitePress (0 KB JS runtime) kết hợp `vitepress-plugin-group-icons`:

1. **Luôn ghi rõ ngôn ngữ & tên file/nhãn tab:**
   ````markdown
   ```javascript [bulk-tag.js]
   // ...
   ```
   ````
2. **Dùng `::: code-group` để so sánh Trước vs. Sau tối ưu hoặc đa file (`main.js` | `worker.js`):**
   - Đặt `❌ Trước tối ưu` và `✅ Sau tối ưu` cạnh nhau dạng tab bấm chuyển để không làm bài dài lê thê.
3. **Dùng Shiki Magic Comments để dẫn mắt người đọc đúng dòng cần học:**
   - `// [!code --]` → Nền đỏ cho dòng code cũ gây lỗi/chậm.
   - `// [!code ++]` → Nền xanh cho dòng code tối ưu mới thêm.
   - `// [!code highlight]` → Tô sáng dòng mấu chốt.
   - `// [!code focus]` → Làm mờ toàn bộ dòng phụ xung quanh, chỉ làm nét vùng trọng tâm.
   - `// [!code error]` → Gạch chân/nền đỏ chỉ rõ dòng gây Long Task hoặc lỗi runtime.

---

## 4. Nguyên tắc "Progressive Disclosure" (Chống quá tải cho người mới)

Sai lầm phổ biến nhất khi viết khóa học kỹ thuật là **nhồi mọi ngoại lệ sâu vào luồng đọc chính** (khiến người mới choáng ngợp) hoặc **nói đơn giản hóa sai sự thật** (khiến người học mang hiểu nhầm ra phỏng vấn/dự án thật).

**Giải pháp chuẩn 2 lớp (kèm lớp rẽ nhánh phụ khi cần):**
- **Lớp 1 (Luồng chính — Bắt buộc đọc):** Mô hình tinh gọn, chính xác về nguyên tắc, không mâu thuẫn với sự thật khi đi sâu (VD: không nói Paint "vẽ pixel" nếu thực chất nó "ghi Display List").
- **Lớp 2 (Hộp `::: details Góc nhìn thực tế: ...`):** Tự động gắn class `.deep-dive` (viền tím Indigo). Chứa các chi tiết chuyên sâu thực tế: ngoại lệ trình duyệt (Safari vs Chrome), cơ chế nội tại engine (RenderingNG, V8 Background Compilation, Multi-queue Scheduler), thông số hiện đại (HTTP/3, Zstd, LoAF API) và gợi mở sang khóa nâng cao.

### 4.1. Lớp 3 — Nhánh mở rộng khái niệm (Deep-Dive Sub-page)
Khi một khái niệm nền tảng khó hình dung (cần nhiều ví dụ trực quan, ảnh/video hoặc demo tương tác) mà nếu nhét thẳng vào bài sẽ làm bài chính lê thê cho người đã biết:
1. **Vị trí file:** Đặt tại `docs/<courseId>/deep-dive/<slug>.md` (mặc định `docs/beginner/deep-dive/<slug>.md`).
2. **Frontmatter chuẩn (không gắn `lessonId` để không tính vào tiến độ hoàn thành bài học):**
   ```yaml
   deepDive: true
   parentTitle: "Bài X.Y: Tên bài chính"
   parentPath: "/beginner/chX/..."
   parentAnchor: "id-muc-dang-doc"
   parentSection: "Tên mục liên quan"
   readingTime: "3 phút"
   prev: false
   next: false
   ```
   Nhờ `deepDive: true`, component `<DeepDiveBar />` trong `Layout.vue` tự động hiện thanh `← Quay lại ...` dẫn về đúng `#parentAnchor` ở cả đầu và cuối trang.
3. **Điểm rẽ nhánh trên bài chính:** Chèn `<span id="<parentAnchor>" class="deep-dive-anchor"></span>` **ngay trên dòng của mục/đoạn gốc** (không đặt thành dòng riêng giữa các bước `1. 2. 3.` để tránh gãy numbered list), rồi gắn link Markdown inline gọn in nghiêng ở cuối mục: `*(... [Xem giải thích trực quan về ... →](/beginner/deep-dive/<slug>))*`.
4. **Sidebar:** Thêm vào nhóm thu gọn `"Đào sâu khái niệm"` (`collapsed: true`) ở cuối `sidebar['/beginner/']` trong `docs/.vitepress/config.mts`.
5. **Skill tự động hóa:** Dùng skill cục bộ `.agents/skills/deep-dive-branch/SKILL.md` khi có nguồn giải thích mới cần mở nhánh.

---

## 5. Kể chuyện trực quan (Visual Storytelling) cho người học Mobile

Khi người học đọc bài bằng điện thoại (PWA) chưa thể mở DevTools F12 trên máy tính:

| Công cụ trực quan | Khi nào dùng? | Lưu ý trình bày |
| :--- | :--- | :--- |
| **Sơ đồ SVG tùy biến** (`CrpDiagram`, `EventLoopDiagram`) | Cần hình khối khái niệm 100% kiểm soát màu sắc Dark/Light và vừa vặn 0 KB runtime | Bọc trong `.fe-diagram-scroll` (`overflow-x: auto`) để không tràn trang trên mobile |
| **Mermaid (` ```mermaid `)** | Vẽ nhanh flowchart, sequence diagram, state diagram khi soạn bài mới | Dùng label ngắn gọn, tránh HTML tags phức tạp bên trong node |
| **Simulator Hoạt Họa (`<DevToolsSim />`)** | Minh họa thứ tự **trước – sau – song song** theo thời gian thực và trình bày kết quả thực hành cuối bài | Dùng giao diện Chrome DevTools nền trắng (`color-scheme: only light`), tách **2 cửa sổ `<DevToolsWindow />` độc lập** khi so sánh Trước/Sau; hỗ trợ Console Drawer, Timing sub-tab, Protocol & Filter; đặt `<DevToolsSim preset="lab-..." />` mở sẵn ở cuối bài kèm hộp gập hướng dẫn tự đối chiếu |
| **Zoom ảnh (`medium-zoom`)** | Ảnh chụp màn hình hoặc sơ đồ lớn cần soi chi tiết trên điện thoại | Tránh đặt class `.no-zoom` cho ảnh minh họa bài học |

### 5.2. Ma trận 4 tầng chọn phương tiện minh họa khái niệm
Mỗi khái niệm có biểu hiện trực quan khi xuất hiện lần đầu trong khóa học phải đi kèm minh họa theo thứ tự ưu tiên sau:
1. **Ảnh/Video chính thống từ `web.dev` / MDN (lưu cục bộ tại `docs/public/images/concepts/` + ghi nguồn CC BY 4.0):** Ưu tiên số 1 cho triệu chứng chuẩn ngành (`FCP`, `LCP`, `INP`, `CLS`, `TBT`, `FOUC`) — không cần tái tạo; bọc trong `<ConceptFigure />` nền trắng để đọc rõ trên Dark Mode và chạy offline 100% PWA.
2. **Component Vue tương tác (`<DevToolsSim />`, `<CrpDiagram />`, `<ConceptFigure />`):** Dùng cho mô phỏng Chrome DevTools, hoạt họa có nút điều khiển hoặc khung so sánh 2 ảnh cạnh nhau.
3. **Mermaid (` ```mermaid `):** Dùng cho cây quyết định, sơ đồ kiến trúc và bản đồ liên kết khái niệm nội bộ bằng tiếng Việt.
4. **AI Image Generator (`Nano Banana` trên Antigravity):** Dùng cho minh họa biên tập đặc thù nội bộ khi `web.dev` không có sẵn (giữ nhãn chữ trong ảnh thật ngắn bằng thuật ngữ kỹ thuật chuẩn, giải thích chi tiết tiếng Việt trong `caption` của `<ConceptFigure />`).

### 5.1. Nguyên tắc "Invisible Design" — Cuốn hút Tự nhiên, Không lộ Khuôn mẫu
Thiết kế bài học theo nhịp 3 điểm chạm nhưng **giấu kín cơ chế sư phạm khỏi mặt chữ nhìn thấy của người học**:
1. **Mở đầu tự sự (`::: warning <Tên vụ việc cụ thể>` → class `.story-lead` trên bài học):** Dùng màu trung tính thanh lịch, tiêu đề là chính câu chuyện thật (tránh tiền tố lộ liễu như `Tình huống thực chiến:`, `Câu hỏi mở màn:`, `Sau bài này bạn sẽ làm chủ:`), kết bằng một câu hỏi bỏ ngỏ tự nhiên.
2. **Câu hỏi chen giữa mạch đọc (`<QuickCheck id="chX_lY" />`):** Dùng dòng dẫn đời thường xoay vòng theo ngữ cảnh (*"Nếu gặp ca này ở dự án thật"*, *"Bạn đoán chuyện gì xảy ra?"*), tránh nhãn game (`10 giây`, `Thử đoán nhanh`) và tránh lặp từ `Aha!` trong lời giải.
3. **Khép vòng lặp & Chuyển mạch tinh tế (`::: tip <Tiêu đề gắn với vụ việc>` + `<LessonMiniFlashcard />` + câu nối in nghiêng):** Đổi tên thẻ ôn tập thành `Ôn nhanh 1 ý cốt lõi`, thay hộp `Hé lộ bài tiếp theo` bằng 1–2 câu văn in nghiêng tự nhiên dẫn sang bài kế tiếp.

---

## 6. Chuẩn mực Giao diện, Typography & Mobile PWA

1. **Dark-First Palette:** Nền chính `#0c111d`, card `#131b2e`, viền `#1e293b`, nhấn xanh `#60a5fa` / `#2563eb` giúp đọc code ban đêm dịu mắt; luôn giữ độ tương phản tốt khi chuyển sang Light Mode.
2. **Self-hosted Fonts:** Đóng gói sẵn `@fontsource-variable/inter` (dấu tiếng Việt sắc nét) và `@fontsource-variable/jetbrains-mono` (code rõ ký tự `0/O`, `1/l/I`) để **offline PWA 100% không bị fallback font xấu**.
3. **Chống vỡ Responsive trên màn hình hẹp (`≤ 414px`):**
   - Mọi CSS Grid phải dùng `minmax(min(100%, 260px), 1fr)` (không dùng `minmax(300px, 1fr)` trần vì sẽ đẩy tràn ngang).
   - Mọi `.fe-badge` / pill phải ngắn gọn, gắn `white-space: nowrap; flex-shrink: 0` và `flex-wrap: wrap` ở container cha.
   - Bổ sung `env(safe-area-inset-*)` cho chế độ PWA standalone (tai thỏ / thanh điều hướng cử chỉ).

---

## 7. Checklist kiểm tra bắt buộc trước khi Commit & Deploy

- [ ] **Không có toán học LaTeX `$...$` vỡ định dạng:** Dùng ký hiệu Unicode sạch (`≤`, `≥`, `→`, `≈`) trong prose và bảng.
- [ ] **Không có thẻ `<tag>` trần ngoài backtick (kể cả trên dòng tiêu đề `::: details ...`):** Mọi tên thẻ HTML như `<script>`, `<img>`, `<head>` trong văn bản phải bọc trong `` `...` ``, và trên dòng tiêu đề container `::: details ...` nên viết chữ thường (VD: `thẻ body`) để Vue SFC compiler không hiểu nhầm thành HTML tag chưa đóng.
- [ ] **Cân bằng 100% `:::` / `::::`:** Kiểm tra không có nested container cùng số dấu hai chấm gây dư `:::` trên UI.
- [ ] **Link lab tĩnh dùng `target="_blank" rel="noopener"` (và `withBase` trong Vue):** Tránh VitePress SPA router chặn nhầm vào 404.
- [ ] **Không nhắc tên file nội bộ/lỗi thời:** Mọi gợi ý đáp án phải link thẳng tới anchor `#...` tương ứng trên trang web.
- [ ] **SSR Safe:** Mọi truy cập `window`, `document`, `localStorage`, `requestAnimationFrame` đều nằm sau guard `typeof window !== 'undefined'` hoặc trong `onMounted()` / event handlers.
- [ ] **Chạy `vitepress build docs` sạch lỗi** và kiểm tra lại giao diện trực tiếp sau khi deploy!
