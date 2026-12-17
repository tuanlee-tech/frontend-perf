export interface QuickCheckItem {
  id: string
  promptLabel: string
  question: string
  options: [string, string, string]
  answer: 0 | 1 | 2
  explanation: string
}

export const BEGINNER_QUICK_CHECKS: Record<string, QuickCheckItem> = {
  ch0_l1: {
    id: 'ch0_l1',
    promptLabel: 'Nếu gặp ca này ở dự án thật',
    question:
      'Sếp gửi ảnh Lighthouse chấm 99/100 trên MacBook của sếp, nhưng báo cáo người dùng thật (CrUX) vẫn báo trang bị "Kém" (Poor). Giải thích nào chuẩn nhất?',
    options: [
      'Lighthouse bị lỗi cache nên chấm nhầm điểm cao hơn thực tế.',
      'Lighthouse chỉ đo lúc tải trang tự động trong phòng Lab (TBT), còn người dùng thật chạy mạng 4G / máy yếu và tương tác thật (INP, LCP p75).',
      'Chỉ cần đổi sang đo bằng chế độ Desktop trong Lighthouse là số liệu sẽ khớp với CrUX.',
    ],
    answer: 1,
    explanation:
      'Lab Data (Lighthouse) chỉ chạy trong môi trường giả lập cố định và không bấm thử nút như người dùng thật. Còn Field Data (CrUX) tổng hợp ở phân vị thứ 75 (p75) từ hàng nghìn thiết bị và mạng 4G ngoài đời — nơi các nút thắt LCP, INP, CLS mới lộ rõ.',
  },
  ch0_l2: {
    id: 'ch0_l2',
    promptLabel: 'Theo bạn, nguyên nhân nằm ở đâu?',
    question:
      'Bạn bật DevTools đo hiệu năng web của công ty ngay trên cửa sổ Chrome thường đang mở 15 tab và cài AdBlock + React DevTools. Kết quả này dễ bị sai lệch vì sao?',
    options: [
      'Extension chèn script phụ vào trang và giữ nguyên Cache/CPU bận khiến kết quả đo không lặp lại chuẩn xác được.',
      'Chrome tự động tắt JIT compiler khi bạn mở trên 10 tab.',
      'DevTools tự động ép tốc độ mạng về 3G nếu phát hiện extension đang chạy.',
    ],
    answer: 0,
    explanation:
      'Các extension (AdBlock, Grammarly, React DevTools...) bơm thêm mã JS/CSS vào mọi trang bạn mở, làm phình Main Thread và Network. Hãy luôn đo trong Guest Profile hoặc Incognito không extension để có đường chuẩn sạch.',
  },
  ch1_l1: {
    id: 'ch1_l1',
    promptLabel: 'Bạn đoán chuyện gì xảy ra?',
    question:
      'Bạn ẩn một danh sách 2.000 thẻ sản phẩm ở cuối trang bằng CSS `visibility: hidden` để mong trình duyệt "bỏ qua không cần tính toán bố cục". Kết quả thực tế là gì?',
    options: [
      'Trình duyệt loại bỏ 2.000 thẻ khỏi Render Tree nên không tốn chút chi phí Layout nào.',
      '2.000 thẻ vẫn nằm trong Render Tree và VẪN bị tính Layout bình thường vì chúng vẫn chiếm không gian trên trang.',
      'Trình duyệt chỉ tính Layout khi người dùng cuộn xuống tới vị trí đó.',
    ],
    answer: 1,
    explanation:
      'Chỉ `display: none` mới loại phần tử khỏi Render Tree. Còn `visibility: hidden` hay `opacity: 0` vẫn giữ nguyên vị trí hình học, nên bước Layout (Reflow) vẫn phải tính toán toàn bộ 2.000 hộp đó.',
  },
  ch1_l2: {
    id: 'ch1_l2',
    promptLabel: 'Đặt mình vào tình huống này',
    question:
      'Khi bạn gắn `<link rel="stylesheet" href="/print.css" media="print" />` trong `<head>`, trình duyệt xử lý file `print.css` như thế nào lúc người dùng đang xem trên màn hình?',
    options: [
      'Bỏ qua hoàn toàn, không tải file `print.css` về máy trừ khi người dùng bấm Ctrl+P.',
      'Vẫn tải file `print.css` về (với độ ưu tiên thấp), nhưng KHÔNG chặn quá trình render màn hình ban đầu.',
      'Vẫn dừng vẽ màn hình chờ `print.css` tải xong để đảm bảo CSSOM đầy đủ.',
    ],
    answer: 1,
    explanation:
      'CSS có thuộc tính `media` không khớp (`media="print"`, hay `media="(min-width: 1024px)"` trên mobile) vẫn được tải ở mức độ ưu tiên thấp để sẵn sàng khi cần, nhưng trở thành Non-Render-Blocking — trình duyệt vẽ trang ngay mà không phải đợi nó.',
  },
  ch1_l3: {
    id: 'ch1_l3',
    promptLabel: 'Thử phán đoán xem',
    question:
      'Một `<script>` nhỏ inline viết ngay trong `<head>` phía dưới `<link rel="stylesheet" href="/slow.css">` (mất 2 giây để tải). Điều gì sẽ xảy ra với HTML Parser?',
    options: [
      'Script inline không cần tải qua mạng nên chạy tức thì ở 0ms, HTML Parser không bị dừng.',
      'HTML Parser vẫn phải ĐÓNG BĂNG suốt 2 giây chờ `slow.css` xây xong CSSOM trước khi chạy script inline đó.',
      'Trình duyệt bỏ qua CSSOM và chạy script inline trước để đỡ mất thời gian.',
    ],
    answer: 1,
    explanation:
      'Vì JavaScript có thể hỏi thông tin style (`getComputedStyle`), trình duyệt không dám chạy bất kỳ `<script>` đồng bộ nào (kể cả inline) nếu CSSOM phía trên nó chưa tải xong. Một file CSS chậm sẽ kéo theo cả script inline biến thành Parser-Blocking.',
  },
  ch1_l4: {
    id: 'ch1_l4',
    promptLabel: 'Nếu gặp ca này ở dự án thật',
    question:
      'Trong 3 cách nhúng ảnh banner chính (Hero LCP) dưới đây, cách nào khiến Preload Scanner không thấy sớm được và tải ảnh muộn nhất?',
    options: [
      'Dùng `<img src="/hero.webp" alt="Banner">` viết trực tiếp trong HTML.',
      'Dùng `<div class="hero" style="background-image: url(/hero.webp)">` hoặc chờ file CSS ngoài tải ảnh nền.',
      'Dùng `<img src="/hero.webp" fetchpriority="high" alt="Banner">`.',
    ],
    answer: 1,
    explanation:
      'Preload Scanner chỉ quét nhanh mã HTML thô để tìm `src` của thẻ `<img>`, `<script>`, `<link>`. Nó không đọc CSS background-image cho đến khi DOM + CSSOM dựng xong và tính Style. Giấu ảnh LCP trong CSS khiến ảnh mất lượt tải sớm.',
  },
  ch1_l5: {
    id: 'ch1_l5',
    promptLabel: 'Gặp câu này lúc review PR, bạn chọn hướng nào?',
    question:
      'Đồng nghiệp khuyên: "Cứ quăng hết thẻ `<script>` xuống ngay trước `</body>` là chuẩn tối ưu nhất rồi, không cần `defer` làm gì". Vì sao lời khuyên này chưa tối ưu bằng `<script defer>` trong `<head>`?',
    options: [
      'Script đặt cuối `<body>` không truy cập được vào các phần tử DOM phía trên.',
      'Đặt cuối `<body>` bắt trình duyệt phải parse HTML tới cuối trang mới biết file JS tồn tại để tải, làm mất cơ hội tải song song từ sớm.',
      'Script đặt cuối `<body>` luôn chạy chậm hơn 2 lần so với đặt trong `<head>`.',
    ],
    answer: 1,
    explanation:
      'Nếu file HTML nặng hoặc CSSOM phía trên làm chậm parser chính, `<script>` cuối `<body>` bị phát hiện muộn hơn so với `<script defer>` đặt trong `<head>`. Ngược lại, `defer` tải song song ngay từ mili-giây đầu tiên mà vẫn không chặn parser.',
  },
  ch1_l6: {
    id: 'ch1_l6',
    promptLabel: 'Bạn ưu tiên xử lý bước nào trước?',
    question:
      'Bạn đo một trang web có tới 10 ảnh JPEG tổng 3MB nhưng có 1 file `style.css` nặng 40KB và 1 file `app.js` 300KB đặt đồng bộ trong `<head>`. Để rút ngắn thời gian vẽ khung hình đầu tiên nhanh nhất, bạn sửa thứ tự nào?',
    options: [
      'Nén 10 bức ảnh trước vì 3MB nặng hơn gấp nhiều lần CSS/JS.',
      'Xử lý `style.css` và `app.js` đồng bộ trong `<head>` trước vì chúng là Critical Resources chặn toàn bộ quá trình vẽ trang.',
      'Xóa bớt thẻ HTML trong `<body>` để DOM nhẹ đi.',
    ],
    answer: 1,
    explanation:
      'Ảnh thông thường tranh chấp băng thông chứ không chặn CRP (trình duyệt vẫn vẽ chữ và layout khi ảnh đang tải). Còn CSS và JS đồng bộ trong `<head>` giữ chặt cánh cổng First Paint — xử lý chúng trước sẽ kéo FCP và LCP xuống rõ rệt.',
  },
  ch2_l1: {
    id: 'ch2_l1',
    promptLabel: 'Cùng dung lượng nhưng chi phí khác nhau thế nào?',
    question:
      'Cùng dung lượng nén 200 KB tải qua mạng, tại sao 200 KB JavaScript thường khiến điện thoại tầm trung khựng nặng hơn nhiều so với 200 KB ảnh WebP?',
    options: [
      'Vì server luôn gửi file ảnh bằng giao thức nhanh hơn gửi file JS.',
      'Vì ảnh giải mã chủ yếu trên luồng nền, còn 200 KB JS giải nén ra thành ~700KB–1MB code thô rồi ép V8 Parse, Compile & Execute ngay trên Main Thread.',
      'Vì trình duyệt không bao giờ lưu cache cho file JavaScript.',
    ],
    answer: 1,
    explanation:
      'Mỗi kilobyte không tiêu tốn tài nguyên như nhau. Ảnh chỉ cần giải mã (thường off-main-thread) rồi vẽ. Còn JavaScript bắt Main Thread phải parse cú pháp, biên dịch bytecode và thực thi — khóa cứng khả năng cuộn và bấm nút của người dùng.',
  },
  ch2_l2: {
    id: 'ch2_l2',
    promptLabel: 'Đặt mình vào bài toán sản phẩm này',
    question:
      'Một tính năng "Xuất hóa đơn PDF" kéo theo thư viện 350 KB, nhưng chỉ 3% người dùng bấm nút này. Cách tách code nào mang lại tác động tức thì nhất cho 97% người còn lại?',
    options: [
      'Vẫn import tĩnh ở đầu file rồi cấu hình Vite tách thư viện đó vào `manualChunks` tải ngay lúc mở trang.',
      'Dùng `await import("./pdf-export.js")` ngay bên trong hàm xử lý `click` của nút Xuất PDF (Interaction-based Splitting).',
      'Chuyển sang dùng thẻ `<script defer>` cho toàn bộ bundle 1.5MB.',
    ],
    answer: 1,
    explanation:
      'Nếu chỉ tách sang `manualChunks` mà vẫn `import` tĩnh ở đầu trang, trình duyệt vẫn tải ngay lúc khởi động. Dùng Dynamic `import()` trong sự kiện click giúp 97% người dùng không tốn byte nào cho thư viện PDF.',
  },
  ch2_l3: {
    id: 'ch2_l3',
    promptLabel: 'Bạn đoán bundler sẽ đóng gói ra sao?',
    question:
      'Bạn chỉ cần hàm `debounce` nhưng file `utils/index.js` lại gom chung bằng `export default { debounce, chart, heavyCsv }`. Khi build production, chuyện gì xảy ra?',
    options: [
      'Rollup/Webpack tự động xóa `chart` và `heavyCsv` vì bạn chỉ dùng `debounce`.',
      'Cả `chart` và `heavyCsv` vẫn nằm nguyên trong bundle vì bundler không dám mổ xẻ một object `export default` động.',
      'Build báo lỗi không cho phép dùng `export default`.',
    ],
    answer: 1,
    explanation:
      'Bundler thực hiện phân tích tĩnh (Static Analysis) trên câu lệnh ESM `import { fn }` / `export function fn`. Nếu gom tất cả vào một object `export default { ... }`, Tree Shaking gần như bất lực trước các thuộc tính bên trong object đó.',
  },
  ch2_l4: {
    id: 'ch2_l4',
    promptLabel: 'Theo bạn, server sẽ gặp chuyện gì?',
    question:
      'Muốn nén mạnh nhất có thể, một kỹ sư chỉnh Nginx bật nén động Brotli mức 11 cho mọi API JSON và trang HTML sinh động theo từng request. Hậu quả dễ gặp khi traffic tăng cao là gì?',
    options: [
      'Trình duyệt không giải nén nổi Brotli mức 11.',
      'CPU server bị quá tải khi nén thời gian thực, làm TTFB tăng vọt thay vì nhanh hơn.',
      'File sau nén bị lỗi chính tả biến JavaScript.',
    ],
    answer: 1,
    explanation:
      'Brotli level 11 rất nặng CPU — nó sinh ra để nén tĩnh 1 lần lúc build (pre-compress) cho JS/CSS. Với phản hồi động trên server (HTML SSR, JSON API), chỉ nên dùng Brotli level 4–5 (hoặc Zstd/Gzip mức cân bằng) để giữ TTFB thấp.',
  },
  ch3_l1: {
    id: 'ch3_l1',
    promptLabel: 'Bạn đoán điểm LCP sẽ thay đổi thế nào?',
    question:
      'Một lập trình viên gắn `loading="lazy"` cho toàn bộ 100% thẻ `<img>` trên trang web, kể cả ảnh Banner đầu trang (Hero LCP). Điểm LCP thay đổi ra sao?',
    options: [
      'LCP nhanh hẳn lên vì trình duyệt dồn toàn bộ băng thông cho text trước.',
      'LCP chậm đi rõ rệt vì ảnh Hero mất quyền tải sớm từ Preload Scanner và phải đợi CSS + Layout xong mới bắt đầu tải.',
      'Không ảnh hưởng gì vì Chrome bỏ qua `loading="lazy"` cho mọi ảnh.',
    ],
    answer: 1,
    explanation:
      'Đây là lỗi rất hay gặp khi cấu hình component `<Image>` dùng chung. Ảnh Hero/LCP nằm ngay trong màn hình đầu tiên cần tải càng sớm càng tốt (bỏ `lazy`, thêm `fetchpriority="high"`), chỉ dùng `loading="lazy"` cho ảnh nằm dưới màn hình.',
  },
  ch3_l2: {
    id: 'ch3_l2',
    promptLabel: 'Nếu gặp 2 thẻ script này ngoài thực tế:',
    question:
      'Hai thẻ script trong `<head>`: `<script async src="A.js">` (300KB) và `<script async src="B.js">` (10KB, phụ thuộc vào biến do A.js tạo). Lỗi nào rất dễ xảy ra?',
    options: [
      'Trình duyệt bắt buộc chờ A.js tải và chạy xong mới tải B.js.',
      'B.js tải xong trước và chạy ngay lập tức trước A.js → văng lỗi `ReferenceError` ngẫu nhiên tùy tốc độ mạng.',
      'Cả hai file đều không chạy cho đến khi `DOMContentLoaded`.',
    ],
    answer: 1,
    explanation:
      '`async` tuân theo quy luật "ai tải xong trước thì ngắt Parser và chạy trước", hoàn toàn không đảm bảo thứ tự. Nếu các script phụ thuộc nhau hoặc cần DOM hoàn chỉnh, hãy chuyển sang `defer` (hoặc `type="module"`).',
  },
  ch3_l3: {
    id: 'ch3_l3',
    promptLabel: 'Soi Network Tab lúc này sẽ thấy gì?',
    question:
      'Bạn gắn `<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2">` nhưng quên thuộc tính `crossorigin`. Mở DevTools Network bạn sẽ thấy điều gì?',
    options: [
      'Trình duyệt chặn không cho hiển thị chữ.',
      'Trình duyệt tải file `inter.woff2` TỚI 2 LẦN qua mạng, lãng phí gấp đôi băng thông.',
      'File font tự động chuyển thành `prefetch` với độ ưu tiên Lowest.',
    ],
    answer: 1,
    explanation:
      'Theo đặc tả trình duyệt, CSS `@font-face` luôn tải font ở chế độ CORS ẩn danh (`anonymous`), ngay cả khi font nằm cùng domain. Nếu `<link rel="preload">` thiếu `crossorigin`, trình duyệt tách thành 2 cache key khác nhau và tải lại file font thêm lần nữa.',
  },
  ch3_l4: {
    id: 'ch3_l4',
    promptLabel: 'Thử phán đoán tác dụng phụ xem',
    question:
      'Thấy `preconnect` giúp bắt tay DNS + TCP + TLS sớm, bạn chèn hẳn 12 thẻ `<link rel="preconnect">` cho đủ mọi domain đối tác ở `<head>`. Tác dụng phụ nào xuất hiện?',
    options: [
      '12 kết nối mạng chạy song song giúp mọi domain đều nhanh gấp đôi.',
      'Tranh chấp CPU/băng thông bắt tay TLS ở những mili-giây đầu với tài nguyên Critical, và các socket không dùng trong ~10s sẽ tự đóng lãng phí.',
      'Trình duyệt tự động chặn 8 domain cuối không cho kết nối nữa.',
    ],
    answer: 1,
    explanation:
      'Mỗi TLS handshake tốn vòng khứ hồi mạng và CPU crypto. Chỉ nên giữ `preconnect` cho 2–4 domain tối quan trọng sẽ dùng ngay; các domain phụ còn lại dùng `dns-prefetch` nhẹ hơn nhiều.',
  },
  ch3_l5: {
    id: 'ch3_l5',
    promptLabel: 'Vì sao lại là mốc 14 KB?',
    question:
      'Vì sao kỹ thuật nhúng Critical CSS vào `<head>` luôn đặt mục tiêu giữ tổng phản hồi ban đầu (HTTP headers + HTML + Critical CSS) gọn trong khoảng ~14 KB đã nén?',
    options: [
      'Vì thẻ `<style>` trong HTML giới hạn dung lượng tối đa là 14 KB.',
      'Do cơ chế TCP Slow-Start thường gửi tối đa ~10 gói tin (~14 KB) trong vòng khứ hồi dữ liệu đầu tiên để trình duyệt vẽ trang ngay mà không phải chờ thêm RTT.',
      'Vì chuẩn HTTP/2 không cho phép file HTML lớn hơn 14 KB.',
    ],
    answer: 1,
    explanation:
      'Khi phản hồi ban đầu gói gọn trong cửa sổ ~14 KB đầu tiên sau lúc bắt tay kết nối, trình duyệt nhận đủ HTML + CSS cốt lõi chỉ sau 1 vòng khứ hồi truyền tải và vẽ khung hình đầu tiên rất sớm.',
  },
  ch4_l1: {
    id: 'ch4_l1',
    promptLabel: 'Bạn đoán trang web sẽ phản ứng thế nào?',
    question:
      'Một hàm dùng `Promise.resolve().then(loop)` tự gọi đệ quy chính nó liên tục bằng Microtask (không dùng `setTimeout`). Giao diện web sẽ ở trạng thái nào?',
    options: [
      'Giao diện vẫn cuộn và bấm mượt 60fps vì Promise chạy bất đồng bộ.',
      'Trang web ĐƠ CỨNG hoàn toàn vì Microtask Queue phải xả SẠCH 100% trước khi Event Loop được phép bước sang Rendering Pipeline.',
      'Trình duyệt tự động cắt Microtask sau 16ms để nhường cho Paint.',
    ],
    answer: 1,
    explanation:
      'Microtask (`Promise.then`) được vắt cạn sạch sẽ ở cuối mỗi macrotask trước khi trình duyệt kịp chạy `rAF → Style → Layout → Paint`. Đệ quy Microtask vô tận đồng nghĩa khóa chết hoàn toàn bước vẽ khung hình.',
  },
  ch4_l2: {
    id: 'ch4_l2',
    promptLabel: 'Chọn phương án giữ UI mượt',
    question:
      'Để bẻ nhỏ một Long Task 300ms, tại sao dùng `await scheduler.yield()` (trên Chrome/Edge hiện đại) thường giúp tác vụ hoàn tất mượt và giữ thứ tự tốt hơn `setTimeout(fn, 0)`?',
    options: [
      'Vì `scheduler.yield()` đẩy hàm sang chạy trên một CPU Thread riêng biệt như Web Worker.',
      'Vì `scheduler.yield()` nhường Main Thread cho thao tác người dùng/render frame, rồi ưu tiên chạy tiếp phần còn lại trước các Macrotask bên thứ 3 khác.',
      'Vì `scheduler.yield()` tự động biến code đồng bộ thành GPU shader.',
    ],
    answer: 1,
    explanation:
      '`setTimeout(0)` đẩy phần việc còn lại ra tận cuối Task Queue nên dễ bị chen ngang bởi script tracking/quảng cáo và có thể dính ngưỡng trễ tối thiểu 4ms khi lồng sâu. `scheduler.yield()` vừa nhường input, vừa giữ vị trí ưu tiên nối tiếp công việc của bạn.',
  },
  ch5_l1: {
    id: 'ch5_l1',
    promptLabel: 'Nhìn Waterfall này, bạn tối ưu ở đâu trước?',
    question:
      'Trong thanh Waterfall của DevTools Network Tab, request `products` có dải Waiting (TTFB — màu xanh lá) dài tới 1.4 giây còn Content Download (màu xanh dương) chỉ mất 25ms. Bạn xử lý chỗ nào trước?',
    options: [
      'Nén nhỏ payload JSON hơn nữa để rút ngắn 25ms tải.',
      'Tối ưu phía Backend / Server xử lý, Database hoặc cấu hình CDN Edge Cache vì nút thắt nằm ở thời gian chờ byte đầu tiên (TTFB 1.4s).',
      'Thay thế DNS-Prefetch bằng `loading="lazy"`.',
    ],
    answer: 1,
    explanation:
      'Thanh màu xanh lá (Waiting for server response / TTFB) phản ánh thời gian chờ server xử lý trả byte đầu tiên. Nén file ở client không cứu được TTFB 1.4s — đây là tín hiệu chỉ thẳng về Backend, truy vấn DB hoặc Edge Cache.',
  },
  ch5_l2: {
    id: 'ch5_l2',
    promptLabel: 'Bạn đọc con số Size này thế nào?',
    question:
      'Ở cột `Size` trong Network Tab, một request ghi dòng trên `251 kB` và dòng dưới `250 kB`. Tại sao số bytes truyền qua mạng (`Transferred`) lại nhỉnh hơn kích thước thật (`Resource`)?',
    options: [
      'Do trình duyệt tự nhân đôi dung lượng file để dự phòng lỗi mạng.',
      'Do file chưa được nén Gzip/Brotli, trong khi dòng `Transferred` tính cộng cả HTTP Response Headers (~1 kB) truyền qua mạng.',
      'Do lỗi hiển thị đơn vị KB và KiB của Chrome.',
    ],
    answer: 1,
    explanation:
      'Dòng trên (`Transferred`) = payload truyền qua mạng + HTTP Response Headers (Cookie, CSP, Cache headers...). Dòng dưới (`Resource`) = kích thước payload thực tế sau giải nén. Khi `Transferred >= Resource`, đó là dấu hiệu file chưa được nén HTTP.',
  },
  ch5_l3: {
    id: 'ch5_l3',
    promptLabel: 'Đừng để con số Lighthouse đánh lừa',
    question:
      'Khi chạy Lighthouse ở chế độ mặc định (Simulated Throttling), kết quả có đặc điểm quan trọng nào bạn cần nhớ để không hiểu nhầm số liệu?',
    options: [
      'Lighthouse đo trực tiếp trên mạng 4G thật của nhà mạng bạn đang dùng.',
      'Chrome tải trang ở tốc độ máy bạn trước rồi dùng mô hình toán học mô phỏng lại chậm hơn (Simulated), nên muốn đo trace thời gian thực từng ms hãy dùng DevTools Throttling hoặc Performance Tab.',
      'Lighthouse chỉ chấm điểm CSS chứ không đo JavaScript.',
    ],
    answer: 1,
    explanation:
      'Simulated Throttling chạy nhanh và ổn định để so sánh tương đối, nhưng muốn quan sát chính xác tương tác thời gian thực trên Main Thread hay Waterfall khi băng thông bị bóp thật, hãy đo trong Performance/Network Tab với CPU/Network throttling.',
  },
  ch5_l4: {
    id: 'ch5_l4',
    promptLabel: 'Thấy 85% màu xám, bạn xử lý tiếp thế nào?',
    question:
      'Vừa mở trang chủ lên, tab Coverage báo file `utils.js` có tới 85% mã màu xám (Unused). Hành động nào dưới đây dễ gây sự cố nhất nếu làm ngay?',
    options: [
      'Kiểm tra xem trong 85% đó có hàm nào chỉ chạy khi bấm mở Modal, Giỏ hàng hoặc Đăng nhập hay không.',
      'Copy toàn bộ phần code màu xám đó xóa thẳng tay ngay lập tức vì nghĩ rằng web không dùng tới.',
      'Cân nhắc tách phần dùng khi bấm nút sang Dynamic `import()`.',
    ],
    answer: 1,
    explanation:
      'Coverage chỉ ghi nhận những dòng code ĐÃ CHẠY tính tới thời điểm hiện tại. Một modal chưa bấm hay form thanh toán chưa mở sẽ hiện xám 100%. Xóa mù mà không bấm thử hết các luồng tương tác là cách nhanh nhất để làm sập tính năng.',
  },
  ch5_l5: {
    id: 'ch5_l5',
    promptLabel: 'Đọc nhanh 2 dấu hiệu trên Performance Tab',
    question:
      'Trên biểu đồ Main Thread của tab Performance, bạn thấy một thanh màu vàng có tam giác đỏ góc trên bên phải ngay dưới thời điểm click, và phía trên có hình thoi màu tím ở hàng Layout Shifts. Cặp dấu hiệu này báo điều gì?',
    options: [
      'Lỗi mạng mất kết nối 404 và lỗi tải font chữ.',
      'Có một Long Task (>50ms) do JavaScript làm đơ phản hồi (đe dọa INP) VÀ một sự cố giật nhảy bố cục bất ngờ (làm tăng CLS).',
      'Trang web đang chạy mượt mà ở 120fps trên GPU.',
    ],
    answer: 1,
    explanation:
      'Hai ký hiệu đó là bộ chỉ điểm nhanh nhất của Performance Tab: tam giác đỏ trên khối vàng là Long Task (>50ms) đe dọa INP; còn hình thoi tím ở track Layout Shifts đánh dấu đúng khung hình xảy ra dịch chuyển bố cục gây tăng CLS.',
  },
}
