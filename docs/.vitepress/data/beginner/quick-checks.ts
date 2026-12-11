export interface QuickCheckItem {
  id: string
  badge?: string
  question: string
  options: [string, string, string]
  answer: 0 | 1 | 2
  explanation: string
}

export const BEGINNER_QUICK_CHECKS: Record<string, QuickCheckItem> = {
  ch0_l1: {
    id: 'ch0_l1',
    badge: 'Core Web Vitals',
    question:
      'Sếp gửi ảnh Lighthouse chấm 99/100 trên MacBook của sếp, nhưng báo cáo người dùng thật (CrUX) vẫn báo trang bị "Kém" (Poor). Giải thích nào chuẩn nhất?',
    options: [
      'Lighthouse bị lỗi cache nên chấm nhầm điểm cao hơn thực tế.',
      'Lighthouse chỉ đo lúc tải trang tự động trong phòng Lab (TBT), còn người dùng thật chạy mạng 4G / máy yếu và tương tác thật (INP, LCP p75).',
      'Chỉ cần đổi sang đo bằng chế độ Desktop trong Lighthouse là số liệu sẽ khớp với CrUX.',
    ],
    answer: 1,
    explanation:
      'Aha! Lab Data (Lighthouse) kiểm tra trong môi trường giả lập cố định và không bấm thử nút như người dùng thật. Còn Field Data (CrUX) lấy phân vị thứ 75 (p75) từ hàng nghìn thiết bị & mạng 4G ngoài đời thực — nơi nút thắt LCP, INP, CLS mới bộc lộ rõ.',
  },
  ch0_l2: {
    id: 'ch0_l2',
    badge: 'Môi trường đo',
    question:
      'Bạn bật DevTools đo hiệu năng web của công ty ngay trên cửa sổ Chrome thường đang mở 15 tab và cài AdBlock + React DevTools. Kết quả này dễ bị sai lệch vì sao?',
    options: [
      'Extension chèn script phụ vào trang và giữ nguyên Cache/CPU bận khiến kết quả đo không lặp lại chuẩn xác được.',
      'Chrome tự động tắt JIT compiler khi bạn mở trên 10 tab.',
      'DevTools tự động ép tốc độ mạng về 3G nếu phát hiện extension đang chạy.',
    ],
    answer: 0,
    explanation:
      'Aha! Các extension (AdBlock, Grammarly, React DevTools...) bơm thêm mã JS/CSS vào mọi trang bạn mở, làm phình Main Thread và Network. Luôn đo hiệu năng trong Guest Profile hoặc Incognito không extension để có đường chuẩn sạch.',
  },
  ch1_l1: {
    id: 'ch1_l1',
    badge: 'CRP & Rendering',
    question:
      'Bạn ẩn một danh sách 2.000 thẻ sản phẩm ở cuối trang bằng CSS `visibility: hidden` để mong trình duyệt "bỏ qua không cần tính toán bố cục". Kết quả thực tế là gì?',
    options: [
      'Trình duyệt loại bỏ 2.000 thẻ khỏi Render Tree nên không tốn chút chi phí Layout nào.',
      '2.000 thẻ vẫn nằm trong Render Tree và VẪN bị tính Layout bình thường vì chúng vẫn chiếm không gian trên trang.',
      'Trình duyệt chỉ tính Layout khi người dùng cuộn xuống tới vị trí đó.',
    ],
    answer: 1,
    explanation:
      'Aha! Chỉ `display: none` mới loại phần tử khỏi Render Tree. Còn `visibility: hidden` hay `opacity: 0` vẫn giữ nguyên vị trí hình học, nên bước Layout (Reflow) vẫn phải tính toán toàn bộ 2.000 hộp đó!',
  },
  ch1_l2: {
    id: 'ch1_l2',
    badge: 'Render Blocking',
    question:
      'Khi bạn gắn `<link rel="stylesheet" href="/print.css" media="print" />` trong `<head>`, trình duyệt xử lý file `print.css` như thế nào lúc người dùng đang xem trên màn hình?',
    options: [
      'Bỏ qua hoàn toàn, không tải file `print.css` về máy trừ khi người dùng bấm Ctrl+P.',
      'Vẫn tải file `print.css` về (với độ ưu tiên thấp), nhưng KHÔNG chặn quá trình render màn hình ban đầu.',
      'Vẫn dừng vẽ màn hình chờ `print.css` tải xong để đảm bảo CSSOM đầy đủ.',
    ],
    answer: 1,
    explanation:
      'Aha! CSS có thuộc tính `media` không khớp (`media="print"`, hay `media="(min-width: 1024px)"` trên mobile) vẫn được tải ở mức độ ưu tiên thấp để sẵn sàng khi cần, nhưng trở thành Non-Render-Blocking — trình duyệt vẽ trang ngay mà không phải đợi nó!',
  },
  ch1_l3: {
    id: 'ch1_l3',
    badge: 'Parser Blocking',
    question:
      'Một `<script>` nhỏ inline viết ngay trong `<head>` phía dưới `<link rel="stylesheet" href="/slow.css">` (mất 2 giây để tải). Điều gì sẽ xảy ra với HTML Parser?',
    options: [
      'Script inline không cần tải qua mạng nên chạy tức thì ở 0ms, HTML Parser không bị dừng.',
      'HTML Parser vẫn phải ĐÓNG BĂNG suốt 2 giây chờ `slow.css` xây xong CSSOM trước khi chạy script inline đó.',
      'Trình duyệt bỏ qua CSSOM và chạy script inline trước để đỡ mất thời gian.',
    ],
    answer: 1,
    explanation:
      'Aha! Vì JavaScript có thể hỏi thông tin style (`getComputedStyle`), trình duyệt không dám chạy bất kỳ `<script>` đồng bộ nào (kể cả inline!) nếu CSSOM phía trên nó chưa tải xong. Một file CSS chậm kéo theo cả script inline biến thành Parser-Blocking!',
  },
  ch1_l4: {
    id: 'ch1_l4',
    badge: 'Preload Scanner',
    question:
      'Trong 4 cách nhúng ảnh banner chính (Hero LCP) dưới đây, cách nào khiến Preload Scanner "mù tịt" và tải ảnh muộn nhất?',
    options: [
      'Dùng `<img src="/hero.webp" alt="Banner">` viết trực tiếp trong HTML.',
      'Dùng `<div class="hero" style="background-image: url(/hero.webp)">` hoặc chờ file CSS ngoài tải ảnh nền.',
      'Dùng `<img src="/hero.webp" fetchpriority="high" alt="Banner">`.',
    ],
    answer: 1,
    explanation:
      'Aha! Preload Scanner chỉ quét nhanh mã HTML thô để tìm `src` của thẻ `<img>`, `<script>`, `<link>`. Nó KHÔNG đọc CSS background-image cho đến khi DOM + CSSOM dựng xong và tính Style. Giấu ảnh LCP trong CSS khiến ảnh mất hẳn lượt tải sớm!',
  },
  ch1_l5: {
    id: 'ch1_l5',
    badge: 'Tư duy tối ưu',
    question:
      'Đồng nghiệp khuyên: "Cứ quăng hết thẻ `<script>` xuống ngay trước `</body>` là chuẩn tối ưu nhất rồi, không cần `defer` làm gì". Vì sao lời khuyên này chưa tối ưu bằng `<script defer>` trong `<head>`?',
    options: [
      'Script đặt cuối `<body>` không truy cập được vào các phần tử DOM phía trên.',
      'Đặt cuối `<body>` bắt trình duyệt phải parse HTML tới cuối trang mới biết file JS tồn tại để tải, làm mất cơ hội tải song song từ sớm.',
      'Script đặt cuối `<body>` luôn chạy chậm hơn 2 lần so với đặt trong `<head>`.',
    ],
    answer: 1,
    explanation:
      'Aha! Nếu file HTML nặng hoặc CSSOM phía trên làm chậm parser chính, `<script>` cuối `<body>` bị phát hiện muộn hơn so với `<script defer>` đặt trong `<head>`. Hơn nữa, `defer` đảm bảo tải song song từ mili-giây đầu tiên mà không chặn parser!',
  },
  ch1_l6: {
    id: 'ch1_l6',
    badge: 'Tư duy Hệ thống',
    question:
      'Bạn đo một trang web có tới 10 ảnh JPEG tổng 3MB nhưng 1 file `style.css` nặng 40KB và 1 file `app.js` 300KB đặt đồng bộ trong `<head>`. Để rút ngắn Critical Path Length xuống nhanh nhất trước tiên, bạn xử lý thứ tự nào?',
    options: [
      'Nén 10 bức ảnh trước vì 3MB nặng hơn gấp nhiều lần CSS/JS.',
      'Xử lý `style.css` và `app.js` đồng bộ trong `<head>` trước vì chúng là Critical Resources chặn toàn bộ quá trình vẽ trang.',
      'Xóa bớt thẻ HTML trong `<body>` để DOM nhẹ đi.',
    ],
    answer: 1,
    explanation:
      'Aha! Ảnh thông thường tranh chấp băng thông chứ KHÔNG chặn CRP (trình duyệt vẫn vẽ chữ & layout khi ảnh đang tải). Còn CSS & JS đồng bộ trong `<head>` giữ chặt cánh cổng First Paint — xử lý chúng trước sẽ kéo tụt FCP và LCP tức thì!',
  },
  ch2_l1: {
    id: 'ch2_l1',
    badge: 'Chi phí Tài nguyên',
    question:
      'Cùng dung lượng nén **200 KB** tải qua mạng, tại sao 200 KB JavaScript thường gây "đau khổ" cho điện thoại tầm trung hơn gấp nhiều lần 200 KB ảnh WebP?',
    options: [
      'Vì server luôn gửi file ảnh bằng giao thức nhanh hơn gửi file JS.',
      'Vì ảnh giải mã chủ yếu trên luồng nền, còn 200 KB JS giải nén ra thành ~700KB–1MB code thô rồi ép V8 Parse, Compile & Execute ngay trên Main Thread.',
      'Vì trình duyệt không bao giờ lưu cache cho file JavaScript.',
    ],
    answer: 1,
    explanation:
      'Aha! Byte-for-byte không hề bằng nhau! Ảnh chỉ cần giải mã (thường off-main-thread) rồi vẽ. Còn JavaScript bắt Main Thread phải parse cú pháp, biên dịch bytecode và thực thi — khóa cứng khả năng cuộn và bấm nút của người dùng!',
  },
  ch2_l2: {
    id: 'ch2_l2',
    badge: 'Code Splitting',
    question:
      'Một tính năng "Xuất hóa đơn PDF" kéo theo thư viện 350 KB, nhưng chỉ 3% người dùng bấm nút này. Cách tách code nào mang lại tác động tức thì nhất cho 97% người còn lại?',
    options: [
      'Vẫn import tĩnh ở đầu file rồi cấu hình Vite tách thư viện đó vào `manualChunks` tải ngay lúc mở trang.',
      'Dùng `await import("./pdf-export.js")` ngay bên trong hàm xử lý `click` của nút Xuất PDF (Interaction-based Splitting).',
      'Chuyển sang dùng thẻ `<script defer>` cho toàn bộ bundle 1.5MB.',
    ],
    answer: 1,
    explanation:
      'Aha! Nếu chỉ tách sang `manualChunks` mà vẫn `import` tĩnh ở đầu trang, trình duyệt vẫn bắt người dùng tải ngay lúc khởi động. Dùng Dynamic `import()` trong sự kiện click giúp 97% người dùng không tốn 1 byte nào cho thư viện PDF!',
  },
  ch2_l3: {
    id: 'ch2_l3',
    badge: 'Tree Shaking',
    question:
      'Bạn chỉ cần hàm `formatDate` nên viết `import { debounce } from "./utils"`. Tuy nhiên file `utils/index.js` lại đóng gói bằng `export default { debounce, chart, heavyCsv }`. Khi build production, chuyện gì xảy ra?',
    options: [
      'Rollup/Webpack tự động xóa `chart` và `heavyCsv` vì bạn chỉ destructure `debounce`.',
      'Cả `chart` và `heavyCsv` vẫn nằm nguyên trong bundle vì bundler không dám mổ xẻ một object `export default` động.',
      'Build báo lỗi không cho phép dùng `export default`.',
    ],
    answer: 1,
    explanation:
      'Aha! Bundler thực hiện phân tích tĩnh (Static Analysis) trên câu lệnh ESM `import { fn }`/`export function fn`. Nếu bạn gói tất cả vào một object `export default { ... }`, Tree Shaking gần như bất lực trước các thuộc tính bên trong object đó!',
  },
  ch2_l4: {
    id: 'ch2_l4',
    badge: 'Minify & Compress',
    question:
      'Muốn nén mạnh nhất có thể, một kỹ sư chỉnh Nginx bật nén động **Brotli mức 11** cho mọi API JSON và trang HTML sinh động theo từng request. Hậu quả dễ gặp khi traffic tăng cao là gì?',
    options: [
      'Trình duyệt không giải nén nổi Brotli mức 11.',
      'CPU server bị quá tải khi nén thời gian thực, làm TTFB tăng vọt thay vì nhanh hơn.',
      'File sau nén bị lỗi chính tả biến JavaScript.',
    ],
    answer: 1,
    explanation:
      'Aha! Brotli level 11 rất chậm — nó sinh ra để **nén tĩnh 1 lần lúc build (pre-compress)** cho JS/CSS! Với phản hồi động trên server (HTML SSR, JSON API), chỉ nên dùng Brotli level 4–5 (hoặc Zstd/Gzip mức cân bằng) để giữ TTFB cực thấp.',
  },
  ch3_l1: {
    id: 'ch3_l1',
    badge: 'Lazy Loading',
    question:
      'Một lập trình viên tận tâm gắn `loading="lazy"` cho **toàn bộ 100% thẻ `<img>`** trên trang web, kể cả ảnh Banner đầu trang (Hero LCP). Điểm LCP thay đổi thế nào?',
    options: [
      'LCP nhanh hẳn lên vì trình duyệt dồn toàn bộ băng thông cho text trước.',
      'LCP chậm đi rõ rệt vì ảnh Hero mất quyền tải sớm từ Preload Scanner và phải đợi CSS + Layout xong mới bắt đầu tải.',
      'Không ảnh hưởng gì vì Chrome bỏ qua `loading="lazy"` cho mọi ảnh.',
    ],
    answer: 1,
    explanation:
      'Aha! Đây là sai lầm kinh điển nhất khi tối ưu ảnh! Ảnh Hero/LCP nằm ngay trong màn hình đầu tiên cần tải **càng sớm càng tốt** (không `lazy`, nên kèm `fetchpriority="high"`). Chỉ `loading="lazy"` những ảnh nằm bên dưới vùng cuộn!',
  },
  ch3_l2: {
    id: 'ch3_l2',
    badge: 'Async & Defer',
    question:
      'Hai thẻ script trong `<head>`: `<script async src="A.js">` (file nặng 300KB) và `<script async src="B.js">` (file nhẹ 10KB, phụ thuộc vào biến do A.js tạo). Lỗi nào rất dễ xảy ra?',
    options: [
      'Trình duyệt bắt buộc chờ A.js tải và chạy xong mới tải B.js.',
      'B.js tải xong trước và chạy ngay lập tức trước A.js → văng lỗi `ReferenceError` ngẫu nhiên tùy tốc độ mạng!',
      'Cả hai file đều không chạy cho đến khi `DOMContentLoaded`.',
    ],
    answer: 1,
    explanation:
      'Aha! `async` tuân theo quy luật "ai tải xong trước thì ngắt Parser và chạy trước", hoàn toàn KHÔNG đảm bảo thứ tự. Nếu các script phụ thuộc nhau hoặc cần DOM hoàn chỉnh, hãy dùng `defer` (hoặc `type="module"`).',
  },
  ch3_l3: {
    id: 'ch3_l3',
    badge: 'Preload & Prefetch',
    question:
      'Bạn gắn `<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2">` nhưng quên thuộc tính `crossorigin`. Mở DevTools Network bạn sẽ thấy bất ngờ gì?',
    options: [
      'Trình duyệt chặn không cho hiển thị chữ.',
      'Trình duyệt tải file `inter.woff2` TỚI 2 LẦN qua mạng (lãng phí gấp đôi băng thông)!',
      'File font tự động chuyển thành `prefetch` với độ ưu tiên Lowest.',
    ],
    answer: 1,
    explanation:
      'Aha! Theo đặc tả trình duyệt, CSS `@font-face` luôn tải font ở chế độ CORS ẩn danh (`anonymous`). Nếu thẻ `<link rel="preload">` thiếu `crossorigin`, trình duyệt coi đó là 2 request thuộc 2 cache partition khác nhau và tải lại file font thêm 1 lần nữa!',
  },
  ch3_l4: {
    id: 'ch3_l4',
    badge: 'Preconnect',
    question:
      'Thấy `preconnect` giúp bắt tay DNS + TCP + TLS trước nên hay, bạn chèn hẳn **12 thẻ `<link rel="preconnect">`** cho đủ mọi domain đối tác ở `<head>`. Tác dụng phụ nào xuất hiện?',
    options: [
      '12 kết nối mạng chạy song song giúp mọi domain đều nhanh gấp đôi.',
      'Tranh chấp CPU/băng thông bắt tay TLS ở những mili-giây đầu quý giá với tài nguyên Critical, và các socket không dùng trong ~10s sẽ bị tự đóng lãng phí.',
      'Trình duyệt tự động chặn 8 domain cuối không cho kết nối nữa.',
    ],
    answer: 1,
    explanation:
      'Aha! Mỗi TLS handshake tốn vòng khứ hồi mạng và CPU crypto. Chỉ giữ `preconnect` cho **2–4 domain tối quan trọng** sẽ dùng ngay lập tức; các domain phụ còn lại dùng `dns-prefetch` nhẹ nhàng hơn nhiều!',
  },
  ch3_l5: {
    id: 'ch3_l5',
    badge: 'Critical CSS',
    question:
      'Vì sao kỹ thuật nhúng Critical CSS vào `<head>` luôn đặt mục tiêu giữ tổng phản hồi ban đầu (HTTP headers + HTML + Critical CSS) gọn trong khoảng **~14 KB đã nén**?',
    options: [
      'Vì thẻ `<style>` trong HTML giới hạn dung lượng tối đa là 14 KB.',
      'Do thuật toán TCP Slow-Start thường gửi tối đa ~10 gói tin (~14 KB) trong vòng khứ hồi dữ liệu đầu tiên (first data RTT) để trình duyệt vẽ trang ngay mà không phải chờ thêm RTT.',
      'Vì chuẩn HTTP/2 không cho phép file HTML lớn hơn 14 KB.',
    ],
    answer: 1,
    explanation:
      'Aha! Nếu phản hồi ban đầu gói gọn trong cửa sổ ~14 KB đầu tiên sau khi bắt tay kết nối, trình duyệt nhận trọn bộ HTML + CSS cốt lõi chỉ sau **1 vòng khứ hồi dữ liệu** và vẽ ra khung hình đầu tiên cực sớm!',
  },
  ch4_l1: {
    id: 'ch4_l1',
    badge: 'Event Loop',
    question:
      'Một hàm dùng `Promise.resolve().then(loop)` tự gọi đệ quy chính nó liên tục bằng **Microtask** (không dùng `setTimeout`). Giao diện web sẽ ở trạng thái nào?',
    options: [
      'Giao diện vẫn cuộn và bấm mượt 60fps vì Promise chạy bất đồng bộ.',
      'Trang web ĐƠ CỨNG hoàn toàn (tab treo) vì Microtask Queue phải xả SẠCH 100% trước khi Event Loop được phép bước sang Rendering Pipeline.',
      'Trình duyệt tự động cắt Microtask sau 16ms để nhường cho Paint.',
    ],
    answer: 1,
    explanation:
      'Aha! Bẫy kinh điển của "bất đồng bộ"! Microtask (`Promise.then`) được vắt cạn sạch sẽ ở cuối MỖI macrotask trước khi trình duyệt kịp chạy `rAF → Style → Layout → Paint`. Đệ quy Microtask vô tận = khóa chết bước vẽ khung hình!',
  },
  ch4_l2: {
    id: 'ch4_l2',
    badge: 'Long Task',
    question:
      'Để bẻ nhỏ một Long Task 300ms, tại sao dùng `await scheduler.yield()` (trên Chrome/Edge hiện đại) thường giúp tác vụ hoàn tất mượt và giữ thứ tự tốt hơn `setTimeout(fn, 0)`?',
    options: [
      'Vì `scheduler.yield()` đẩy hàm sang chạy trên một CPU Thread riêng biệt như Web Worker.',
      'Vì `scheduler.yield()` nhường Main Thread cho thao tác người dùng/render frame, rồi được ưu tiên chạy tiếp PHẦN CÒN LẠI trước các Macrotask bên thứ 3 khác (còn `setTimeout` bị đá xuống cuối hàng đợi và có thể dính 4ms clamping).',
      'Vì `scheduler.yield()` tự động biến code đồng bộ thành GPU shader.',
    ],
    answer: 1,
    explanation:
      'Aha! `setTimeout(0)` đẩy phần việc còn lại ra tận cuối Task Queue nên dễ bị chen ngang bởi script quảng cáo/tracking và bị kẹp trễ tối thiểu 4ms khi lồng sâu. `scheduler.yield()` vừa biết nhường input, vừa giữ vị trí ưu tiên để nối tiếp công việc của chính bạn!',
  },
  ch5_l1: {
    id: 'ch5_l1',
    badge: 'Network Waterfall',
    question:
      'Trong thanh Waterfall của DevTools Network Tab, file `hero.js` có dải **TTFB (màu xanh lá)** dài tới 1.2 giây còn **Content Download (màu xanh dương)** chỉ mất 25ms. Bạn cần tối ưu ở đâu trước?',
    options: [
      'Nén nhỏ file `hero.js` hơn nữa để rút ngắn 25ms tải.',
      'Tối ưu phía Backend / Server xử lý, Database hoặc cấu hình CDN Edge Cache vì vấn đề nằm ở thời gian chờ byte đầu tiên (TTFB 1.2s).',
      'Thay thế DNS-Prefetch bằng `loading="lazy"`.',
    ],
    answer: 1,
    explanation:
      'Aha! Thanh màu xanh lá (Waiting for server response / TTFB) phản ánh thời gian từ lúc gửi request tới khi nhận byte đầu tiên từ server. Nén file client không cứu được TTFB 1.2s — đây là tín hiệu chỉ thẳng về Backend / Cache / Edge!',
  },
  ch5_l2: {
    id: 'ch5_l2',
    badge: 'Network Tab nâng cao',
    question:
      'Ở cột `Size` trong Network Tab, một request ghi dòng trên `251 kB` và dòng dưới `250 kB`. Tại sao số bytes truyền qua mạng (`Transferred`) lại NHỈNH HƠN kích thước thật (`Resource`)?',
    options: [
      'Do trình duyệt tự nhân đôi dung lượng file để dự phòng lỗi mạng.',
      'Do file nhỏ hoặc đã nén kém không giảm thêm được, trong khi dòng `Transferred` tính CỘNG CẢ HTTP Response Headers (~1 kB) truyền qua mạng!',
      'Do lỗi hiển thị đơn vị KB và KiB của Chrome.',
    ],
    answer: 1,
    explanation:
      'Aha! Dòng trên (`Transferred`) = kích thước payload sau nén + **HTTP Response Headers** (Cookie, CSP, Cache headers...). Dòng dưới (`Resource`) = kích thước payload thực tế sau khi giải nén!',
  },
  ch5_l3: {
    id: 'ch5_l3',
    badge: 'Lighthouse Tab',
    question:
      'Khi chạy Lighthouse ở chế độ mặc định (Simulated Throttling), kết quả có một đặc điểm quan trọng nào mà bạn cần nhớ để không hiểu nhầm số liệu trên thanh Waterfall?',
    options: [
      'Lighthouse đo trực tiếp trên mạng 4G thật của nhà mạng bạn đang dùng.',
      'Chrome chạy tải trang ở tốc độ tối đa của máy bạn trước rồi mới dùng mô hình toán học mô phỏng lại chậm hơn (Simulated), nên muốn đo trace thực tế chính xác theo từng ms bạn nên dùng DevTools Throttling hoặc Performance Tab.',
      'Lighthouse chỉ chấm điểm CSS chứ không đo JavaScript.',
    ],
    answer: 1,
    explanation:
      'Aha! Simulated Throttling chạy cực nhanh và ổn định để so sánh tương đối, nhưng muốn phân tích chính xác tương tác thời gian thực trên Main Thread hay Waterfall có giới hạn băng thông thật, hãy đo trong Performance/Network Tab với CPU/Network throttling!',
  },
  ch5_l4: {
    id: 'ch5_l4',
    badge: 'Coverage Tab',
    question:
      'Vừa mở trang chủ lên, tab **Coverage** báo file `utils.js` có tới **85% mã màu đỏ (Unused)**. Hành động nào sau đây CỰC KỲ NGUY HIỂM nếu làm ngay?',
    options: [
      'Kiểm tra xem trong 85% đó có hàm nào chỉ chạy khi bấm mở Modal, Giỏ hàng hoặc Đăng nhập hay không.',
      'Copy toàn bộ phần code màu đỏ đó xóa thẳng tay ngay lập tức vì nghĩ rằng web không dùng tới.',
      'Cân nhắc tách phần dùng khi bấm nút sang `import()` động.',
    ],
    answer: 1,
    explanation:
      'Aha! Coverage chỉ ghi lại những dòng code ĐÃ CHẠY tính đến thời điểm đó! Một modal chưa mở hay form thanh toán chưa bấm sẽ bị tô đỏ 100%. Xóa mù mà không bấm thử các luồng tương tác là cách nhanh nhất để... phá sập production!',
  },
  ch5_l5: {
    id: 'ch5_l5',
    badge: 'Performance Tab',
    question:
      'Trên biểu đồ Main Thread của tab Performance, bạn nhìn thấy một thanh màu vàng có **tam giác đỏ góc trên bên phải** ngay bên dưới thời điểm người dùng click chuột, và phía trên có **hình thoi màu tím** ở hàng Layout Shifts. Cặp dấu hiệu này báo hiệu điều gì?',
    options: [
      'Lỗi mạng mất kết nối 404 và lỗi tải font chữ.',
      'Có một **Long Task (>50ms)** do JavaScript làm đơ phản hồi (nguy cơ hỏng INP) VÀ một sự cố **giật nhảy bố cục** bất ngờ (hỏng CLS).',
      'Trang web đang chạy mượt mà ở 120fps trên GPU.',
    ],
    answer: 1,
    explanation:
      'Aha! Bạn đã đọc được ngôn ngữ trực quan cốt lõi của Performance Tab: **Tam giác đỏ** = Long Task (>50ms) đe dọa INP; **Hình thoi tím ở track Layout Shifts** = khung hình xảy ra nhảy layout làm tăng CLS!',
  },
}
