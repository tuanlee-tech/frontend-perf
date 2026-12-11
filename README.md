# Optimize Frontend — Nền Tảng Học Tập Tối Ưu Hiệu Suất Web

[![Deploy VitePress PWA to GitHub Pages](https://github.com/tuanlee-tech/frontend-perf/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/tuanlee-tech/frontend-perf/actions/workflows/deploy-pages.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2563eb?logo=github)](https://tuanlee-tech.github.io/frontend-perf/)

Kho học tập tương tác **All-in-One** được xây dựng trên **VitePress + Vue 3 + PWA**, giúp lập trình viên Frontend làm chủ cơ chế trình duyệt (Browser Internals), tối ưu tốc độ tải, độ mượt tương tác và thành thạo Chrome DevTools.

---

## Truy cập trực tuyến (GitHub Pages & PWA)

- **Course Hub & Khóa Beginner:** https://tuanlee-tech.github.io/frontend-perf/
- **Phòng Lab Capstone v1 (Trước tối ưu):** https://tuanlee-tech.github.io/frontend-perf/capstone-shopfast/v1-before/
- **Phòng Lab Capstone v2 (Đã tối ưu):** https://tuanlee-tech.github.io/frontend-perf/capstone-shopfast/v2-after/

---

## Tính năng nổi bật

- **Cấu trúc đa khóa học sẵn sàng mở rộng:** Trang chủ là **Course Hub**, khóa hiện tại nằm tại `/beginner/` (24 bài giảng tách riêng từng trang Markdown) và sẵn sàng cắm thêm `/advanced/` trong tương lai.
- **Thành phần tương tác trực tiếp trên VitePress:**
  - **Khung giả lập Chrome DevTools & Hoạt họa Dòng thời gian (14 kịch bản + 3 làn Script Loading):** Mô phỏng chuẩn giao diện F12 trên máy tính (`Network Waterfall`, `Performance Flame Chart + Bottom-Up`, `Coverage + Sources Gutter`, `Lighthouse Score`) với chế độ **2 làn Trước/Sau chạy song song**, Spotlight highlight và nút **▶ Xem hoạt họa** để học mượt ngay trên điện thoại.
  - **Sơ đồ trực quan & Mermaid:** Chuỗi 6 bước CRP, dòng thời gian `<script>` vs `async` vs `defer`, Event Loop 60fps và thước đo ngưỡng Core Web Vitals.
  - **24 QuickChecks giữa bài & Flashcard chốt cuối bài:** Kiểm tra phản xạ 10 giây ngay giữa bài giảng (`<QuickCheck />`) và lật thẻ chốt bài cuối trang (`<LessonMiniFlashcard />`) đồng bộ 1-1 với kho 27 Flashcards & Streak ngày học.
  - **27 Flashcards Ôn Tập Chủ Động:** Lật thẻ, lọc theo chương, đánh dấu đã thuộc và đếm số lần ôn tập.
  - **20 Câu Trắc Nghiệm:** Chấm điểm tức thì, giải thích bản chất chi tiết, lưu kỷ lục điểm cao nhất.
  - **14 Câu Hỏi Đáp Tutor (Q&A):** Tổng hợp bẫy hiệu suất thực tế và câu hỏi phỏng vấn chuyên sâu.
  - **Ghi chú cá nhân từng bài:** Tự động lưu và xuất toàn bộ ghi chú thành tệp `.md`.
- **Kiến trúc Checkpoint v2 mở rộng (`schemaVersion: 2`):**
  - Phân tách dữ liệu độc lập theo `courses[courseId]` (`courses.beginner`, sẵn sàng cho `courses.advanced`).
  - Hỗ trợ **Export / Import JSON** để sao lưu hoặc chuyển tiến độ giữa các thiết bị tại `/checkpoints`.
  - Tự động migrate dữ liệu từ phiên bản cũ (`opt_fe_course_v1`) mà không làm mất tiến độ.
- **PWA tự đồng bộ & Hiển thị phiên bản `vX.Y.Z`:**
  - Tự động tăng số bản vá `Z` sau mỗi lần build CI (`v2.0.<build>`), hiển thị ngay trên thanh Navbar và đáy Sidebar.
  - Cấu hình Workbox `autoUpdate` + `NetworkFirst` cho HTML navigation: sau khi GitHub Pages deploy xong, người dùng chỉ cần **refresh 1 lần** (hoặc mở lại app) là có ngay bản mới nhất mà không cần gỡ cài lại, đồng thời vẫn đọc mượt khi offline.
- **Phòng Lab Chrome DevTools (`capstone-shopfast`):** So sánh trực tiếp hai phiên bản trước và sau tối ưu cùng checklist lưu vào Checkpoint.

---

## Lộ trình khóa Beginner (6 Phần • 24 Bài giảng)

| Phần | Chủ đề | Nội dung trọng tâm |
| :--- | :--- | :--- |
| **Phần 0** | Giới thiệu Khóa học *(2 bài)* | Tư duy User-Centric Performance, Core Web Vitals (**LCP**, **INP**, **CLS**, FCP, TTFB, TBT), chuẩn bị môi trường đo |
| **Chương 1** | Gốc rễ tối ưu *(6 bài)* | Critical Rendering Path (CRP), Render-Blocking CSS, Parser-Blocking JS, Preload Scanner |
| **Chương 2** | Tối ưu dung lượng Resource *(4 bài)* | Chi phí từng KB, Code Splitting, Tree Shaking (ESM & `sideEffects`), Minify & Compress (Gzip/Brotli) |
| **Chương 3** | Tối ưu tải Resource *(5 bài)* | Lazy Loading, `async` / `defer`, `preload` / `prefetch` / `fetchpriority`, `preconnect` / `dns-prefetch`, Critical CSS |
| **Chương 4** | Tối ưu JavaScript khi runtime *(2 bài)* | Event Loop, nhận diện & chia nhỏ Long Task (`scheduler.yield()`, `setTimeout`, Web Workers) |
| **Chương 5** | Công cụ tối ưu *(5 bài)* | Chrome DevTools thực chiến: **Network Tab**, **Lighthouse Tab**, **Coverage Tab**, **Performance Tab** |

---

## Cấu trúc thư mục

```text
frontend-perf/
├── package.json
├── .github/workflows/deploy-pages.yml    # CI/CD tự động build VitePress & deploy GitHub Pages
├── guides/
│   ├── ADVANCED_COURSE_BLUEPRINT_UDEMY.md # Giáo án khung & kế hoạch sản xuất khóa Nâng cao trên Udemy
│   ├── CONTENT_PEDAGOGY_DOPAMINE_WAVE.md  # Triết lý biên soạn content & sư phạm giữ nhịp học tập (Dopamine Wave)
│   ├── FULLSTACK_COURSE_STARTER_KIT.md    # Blueprint nhân bản kiến trúc repo sang khóa học Fullstack khác
│   └── VITEPRESS_COURSE_STYLE_GUIDE.md    # Cẩm nang trình bày bài giảng chuyên nghiệp trên VitePress
└── docs/
    ├── index.md                          # Trang chủ Course Hub
    ├── checkpoints.md                    # Trang quản lý & sao lưu Checkpoint JSON
    ├── .vitepress/
    │   ├── config.mts                    # Cấu hình VitePress, Mermaid, Group Icons, PWA & Version
    │   ├── data/                         # Dữ liệu khóa học, flashcards, quiz, Q&A, lab checklist
    │   └── theme/                        # Custom theme, Checkpoint v2 store & Vue components
    ├── beginner/                         # Khóa học Beginner (24 bài giảng ch0..ch5 + trang ôn tập)
    └── public/
        ├── icons/                        # Bộ icon PWA & favicon
        └── capstone-shopfast/            # Phòng Lab Chrome DevTools (v1-before & v2-after)
```

---

## Phát triển Local

```bash
git clone https://github.com/tuanlee-tech/frontend-perf.git
cd frontend-perf
npm install
npm run docs:dev
```

Build bản production & xem thử:

```bash
npm run docs:build
npm run docs:preview
```

> **Lưu ý khi dùng Phòng Lab Capstone:** Mở `capstone-shopfast/v1-before/` và `v2-after/` trong cửa sổ **Chrome Incognito** (ẩn danh, không extension), bật **Slow 4G + Disable cache** hoặc **CPU 4x slowdown** trong DevTools để đo chính xác sự khác biệt.
