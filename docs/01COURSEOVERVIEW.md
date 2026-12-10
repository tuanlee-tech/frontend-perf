# 01 — TỔNG QUAN KHÓA HỌC: OPTIMIZE FRONTEND FOR BEGINNER

> **Mục đích tài liệu:** Tài liệu chuẩn hóa cấu trúc tổng quan, mục tiêu đầu ra, nền tảng kiến thức và bản đồ lộ trình cho toàn bộ khóa học **"Optimize Frontend for Beginner"**, được thiết kế tối ưu để nhập liệu làm nguồn tri thức gốc (Knowledge Base) cho **Google NotebookLM**.

---

## 1. Thông tin chung & Định vị khóa học

- **Tên khóa học:** Optimize Frontend for Beginner
- **Cấp độ:** Cơ bản đến Trung cấp (Beginner → Intermediate Practitioner)
- **Đối tượng mục tiêu:** Lập trình viên Frontend (HTML/CSS/JavaScript, React/Vue/Next.js/Vite) đã có khả năng xây dựng giao diện web hoàn chỉnh, đang muốn hiểu sâu bản chất vận hành của trình duyệt để tối ưu tốc độ tải, độ mượt khi tương tác và trải nghiệm người dùng trên dự án thực tế.
- **Cấu trúc tổng thể:** 6 phần (1 phần Giới thiệu + 5 Chương chuyên sâu) • 24 bài giảng gốc (có mở rộng kiến thức nền tảng và bài tập tổng hợp sau mỗi chương + Dự án cuối khóa).
- **Trọng tâm phương pháp:** Học từ **gốc rễ cơ chế trình duyệt** (Browser Internals) → **tối ưu dung lượng tài nguyên** (Payload) → **tối ưu chiến lược tải** (Delivery & Loading) → **tối ưu thực thi runtime** (Main Thread & Event Loop) → **đo lường & chẩn đoán thực chiến** (DevTools & Lighthouse).

---

## 2. Tại sao tối ưu hiệu suất Frontend lại quan trọng?

Hiệu suất web (Web Performance) không chỉ là bài toán kỹ thuật mà tác động trực tiếp đến trải nghiệm người dùng và hiệu quả kinh doanh. Theo tổng hợp dữ liệu từ [web.dev - Reduce JavaScript payloads with code splitting](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting), hơn 50% người dùng rời bỏ trang web nếu thời gian tải vượt quá 3 giây. Các nghiên cứu thực tế trên [web.dev Case Studies](https://web.dev/case-studies) cũng chỉ ra tác động rõ rệt của việc cải thiện Core Web Vitals lên tỷ lệ chuyển đổi (ví dụ: T-Mobile cải thiện 60% tỷ lệ truy cập thành đơn hàng và giảm 20% sự cố trang khi tối ưu dựa trên dữ liệu Web Vitals thực tế).

Để chuẩn hóa cách đo lường trải nghiệm người dùng, Google đưa ra bộ chỉ số **Core Web Vitals** ([web.dev - Web Vitals](https://web.dev/articles/vitals)):

| Chỉ số | Tên đầy đủ | Đo lường khía cạnh | Ngưỡng Tốt (Good) | Ngưỡng Kém (Poor) | Liên kết trực tiếp trong khóa học |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **LCP** | Largest Contentful Paint | Tốc độ tải nội dung chính | $\le 2.5\text{s}$ | $> 4.0\text{s}$ | Chương 1, Chương 2, Chương 3, Chương 5 |
| **INP** | Interaction to Next Paint | Độ phản hồi khi người dùng tương tác | $\le 200\text{ms}$ | $> 500\text{ms}$ | Chương 2, Chương 4, Chương 5 |
| **CLS** | Cumulative Layout Shift | Độ ổn định bố cục (tránh giật/nhảy layout) | $\le 0.1$ | $> 0.25$ | Chương 1, Chương 3, Chương 5 |

*Ghi chú cập nhật:* Từ năm 2024, **INP** chính thức thay thế FID trở thành Core Web Vital ổn định ([web.dev - Web Vitals](https://web.dev/articles/vitals)), và đến cuối năm 2025, cả LCP và INP đã đạt trạng thái Baseline Newly Available trên tất cả các trình duyệt lớn ([web.dev - LCP and INP are now Baseline Newly available](https://web.dev/blog/lcp-and-inp-are-now-baseline-newly-available)).

---

## 3. Yêu cầu đầu vào (Prerequisites)

Trước khi bắt đầu khóa học, học viên nên có kiến thức nền tảng sau:
1. **HTML/CSS cơ bản:** Hiểu cấu trúc thẻ `<head>`, `<body>`, `<link>`, `<script>`, `<img>`, CSS selectors và media queries.
2. **JavaScript căn bản (ES6+):** Hiểu hàm, bất đồng bộ cơ bản (`setTimeout`, `Promise`, `async/await`), và cú pháp ES Modules (`import`/`export`).
3. **Công cụ lập trình cơ bản:** Biết dùng trình duyệt Google Chrome, mở DevTools, và từng làm quen với Node.js / npm (hoặc bundler như Vite/Webpack là lợi thế, chưa bắt buộc vì Chương 2 sẽ giải thích từ gốc).

---

## 4. Mục tiêu đầu ra (Learning Outcomes)

Sau khi hoàn thành trọn vẹn bộ tài liệu, bài tập từng chương và dự án cuối khóa, học viên có thể:
1. **Giải thích chính xác cơ chế hiển thị của trình duyệt:** Trình bày rõ luồng Critical Rendering Path (DOM → CSSOM → Render Tree → Layout → Paint → Composite) và phân biệt bản chất Render-Blocking vs. Parser-Blocking cũng như vai trò của Preload Scanner.
2. **Cắt giảm hiệu quả dung lượng tài nguyên gửi qua mạng:** Thiết kế và cấu hình Code Splitting (theo route/component/interaction), kích hoạt Tree Shaking đúng chuẩn ESM (`sideEffects`), áp dụng Minification và Text Compression (Gzip/Brotli).
3. **Kiểm soát thứ tự và ưu tiên tải tài nguyên:** Sử dụng đúng ngữ cảnh cho `loading="lazy"`, `async`/`defer`, `preload`/`prefetch`, `preconnect`/`dns-prefetch`, `fetchpriority`, và tách biệt Critical vs. Non-Critical Resources mà không gây phản tác dụng lên LCP/CLS.
4. **Chẩn đoán và giải phóng Main Thread khi runtime:** Hiểu sâu Event Loop (Call Stack, Task Queue, Microtask Queue, Rendering Pipeline), phát hiện Long Task ($> 50\text{ms}$), và chia nhỏ tác vụ bằng `scheduler.yield()`, `setTimeout`, debounce/throttle hoặc Web Workers.
5. **Làm chủ bộ công cụ đo lường hiệu suất chuyên nghiệp:** Tự tin đọc Waterfall trong Chrome DevTools Network Tab, phân tích điểm số & chẩn đoán bằng Lighthouse, dò mã thừa bằng Coverage Tab, và đọc Flame Chart / Main Thread / Layout Shift trong Performance Tab để xây dựng quy trình tối ưu định lượng (Measure → Diagnose → Optimize → Verify).

---

## 5. Bản đồ liên kết kiến thức xuyên suốt khóa học

Khóa học được sắp xếp theo trục **nhân quả tự nhiên** của một vòng đời tải và chạy trang web:

1. **Hiểu "cơ thể" trình duyệt (Chương 1):** Không thể tối ưu nếu không biết trình duyệt làm gì sau khi nhận HTML. Chương 1 đặt nền móng tư duy: mọi kỹ thuật tối ưu về sau đều nhằm rút ngắn đường găng hiển thị (Critical Path) hoặc giảm tắc nghẽn trình phân tích (Parser) và luồng chính (Main Thread).
2. **Giảm gánh nặng dữ liệu truyền tải (Chương 2):** Sau khi biết tài nguyên chặn hiển thị như thế nào, cách đơn giản và mạnh mẽ nhất là **gửi ít byte hơn** (chỉ gửi mã cần thiết bằng Code Splitting & Tree Shaking, rồi thu gọn bằng Minify & Compress).
3. **Tối ưu lịch trình & độ ưu tiên tải (Chương 3):** Với những tài nguyên bắt buộc phải tải, ta điều phối *khi nào* tải và *ưu tiên* cái nào trước (`async`/`defer`, `preload`/`prefetch`, `preconnect`/`dns-prefetch`, `lazy loading`, `critical CSS`).
4. **Giữ giao diện mượt mà sau khi tải xong (Chương 4):** Trang tải nhanh nhưng bấm bị đơ vẫn là trải nghiệm tệ. Chương 4 giải quyết bài toán runtime bằng cơ chế Event Loop và chiến lược bẻ nhỏ Long Task để tối ưu INP.
5. **Đo lường bằng số liệu thực tế (Chương 5):** "Không đo được thì không tối ưu được." Chương 5 trang bị 4 công cụ cốt lõi trong Chrome DevTools để soi chiếu lại toàn bộ kiến thức từ Chương 1–4 trên bất kỳ website thật nào.

---

## 6. Lộ trình chi tiết (6 phần • 24 bài giảng + Mở rộng)

### Phần 0: Giới thiệu Khóa học *(2 bài giảng)*
- **Bài 0.1:** Tổng quan khóa học — Tư duy tối ưu hiệu suất Frontend & Bản đồ Core Web Vitals (LCP, INP, CLS, FCP, TTFB, TBT).
- **Bài 0.2:** Tài liệu, Source Code & Môi trường thực hành — Chuẩn bị Chrome Incognito, thiết lập dự án thực hành (Vite/Node), cách đọc tài liệu và quy trình học hiệu quả với NotebookLM.

### Chương 1: Gốc rễ tối ưu *(6 bài giảng)*
- **Bài 1.1:** Critical Rendering Path (CRP) — Hành trình từ HTML/CSS/JS thành từng pixel trên màn hình.
- **Bài 1.2:** Blocking Resource — Render Blocking (Tại sao CSS chặn vẽ giao diện, hiện tượng FOUC, thuộc tính `media` và `blocking="render"`).
- **Bài 1.3:** Blocking Resource — Parser Blocking (Tại sao `<script>` đồng bộ chặn trình phân tích HTML và phụ thuộc vào CSSOM).
- **Bài 1.4:** Blocking Resource — Preload Scanner (Trình quét tải trước dự phòng của trình duyệt và các lỗi khiến lập trình viên vô tình "đánh nhau" với Preload Scanner).
- **Bài 1.5:** Blocking Resource — Giải đáp lời khuyên (Phân tích khoa học các lời khuyên kinh điển: đặt `<link>` ở `<head>`, đặt `<script>` ở cuối `<body>` vs. `defer` ở `<head>`, inline CSS/JS khi nào nên và không nên).
- **Bài 1.6:** Liên kết việc Tối ưu — Tư duy hệ thống: 3 đòn bẩy tối ưu CRP (giảm số lượng critical resources, giảm critical bytes, rút ngắn critical path length) và cầu nối sang Chương 2–5.

### Chương 2: Tối ưu dung lượng Resource hiệu quả *(4 bài giảng)*
- **Bài 2.1:** Giới thiệu tối ưu dung lượng Resource — Chi phí thật sự của từng KB (Network Transfer, Decompression, Parse, Compile, Execute) & Kiểm kê tài nguyên.
- **Bài 2.2:** Code Splitting — Tách gói mã nguồn theo Entry Point, Route, Component và Dynamic `import()`.
- **Bài 2.3:** Tree Shaking — Cơ chế loại bỏ Dead Code dựa trên phân tích tĩnh ES Modules, thuộc tính `sideEffects` và cấu hình bundler (Webpack/Rollup/Vite).
- **Bài 2.4:** Minify và Compress — Phân biệt Minification (Terser/esbuild/cssnano) vs. Text Compression (Gzip vs. Brotli, nén động vs. nén tĩnh).

### Chương 3: Tối ưu tải Resource hiệu quả *(5 bài giảng)*
- **Bài 3.1:** Lazy Loading — Tải trì hoãn cho hình ảnh (`loading="lazy"`), `<iframe>`, video, Intersection Observer, Facade Pattern và bẫy lazy-load ảnh LCP.
- **Bài 3.2:** Async và Defer — So sánh cơ chế tải và thực thi của `<script>`, `<script async>`, `<script defer>`, và `<script type="module">`.
- **Bài 3.3:** Preload và Prefetch — Phân biệt tải sớm cho trang hiện tại (`rel="preload"`, `modulepreload`, `fetchpriority`) vs. tải dự đoán cho trang kế tiếp (`rel="prefetch"`).
- **Bài 3.4:** Preconnect và DNS-Prefetch — Rút ngắn thời gian thiết lập kết nối mạng (DNS → TCP → TLS) tới third-party origins và cách kết hợp fallback an toàn.
- **Bài 3.5:** Critical và Non-Critical — Phân loại tài nguyên theo đường gấp màn hình (Above-the-fold vs. Below-the-fold), kỹ thuật Critical CSS (giới hạn 14KB TCP slow-start) và tải bất đồng bộ phần còn lại.

### Chương 4: Tối ưu JavaScript khi runtime *(2 bài giảng)*
- **Bài 4.1:** Event Loop — Bản chất đơn luồng (Single-threaded) của Main Thread, Call Stack, Web APIs, Task Queue (Macrotask), Microtask Queue và chu kỳ Render (rAF, Style, Layout, Paint).
- **Bài 4.2:** Tối ưu Long Task — Nhận diện Long Task ($> 50\text{ms}$), mối liên hệ với TBT & INP, chiến lược chia nhỏ tác vụ (`scheduler.yield()`, `setTimeout`, batching theo deadline 50ms), Debounce/Throttle và Web Workers.

### Chương 5: Công cụ tối ưu *(5 bài giảng)*
- **Bài 5.1:** Network Tab — Đọc bảng request, Waterfall Timing (Queueing, DNS, Initial Connection, SSL, TTFB, Content Download), Size vs. Transferred Size, Disable Cache & Throttling.
- **Bài 5.2:** Network Tab (Bổ sung) — Phân tích Initiator & Critical Request Chain, Priority column, lọc request nâng cao, Request Blocking, Local Overrides và xuất HAR.
- **Bài 5.3:** Lighthouse Tab — Kiến trúc chấm điểm Performance, phân biệt Lab Data vs. Field Data (CrUX), quy trình chạy audit chuẩn (Incognito, Mobile, Clear Storage) và cách đọc Opportunities/Diagnostics.
- **Bài 5.4:** Coverage Tab — Đo tỷ lệ mã CSS/JS đã dùng vs. chưa dùng (Used vs. Unused Bytes), xem chi tiết từng dòng mã và liên kết với Code Splitting / Tree Shaking.
- **Bài 5.5:** Performance Tab — Quan sát Live Metrics, ghi và đọc Performance Trace (Main Thread Flame Chart, Long Tasks tam giác đỏ, Network track, Layout Shifts, Bottom-Up / Call Tree và Performance Insights).

---

## 7. Hướng dẫn sử dụng bộ tài liệu này trong Google NotebookLM

Để khai thác tối đa bộ 4 tài liệu trong NotebookLM:
1. **Tải cả 4 file lên cùng một Notebook:** `01COURSEOVERVIEW.md`, `02LEARNINGCONTENT.md`, `03RESEARCHSOURCES.md`, `04PRACTICEANDPROJECTS.md`.
2. **Học theo từng chương:** Dùng chat của NotebookLM để hỏi đáp chuyên sâu theo từng bài (ví dụ: *"Giải thích lại sự khác nhau giữa Render Blocking và Parser Blocking ở Chương 1 kèm ví dụ"* hoặc *"Tạo bộ 10 câu hỏi trắc nghiệm kiểm tra kiến thức Chương 3"*).
3. **Tạo Audio Overview / Study Guide:** Sử dụng tính năng Study Guide hoặc Audio Overview của NotebookLM trên từng nhóm tài liệu để ôn tập nhanh trước khi làm bài tập thực hành ở file `04PRACTICEANDPROJECTS.md`.
4. **Tra cứu chéo nguồn gốc:** Khi muốn đọc sâu hơn từ tài liệu chính thức (MDN, web.dev, Chrome DevTools), tra trực tiếp URL chuẩn đã kiểm chứng trong `03RESEARCHSOURCES.md`.
