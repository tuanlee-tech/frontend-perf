export interface TutorQAItem {
  id: string
  ch: string
  q: string
  a: string
}

export const BEGINNER_TUTOR_QA: TutorQAItem[] = [
  {
    "id": "qa-01",
    "ch": "Chương 1",
    "q": "Nếu CSS chặn Render nhưng không chặn HTML Parser, tại sao đôi khi file CSS tải chậm vẫn làm HTML Parser đứng yên?",
    "a": "Đó là cơ chế <strong>chặn dây chuyền CSSOM → JS → HTML</strong>. Ngay khi HTML Parser gặp một thẻ <code>&lt;script&gt;</code> đồng bộ (kể cả inline script nhỏ) đặt <em>sau</em> <code>&lt;link rel=\"stylesheet\"&gt;</code>, trình duyệt không dám chạy JS vì JS có thể đọc style (như <code>getComputedStyle</code>). Thế là JS phải chờ CSSOM xong → HTML Parser phải chờ JS chạy xong → toàn bộ việc dựng DOM bị dừng lại! Cách tránh: đặt inline script độc lập CSS lên trên thẻ <code>&lt;link&gt;</code> hoặc dùng <code>defer</code> cho external script."
  },
  {
    "id": "qa-02",
    "ch": "Chương 1",
    "q": "Tại sao một số trang React/SPA lại có điểm LCP rất tệ dù file JS của họ đã nén khá nhỏ?",
    "a": "Vì mô hình <strong>Client-Side Rendering (CSR)</strong> tạo ra chuỗi phụ thuộc nối tiếp (Critical Request Chain): Trình duyệt tải HTML trống → tải JS → parse & chạy JS → gọi API lấy dữ liệu → mới gắn thẻ <code>&lt;img src&gt;</code> vào DOM → lúc này mới bắt đầu tải ảnh LCP! Toàn bộ thời gian đó <strong>Preload Scanner</strong> không hề biết ảnh LCP ở đâu. Giải pháp: dùng SSR/SSG cho vùng Above-the-fold hoặc ít nhất <code>&lt;link rel=\"preload\" as=\"image\"&gt;</code> nếu URL ảnh cố định."
  },
  {
    "id": "qa-03",
    "ch": "Chương 1",
    "q": "Animation bằng CSS nào gây lag (jank) và CSS nào mượt 60fps?",
    "a": "Thay đổi các thuộc tính hình học như <code>top</code>, <code>left</code>, <code>width</code>, <code>height</code>, <code>margin</code> buộc trình duyệt chạy lại toàn bộ <strong>Layout → Paint → Composite</strong> trên mỗi khung hình (rất nặng CPU và có thể gây CLS). Ngược lại, chỉ animate <code>transform</code> (translate/scale/rotate) và <code>opacity</code> cho phép trình duyệt bỏ qua Layout & Paint, xử lý trực tiếp ở bước <strong>Composite</strong> trên GPU."
  },
  {
    "id": "qa-04",
    "ch": "Chương 2",
    "q": "Khi nào thì Code Splitting lại gây PHẢN TÁC DỤNG làm web chậm hơn?",
    "a": "Khi bạn <strong>Over-splitting</strong> (tách quá vụn thành hàng chục chunk chỉ 1–3KB). Quá nhiều file nhỏ làm giảm hiệu quả thuật toán nén Gzip/Brotli (vốn cần đủ ngữ cảnh lặp lại để nén chặt), tăng overhead điều phối mạng/module và tạo thác nước tải nối tiếp nếu chunk A gọi chunk B rồi gọi chunk C. Hãy ưu tiên tách theo Route và các component thực sự nặng (>20–30KB)."
  },
  {
    "id": "qa-05",
    "ch": "Chương 2",
    "q": "Tôi đã dùng ES Modules rồi nhưng tại sao Tree Shaking vẫn không xóa được hàm thừa trong thư mục components/index.js?",
    "a": "Đây là bẫy <strong>Barrel File</strong> kinh điển! Khi file <code>index.js</code> re-export 50 component con, nếu <code>package.json</code> không khai báo <code>\"sideEffects\": false</code> (hoặc <code>[\"*.css\"]</code>), bundler không chắc 49 file còn lại có đoạn code top-level gây tác dụng phụ hay không nên buộc phải giữ lại. Ngoài ra, tránh viết <code>export default { fnA, fnB }</code> vì bundler rất khó phân tích tĩnh từng key bên trong object."
  },
  {
    "id": "qa-06",
    "ch": "Chương 2",
    "q": "Nên dùng Gzip hay Brotli? Nếu bật Brotli thì trình duyệt cũ có bị lỗi không?",
    "a": "Nên hỗ trợ <strong>cả hai</strong> (ưu tiên Brotli trên HTTPS / localhost, fallback về Gzip). Trình duyệt tự động khai báo thuật toán nó hỗ trợ qua request header <code>Accept-Encoding: gzip, deflate, br, zstd</code>. Web server (Nginx, Cloudflare, Vercel) sẽ kiểm tra header này để trả bản nén phù hợp — hoàn toàn an toàn với mọi trình duyệt."
  },
  {
    "id": "qa-07",
    "ch": "Chương 3",
    "q": "Có nên gắn loading=\"lazy\" cho TẤT CẢ ảnh trên website bằng một component chung không?",
    "a": "<strong>Tuyệt đối KHÔNG!</strong> Nghiên cứu của Google trên HTTP Archive chứng minh lazy-load ảnh nằm trong viewport ban đầu (ảnh Hero/LCP) làm chậm LCP rõ rệt. Component <code>&lt;Image&gt;</code> dùng chung bắt buộc phải có prop kiểu <code>priority={true}</code> (tắt lazy và bật <code>fetchpriority=\"high\"</code>) dành riêng cho ảnh đầu trang, còn mặc định <code>loading=\"lazy\"</code> chỉ dùng cho ảnh below-the-fold."
  },
  {
    "id": "qa-08",
    "ch": "Chương 3",
    "q": "Giữa <link rel=\"preload\" as=\"image\"> và thuộc tính fetchpriority=\"high\" trên <img>, nên dùng cái nào?",
    "a": "Nếu ảnh LCP đã nằm sẵn trong HTML dưới dạng <code>&lt;img src=\"...\"&gt;</code>, hãy dùng trực tiếp <strong><code>fetchpriority=\"high\"</code></strong> trên thẻ <code>&lt;img&gt;</code> (ngắn gọn, Preload Scanner đã thấy ngay). Chỉ dùng <strong><code>&lt;link rel=\"preload\" as=\"image\" fetchpriority=\"high\"&gt;</code></strong> khi ảnh đó bị <em>giấu</em> trong CSS <code>background-image</code> hoặc JS render muộn mà Preload Scanner không thấy được."
  },
  {
    "id": "qa-09",
    "ch": "Chương 3",
    "q": "Dự án của tôi có cần mất công cấu hình trích xuất Critical CSS không?",
    "a": "Theo chính khuyến nghị của web.dev: <strong>phần lớn website KHÔNG cần Critical CSS</strong> nếu file CSS của bạn đã gọn nhẹ (ví dụ dùng Tailwind CSS đã purge chỉ còn ~10–25KB nén). Critical CSS là kỹ thuật nâng cao dễ sinh lỗi giao diện và phức tạp hóa build pipeline; chỉ nên cân nhắc khi file CSS lớn (>50–100KB) không thể cắt nhỏ hơn và đang thực sự kéo tụt FCP/LCP."
  },
  {
    "id": "qa-10",
    "ch": "Chương 4",
    "q": "Tại sao tôi đã gọi spinner.style.display = 'block' trước hàm tính toán nặng mà người dùng vẫn KHÔNG thấy spinner hiện lên?",
    "a": "Vì thay đổi DOM trong JS chỉ mới cập nhật cây DOM trong bộ nhớ, trình duyệt <strong>chưa hề chạy bước Paint</strong>! Do nguyên tắc <em>Run-to-completion</em>, Main Thread lập tức chạy tiếp hàm nặng và chặn luôn bước Render. Để spinner kịp hiện lên trước, hãy đợi khung hình tiếp theo bằng <code>await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)))</code> rồi mới chạy (và chia nhỏ) tác vụ nặng (lưu ý <code>rAF</code> sẽ tạm dừng nếu user chuyển sang tab nền)."
  },
  {
    "id": "qa-11",
    "ch": "Chương 4",
    "q": "Tại sao chia nhỏ Long Task bằng vòng lặp await yieldToMain() trên TỪNG phần tử lại làm tổng thời gian chạy chậm đi rất nhiều?",
    "a": "Vì mỗi lần <code>await scheduler.yield()</code> hoặc <code>setTimeout</code> đều tốn một khoản chi phí chuyển ngữ cảnh (scheduling overhead). Nếu bạn có 10.000 phần tử mà yield 10.000 lần, tổng overhead có thể lên tới vài giây! Giải pháp chuẩn của web.dev là <strong>Deadline-based Batching</strong>: đo bằng <code>performance.now()</code> và chỉ gọi <code>await yieldToMain()</code> khi đã chạy liên tục quá <strong>35–40ms</strong> (để giữ khoảng đệm an toàn dưới ngưỡng 50ms của Long Task)."
  },
  {
    "id": "qa-12",
    "ch": "Chương 4",
    "q": "Khi nào chọn scheduler.yield() và khi nào chọn Web Worker?",
    "a": "Chọn <strong>Web Worker</strong> khi công việc là tính toán thuần CPU nặng (parse file CSV/JSON lớn, tìm kiếm/sắp xếp hàng chục nghìn dòng, xử lý ảnh, mã hóa) và KHÔNG cần chạm trực tiếp vào DOM. Chọn <strong>scheduler.yield()</strong> khi công việc bắt buộc phải tương tác với DOM/trạng thái trên Main Thread (ví dụ hydration, khởi tạo nhiều widget UI)."
  },
  {
    "id": "qa-13",
    "ch": "Chương 5",
    "q": "Tại sao điểm Lighthouse trên máy tôi chạy 3 lần lại ra 3 con số khác nhau (88, 94, 82)?",
    "a": "Vì Lighthouse đo <strong>Lab Data</strong> phụ thuộc vào tải CPU tức thời của máy bạn, các extension đang chạy ngầm, hoặc độ trễ mạng biến thiên. Để đo chuẩn xác: luôn chạy trong <strong>Chrome Incognito</strong>, đóng các tab nặng khác, bật <strong>Clear storage</strong>, chạy trên bản <strong>Production Build</strong>, và lấy <strong>trung vị (median) của 3 lần chạy</strong>."
  },
  {
    "id": "qa-14",
    "ch": "Chương 5",
    "q": "Điểm Lighthouse Mobile của tôi đạt 98/100 nhưng trên Google Search Console (CrUX) vẫn báo INP kém — tại sao?",
    "a": "Bởi vì Lighthouse (Navigation Mode) chỉ đo lúc <strong>tải trang ban đầu</strong> (không click/gõ phím như người dùng thật) nên không đo được INP thực tế! Người dùng thật gặp đơ lag khi bấm bộ lọc, mở menu hoặc gõ tìm kiếm sau khi trang đã tải xong. Hãy dùng <strong>Performance Tab (Live Metrics / Record interaction)</strong> hoặc Lighthouse <strong>Timespan Mode</strong> để bắt các Long Task phát sinh khi tương tác."
  }
]
