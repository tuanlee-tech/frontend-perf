export interface QuizItem {
  id: string
  ch: string
  q: string
  opts: string[]
  ans: number
  exp: string
}

export const BEGINNER_QUIZZES: QuizItem[] = [
  {
    "id": "qz-01",
    "ch": "Chương 1",
    "q": "Phần tử nào sau đây VẪN nằm trong Render Tree dù người dùng không nhìn thấy nó?",
    "opts": [
      "Thẻ <head> và <meta>",
      "Phần tử có display: none",
      "Phần tử có visibility: hidden",
      "Thẻ <script>"
    ],
    "ans": 2,
    "exp": "visibility: hidden (và opacity: 0) vẫn chiếm diện tích trong bố cục nên trình duyệt vẫn phải giữ trong Render Tree để tính Layout; chỉ display: none mới bị loại bỏ."
  },
  {
    "id": "qz-02",
    "ch": "Chương 1",
    "q": "Điều gì xảy ra nếu bạn đặt một thẻ <script> đồng bộ ngay phía dưới một thẻ <link rel=\"stylesheet\"> trong <head>?",
    "opts": [
      "JS chạy ngay không cần quan tâm CSS",
      "JS phải chờ CSS tải xong để dựng CSSOM rồi mới chạy, đồng thời HTML Parser bị dừng suốt thời gian đó",
      "Trình duyệt bỏ qua file CSS",
      "Preload Scanner dừng hoạt động"
    ],
    "ans": 1,
    "exp": "Vì JS có thể truy vấn style (như getComputedStyle), trình duyệt buộc phải đợi CSSOM hoàn tất trước khi chạy script, khiến HTML Parser bị chặn dây chuyền."
  },
  {
    "id": "qz-03",
    "ch": "Chương 1",
    "q": "Cách nào sau đây khiến Preload Scanner KHÔNG THỂ phát hiện sớm ảnh Hero LCP?",
    "opts": [
      "Dùng thẻ <img src=\"/hero.webp\" fetchpriority=\"high\"> trong HTML",
      "Khai báo <link rel=\"preload\" as=\"image\" href=\"/hero.webp\">",
      "Đặt ảnh trong CSS background-image của file styles.css bên ngoài",
      "Dùng <img srcset=\"...\"> trong HTML SSR"
    ],
    "ans": 2,
    "exp": "Preload Scanner chỉ quét HTML thô và không parse file CSS bên ngoài, nên ảnh nằm trong background-image chỉ được tải sau khi CSS tải và parse xong."
  },
  {
    "id": "qz-04",
    "ch": "Chương 1",
    "q": "Thuộc tính nào giúp một file CSS in ấn (print.css) KHÔNG chặn việc render trên màn hình?",
    "opts": [
      "defer",
      "async",
      "media=\"print\"",
      "loading=\"lazy\""
    ],
    "ans": 2,
    "exp": "Thuộc tính media=\"print\" báo cho trình duyệt biết stylesheet này không áp dụng cho màn hình hiện tại, nên nó vẫn tải ở độ ưu tiên thấp nhưng không chặn render."
  },
  {
    "id": "qz-05",
    "ch": "Chương 2",
    "q": "Tại sao 200KB JavaScript (nén) ảnh hưởng tới điện thoại yếu nặng nề hơn 200KB ảnh WebP?",
    "opts": [
      "Vì trình duyệt không thể cache JS",
      "Vì JS sau khi giải nén phải trải qua Parse, Compile và Execute trên Main Thread",
      "Vì ảnh luôn có độ ưu tiên cao hơn JS",
      "Vì JS không thể nén bằng Brotli"
    ],
    "ans": 1,
    "exp": "JS 200KB nén có thể bung ra 700KB–1MB mã nguồn cần V8 phân tích cú pháp, biên dịch và thực thi trực tiếp trên Main Thread, gây tăng TBT và INP."
  },
  {
    "id": "qz-06",
    "ch": "Chương 2",
    "q": "Cú pháp nào báo hiệu cho Vite/Webpack tự động tách một module thành chunk riêng (Code Splitting)?",
    "opts": [
      "import Heavy from './heavy.js'",
      "const Heavy = require('./heavy.js')",
      "const mod = await import('./heavy.js')",
      "export default Heavy"
    ],
    "ans": 2,
    "exp": "Dynamic import() chuẩn ES2020 trả về Promise và là điểm tách (split point) chuẩn để bundler tách module thành async chunk tải theo nhu cầu."
  },
  {
    "id": "qz-07",
    "ch": "Chương 2",
    "q": "Cách viết nào sau đây dễ làm HỎNG Tree Shaking nhất?",
    "opts": [
      "Dùng Named Exports (export function a() {})",
      "Dùng thư viện chuẩn ESM như lodash-es",
      "Khai báo \"sideEffects\": [\"*.css\"] trong package.json",
      "Cấu hình Babel chuyển ES Modules sang CommonJS trước khi đưa vào Webpack"
    ],
    "ans": 3,
    "exp": "Tree Shaking dựa trên phân tích tĩnh của ES Modules. Nếu Babel biên dịch import/export thành require()/module.exports (CommonJS), bundler không thể tree-shake hiệu quả."
  },
  {
    "id": "qz-08",
    "ch": "Chương 2",
    "q": "Cấu hình nén Brotli nào là CHUẨN MỰC cho web production?",
    "opts": [
      "Bật Brotli mức 11 nén động cho mọi request trên HTTP thường",
      "Nén tĩnh Brotli mức 11 lúc build cho file JS/CSS trên HTTPS; nén động mức 4–5 cho HTML/API",
      "Bật Brotli cho cả ảnh JPEG, WebP và video MP4",
      "Chỉ dùng Brotli mà bỏ qua Minification"
    ],
    "ans": 1,
    "exp": "Brotli hoạt động trên ngữ cảnh bảo mật (HTTPS / localhost); mức 11 rất chậm nên chỉ dùng nén tĩnh lúc build, còn nén động dùng mức 4–5 để không làm tăng TTFB. Không nén lại ảnh/video đã nén sẵn."
  },
  {
    "id": "qz-09",
    "ch": "Chương 3",
    "q": "Thẻ <img> nào sau đây viết ĐÚNG chuẩn cho ảnh Hero (phần tử LCP đầu trang)?",
    "opts": [
      "<img src=\"hero.webp\" loading=\"lazy\" fetchpriority=\"high\">",
      "<img data-src=\"hero.webp\" width=\"1200\" height=\"600\">",
      "<img src=\"hero.webp\" width=\"1200\" height=\"600\" fetchpriority=\"high\" alt=\"Hero\">",
      "<img src=\"hero.webp\" loading=\"lazy\">"
    ],
    "ans": 2,
    "exp": "Ảnh LCP tuyệt đối KHÔNG gắn loading=\"lazy\" hay data-src; cần src tường minh, kích thước width/height (chống CLS) và fetchpriority=\"high\"."
  },
  {
    "id": "qz-10",
    "ch": "Chương 3",
    "q": "Bạn có 2 file: vendor.js và app.js (app.js cần biến từ vendor.js). Cách nhúng tối ưu nhất trong <head> là gì?",
    "opts": [
      "Gắn async cho cả hai",
      "Gắn defer cho cả hai, đặt vendor.js trước app.js",
      "Đặt cả hai không có thuộc tính gì trong <head>",
      "Dùng rel=\"prefetch\" thay cho thẻ <script>"
    ],
    "ans": 1,
    "exp": "defer tải song song không chặn parser, đảm bảo chạy đúng thứ tự khai báo trong HTML (vendor.js luôn chạy trước app.js) sau khi HTML parse xong."
  },
  {
    "id": "qz-11",
    "ch": "Chương 3",
    "q": "Khi dùng <link rel=\"preload\" href=\"/font.woff2\" as=\"font\" type=\"font/woff2\"> mà QUÊN thuộc tính crossorigin, điều gì sẽ xảy ra?",
    "opts": [
      "Font không hiển thị được",
      "Trình duyệt báo lỗi bảo mật CORS và chặn trang",
      "Trình duyệt tải file font đó 2 lần (một lần non-CORS từ preload, một lần CORS từ CSS)",
      "Không có ảnh hưởng gì nếu cùng domain"
    ],
    "ans": 2,
    "exp": "Font luôn được fetch ở chế độ anonymous CORS ngay cả trên cùng domain. Thiếu crossorigin ở thẻ preload sẽ khiến trình duyệt không khớp cache key và tải trùng 2 lần."
  },
  {
    "id": "qz-12",
    "ch": "Chương 3",
    "q": "Khác biệt chính giữa rel=\"preload\" và rel=\"prefetch\" là gì?",
    "opts": [
      "preload dùng cho ảnh, prefetch dùng cho JS",
      "preload tải sớm bắt buộc (theo độ ưu tiên của thuộc tính as) cho trang HIỆN TẠI; prefetch tải dự đoán ở mức ưu tiên thấp cho trang TIẾP THEO",
      "prefetch nhanh hơn preload",
      "Cả hai hoàn toàn giống nhau"
    ],
    "ans": 1,
    "exp": "preload phục vụ tài nguyên quan trọng của trang hiện tại; prefetch tải dự đoán ở mức ưu tiên Lowest khi trình duyệt rảnh cho điều hướng trang sau."
  },
  {
    "id": "qz-13",
    "ch": "Chương 3",
    "q": "Tại sao không nên gắn <link rel=\"preconnect\"> cho 15 tên miền bên thứ 3 cùng lúc?",
    "opts": [
      "HTML chỉ cho phép tối đa 3 thẻ <link>",
      "Mở quá nhiều kết nối TCP/TLS chiếm CPU/băng thông, và trình duyệt sẽ tự đóng kết nối không dùng trong 10 giây",
      "preconnect chỉ hoạt động trên HTTP/1.1",
      "preconnect làm tăng CLS"
    ],
    "ans": 1,
    "exp": "Chỉ nên preconnect 2–4 origin quan trọng nhất dùng ngay; các domain thứ yếu chỉ nên dùng dns-prefetch."
  },
  {
    "id": "qz-14",
    "ch": "Chương 4",
    "q": "Đoạn code sau in ra theo thứ tự nào? console.log('A'); setTimeout(() => console.log('B'), 0); Promise.resolve().then(() => console.log('C')); console.log('D');",
    "opts": [
      "A, B, C, D",
      "A, D, B, C",
      "A, D, C, B",
      "A, C, D, B"
    ],
    "ans": 2,
    "exp": "Code đồng bộ chạy trước (A, D) → xả sạch Microtask Queue (C) → sang Macrotask tiếp theo (B)."
  },
  {
    "id": "qz-15",
    "ch": "Chương 4",
    "q": "Tại sao dùng Promise.resolve().then(...) để chia nhỏ một vòng lặp nặng KHÔNG giúp cải thiện độ mượt giao diện?",
    "opts": [
      "Vì Promise chạy chậm hơn setTimeout",
      "Vì toàn bộ Microtask Queue bị xả sạch trong cùng một lượt trước khi trình duyệt kịp chạy bước Render hoặc xử lý click",
      "Vì Promise không chạy trên Main Thread",
      "Vì trình duyệt giới hạn 10 Promise"
    ],
    "ans": 1,
    "exp": "Microtasks chạy ngay trước bước Render. Để nhường Main Thread cho trình duyệt vẽ và nhận input, phải tạo một task mới (scheduler.yield() hoặc setTimeout)."
  },
  {
    "id": "qz-16",
    "ch": "Chương 4",
    "q": "Theo chuẩn web.dev, một tác vụ trên Main Thread bị xem là Long Task khi thời lượng vượt quá bao nhiêu?",
    "opts": [
      "16ms",
      "50ms",
      "100ms",
      "200ms"
    ],
    "ans": 1,
    "exp": "Bất kỳ tác vụ nào kéo dài trên 50ms trên Main Thread đều là Long Task; phần vượt quá 50ms của các Long Task trong giai đoạn tải trang (từ FCP đến TTI) được cộng vào Total Blocking Time (TBT), còn Long Task lúc tương tác làm tăng INP."
  },
  {
    "id": "qz-17",
    "ch": "Chương 4",
    "q": "Kỹ thuật nào giải phóng 100% Main Thread cho bài toán lọc/sắp xếp 100.000 dòng dữ liệu thuần CPU?",
    "opts": [
      "Chuyển sang async/await",
      "Dùng Web Worker giao tiếp qua postMessage()",
      "Đặt script ở cuối <body>",
      "Dùng CSS will-change"
    ],
    "ans": 1,
    "exp": "Web Worker chạy JavaScript trên một luồng nền tách biệt hoàn toàn với Main Thread (chỉ lưu ý không truy cập DOM trực tiếp bên trong Worker)."
  },
  {
    "id": "qz-18",
    "ch": "Chương 5",
    "q": "Trong Network Tab, nếu một file app.js hiển thị Size là 301 kB / 300 kB (Transferred ≥ Resource), điều đó chứng tỏ gì?",
    "opts": [
      "File đã được nén Brotli tối đa",
      "File đang lấy từ Memory Cache",
      "File CHƯA được bật nén HTTP (Gzip/Brotli)",
      "File đã được Tree Shaking"
    ],
    "ans": 2,
    "exp": "Khi chưa nén, Transferred bao gồm cả HTTP response headers nên thường xấp xỉ hoặc hơi lớn hơn Resource (301 kB / 300 kB). Nếu bật Gzip/Brotli, Transferred sẽ nhỏ hơn Resource khoảng 65–80%."
  },
  {
    "id": "qz-19",
    "ch": "Chương 5",
    "q": "Khi dùng Coverage Tab thấy một file JS có 70% màu đỏ (Unused Bytes) ở Trang chủ, bước làm ĐÚNG là gì?",
    "opts": [
      "Xóa ngay toàn bộ 70% dòng màu đỏ đó",
      "Kiểm tra xem phần đỏ là code của trang/modal khác (để tách bằng Code Splitting) hay thực sự là Dead Code (để xóa/Tree Shake)",
      "Đổi sang dùng CSS thay cho JS",
      "Tắt JavaScript trên trang"
    ],
    "ans": 1,
    "exp": "Dòng màu đỏ chỉ có nghĩa là chưa chạy trong phiên ghi nhận đó (có thể dùng cho Modal, trang khác, hoặc trạng thái lỗi). Cần phân loại trước khi tách hoặc xóa."
  },
  {
    "id": "qz-20",
    "ch": "Chương 5",
    "q": "Để đo Performance Trace mô phỏng chính xác thiết bị di động tầm trung, thiết lập nào trong Chrome DevTools là bắt buộc?",
    "opts": [
      "Chạy ở cửa sổ Chrome thường có bật AdBlock",
      "Chạy trên localhost npm run dev",
      "Mở Chrome Incognito + bật CPU 4x slowdown trên bản production build",
      "Tắt JavaScript trước khi ghi trace"
    ],
    "ans": 2,
    "exp": "Incognito loại bỏ nhiễu từ extension, CPU 4x slowdown giúp bộc lộ các Long Task ẩn trên điện thoại yếu, và bản production phản ánh đúng dung lượng thực tế."
  }
]
