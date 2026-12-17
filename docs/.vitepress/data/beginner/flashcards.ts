export interface FlashcardItem {
  id: string
  ch: string
  lessonIds: string[]
  q: string
  a: string
  legacyKey: string
}

export const BEGINNER_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-01',
    ch: 'Tổng quan',
    lessonIds: ['ch0_l1'],
    q: '3 chỉ số Core Web Vitals hiện tại và ngưỡng Tốt (Good) là gì?',
    a: 'LCP ≤ 2.5s (tốc độ tải chính), INP ≤ 200ms (độ phản hồi tương tác — thay thế FID từ 2024), và CLS ≤ 0.1 (độ ổn định bố cục), đánh giá ở phân vị thứ 75.',
    legacyKey: '3 chỉ số Core Web Vitals hiện tại và ngưỡng Tốt (Good) là gì?',
  },
  {
    id: 'fc-02',
    ch: 'Tổng quan',
    lessonIds: ['ch0_l2'],
    q: 'Tại sao Lighthouse đo TBT thay vì INP trong chế độ Navigation?',
    a: 'INP đòi hỏi tương tác thật từ người dùng nên không đo được trong bài test tải trang tự động (Lab Data). TBT (Total Blocking Time) là chỉ số lab thay thế tốt nhất để dự đoán vấn đề INP.',
    legacyKey: 'Tại sao Lighthouse đo TBT thay vì INP trong chế độ Navigation?',
  },
  {
    id: 'fc-03',
    ch: 'Chương 1',
    lessonIds: ['ch1_l1'],
    q: 'Sự khác biệt giữa DOM và Render Tree đối với display: none và visibility: hidden?',
    a: 'Render Tree loại bỏ hoàn toàn phần tử display: none (và <head>, <script>), nhưng VẪN GIỮ phần tử visibility: hidden và opacity: 0 vì chúng vẫn chiếm không gian bố cục.',
    legacyKey: 'Sự khác biệt giữa DOM và Render Tree đối với display: none và visibility: hidden?',
  },
  {
    id: 'fc-04',
    ch: 'Chương 1',
    lessonIds: ['ch1_l2'],
    q: 'Tại sao CSS lại là Render-Blocking?',
    a: 'Vì tính chất Cascade (xếp tầng ghi đè) — quy tắc cuối file có thể ghi đè quy tắc đầu file. Trình duyệt phải xây xong toàn bộ CSSOM mới vẽ để tránh hiện tượng lóe vỡ giao diện (FOUC).',
    legacyKey: 'Tại sao CSS lại là Render-Blocking?',
  },
  {
    id: 'fc-05',
    ch: 'Chương 1',
    lessonIds: ['ch1_l3'],
    q: 'Render-Blocking khác Parser-Blocking ở điểm cốt lõi nào?',
    a: 'Render-Blocking (CSS) chỉ chặn vẽ lên màn hình chứ không dừng việc đọc HTML dựng DOM. Parser-Blocking (<script> đồng bộ) dừng hẳn HTML Parser lại, và còn phải chờ CSSOM phía trên nó tải xong.',
    legacyKey: 'Render-Blocking khác Parser-Blocking ở điểm cốt lõi nào?',
  },
  {
    id: 'fc-06',
    ch: 'Chương 1',
    lessonIds: ['ch1_l4'],
    q: 'Preload Scanner là gì và những lỗi nào khiến bạn vô tình "đánh nhau" với nó?',
    a: 'Là trình phân tích HTML phụ siêu nhẹ quét trước HTML thô để tải sớm tài nguyên khi parser chính bị chặn. Lỗi thường gặp: giấu ảnh LCP trong CSS background-image, data-src, hoặc render bằng JS (CSR).',
    legacyKey: "Preload Scanner là gì và những lỗi nào khiến bạn vô tình 'đánh nhau' với nó?",
  },
  {
    id: 'fc-07',
    ch: 'Chương 1',
    lessonIds: ['ch1_l5'],
    q: 'Nên đặt <script> ở cuối <body> hay dùng <script defer> ở trong <head>?',
    a: 'Dùng <script defer> trong <head> tốt hơn! Vì trình duyệt phát hiện và tải script song song ngay từ đầu file HTML, không chặn parser, và chỉ chạy sau khi parse xong HTML theo đúng thứ tự.',
    legacyKey: 'Nên đặt <script> ở cuối <body> hay dùng <script defer> ở trong <head>?',
  },
  {
    id: 'fc-08',
    ch: 'Chương 1',
    lessonIds: ['ch1_l6'],
    q: '3 đòn bẩy cốt lõi để tối ưu Critical Rendering Path là gì?',
    a: '(1) Giảm số lượng Critical Resources, (2) Giảm tổng Critical Bytes, và (3) Rút ngắn Critical Path Length (số vòng khứ hồi mạng RTT).',
    legacyKey: '3 đòn bẩy cốt lõi để tối ưu Critical Rendering Path là gì?',
  },
  {
    id: 'fc-09',
    ch: 'Chương 2',
    lessonIds: ['ch2_l1'],
    q: 'Tại sao 200KB JavaScript đắt đỏ hơn rất nhiều so với 200KB ảnh WebP?',
    a: 'Ảnh chỉ cần tải và phần lớn được giải mã trên luồng nền (off-main-thread). JavaScript sau khi tải và giải nén còn phải được V8 Parse, Compile và Execute trên Main Thread — gây chặn tương tác người dùng.',
    legacyKey: 'Tại sao 200KB JavaScript đắt đỏ hơn rất nhiều so với 200KB ảnh WebP?',
  },
  {
    id: 'fc-10',
    ch: 'Chương 2',
    lessonIds: ['ch2_l2'],
    q: 'Dynamic import() hoạt động như thế nào trong Code Splitting?',
    a: 'Trả về một Promise và báo cho bundler (Vite/Webpack) tách module đó thành một async chunk riêng, chỉ tải xuống qua mạng khi dòng code đó thực sự được gọi (ví dụ lúc bấm nút mở Modal).',
    legacyKey: 'Dynamic import() hoạt động như thế nào trong Code Splitting?',
  },
  {
    id: 'fc-11',
    ch: 'Chương 2',
    lessonIds: ['ch2_l3'],
    q: '4 điều kiện để Tree Shaking hoạt động hiệu quả?',
    a: '(1) Dùng cú pháp ES Modules (import/export, không chuyển sang CommonJS)\n(2) Dùng Named Exports thay vì export default object lớn\n(3) Khai báo "sideEffects" đúng trong package.json\n(4) Build ở chế độ production.',
    legacyKey: '4 điều kiện để Tree Shaking hoạt động hiệu quả?',
  },
  {
    id: 'fc-12',
    ch: 'Chương 2',
    lessonIds: ['ch2_l4'],
    q: 'Tại sao bắt buộc phải dùng CẢ Minify lẫn Compress (Gzip/Brotli)?',
    a: 'Compress chỉ giảm dung lượng truyền qua mạng (trình duyệt phải giải nén lại nguyên gốc rồi mới parse). Minify giảm cả dung lượng mạng lẫn dung lượng mã thô mà CPU phải parse.',
    legacyKey: 'Tại sao bắt buộc phải dùng CẢ Minify lẫn Compress (Gzip/Brotli)?',
  },
  {
    id: 'fc-13',
    ch: 'Chương 2',
    lessonIds: ['ch2_l4'],
    q: 'So sánh Brotli với Gzip và cách chọn mức nén (Quality Level)?',
    a: 'Brotli (chạy trên HTTPS / localhost) nhỏ hơn Gzip ~14% JS, ~17% CSS, ~21% HTML. Dùng Brotli mức 11 cho nén tĩnh (lúc build), nhưng chỉ dùng mức 4–5 cho nén động để tránh làm chậm TTFB.',
    legacyKey: 'So sánh Brotli với Gzip và cách chọn mức nén (Quality Level)?',
  },
  {
    id: 'fc-14',
    ch: 'Chương 3',
    lessonIds: ['ch3_l1'],
    q: 'Cái bẫy lớn nhất khi dùng loading="lazy" cho hình ảnh là gì?',
    a: 'Gắn loading="lazy" cho ảnh Hero / ảnh LCP nằm ngay trong viewport ban đầu! Điều này khiến ảnh bị đẩy ra khỏi Preload Scanner và phải chờ CSS + Layout xong mới tải -> làm chậm LCP.',
    legacyKey: 'Cái bẫy lớn nhất khi dùng loading="lazy" cho hình ảnh là gì?',
  },
  {
    id: 'fc-15',
    ch: 'Chương 3',
    lessonIds: ['ch3_l1'],
    q: 'Facade Pattern là gì và dùng cho trường hợp nào?',
    a: 'Thay thế các embed bên thứ 3 cực nặng (YouTube iframe, Google Maps, Live Chat) bằng một ảnh tĩnh/nút bấm siêu nhẹ, và chỉ nạp iframe thật khi người dùng bấm vào.',
    legacyKey: 'Facade Pattern là gì và dùng cho trường hợp nào?',
  },
  {
    id: 'fc-16',
    ch: 'Chương 3',
    lessonIds: ['ch3_l2'],
    q: 'So sánh <script async>, <script defer> và <script type="module">?',
    a: 'async tải song song nhưng ngắt parser chạy ngay khi xong và KHÔNG đảm bảo thứ tự. defer tải song song, KHÔNG ngắt parser, chạy sau khi parse xong HTML và ĐÚNG thứ tự. type="module" mặc định hành vi như defer.',
    legacyKey: 'So sánh <script async>, <script defer> và <script type="module">?',
  },
  {
    id: 'fc-17',
    ch: 'Chương 3',
    lessonIds: ['ch3_l3'],
    q: 'Phân biệt rel="preload" và rel="prefetch"?',
    a: 'preload là lệnh tải sớm bắt buộc (theo độ ưu tiên của thuộc tính as; có thể nâng lên High bằng fetchpriority="high") cho tài nguyên CHẮC CHẮN dùng trên TRANG HIỆN TẠI. prefetch là gợi ý tải ưu tiên thấp (Lowest) cho TRANG TIẾP THEO (lưu ý Safari chưa hỗ trợ mặc định prefetch).',
    legacyKey: 'Phân biệt rel="preload" và rel="prefetch"?',
  },
  {
    id: 'fc-18',
    ch: 'Chương 3',
    lessonIds: ['ch3_l3'],
    q: 'Tại sao <link rel="preload" as="font"> bắt buộc phải có thuộc tính crossorigin?',
    a: 'Vì trình duyệt luôn tải font theo chế độ anonymous CORS ngay cả trên cùng domain. Nếu thiếu crossorigin ở thẻ preload, trình duyệt sẽ tải file font đó 2 lần!',
    legacyKey: 'Tại sao <link rel="preload" as="font"> bắt buộc phải có thuộc tính crossorigin?',
  },
  {
    id: 'fc-19',
    ch: 'Chương 3',
    lessonIds: ['ch3_l4'],
    q: 'Preconnect khác DNS-Prefetch ở đâu và giới hạn dùng bao nhiêu?',
    a: 'Preconnect làm cả 3 bước (DNS + TCP + TLS), chỉ nên dùng cho 2–4 domain tối quan trọng (trình duyệt đóng socket nếu không dùng trong 10s). DNS-Prefetch chỉ làm bước DNS, rất nhẹ, dùng làm fallback hoặc cho domain phụ.',
    legacyKey: 'Preconnect khác DNS-Prefetch ở đâu và giới hạn dùng bao nhiêu?',
  },
  {
    id: 'fc-20',
    ch: 'Chương 3',
    lessonIds: ['ch3_l5'],
    q: 'Con số ~14KB trong kỹ thuật Critical CSS có ý nghĩa gì?',
    a: 'Do cơ chế TCP Slow-Start, vòng khứ hồi dữ liệu đầu tiên (sau khi bắt tay kết nối) thường truyền tối đa ~10 gói tin (~14KB đã nén). Gói gọn phản hồi đầu (HTTP headers + HTML + Critical CSS) trong ~14KB giúp trình duyệt nhận đủ dữ liệu vẽ trang ngay sau 1 RTT truyền tải.',
    legacyKey: 'Con số ~14KB trong kỹ thuật Critical CSS có ý nghĩa gì?',
  },
  {
    id: 'fc-21',
    ch: 'Chương 4',
    lessonIds: ['ch4_l1'],
    q: 'Thứ tự chuẩn của 1 vòng lặp Event Loop trong trình duyệt?',
    a: '(1) Lấy đúng 1 Macrotask chạy đến khi hết Call Stack (Run-to-completion) → (2) Xả SẠCH toàn bộ Microtask Queue (Promise/await) → (3) Nếu đến nhịp khung hình (vsync): chạy rAF → Style → Layout → Paint → Composite.',
    legacyKey: 'Thứ tự chuẩn của 1 vòng lặp Event Loop trong trình duyệt?',
  },
  {
    id: 'fc-22',
    ch: 'Chương 4',
    lessonIds: ['ch4_l2'],
    q: 'Long Task là gì và tại sao scheduler.yield() tốt hơn setTimeout(fn, 0)?',
    a: 'Long Task là tác vụ chiếm Main Thread > 50ms. scheduler.yield() nhường Main Thread cho input/render rồi ưu tiên tiếp tục phần việc còn lại trước các script bên thứ 3, trong khi setTimeout đẩy xuống tận cuối Task Queue (vẫn cần fallback setTimeout vì Safari chưa hỗ trợ).',
    legacyKey: 'Long Task là gì và tại sao scheduler.yield() tốt hơn setTimeout(fn, 0)?',
  },
  {
    id: 'fc-23',
    ch: 'Chương 5',
    lessonIds: ['ch5_l1'],
    q: 'Trong Chrome DevTools Network Tab, giữ phím Shift và di chuột lên 1 request cho biết điều gì?',
    a: 'Tô xanh lá các file Initiator (khởi tạo ra nó) và tô đỏ các file phụ thuộc do nó gọi — cách nhanh nhất để nhìn ra Critical Request Chain.',
    legacyKey: 'Trong Chrome DevTools Network Tab, giữ phím Shift và di chuột lên 1 request cho biết điều gì?',
  },
  {
    id: 'fc-25',
    ch: 'Chương 5',
    lessonIds: ['ch5_l2'],
    q: 'Phân biệt dòng trên (Transferred) và dòng dưới (Resource) ở cột Size, và cột Priority 2 dòng trong Network Tab?',
    a: 'Transferred (trên) = dung lượng thực sự truyền qua mạng (payload sau nén + HTTP Headers). Resource (dưới) = dung lượng payload thực tế sau khi giải nén. Cột Priority hiển thị 2 dòng: mức ưu tiên sau khi thay đổi/nâng hạng (trên) và mức ưu tiên ban đầu lúc gửi request (dưới, ví dụ ảnh Hero thiếu fetchpriority hiện High / Low).',
    legacyKey: 'fc-25',
  },
  {
    id: 'fc-26',
    ch: 'Chương 5',
    lessonIds: ['ch5_l3'],
    q: 'Vì sao nên chạy Lighthouse trong Guest Profile / Incognito, và Simulated Throttling khác gì DevTools Throttling?',
    a: 'Guest Profile / Incognito không dính Extension, Cookie hay Cache làm sai số. Mặc định Lighthouse dùng Simulated Throttling (chạy nhanh rồi mô phỏng toán học), còn muốn đo đúng nghẽn thời gian thực theo từng ms thì chọn DevTools Throttling hoặc Performance Tab.',
    legacyKey: 'fc-26',
  },
  {
    id: 'fc-27',
    ch: 'Chương 5',
    lessonIds: ['ch5_l4'],
    q: 'Màu xám và xanh trong Coverage Tab có ý nghĩa gì, và quy tắc an toàn trước khi xóa code chưa dùng?',
    a: 'Màu xám = các byte mã JS/CSS chưa được thực thi tại thời điểm ghi; màu xanh = mã đã chạy. KHÔNG xóa mù code màu xám nếu chưa bấm thử mọi luồng tương tác (Modal, Tab, Checkout, Responsive) — tốt hơn là tách chúng sang Dynamic import().',
    legacyKey: 'fc-27',
  },
  {
    id: 'fc-24',
    ch: 'Chương 5',
    lessonIds: ['ch5_l5'],
    q: 'Trong Performance Tab, tam giác đỏ ở góc task và 3 màu Vàng / Tím / Xanh lá nghĩa là gì?',
    a: 'Tam giác đỏ đánh dấu Long Task (>50ms). Màu Vàng = Scripting (JS), Màu Tím = Rendering (Style/Layout), Màu Xanh lá = Painting (Paint/Composite). Hình thoi màu tím ở track Layout Shifts đánh dấu vị trí nhảy layout (CLS).',
    legacyKey: 'Trong Performance Tab, tam giác đỏ ở góc task và 3 màu Vàng / Tím / Xanh lá nghĩa là gì?',
  },
]

export function getFlashcardsForLesson(lessonId: string): FlashcardItem[] {
  return BEGINNER_FLASHCARDS.filter((fc) => fc.lessonIds.includes(lessonId))
}

/**
 * Formats inline numbered lists like `(1) ..., (2) ..., và (3) ...` or `... → (2) ...`
 * onto separate lines so multi-item flashcard answers are easy to scan.
 */
export function formatFlashcardAnswer(answer: string): string {
  return answer
    .replace(/\s*→\s*(?=\([2-9]\d*\))/g, ' →\n')
    .replace(/(?:,\s*và|,\s*|\s+và)\s+(?=\([2-9]\d*\))/g, '\n')
    .replace(/[ \t]+(?=\([2-9]\d*\))/g, '\n')
}
