# Blueprint Giáo án & Sản xuất Khóa học Udemy: **Optimize Frontend — Advanced**

> **Tác giả / Vai trò biên soạn:** Staff / Principal Frontend Engineer & Instructional Designer  
> **Phạm vi tài liệu:** Tài liệu chuẩn bị cấp chiến lược & khung giáo án tổng thể (Pre-Production Blueprint) cho khóa học trả phí trên Udemy, đồng bộ với hệ sinh thái [Optimize Frontend](https://tuanlee-tech.github.io/frontend-perf/).  
> **Nguyên tắc thiết kế:** *Không viết lan man lý thuyết rời rạc — mọi chương đều xuất phát từ một sự cố Production thật, đi xuyên vào cơ chế Engine/Protocol và kết thúc bằng số liệu đo lường & quyết định kiến trúc.*

---

## Phần 1: Định vị Sản phẩm & Chân dung Nhận thức Học viên (Positioning & Cognitive Profile)

### 1.1. Đề xuất Tiêu đề & Phụ đề tối ưu Chuyển đổi / SEO trên Udemy

| Phương án | Ngôn ngữ | Tiêu đề (Title — tối đa ~60 ký tự) | Phụ đề (Subtitle — từ khóa SEO & kết quả đầu ra) | Định vị chuyển đổi |
| :--- | :--- | :--- | :--- | :--- |
| **PA1 (Khuyên dùng - VN)** | Tiếng Việt | **Tối ưu Hiệu suất Frontend Nâng cao (Staff Level)** | Làm chủ HTTP/3, Streaming SSR, RSC, RenderingNG, V8 Memory Leaks, INP & CI/CD Guardrails qua Production Lab | Đánh thẳng vào nấc thang sự nghiệp (Senior/Staff) + liệt kê từ khóa hot 2025–2026 |
| **PA2 (Thực chiến RUM - VN)** | Tiếng Việt | **Web Performance Engineering: Từ Browser Internals đến Production** | Giải quyết CrUX đỏ ở quy mô lớn: BFCache, Speculation Rules, LoAF, Off-Main-Thread, GC Profiling & Performance Budget | Đánh mạnh vào nỗi đau thực tế ("CrUX đỏ", "Production") |
| **PA3 (Bản Quốc tế - EN)** | Tiếng Anh | **Advanced Frontend Performance Engineering (2026)** | Master RenderingNG, Streaming SSR/RSC, LoAF & INP, V8 Heap Leaks, HTTP/3 Caching & Lighthouse CI at Scale | Tối ưu cho thị trường Global Udemy (từ khóa chuẩn ngành Staff/Principal) |

---

### 1.2. Ranh giới Tuyệt đối với Khóa Nền tảng (`Optimize Frontend — Beginner`)

Khóa Beginner tại `/beginner/` (24 bài giảng) đã giải quyết xong tầng **nền tảng cơ chế trình duyệt đơn trang**:
- Critical Rendering Path (CRP 6 bước), Render-Blocking CSS, Parser-Blocking JS, Preload Scanner.
- Code Splitting cơ bản, Tree Shaking (`sideEffects`), Minify & Compress (Gzip/Brotli).
- `loading="lazy"`, `async`/`defer`, `preload`/`prefetch`/`fetchpriority`, `preconnect`/`dns-prefetch`, Critical CSS.
- Event Loop căn bản, nhận diện Long Task (> 50ms), `scheduler.yield()` mức nhập môn, và 4 tab DevTools cơ bản (`Network`, `Lighthouse`, `Coverage`, `Performance`).

**Quy tắc vàng của khóa Advanced:**
1. **Không giảng lại khái niệm Beginner:** Nếu cần nhắc tới CRP hay Event Loop, chỉ tóm tắt trong **15 giây** hoặc trỏ link trực tiếp sang bài tương ứng ở khóa Beginner miễn phí.
2. **Chuyển trục từ "Làm một trang chạy nhanh" → "Vận hành hiệu suất cho hệ thống Production có hàng triệu lượt truy cập":**
   - Beginner tối ưu **1 file HTML / 1 bundle trên máy dev (Lighthouse 100)**.
   - Advanced giải bài toán **CrUX p75 thực tế ngoài mạng 4G chập chờn**, **Edge/CDN caching**, **SSR/Streaming/RSC waterfalls**, **Memory Leak khi dùng SPA nhiều giờ**, **3rd-party marketing scripts phá nát INP**, và **Performance Governance cho team 20–50 devs**.

---

### 1.3. Phân tích Tâm lý & Điểm nghẽn Nhận thức (Cognitive Friction) của 3 Phân khúc Học viên

| Phân khúc | Bối cảnh & Động lực mua khóa | Điểm nghẽn Nhận thức (Cognitive Friction) | Khóa học phải tháo gỡ điều gì? |
| :--- | :--- | :--- | :--- |
| **1. Mid → Senior Frontend** *(2–4 năm kinh nghiệm)* | Đã làm tốt React/Next/Vue, muốn bật lên Senior hoặc pass phỏng vấn Big Tech / Product lớn. | Chỉ biết "bỏ vào `useMemo`", "dùng `next/image`", "bật SSR là nhanh". Hay nhầm **Lab score (Lighthouse 98)** đồng nghĩa app đã nhanh ngoài đời thực. | Dạy cách đọc **CrUX p75**, bóc tách **Hydration cost**, phân biệt Render vs Network bottlenecks và phản biện được các lời khuyên "tối ưu mù". |
| **2. Senior / Tech Lead đang gặp "CrUX Đỏ"** *(4–7 năm)* | Công ty bị tụt SEO/Conversion vì INP > 300ms hoặc TTFB > 1.2s; đã thử đủ mẹo trên blog nhưng không chuyển biến. | Không khoanh vùng được lỗi nằm ở **Origin, CDN, Framework Serialization, hay 3rd-party GTM**. Thiếu công cụ chứng minh nguyên nhân gốc cho PM/Backend. | Cung cấp **quy trình khoanh vùng đa tầng (Trace-First)**, `web-vitals` Attribution + **LoAF API**, Memory Leak 3-Snapshot workflow và cách cắt 3rd-party an toàn. |
| **3. Staff / Frontend Architect** *(6+ năm)* | Cần chuẩn hóa Performance Culture cho nhiều squad, chặn PR làm phình bundle, viết RFC/ADR thuyết phục lãnh đạo. | Biết kỹ thuật nhưng khó **đo lường tác động kinh doanh (ROI)** và thiếu hệ thống guardrails tự động (PR chạy qua rồi 3 tháng sau lại chậm). | Dạy thiết kế **Performance Budget + Lighthouse CI (`lhci`)**, RUM Segmentation theo thiết bị/mạng, Incident Playbook và mẫu **Performance RFC**. |

---

### 1.4. Yêu cầu Đầu vào (Prerequisites) & Chuẩn Đầu ra Đo lường được (Learning Outcomes)

**Đầu vào bắt buộc (Prerequisites):**
- Thành thạo HTML, CSS, JavaScript (ES6+, Async/Promise) và ít nhất một framework hiện đại (React/Next.js hoặc Vue/Nuxt).
- Đã hoàn thành khóa `Optimize Frontend — Beginner` (hoặc nắm vững CRP, `async`/`defer`, Event Loop và từng mở Chrome DevTools Network/Performance).
- Biết sử dụng Git, npm/pnpm và đọc hiểu HTTP headers cơ bản.

**Chuẩn đầu ra (Learning Outcomes — kiểm chứng được qua Capstone & Quiz):**
1. **Chẩn đoán chính xác bằng Field Data:** Thu thập và phân tích `LCP`, `INP`, `CLS`, `TTFB` theo phân vị **p75** thông qua `web-vitals` Attribution Build & **Long Animation Frames (LoAF)** API.
2. **Thiết kế Kiến trúc Mạng & Điều hướng tức thì:** Cấu hình đa tầng Cache (`CDN` + `Stale-While-Revalidate`), tối ưu `Zstd`/Compression Dictionaries, bật **BFCache** (đạt hit rate cao nhờ loại bỏ blockers) và triển khai **Speculation Rules API** cho instant navigation.
3. **Làm chủ Rendering Architecture hiện đại:** Phân tích trade-off giữa CSR, SSR, Streaming SSR + Selective Hydration, RSC, PPR và Islands Architecture; loại bỏ SSR Waterfalls và Serialization Bloat.
4. **Tối ưu Runtime 60–120fps & Giải phóng Main Thread:** Phá vỡ CSS Layout Thrashing, tránh GPU Layer Explosion, triển khai Cooperative Scheduling (`scheduler.yield()`, `postTask`), Virtualization 10.000+ dòng và đẩy tính toán nặng sang Worker với **Transferable Objects / `OffscreenCanvas`**.
5. **Săn lùng Memory Leaks & Quản trị Hiệu suất ở cấp Tổ chức:** Dùng thành thạo Chrome Memory Tab (`Retainers Tree`, `Allocation Timeline`), kiểm soát 3rd-party scripts bằng Facade/Worker, và dựng **CI Performance Gate (`lhci`)** chặn regression trước khi merge PR.

---

## Phần 2: Triết lý Sư phạm & Nhịp Giảng Dạy cho Udemy (Advanced Pedagogy & Retention Architecture)

### 2.1. Phương pháp Cốt lõi: **Incident-Driven & Trace-First (Án lệ Trước — Lý thuyết Sau)**

Người học cấp độ Senior/Staff **rất nhanh chán** nếu giảng viên mở đầu bằng *"Hôm nay chúng ta học khái niệm X..."*. Họ học hiệu quả nhất khi não bộ bị kích thích bởi **một mâu thuẫn kỹ thuật có thật**:
- *Tại sao Lighthouse báo 99 điểm xanh mướt nhưng dữ liệu CrUX của sếp lại báo đỏ INP 480ms?*
- *Tại sao bật SSR xong thì FCP nhanh hơn nhưng người dùng bấm nút Mua Hàng trong 2 giây đầu lại... không có tác dụng gì (Uncanny Valley)?*
- *Tại sao chuyển sang dùng `will-change: transform` cho cả 200 card sản phẩm lại làm sập tab Chrome trên máy Android RAM 4GB?*

> **Nguyên tắc:** Mọi bài học đều bắt đầu từ **Trace / Waterfall / Heap Snapshot bị lỗi**, đặt câu hỏi chẩn đoán, sau đó mới mở mô hình nội tại của Browser Engine / Network Protocol để giải thích *"Tại sao lại xảy ra chuyện đó?"*.

---

### 2.2. Công thức Nhịp Video **15–20 Phút / Bài** Chống Drop-off trên Udemy

Nghiên cứu hành vi học viên kỹ thuật trên Udemy cho thấy bài giảng > 25 phút dễ gây mệt mỏi, còn bài < 8 phút lại thiếu chiều sâu cho khóa Advanced. Khung chuẩn **4 pha trong 15–20 phút**:

```text
[00:00 – 02:30] PHA 1: THE PRODUCTION INCIDENT (Án lệ & Nỗi đau)
  ↳ Cho xem số liệu CrUX đỏ / Trace giật / User phàn nàn hoặc Bug memory leak thật.
  ↳ Đặt 1 câu hỏi phản trực giác để học viên tự đoán nguyên nhân.

[02:30 – 07:30] PHA 2: ENGINE / PROTOCOL MENTAL MODEL (Bản chất Gốc)
  ↳ Dùng Sơ đồ tương tác / Chrome DevTools Simulator phóng to cơ chế bên trong
    (RenderingNG, V8 Ignition→TurboFan, QUIC streams, React Fiber/RSC payload).
  ↳ Tuyệt đối KHÔNG đọc slide chữ dày đặc.

[07:30 – 15:00] PHA 3: LIVE PROFILING & SURGICAL REFACTOR (Đo → Mổ → Kiểm chứng)
  ↳ Live coding trực tiếp trên repo ShopFast Enterprise:
    (1) Đo baseline trước -> (2) Sửa đúng 1 nút thắt -> (3) Đo lại & so sánh số liệu p75/Trace.

[15:00 – 18:30] PHA 4: TRADE-OFF MATRIX & SENIOR ANTI-PATTERNS (Bẫy Thực tế)
  ↳ Bảng "Khi nào NÊN dùng / Khi nào PHẢN TÁC DỤNG".
  ↳ Checklist ngắn chốt tư duy & dẫn sang bài tập tự kiểm tra trên Companion Hub.
```

---

### 2.3. Quản trị Tải Nhận thức: Mô hình 3 Lớp Kiến thức (Cognitive Load Budget)

Để khóa học **vừa sâu chuẩn Staff nhưng không làm học viên Mid/Senior bị ngợp (overload)**, mỗi bài được phân tách chặt chẽ thành 3 lớp:

| Lớp | Mức độ bắt buộc | Mục tiêu nhận thức | Thể hiện trên Video & Companion Hub |
| :--- | :--- | :--- | :--- |
| **Lớp 1: Core Architecture (70%)** | Bắt buộc nắm 100% | Cơ chế chính giúp giải quyết 80% bài toán production và trả lời đúng Quiz. | Trình bày ở Pha 2 & Pha 3 của video. |
| **Lớp 2: Production Edge Cases (20%)** | Khuyến nghị cho Senior | Ngoại lệ theo trình duyệt (Safari vs Chromium), giới hạn phần cứng mobile giá rẻ, bẫy cấu hình thực tế. | Pha 4 của video + hộp `::: warning` trên Companion Hub. |
| **Lớp 3: Principal Deep-Dive (10%)** | Mở rộng cho Staff/Architect | Chi tiết cấp C++/V8/RFC spec (vd: Blink `RenderingNG` commit pipeline, Orinoco incremental marking). | Nói lướt định hướng cuối video + đặt trọn vẹn trong hộp gập **`::: details Góc nhìn thực tế / Principal Deep-Dive`** trên Companion Hub. |

---

### 2.4. Vũ khí Cạnh tranh Độc quyền: **Udemy Video + Companion VitePress Hub**

Điểm yếu lớn nhất của 95% khóa học lập trình trên Udemy là **chỉ có video thụ động + file ZIP khó theo dõi**. Chúng ta đã có sẵn nền tảng VitePress PWA + Checkpoint v2 + DevTools Simulator trong repository này:

```mermaid
flowchart LR
    U["🎥 Udemy Course<br/>(Video 15-20m + Trả phí)"] <-->|"Mã bài & Link đồng bộ"| H["⚡ Companion Hub (/advanced/)<br/>VitePress PWA + Checkpoint v2"]
    H --> S["🎛️ Interactive Simulators<br/>(Flame Chart, LoAF, Heap, Waterfall)"]
    H --> R["📝 Active Recall<br/>(Quiz, Flashcards, Deep-Dive Notes)"]
    H --> L["🔬 ShopFast Enterprise Lab<br/>(Docker / Fullstack Repo thực hành)"]
    B["🆓 Khóa Beginner Free<br/>(/beginner/)"] -->|"Nâng cấp lộ trình"| U
```

- **Cách vận hành:** Video trên Udemy đóng vai trò **người dẫn đường & live profiling trực quan**. Sau mỗi chương, học viên mở đúng đường dẫn `/advanced/` trên Companion Hub (hoặc cài PWA học trên điện thoại) để:
  1. Nghịch **Interactive Simulator** (tự bật/tắt Streaming SSR, tự test BFCache blockers, tự mô phỏng Heap Retention Tree).
  2. Đọc bảng tra cứu **Trade-off Matrix** & **Principal Deep-Dive** (`::: details`) để không phải ghi chép tay.
  3. Lưu tiến độ độc lập vào `courses.advanced` trong kiến trúc **Checkpoint v2** sẵn có.

---

## Phần 3: Giáo án Tổng thể — **8 Chương • 43 Bài giảng (~12 giờ 50 phút)**

### 3.1. Bảng Tóm tắt Khung Chương trình

| Chương | Tên Chương | Số bài | Thời lượng dự kiến | Trọng tâm Chuyển hóa Tư duy |
| :---: | :--- | :---: | :---: | :--- |
| **Ch 0** | Tư duy Performance Engineering & Nghịch lý Lab vs. Field | 3 | ~0h 35m | Thoát khỏi "ảo giác Lighthouse 100" → làm việc bằng **CrUX p75 & RUM Attribution** |
| **Ch 1** | Tầng Mạng, Giao thức Hiện đại & Kiến trúc Caching Origin → Edge | 6 | ~1h 40m | Điều khiển đường đi từng byte từ Origin, CDN, HTTP/3 đến **BFCache & Speculation Rules** |
| **Ch 2** | Kiến trúc Rendering Hiện đại: SSR, Streaming, Hydration, RSC & Islands | 7 | ~2h 00m | Chọn đúng Rendering Pattern, giải cứu TTFB & xử lý tận gốc **Hydration Uncanny Valley** |
| **Ch 3** | Browser Rendering Internals (RenderingNG) & Mượt 60–120fps | 6 | ~1h 40m | Can thiệp sâu vào Style/Layout/Compositor, trị **GPU Layer Explosion** & Layout Stability |
| **Ch 4** | Làm chủ INP Chuyên sâu & Kiến trúc Off-Main-Thread | 6 | ~1h 45m | Phẫu thuật 3 pha INP bằng **LoAF API**, Cooperative Scheduling & Worker Architecture |
| **Ch 5** | V8 Engine, Quản lý Bộ nhớ (Memory Leaks) & Garbage Collection | 5 | ~1h 25m | Săn Memory Leaks trong SPA dài hạn bằng **Heap Snapshots & Retainers Tree** |
| **Ch 6** | Build Pipeline Hiện đại, Bundling Quy mô lớn & Kiểm soát Third-Party | 5 | ~1h 20m | Long-term caching ở mức Chunk, Rust tooling (Rolldown/Turbopack) & cách ly **3rd-Party Scripts** |
| **Ch 7** | Performance Governance, CI/CD Guardrails & Ảnh hưởng Cấp Staff | 5 | ~1h 20m | Dựng **Lighthouse CI Gates**, Incident Playbook, chứng minh **ROI** & viết **Performance RFC** |
| **Tổng** | **8 Chương (Phỏng thực chiến Full-Stack Frontend)** | **43 bài** | **~11h 45m – 12h 50m** | *(Tính cả intro chương, walkthrough lab & tổng kết đáp án thực hành)* |

---

### 3.2. Chi tiết Khung Giáo án Từng Chương

#### Chương 0: Tư duy Performance Engineering ở Quy mô Production & Nghịch lý Lab vs. Field *(3 bài • ~35 phút)*
- **Bước nhảy nhận thức:** Học viên nhận ra chạy Lighthouse trên MacBook M3 hoàn toàn vô nghĩa nếu 65% khách hàng dùng Android tầm trung qua mạng 4G chập chờn.
- **Vụ án Production mở màn:** Một trang thương mại điện tử đạt Lighthouse Desktop 99/100 nhưng Google Search Console báo "Poor URLs: 78%" và tỷ lệ checkout mobile giảm 18%.
- **Khung bài giảng:**
  1. **Bài 0.1 (`12m`) — Nghịch lý Lab vs. Field & Giải phẫu CrUX p75:** Vì sao không dùng trung bình cộng (Mean) mà phải dùng phân vị p75/p95; cách đọc CrUX Dashboard & BigQuery/CrUX History API; bẫy phân bổ thiết bị.
  2. **Bài 0.2 (`13m`) — Xây dựng Hệ thống RUM với `web-vitals` Attribution Build:** Tích hợp `onLCP`, `onINP`, `onCLS`, `onTTFB` bản `attribution`; gửi beacon không chặn trang thoát (`sendBeacon` / `visibilitychange`); tránh làm nhiễu số liệu bởi bot và tab nền.
  3. **Bài 0.3 (`10m`) — Thiết lập Xưởng Thực hành *ShopFast Enterprise*:** Kiến trúc Docker / Node Origin + Reverse Proxy + Client App + giả lập mạng/CPU; quy trình đo chuẩn lặp 5 lần (median/p75) trước khi đụng vào code.
- **Deliverable:** Bật xong RUM Attribution Collector ghi nhận đúng `lcpSubParts` và `inpBreakdown` về backend local.
- **Ranh giới Beginner:** Beginner mới học ý nghĩa 3 ngưỡng LCP/INP/CLS và bấm chạy tab Lighthouse; bài này đi thẳng vào phân vị thống kê (p75), Attribution sub-parts và kiến trúc thu thập Field Data.

---

#### Chương 1: Tầng Mạng, Giao thức & Kiến trúc Caching từ Origin đến Edge *(6 bài • ~1 giờ 40 phút)*
- **Bước nhảy nhận thức:** Không coi Network chỉ là "tải file JS nhỏ đi", mà nhìn thấy toàn bộ hành trình TCP/QUIC, Edge Cache, `Vary` key explosion và khả năng **tải trước trang kế tiếp về 0ms**.
- **Vụ án Production mở màn:** Khách hàng quay lại trang vẫn phải chờ `1.8s TTFB`, nút Back trên điện thoại khiến cả trang trắng tinh tải lại từ đầu, và CDN Hit Rate tụt còn 12% vì một cookie/header vô duyên.
- **Khung bài giảng:**
  1. **Bài 1.1 (`16m`) — Phẫu thuật TTFB & Đường đi của 1 Request Production:** Bóc tách `Redirect → SW → DNS → TCP/TLS → Request → Server Processing → CDN Routing`; dùng `Server-Timing` header phơi bày thời gian DB/Redis lên DevTools Network Timing.
  2. **Bài 1.2 (`16m`) — HTTP/2 Head-of-Line Blocking vs. HTTP/3 QUIC & Coalescing:** Tại sao HTTP/2 gộp stream vẫn kẹt khi mất 1% gói tin TCP trên 4G; cơ chế 0-RTT & độc lập stream của QUIC; Connection Coalescing & cái bẫy sharding domain thời hiện đại.
  3. **Bài 1.3 (`20m`) — Multi-tier Caching: CDN Edge, `Stale-While-Revalidate` & Cái bẫy `Vary`:** Phân biệt Browser Cache, CDN Surrogate-Control và Origin Cache; thiết kế `max-age` + `s-maxage` + `stale-while-revalidate` + `immutable`; thảm họa cache miss khi dính `Vary: User-Agent` hoặc Cookie tracking.
  4. **Bài 1.4 (`14m`) — 103 Early Hints & Nén Thế hệ mới (Zstd + Compression Dictionaries):** Đẩy CSS/Font xuống trình duyệt *trong lúc* backend còn đang query DB (HTTP `103`); triển khai `Zstd` và **Shared Compression Dictionaries (`Use-As-Dictionary`)** giúp giảm 60–80% dung lượng bản cập nhật JS giữa các lần deploy.
  5. **Bài 1.5 (`18m`) — Back/Forward Cache (BFCache) — Tối ưu Back/Forward về 0ms:** Cơ chế đóng băng JS Heap & DOM khi điều hướng; truy tìm thủ phạm phá BFCache (`unload` listener, WebSockets/IndexedDB đang mở, `Cache-Control: no-store`) qua DevTools Application & API **`NotRestoredReasons`**.
  6. **Bài 1.6 (`16m`) — Speculation Rules API (Prerender & Prefetch Tức thì):** Thay thế `<link rel="prefetch">` cũ kỹ bằng Speculation Rules JSON (`moderate`, `eager`, `immediate`); xử lý side-effects khi trang được prerender ngầm (`document.prerendering`, analytics double-counting) và giới hạn bộ nhớ trình duyệt.
- **Deliverable:** Nâng BFCache hit rate trên ShopFast Enterprise lên > 90%, cấu hình `Cache-Control` chuẩn cho HTML/Assets và gắn Speculation Rules cho luồng Product List → Product Detail (LCP ~0ms khi click).
- **Ranh giới Beginner:** Beginner học Gzip/Brotli và `preload`/`preconnect` ở tầng HTML; Chương 1 Advanced đi sâu vào giao thức tầng truyền tải (QUIC/103/Zstd Dictionary), kiến trúc CDN/Reverse Proxy và điều hướng 0ms (BFCache/Prerender).

---

#### Chương 2: Kiến trúc Rendering Hiện đại — SSR, Streaming, Hydration, RSC & Islands *(7 bài • ~2 giờ)*
- **Bước nhảy nhận thức:** Phá vỡ tư duy ngây thơ *"SSR mặc định nhanh hơn CSR"*. Hiểu cái giá thực sự của **Hydration CPU cost** và biết chọn đúng kiến trúc rendering cho từng loại trang.
- **Vụ án Production mở màn:** Team migrate từ CSR sang SSR Next.js để cải thiện SEO và LCP, nhưng **TTFB tăng gấp 4 lần** và **INP vọt lên 650ms** đúng lúc màn hình vừa hiện lên (hiện tượng *Uncanny Valley* — thấy nút nhưng bấm không ăn).
- **Khung bài giảng:**
  1. **Bài 2.1 (`16m`) — Ma trận Quyết định 6 Mô hình Rendering (CSR, SSG, ISR, SSR, Streaming, Islands):** So sánh theo 4 trục: TTFB, LCP, INP trong 3s đầu và Chi phí Server; vì sao một ứng dụng SaaS Auth-heavy lại hợp CSR + Preload hơn SSR mù quáng.
  2. **Bài 2.2 (`18m`) — Giải phẫu Hydration & Cơn ác mộng "Uncanny Valley":** Trình duyệt phải parse HTML → hiển thị UI → tải toàn bộ JS → chạy lại cây component để gắn event listeners (`Double Data Problem`: HTML + JSON state). Đo TBT & Hydration timing trên Flame Chart.
  3. **Bài 2.3 (`18m`) — Streaming SSR & Selective Hydration (`<Suspense>`):** Phá thế chờ "chậm nhất quyết định tất cả" (slow API chặn toàn bộ HTML); cơ chế Out-of-order streaming & ưu tiên hydrate vùng người dùng vừa click trước.
  4. **Bài 2.4 (`20m`) — React Server Components (RSC) & Partial Prerendering (PPR):** Zero-bundle components chỉ chạy trên server; giải phẫu **RSC Flight Payload**; kết hợp Shell tĩnh từ Edge CDN + lỗ hổng động stream qua PPR (tư duy áp dụng cho mọi meta-framework 2025–2026).
  5. **Bài 2.5 (`16m`) — Serialization Bloat & Server Request Waterfalls:** Căn bệnh âm thầm của SSR: đẩy nguyên object Database 400KB vào `<script id="__NEXT_DATA__">` hoặc RSC props; phá bỏ tuần tự `await` nối đuôi trên server bằng Parallel Fetching & Preloading pattern.
  6. **Bài 2.6 (`16m`) — Progressive Hydration, Islands Architecture & Resumability:** So sánh cách cắt giảm JS runtime tận gốc: Islands (Astro / Fresh — chỉ hydrate phần tĩnh động tách rời) vs Resumability (Qwik — serialize listener boundary thay vì replay).
  7. **Bài 2.7 (`16m`) — Tối ưu Edge SSR & Caching cho Nội dung Cá nhân hóa:** Chiến lược **Shell + Client Fetch** vs **Edge Personalized Injection**; giữ TTFB < 150ms ngay cả với user đã đăng nhập (giỏ hàng, avatar, giá VIP).
- **Deliverable:** Tái cấu trúc trang Chi tiết Sản phẩm ShopFast từ Blocking SSR + 350KB JSON bloat sang **Streaming + Selective Hydration / Zero-JS Server Parts**, giảm Hydration TBT > 60% và hạ TTFB dưới 200ms.
- **Ranh giới Beginner:** Khóa Beginner chưa chạm vào SSR/Hydration/RSC; đây là chương xương sống mới hoàn toàn ở tầm kiến trúc ứng dụng hiện đại.

---

#### Chương 3: Browser Rendering Internals (`RenderingNG`) & Tối ưu 60–120fps *(6 bài • ~1 giờ 40 phút)*
- **Bước nhảy nhận thức:** Hiểu sâu kiến trúc đa tiến trình của Chromium (`RenderingNG`: Main Thread → Commit → Compositor Thread → Tile Raster → GPU Viz), biết tại sao "đẩy lên GPU" quá đà lại phản tác dụng.
- **Vụ án Production mở màn:** Trang danh mục có hiệu ứng cuộn mượt trên MacBook nhưng giật 12fps và văng trình duyệt (OOM crash) trên điện thoại Android tầm trung; còn bài viết dài 500 bình luận mất 450ms mới render khung hình đầu tiên.
- **Khung bài giảng:**
  1. **Bài 3.1 (`18m`) — Style Recalculation & Selector Cost ở Quy mô 10.000 DOM Nodes:** Blink match CSS từ phải sang trái ra sao; đo `Recalculate Style` trên Flame Chart; tác hại của `:has()`, universal selectors lồng sâu và CSS-in-JS runtime injection khi state đổi liên tục.
  2. **Bài 3.2 (`18m`) — Layout Thrashing (Forced Synchronous Layout) & Kỹ thuật Batching:** Cơ chế đọc-ghi xen kẽ ép Main Thread dừng mọi thứ để tính lại hình học ngay lập tức; sử dụng `ResizeObserver` / `IntersectionObserver` thay cho `getBoundingClientRect()` trong vòng lặp; công cụ **FastDOM / batching**.
  3. **Bài 3.3 (`18m`) — Compositor Thread, Layers Panel & Thảm họa GPU Layer Explosion:** Phân biệt Paint (`Display List`), Tile Rasterization (Software vs GPU) và Compositing; đọc Chrome **Layers Tab** để phát hiện **Implicit Compositing** và các layer khổng lồ ngốn hàng trăm MB VRAM trên mobile.
  4. **Bài 3.4 (`14m`) — CSS Containment & `content-visibility: auto`:** Cô lập vùng ảnh hưởng của Layout/Paint bằng `contain: layout style paint`; dùng `content-visibility: auto` + `contain-intrinsic-size` để trình duyệt bỏ qua hoàn toàn việc layout/paint cho phần trang dài nằm ngoài màn hình.
  5. **Bài 3.5 (`18m`) — Animations Chuẩn 120fps: FLIP, WAAPI, Scroll-Driven & View Transitions:** Viết animation chạy thuần trên Compositor Thread (không chạm Main Thread ngay cả khi JS đang bận); kỹ thuật **FLIP** cho layout animation không giật; **Scroll-Driven Animations** (CSS thuần thay `window.onscroll`) và **View Transitions API** mượt không tụt frame.
  6. **Bài 3.6 (`14m`) — Font Metric Overrides (`size-adjust`) & Adaptive Media Loading:** Triệt tiêu CLS do nhảy chữ khi đổi fallback font sang Web Font bằng `ascent-override`, `descent-override`, `size-adjust`; thích ứng theo **`navigator.connection.saveData`** & **`effectiveType`** cho ảnh/video.
- **Deliverable:** Xử lý trang Filter + Product Grid của ShopFast từ giật 18fps (Layout Thrashing + 180 GPU layers) về ổn định 60fps với < 8 layers và zero Layout Shift khi load font.
- **Ranh giới Beginner:** Beginner mới dừng ở tên 6 bước CRP và "hãy dùng `transform`/`opacity`"; Chương 3 đi sâu vào cơ chế đằng sau (`RenderingNG`, Implicit Compositing, VRAM budget, `content-visibility`, FLIP, Scroll-driven).

---

#### Chương 4: Làm chủ INP Chuyên sâu & Kiến trúc Runtime Off-Main-Thread *(6 bài • ~1 giờ 45 phút)*
- **Bước nhảy nhận thức:** Vượt ra khỏi câu thần chú *"chia nhỏ Long Task bằng setTimeout"* để hiểu cả 3 pha của INP, biết cách **chẩn đoán trực tiếp từ người dùng thật bằng LoAF API** và xây kiến trúc Worker bài bản.
- **Vụ án Production mở màn:** Khách bấm mở bộ lọc sản phẩm, màn hình đứng im 420ms mới phản hồi dù hàm xử lý click của bạn chỉ tốn... 8ms!
- **Khung bài giảng:**
  1. **Bài 4.1 (`18m`) — Giải phẫu 3 Pha của INP (`Input Delay`, `Processing Duration`, `Presentation Delay`):** Tại sao code click của bạn rất nhanh nhưng INP vẫn tệ (kẹt ở *Input Delay* do background work, hoặc *Presentation Delay* do DOM quá nặng); cách tối ưu riêng từng pha.
  2. **Bài 4.2 (`18m`) — Long Animation Frames (LoAF API) — Đọc Kịch bản Gây Đơ ngoài Production:** Sự giới hạn của `Long Task API` cũ (không biết script nào gọi, không đo được rendering time); triển khai `PerformanceObserver({ type: 'long-animation-frame' })` để bắt tận tay tên file, tên hàm và script 3rd-party gây nghẽn INP của user thật.
  3. **Bài 4.3 (`18m`) — Cooperative Scheduling Hiện đại (`scheduler.yield()`, `postTask`, React Concurrent):** Độ ưu tiên `user-blocking`, `user-visible`, `background` của `Prioritized Task Scheduling API`; cách `scheduler.yield()` giữ thứ tự tiếp tục công việc vượt trội hơn `setTimeout(0)`; cách React `startTransition` & Fiber time-slicing vận hành dưới nắp capo.
  4. **Bài 4.4 (`16m`) — Tối ưu Framework Runtime & Virtualization cho 10.000+ Phần tử:** Vì sao `React Compiler` / Fine-grained Signals giảm re-render nhưng vẫn thua khi DOM quá lớn; viết & tối ưu Windowing / Virtual Scrolling động chiều cao mà không làm đơ thanh cuộn hoặc mất Accessibility/Ctrl+F.
  5. **Bài 4.5 (`18m`) — Kiến trúc Web Workers Thực chiến: `Comlink`, Transferable Objects & `SharedArrayBuffer`:** Bẫy **Structured Clone** (truyền 20MB JSON qua `postMessage` còn chậm hơn tự xử lý trên Main Thread); dùng `ArrayBuffer` **Zero-copy Transferable** và mô hình Worker Pool / State Sync.
  6. **Bài 4.6 (`17m`) — `OffscreenCanvas` & Kiến trúc UI Thậm chí Không Chạm Main Thread:** Vẽ biểu đồ dữ liệu lớn / xử lý ảnh / WebGL hoàn toàn trên Worker Thread bằng `OffscreenCanvas` để Main Thread luôn rảnh 100% nhận tương tác người dùng.
- **Deliverable:** Kéo INP trang giỏ hàng & bảng dữ liệu ShopFast từ ~450ms xuống **< 90ms**, thu được báo cáo **LoAF** chi tiết chỉ mặt script gây nghẽn, và tách module xử lý tìm kiếm/lọc 15.000 items sang Worker Zero-copy.
- **Ranh giới Beginner:** Beginner học Event Loop 1 hàng đợi đơn giản và `setTimeout`/`scheduler.yield()` cơ bản; Chương 4 mổ xẻ 3 pha INP, LoAF ngoài production, Prioritized Scheduling API và Zero-copy Workers.

---

#### Chương 5: V8 Engine, Quản lý Bộ nhớ (Memory Leaks) & Garbage Collection *(5 bài • ~1 giờ 25 phút)*
- **Bước nhảy nhận thức:** Không chạy theo những mẹo micro-optimization vô ích (`for` vs `forEach`), mà hiểu khi nào **Garbage Collector (GC)** và **Memory Leak** âm thầm giết chết ứng dụng SPA mở suốt 8 tiếng làm việc.
- **Vụ án Production mở màn:** Ứng dụng Dashboard/POS của khách hàng chạy rất nhanh vào buổi sáng, nhưng đến chiều thì giật khựng từng nhịp 300ms mỗi 5 giây rồi sập tab *Aw, Snap! Out of Memory*.
- **Khung bài giảng:**
  1. **Bài 5.1 (`16m`) — Đường ống V8 Engine: Ignition → Maglev → TurboFan, Shapes (Hidden Classes) & IC:** Cách V8 tối ưu JS động thành mã máy; khái niệm Monomorphic vs Polymorphic Inline Cache; **cảnh báo chống Micro-optimization mù** (chỉ áp dụng cho *hot loop* nặng dữ liệu, không đánh đổi readability của UI code).
  2. **Bài 5.2 (`16m`) — Generational Garbage Collection (Orinoco) & Cơn bão Allocation Churn:** Young Generation (Scavenger) vs Old Generation (Mark-Sweep-Compact); vì sao tạo hàng nghìn object/mảng tạm trong `requestAnimationFrame` hoặc `scroll` gây khựng khung hình (GC Pauses) và cách giảm allocation churn.
  3. **Bài 5.3 (`20m`) — Săn Memory Leaks Chuyên nghiệp trên Chrome Memory Tab:** Quy trình **3-Snapshot Comparison (`Snapshot 1 → Action → Revert → GC → Snapshot 2 → Snapshot 3`)**; sử dụng **Allocation Instrumentation on Timeline** (cột xanh dương giữ lại sau GC); đọc **`Retainers Tree`** và **`Distance`** để tìm ra đường tham chiếu gốc ngăn GC thu hồi.
  4. **Bài 5.4 (`18m`) — 5 Nguồn Memory Leak Kinh điển trong React / Vue / SPA & Cách Khắc phục:** (1) Detached DOM Nodes kẹt trong closure/cache; (2) Global Event Listeners & Observers quên cleanup; (3) `setInterval` / RxJS Subscriptions / AbortController bị bỏ quên; (4) Closure giữ ngữ cảnh cả đối tượng khổng lồ vô tình; (5) Cache `Map`/`Object` phình vô hạn → chuyển sang `WeakMap` / `WeakRef` / LRU Cache có giới hạn.
  5. **Bài 5.5 (`15m`) — Stress-Test Bộ nhớ Tự động trước khi Release:** Viết script Playwright/Puppeteer tự động lặp 50 vòng mở/đóng modal & chuyển route, trích xuất CDP `JSHeapUsedSize` và `DetachedElements` để phát hiện leak trước khi lên Production.
- **Deliverable:** Truy tìm và vá thành công 3 Memory Leaks cố ý cài trong ShopFast Admin Dashboard (từ tăng +45MB/phút về đường ngang ổn định sau GC).
- **Ranh giới Beginner:** Khóa Beginner chưa từng mở tab **Memory** hay nói về V8 Heap/GC. Đây là năng lực phân định rạch ròi giữa Junior/Mid và Senior/Staff.

---

#### Chương 6: Build Pipeline Hiện đại, Bundling Quy mô lớn & Kiểm soát Third-Party *(5 bài • ~1 giờ 20 phút)*
- **Bước nhảy nhận thức:** Tối ưu **Long-term Caching** cho 1.000+ modules, tận dụng thế hệ bundler Rust mới, và giải bài toán chính trị lẫn kỹ thuật lớn nhất ngoài thực tế: **Marketing / Analytics Scripts phá nát hiệu suất**.
- **Vụ án Production mở màn:** Chỉ sửa 1 dòng copy text ở nút Footer, nhưng sau khi deploy thì **toàn bộ 40 file JS bị đổi Hash**, khách hàng quay lại phải tải lại 1.5MB từ đầu; đồng thời đội Marketing gắn thêm 6 script qua Google Tag Manager làm TBT tăng thêm 900ms.
- **Khung bài giảng:**
  1. **Bài 6.1 (`16m`) — Chiến lược Chunking Tinh vi & Chống "Cache Invalidation Cascade":** Tại sao gộp hết vào `vendor.js` hay chia quá vụn thành 150 chunks đều dở; tách `framework-core`, `ui-design-system`, `shared-utils`; thiết lập **Deterministic Module/Chunk IDs** và cô lập **Runtime Manifest** để 1 dòng code thay đổi không làm mất cache cả app.
  2. **Bài 6.2 (`15m`) — Hệ sinh thái Native/Rust Bundling (Rolldown/Oxc, Turbopack, Lightning CSS):** Kiến trúc hợp nhất parser/bundler giúp giảm thời gian build từ 4 phút xuống 15 giây, tối ưu CSS dead-code & cross-chunk tree shaking, và chiến lược di trú an toàn cho dự án lớn.
  3. **Bài 6.3 (`18m`) — Thuần hóa Third-Party Scripts (GTM, Chat Widget, Maps, Ads):** Bộ 4 vũ khí thực chiến: (1) **Facade Pattern** (`lite-youtube`, delayed Intercom/Crisp chỉ nạp khi hover/focus); (2) Lazy/Consent-gating sau LCP; (3) Cô lập sang Worker (**Partytown**) và những cái bẫy tương thích DOM cần biết; (4) Chuyển đổi sang **Server-Side Tagging** để trả lại sự sạch sẽ cho Main Thread.
  4. **Bài 6.4 (`16m`) — Service Worker Nâng cao: Navigation Preload, Runtime Strategies & IndexedDB:** Khắc phục tình huống Service Worker khởi động chậm (boot delay) làm hại TTFB bằng **`navigationPreload`**; phối hợp Workbox caching strategies (`StaleWhileRevalidate`, `CacheFirst` có `ExpirationPlugin`) và lưu state nặng ở **IndexedDB** thay vì `localStorage` đồng bộ gây chặn Main Thread.
  5. **Bài 6.5 (`15m`) — Phân tích Bundle Regression theo Từng PR:** Thiết lập bundle analyzer diff tự động comment ngay trên GitHub Pull Request (hiển thị tăng/giảm kB gzip/brotli của từng route chunk) để team review phát hiện ngay thư viện nặng bị import nhầm.
- **Deliverable:** Tách chunk ổn định hash cho ShopFast, thay widget Chat & bản đồ nặng bằng Facade (giảm 550ms TBT), bật `navigationPreload` trên Service Worker và tạo GitHub Action comment Bundle Diff.
- **Ranh giới Beginner:** Beginner học khái niệm Code Splitting & Tree Shaking cơ bản; Chương 6 tập trung vào *cache stability across deployments*, *third-party architecture* và *PR-level bundle governance*.

---

#### Chương 7: Performance Governance, CI/CD Guardrails & Ảnh hưởng Cấp Staff *(5 bài • ~1 giờ 20 phút)*
- **Bước nhảy nhận thức:** Một kỹ sư giỏi tự tay sửa cho trang nhanh là **Senior**; một kỹ sư xây hệ thống để **50 người khác code mà trang không bao giờ chậm lại** và thuyết phục được Product/Business ưu tiên kỹ thuật là **Staff / Principal**.
- **Vụ án Production mở màn:** Sau 3 tháng tối ưu vất vả đạt chuẩn xanh toàn hệ thống, team chạy 4 sprint feature mới và không ai để ý — đến quý sau toàn bộ công sức đổ sông đổ bể vì thiếu chốt chặn tự động.
- **Khung bài giảng:**
  1. **Bài 7.1 (`16m`) — Thiết lập Performance Budget & Chốt chặn Lighthouse CI (`lhci`) trên PR:** Định nghĩa ngân sách theo từng loại trang (Landing vs Checkout vs Dashboard) theo Byte, Số Request và Metrics; cấu hình `lighthouserc.json` chạy 3–5 runs lấy median để chống false-positive trên CI.
  2. **Bài 7.2 (`15m`) — Đọc RUM Dashboard & Phân khúc (Segmentation) để Ra Quyết định:** Phân tích cohort theo Quốc gia, Loại thiết bị, Cold vs Warm cache, Page Type; tìm điểm nghẽn có tác động doanh thu cao nhất thay vì tối ưu mù trang ít traffic.
  3. **Bài 7.3 (`16m`) — Performance Incident Playbook & Post-mortem Không Đổ lỗi:** Quy trình 5 bước khi báo động p75 nổ đỏ sau đợt deploy (Triage → Khoanh vùng bằng Release Tag & LoAF/Server-Timing → Rollback/Feature Flag → Post-mortem chuẩn Blameless → Thêm Regression Test).
  4. **Bài 7.4 (`16m`) — Ngôn ngữ Kinh doanh: Quy đổi Miligiây sang Tiền & Viết Performance RFC:** Cách dùng tương quan RUM (Bounce Rate, Conversion Rate, Revenue per Session theo bucket LCP/INP) để thuyết phục PM chia 20% bandwidth sprint cho kỹ thuật; cấu trúc một bản **Performance RFC / ADR** sắc bén.
  5. **Bài 7.5 (`17m`) — Tổng kết Capstone & Luyện Phỏng vấn System Design Performance (Senior/Staff):** Chấm điểm bảng tổng sắp ShopFast Enterprise trước/sau; giải đáp 3 đề bài phỏng vấn kinh điển (*"Trang checkout bị tụt conversion do chậm ở thị trường Đông Nam Á, bạn tiếp cận 30 phút đầu thế nào?"*).
- **Deliverable:** Hoàn thiện Pipeline CI (`Bundle Diff` + `Lighthouse CI` + `Memory Smoke Test`), viết hoàn chỉnh 1 bản **Performance RFC** theo template chuẩn.
- **Ranh giới Beginner:** Khóa Beginner kết thúc ở việc cá nhân biết dùng DevTools; Chương 7 nâng lên tầng **tổ chức, quy trình kỹ thuật và tầm ảnh hưởng lãnh đạo kỹ thuật**.

---

## Phần 4: Thiết kế Dự án Xuyên suốt (*"ShopFast Enterprise"*) & Ma trận Thực hành

Thay vì mỗi chương làm một ví dụ rời rạc kiểu `todo-app`, toàn bộ 8 chương gắn chặt vào **một dự án Fullstack E-commerce thu nhỏ (`ShopFast Enterprise`)** có 2 nhánh/2 thư mục đối chiếu: `v1-incident` (cố ý cài lỗi thực tế) và `v2-hardened` (đã tối ưu chuẩn Staff).

### 4.1. Bảng 12 Nút thắt Production Cố ý Cài sẵn trong `v1-incident`

| # | Nút thắt Cài sẵn | Biểu hiện Thực tế trên Trình duyệt | Chương Giải quyết | Mục tiêu Đầu ra ở `v2-hardened` |
| :---: | :--- | :--- | :---: | :--- |
| 1 | Thiếu RUM Attribution | Không biết LCP chậm do TTFB hay ảnh | Ch 0 | Gửi beacon có đủ `lcpSubParts`, `inpBreakdown` |
| 2 | `Cache-Control: no-store` + `unload` listener | Bấm Back trắng trang, BFCache fail 100% | Ch 1 | BFCache Hit, `SWR` edge caching + Zstd |
| 3 | Không có Early Hints & Prefetch điều hướng | Chuyển trang Product tốn ~1.4s chờ mạng | Ch 1 | 103 Early Hints + Speculation Rules Prerender |
| 4 | Blocking SSR + Serialized JSON `380KB` | TTFB `1.1s`, hydration TBT `680ms` | Ch 2 | Streaming SSR + Suspense + bỏ bloat payload (<40KB) |
| 5 | Carousel & 200 Cards gắn `will-change` + Layout Thrash | Cuộn 18fps, GPU memory > 450MB | Ch 3 | Batch layout, `content-visibility: auto`, < 10 layers |
| 6 | Web Font không có metric override | CLS nhảy `0.24` khi font tải xong | Ch 3 | `size-adjust` + override metrics → CLS `< 0.02` |
| 7 | Bộ lọc 15.000 items chạy đồng bộ trên Main Thread | Bấm filter INP nhảy `480ms` | Ch 4 | Worker Pool + Transferable ArrayBuffer → INP `< 90ms` |
| 8 | Animation chart SVG chặn frame | Tụt khung hình khi có data live | Ch 4 | `OffscreenCanvas` trên Worker → 60–120fps |
| 9 | Detached DOM + `setInterval` quên cleanup ở Modal | Mở/đóng 20 lần tăng +45MB RAM không nhả | Ch 5 | 3-Snapshot sạch, 0 detached nodes rò rỉ |
| 10 | Single `vendor.js` + `moment` + hash mất ổn định | Đổi 1 chữ Footer mất sạch cache 1.2MB | Ch 6 | Granular chunking + Deterministic IDs |
| 11 | GTM + Chat Widget + Maps iframe nạp ngay lúc boot | 3rd-party ngốn `850ms` TBT lúc mới vào | Ch 6 | Facade Pattern + trì hoãn sau idle/tương tác |
| 12 | `localStorage.getItem` 500KB lúc boot + thiếu CI Gate | Block Main Thread + dễ tái phát khi merge PR | Ch 6–7 | Async IndexedDB + `lhci` & Bundle Diff PR Gate |

### 4.2. Phân bổ Kiểm tra & Thực hành Chuẩn Udemy

- **8 Bộ Quiz nhanh cuối chương** (mỗi bộ 5–8 câu tình huống *Trace Analysis*, không hỏi học thuộc lòng định nghĩa — đồng bộ cả trên Udemy Quiz và Companion Hub).
- **4 Bài tập Thực hành (Udemy Coding Exercises / Assignments):**
  1. Đọc & khoanh vùng từ file Trace + HAR thật được đính kèm (Assignment Ch 0–1).
  2. Tái cấu trúc SSR Waterfall & Serialization Bloat (Assignment Ch 2).
  3. Truy tìm Retainer Path từ file `.heapsnapshot` mẫu (Assignment Ch 5).
  4. Viết Performance Budget + Performance RFC hoàn chỉnh 1 trang (Assignment Ch 7).
- **1 Capstone Project cuối khóa:** Nộp bảng đối chiếu Benchmark trước/sau tối ưu của *ShopFast Enterprise* kèm screenshot Memory Timeline & Lighthouse CI pass.

---

## Phần 5: Chiến lược Ra mắt & Sản xuất trên Udemy (Go-To-Market & Production Roadmap)

### 5.1. Phễu Chuyển đổi Độc quyền: Beginner (Free) → Advanced (Paid)

Bạn đang nắm một lợi thế cực lớn mà ít giảng viên Udemy có được: **một sản phẩm miễn phí chất lượng cao đang chạy live (`https://tuanlee-tech.github.io/frontend-perf/`)**.
- **Trên Repo / PWA Beginner:** Đặt thẻ lộ trình khóa Advanced ở `CourseHub.vue` (đã có khung `courses.advanced` sẵn sàng) và ở phần "Bước tiếp theo" của Bài 5.5 + trang Capstone: gắn badge **"Nâng cấp lên khóa Staff/Advanced trên Udemy"** kèm **Coupon giảm giá dành riêng cho học viên khóa Beginner**.
- **Giá trị giữ chân trên Companion Hub:** Học viên mua khóa Udemy được cấp đường dẫn truy cập nhánh `/advanced/` trên cùng PWA này để dùng **Interactive Simulators, Flashcards nâng cao và Checkpoint `courses.advanced`**.

### 5.2. Danh sách 4 Bài Bắt buộc Mở **Free Preview** trên Udemy để Chốt Sale

Học viên Senior trước khi bỏ tiền mua khóa Udemy sẽ xem thử bài preview để đánh giá **"Ông giảng viên này có thực chiến thật không hay chỉ chém gió đọc tài liệu?"**. Hãy mở Free Preview đúng 4 bài này:
1. **Bài 0.1 (`12m`):** *Nghịch lý Lab vs. Field* — đấm thẳng vào nỗi đau "Lighthouse 100 nhưng web vẫn bị chửi chậm".
2. **Bài 2.2 (`18m`):** *Giải phẫu Hydration & Uncanny Valley* — chứng minh trình độ thực chiến Framework + Browser Internals.
3. **Bài 4.2 (`18m`):** *Bắt tận tay hung thủ INP ngoài Production bằng LoAF API* — kiến thức mới 2025–2026 rất hiếm khóa Udemy có.
4. **Bài 5.3 (`20m`):** *Săn Memory Leak bằng 3-Snapshot Comparison & Retainers Tree* — màn demo DevTools cực "đã mắt", thể hiện đẳng cấp Staff ngay lập tức.

### 5.3. Kịch bản Promo Video 2 Phút (Course Landing Video)

- **`0:00 – 0:25` (Hook đánh thẳng nỗi đau):** *"Nếu sếp bạn hỏi: Tại sao điểm Lighthouse là 98 mà khách hàng vẫn bỏ giỏ hàng vì web giật? — Và câu trả lời duy nhất của bạn là 'để em bọc thêm useMemo', thì khóa học này dành cho bạn."*
- **`0:25 – 1:00` (Show Proof — Không nói suông):** Quay nhanh 3 cảnh thực chiến: (1) Flame Chart thấy rõ Hydration Uncanny Valley + LoAF; (2) Chrome Memory Tab tìm ra Detached DOM Leak; (3) Navigation về 0ms nhờ BFCache & Speculation Rules.
- **`1:00 – 1:35` (Giới thiệu Hệ sinh thái Độc quyền):** Show **Companion VitePress PWA Hub + Interactive Simulators + Xưởng ShopFast Enterprise** — chứng minh học viên không phải chỉ xem video rồi quên.
- **`1:35 – 2:00` (Cam kết Đầu ra & CTA):** Khẳng định sự khác biệt với khóa Beginner miễn phí, nói rõ đối tượng phù hợp (Mid → Senior → Staff) và kêu gọi xem ngay 4 bài Free Preview.

### 5.4. Lộ trình Sản xuất 4 Giai đoạn (Tránh Sa lầy Viết Kịch bản Rồi Bỏ Dở)

> **Quy tắc sản xuất tối quan trọng:** **Dựng Lab và Đo số liệu TRƯỚC khi viết slide hay quay video.** Nếu Lab không tái tạo được nút thắt rõ rệt trên màn hình, đừng giảng bài đó vội.

| Giai đoạn | Thời lượng dự kiến | Công việc cốt lõi | Tiêu chí hoàn thành (Gate) |
| :--- | :---: | :--- | :--- |
| **GĐ 1: Dựng Xưởng Lab & Benchmark** | Tuần 1–3 | Code xong `ShopFast Enterprise` (`v1-incident` & `v2-hardened`), Docker setup, lưu sẵn bộ `.json` Trace / `.heapsnapshot` / `.har` chuẩn bị dùng làm mẫu giảng dạy. | 12 nút thắt tái tạo ổn định 100% trên Chrome mới nhất, đo ra số liệu chênh lệch rõ ràng. |
| **GĐ 2: Viết Syllabus Chi tiết & Companion Hub** | Tuần 4–6 | Viết từng bài theo mẫu 4 pha trên `/advanced/` trong repo này; xây 4–5 Interactive Simulators mới (Hydration, RenderingNG Layers, LoAF, Heap Retainers); viết Quiz & Flashcards. | Đủ khung nội dung, diagram & checkpoint trên nhánh `/advanced/` (ẩn link hoặc preview branch). |
| **GĐ 3: Quay & Dựng Video Chuẩn 15–20p** | Tuần 7–11 | Quay màn hình 1080p/60fps font code to rõ (18px+), âm thanh sạch, cắt bỏ đoạn gõ lặp thừa; ghép diagram hoạt họa từ Companion Hub trực tiếp vào video khi giảng Pha 2. | Hoàn thiện 43 video + Promo 2 phút, audio đạt chuẩn Udemy (-14 LUFS, không tạp âm). |
| **GĐ 4: Beta Test & Ra mắt (Launch)** | Tuần 12 | Mời 5–10 lập trình viên Mid/Senior học thử 2 chương khó nhất (Ch 2 & Ch 5) để soi chỗ quá tải nhận thức → chỉnh lại nhịp/giải thích → Public lên Udemy + bật nút trên CourseHub. | Tỷ lệ hiểu bài & hoàn thành Lab Beta > 85%, không có bug môi trường Lab. |

---

## Phần 6: Bộ Tiêu chuẩn Kiểm duyệt Giáo án Cấp Staff (10-Point Quality Rubric)

Trước khi bắt tay vào soạn chi tiết từng bài giảng (từ bài 0.1 đến 7.5), hãy dùng 10 câu hỏi kiểm tra này để loại bỏ nội dung thừa hoặc ảo tưởng kỹ thuật:

- [ ] **1. Có lặp lại khóa Beginner không?** *(Nếu bài đó đang giải thích lại CRP 6 bước hoặc `async`/`defer` căn bản → cắt bỏ, thay bằng link tham chiếu về `/beginner/`).*
- [ ] **2. Có mở đầu bằng Án lệ Production / Trace lỗi không?** *(Tránh mở đầu kiểu từ điển định nghĩa).*
- [ ] **3. Có chứng minh bằng số liệu định lượng trước/sau không?** *(Không nói chung chung "cách này nhanh hơn nhiều" mà phải nêu rõ ms, KB, VRAM MB hoặc phân vị p75).*
- [ ] **4. Có tách biệt rõ Lab vs. Field Data không?** *(Luôn nhắc học viên kiểm tra điều kiện mạng 4G, CPU 4x/Calibrated và thiết bị mục tiêu).*
- [ ] **5. Có nêu rõ Trade-off & Điều kiện Phản tác dụng không?** *(Mỗi kỹ thuật tối ưu đều có giá phải trả: SSR tốn TTFB/server cost, `will-change` tốn VRAM, `Speculation Rules` tốn bandwidth/side-effect, Workers tốn serialization cost).*
- [ ] **6. Tải nhận thức có được phân lớp chưa?** *(Ý chính nằm trong video 15–20p; chi tiết C++/V8 spec quá sâu được đẩy xuống `::: details Principal Deep-Dive` trên Companion Hub).*
- [ ] **7. Kiến thức có cập nhật chuẩn Trình duyệt 2025–2026 không?** *(Dùng INP thay FID, đề cập LoAF, Speculation Rules, `scheduler.yield()`, Zstd/Compression Dictionaries, RenderingNG, Vite/Rolldown thay vì các API đã deprecated).*
- [ ] **8. Có gắn được trực tiếp với bài tập trên *ShopFast Enterprise* không?** *(Không dạy lý thuyết suông mà học viên không sờ được vào code/tool).*
- [ ] **9. Có nhắc tới góc nhìn đa trình duyệt (Chromium vs. Safari WebKit vs. Firefox) không?** *(Tránh dạy những API chỉ chạy trên Chrome như `memory` hay `LoAF` mà quên cảnh báo compatibility khi triển khai RUM cho khách hàng iOS).*
- [ ] **10. Bài giảng có giúp học viên trả lời được câu hỏi "Làm sao bảo vệ quyết định này trước PM / Backend / Tech Lead?" không?** *(Giữ đúng chất Staff/Principal Engineer xuyên suốt toàn khóa học).*
