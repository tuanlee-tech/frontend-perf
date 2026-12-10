# Optimize Frontend for Beginner — Khóa Học Tự Học Tối Ưu Hiệu Suất Frontend

[![Deploy to GitHub Pages](https://github.com/tuanlee-tech/frontend-perf/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/tuanlee-tech/frontend-perf/actions/workflows/deploy-pages.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2563eb?logo=github)](https://tuanlee-tech.github.io/frontend-perf/)

Kho tài liệu và ứng dụng học tập tương tác **All-in-One** cho khóa học **Optimize Frontend for Beginner** — giúp lập trình viên Frontend nắm vững cơ chế trình duyệt (Browser Internals), tối ưu tốc độ tải, độ mượt khi tương tác và làm chủ Chrome DevTools qua bài giảng, flashcard, trắc nghiệm và phòng lab thực chiến.

---

## Truy cập trực tuyến (GitHub Pages)

- **Ứng dụng học tập All-in-One:** https://tuanlee-tech.github.io/frontend-perf/
- **Lab Capstone v1 (Trước tối ưu):** https://tuanlee-tech.github.io/frontend-perf/capstone-shopfast/v1-before/
- **Lab Capstone v2 (Đã tối ưu):** https://tuanlee-tech.github.io/frontend-perf/capstone-shopfast/v2-after/

---

## Tính năng nổi bật

- **6 phần • 24 bài giảng** kèm sơ đồ trực quan (CRP, Async/Defer, Event Loop), ví dụ code và nguồn kiểm chứng (`web.dev`, MDN, Chrome DevTools).
- **Tìm kiếm tức thì (Instant Search):** Tra cứu nhanh toàn bộ bài giảng, hỏi đáp và flashcard.
- **Hỏi Đáp Chuyên Sâu (Tutor Q&A):** Tổng hợp các câu hỏi bản chất, bẫy thực tế và câu hỏi phỏng vấn thường gặp.
- **Flashcards Ôn Tập:** Lật thẻ ghi nhớ chủ động theo từng chương.
- **20 Câu Trắc Nghiệm Kiểm Tra:** Chấm điểm tức thì kèm giải thích chi tiết từng đáp án.
- **Theo dõi tiến độ & Giao diện Sáng/Tối:** Tự động lưu tiến độ học tập trên trình duyệt qua `localStorage`.
- **Phòng Lab Chrome DevTools (`capstone-shopfast`):** So sánh trực tiếp hai phiên bản trước và sau tối ưu.

---

## Lộ trình khóa học (6 Phần • 24 Bài giảng)

| Phần | Chủ đề | Nội dung trọng tâm |
| :--- | :--- | :--- |
| **Phần 0** | Giới thiệu Khóa học *(2 bài)* | Tư duy User-Centric Performance, Core Web Vitals (**LCP**, **INP**, **CLS**, FCP, TTFB, TBT), chuẩn bị môi trường |
| **Chương 1** | Gốc rễ tối ưu *(6 bài)* | Critical Rendering Path (CRP), Render-Blocking CSS, Parser-Blocking JS, Preload Scanner |
| **Chương 2** | Tối ưu dung lượng Resource *(4 bài)* | Chi phí từng KB, Code Splitting, Tree Shaking (ESM & `sideEffects`), Minify & Compress (Gzip/Brotli) |
| **Chương 3** | Tối ưu tải Resource *(5 bài)* | Lazy Loading, `async` / `defer`, `preload` / `prefetch` / `fetchpriority`, `preconnect` / `dns-prefetch`, Critical CSS |
| **Chương 4** | Tối ưu JavaScript khi runtime *(2 bài)* | Event Loop, nhận diện & chia nhỏ Long Task (`scheduler.yield()`, `setTimeout`, Web Workers) |
| **Chương 5** | Công cụ tối ưu *(5 bài)* | Chrome DevTools thực chiến: **Network Tab**, **Lighthouse Tab**, **Coverage Tab**, **Performance Tab** |

---

## Cấu trúc thư mục

```text
frontend-perf/
├── index.html                        # Ứng dụng học tập tương tác All-in-One
├── README.md                         # Tài liệu hướng dẫn repository
├── .gitignore
├── .github/
│   └── workflows/
│       └── deploy-pages.yml          # CI/CD tự động deploy GitHub Pages khi push main
├── docs/                             # Trọn bộ 4 tài liệu Markdown gốc (phù hợp import NotebookLM)
│   ├── 01COURSEOVERVIEW.md
│   ├── 02LEARNINGCONTENT.md
│   ├── 03RESEARCHSOURCES.md
│   └── 04PRACTICEANDPROJECTS.md
├── cheatsheets/
│   └── QUICK_REFERENCE_CHEATSHEET.md # Bảng tra cứu nhanh toàn khóa học (1 trang)
└── capstone-shopfast/                # Phòng Lab Chrome DevTools (Trước & Sau tối ưu)
    ├── v1-before/                    # Bản có lỗi hiệu suất (Blocking CSS/JS, Long Task, CLS)
    └── v2-after/                     # Bản đã tối ưu (media="print", defer, Yielding, fetchpriority, Zero CLS)
```

---

## Hướng dẫn chạy Local / Offline & Thực hành Lab

### 1. Chạy ứng dụng học tập
```bash
git clone https://github.com/tuanlee-tech/frontend-perf.git
cd frontend-perf
```
Sau đó mở trực tiếp `index.html` bằng Google Chrome, hoặc chạy qua static server:
```bash
npx serve .
# hoặc
python3 -m http.server 8080
```

### 2. Thực hành Phòng Lab Capstone (`capstone-shopfast`)
1. Mở cửa sổ **Chrome Incognito** (ẩn danh, không extension).
2. Mở đồng thời 2 tab:
   - `capstone-shopfast/v1-before/index.html`
   - `capstone-shopfast/v2-after/index.html`
3. Mở **Chrome DevTools (`F12`)** và kiểm tra:
   - **Performance Tab (CPU 4x slowdown):** Gõ nhanh vào ô *"Tìm kiếm trong 20.000 sản phẩm"* trên `v1-before` (xuất hiện Long Task tam giác đỏ, giật đơ) rồi so sánh với `v2-after` (mượt mà nhờ Debounce + `scheduler.yield()`).
   - **Network Tab (Disable cache, Slow 4G):** So sánh thứ tự ưu tiên, `media="print"`, `defer` và ảnh Hero `fetchpriority="high"`.
   - **Coverage Tab & Lighthouse Tab:** So sánh tỷ lệ mã thừa và điểm Core Web Vitals (LCP, TBT/INP, CLS) giữa hai phiên bản.

### 3. Sử dụng `docs/` với Google NotebookLM
Tải cả 4 file trong `docs/` (`01COURSEOVERVIEW.md`, `02LEARNINGCONTENT.md`, `03RESEARCHSOURCES.md`, `04PRACTICEANDPROJECTS.md`) vào cùng một Notebook trên Google NotebookLM để hỏi đáp chuyên sâu, tạo Study Guide hoặc Audio Overview theo từng chương.

---

## CI/CD — Tự động deploy GitHub Pages

Repository sử dụng GitHub Actions workflow tại [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml):
- Tự động kích hoạt mỗi khi có commit **push lên nhánh `main`** (hoặc chạy thủ công qua **Actions → Deploy to GitHub Pages → Run workflow**).
- Đóng gói `index.html`, `capstone-shopfast/`, `docs/`, `cheatsheets/` cùng `.nojekyll` và deploy lên GitHub Pages.

> **Lưu ý cấu hình lần đầu trên GitHub:** Vào **Settings → Pages → Build and deployment → Source**, chọn **GitHub Actions**.
