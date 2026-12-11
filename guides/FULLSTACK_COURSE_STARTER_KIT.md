# Fullstack Course Starter Kit — Blueprint Dựng Repo Khóa Học Chuẩn VitePress + PWA + Checkpoint v2

> Tài liệu tham chiếu chuẩn để tái sử dụng toàn bộ kiến trúc nền tảng học tập của `frontend-perf` cho mọi lĩnh vực khác trong hệ sinh thái Fullstack (**Backend Architecture**, **Database & SQL Internals**, **System Design**, **DevOps / Kubernetes**, **TypeScript / React / Next.js**, **Web Security**...).

---

## 1. Triết lý kiến trúc (4 trụ cột cốt lõi)

1. **Single Source of Truth (1 nguồn duy nhất):** Toàn bộ bài giảng Markdown, dữ liệu ôn tập (`Flashcards`, `Quiz`, `Tutor Q&A`, `Lab Checklist`), phòng Lab thực hành và cấu hình PWA nằm chung trong 1 repository VitePress.
2. **Multi-Course Hub ngay từ đầu:** Trang chủ `/` là **Course Hub** tổng hợp nhiều khóa; mỗi khóa nằm ở một route độc lập (`/beginner/`, `/advanced/`, `/fundamentals/`...) để mở rộng thêm khóa mới mà không phá vỡ URL hay tiến độ cũ.
3. **Zero-Backend Extensible Checkpoint (`schemaVersion: 2`):** Toàn bộ tiến độ bài học, ghi chú cá nhân, flashcards, điểm quiz và checklist lab được lưu theo namespace `courses[courseId]`, kèm Export/Import JSON sao lưu đa thiết bị.
4. **PWA Tự Đồng Bộ 1 Lần Refresh (`vX.Y.Z`):** Deploy GitHub Pages xong, người học chỉ cần refresh 1 lần (hoặc mở lại app) là tự cập nhật bản mới kèm mã phiên bản `vX.Y.Z` hiển thị cố định trên Navbar & Sidebar.

---

## 2. Cấu trúc thư mục chuẩn cho mọi khóa học Fullstack

```text
<course-repo>/
├── package.json
├── .gitignore
├── .github/
│   └── workflows/
│       └── deploy-pages.yml              # Tự động build VitePress + deploy GitHub Pages
├── guides/                               # Tài liệu hướng dẫn biên soạn & style guide nội bộ
└── docs/
    ├── index.md                          # Trang chủ Course Hub (Hero + <CourseHub />)
    ├── checkpoints.md                    # Trang quản lý & sao lưu Checkpoint JSON
    ├── public/
    │   ├── favicon.svg / og-image.png
    │   ├── icons/                        # Bộ icon PWA (192, 512, maskable, apple-touch-icon)
    │   └── labs/                         # Static labs / demo HTML/assets không qua router VitePress
    ├── <course-slug>/                    # VD: /beginner/, /sql-internals/, /system-design/
    │   ├── index.md                      # Tổng quan khóa học + lộ trình
    │   ├── qa.md                         # <TutorQA course-id="..." />
    │   ├── flashcards.md                 # <FlashcardDeck course-id="..." />
    │   ├── quiz.md                       # <QuizRunner course-id="..." />
    │   ├── practice.md                   # Bài tập tổng hợp + <LabChecklist />
    │   ├── cheatsheet.md                 # Bảng tra cứu 1 trang
    │   ├── sources.md                    # Kho nguồn tài liệu chính thức (RFC, Docs, Papers)
    │   └── ch0/..chN/*.md                # Tách 1 bài học = 1 file .md (kèm frontmatter lessonId)
    └── .vitepress/
        ├── config.mts                    # VitePress + Mermaid + Group Icons + PWA + APP_VERSION
        ├── data/
        │   ├── courses.ts                # Registry tất cả khóa học & cây bài giảng
        │   ├── <course-slug>/            # flashcards.ts, quizzes.ts, tutor-qa.ts, labs.ts
        │   └── simulator/                # Kịch bản JSON cho bộ giả lập tương tác của lĩnh vực
        └── theme/
            ├── index.ts                  # Đăng ký components, fonts, medium-zoom, SW update hook
            ├── Layout.vue                # Layout slots: VersionBadge, SidebarProgress, Notes
            ├── custom.css                # Design tokens (#0c111d dark default) & Deep-Dive styles
            ├── storage/                  # types.ts, adapter.ts, checkpointStore.ts, useCheckpoints.ts
            └── components/               # CourseHub, FlashcardDeck, QuizRunner, Simulator...
```

---

## 3. Cấu hình nền tảng (`package.json`, `config.mts`, PWA & Version)

### 3.1. Bộ thư viện chuẩn đã kiểm chứng tương thích (VitePress 1.6.x)
- **Core:** `vitepress`, `vue`
- **PWA & Auto-sync:** `@vite-pwa/vitepress` (`^1.1.0`), `vite-plugin-pwa` (`^1.2.0`), `workbox-window`
- **Trình bày tài liệu:** `vitepress-plugin-group-icons`, `vitepress-plugin-mermaid` + `mermaid` (`^11.x`), `lucide-vue-next`, `medium-zoom`
- **Typography Offline:** `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono`

### 3.2. Tự động sinh Version `vX.Y.Z` không làm bẩn Git History
Trong `docs/.vitepress/config.mts`:
- Lấy `major.minor` từ `package.json` (VD: `2.0`).
- Lấy `patch` từ `process.env.GITHUB_RUN_NUMBER` trên GitHub Actions (fallback `git rev-list --count HEAD` khi build local).
- Bơm qua `vite.define: { __APP_VERSION__: JSON.stringify(APP_VERSION) }` và gắn ở cả **Navbar** (`#nav-bar-title-after`) lẫn **Sidebar** (`#sidebar-nav-after`).

### 3.3. Cấu hình PWA đồng bộ 1 lần refresh (Không cần gỡ app cài lại)
- `registerType: 'autoUpdate'`
- `workbox`:
  - `skipWaiting: true`, `clientsClaim: true`, `cleanupOutdatedCaches: true`
  - `globPatterns: ['**/*.{js,css,ico,png,svg,woff2,json}']` (precache toàn bộ asset có hash + font offline; loại trừ thư mục lab tĩnh lớn nếu có)
  - `navigateFallback: null` + `runtimeCaching` dùng **`NetworkFirst`** (`networkTimeoutSeconds: 3`) cho `request.mode === 'navigate'` → online refresh 1 lần là lấy ngay HTML mới nhất; offline tự rơi về cache đã lưu.
- Trong `theme/index.ts` (inside `onMounted`): lắng nghe `visibilitychange` (`visible`) và `online` để gọi `registration.update()`, giúp người dùng PWA trên điện thoại luôn kiểm tra bản mới mỗi lần mở lại app.

### 3.4. Lưu ý CI/CD đa nền tảng (Android / macOS / Linux)
- **Không commit `package-lock.json` sinh từ nền tảng khác Linux x64** nếu bạn phát triển trên Android ARM64 (hoặc sinh lockfile trên Linux/CI), tránh lỗi `EBADPLATFORM` (`lightningcss` / `esbuild`) khi chạy `npm ci` trên GitHub Actions `ubuntu-latest`.
- Dùng `actions/checkout@v4` với `fetch-depth: 0`, Node `22`, `npm install --no-audit --no-fund`, `npm run docs:build`, và upload artifact `docs/.vitepress/dist`.

---

## 4. Kiến trúc Checkpoint v2 mở rộng cho mọi khóa học

Mọi dữ liệu học viên lưu dưới key `<repo>_checkpoints_v2` theo cấu trúc:
```ts
export interface CheckpointStoreV2 {
  schemaVersion: 2
  updatedAt: string
  activeCourseId: string
  preferences: Record<string, unknown>
  courses: Record<string, {
    courseId: string
    lastVisitedLessonId?: string
    lastVisitedPath?: string
    lastVisitedAt?: string
    lessons: Record<string, {
      completed: boolean
      completedAt?: string
      note?: string
      updatedAt?: string
      custom?: Record<string, unknown> // Chỗ mở rộng riêng cho từng loại bài học
    }>
    quizzes: Record<string, {
      answers: Record<string, number>
      bestScore: number
      total: number
      attempts: number
      lastAttemptAt?: string
    }>
    flashcards: Record<string, {
      mastered: boolean
      reviewCount: number
      lastReviewedAt?: string
    }>
    labs: Record<string, {
      completed: boolean
      checklist: Record<string, boolean>
      completedAt?: string
    }>
    meta?: Record<string, unknown>
  }>
}
```

**Quy tắc vàng khi mở rộng khóa mới:**
1. Dùng **stable ID** (`fc-01`, `qz-01`, `ch1_l1`, `lab-phase-1`) — tuyệt đối **không** dùng nội dung câu hỏi hay tiêu đề làm key, để khi sửa câu chữ không làm mất tiến độ của học viên.
2. Mọi component đọc/ghi qua composable `useCheckpoints(courseId)` (nhận `MaybeRefOrGetter<string>`) và `StorageAdapter` — sau này muốn đổi sang **IndexedDB** hoặc **Cloud Sync (Supabase / Firebase)** chỉ cần thay adapter mà không sửa 1 dòng code UI nào.

---

## 5. Gợi ý "Simulator Engine" tương đương Chrome DevTools cho từng mảng Fullstack

Sức mạnh lớn nhất của mô hình này là **học viên đọc trên điện thoại vẫn nhìn thấy luồng vận hành trực quan** (mặc định hiển thị frame hoàn tất có Spotlight/Pin chú thích + nút **`▶ Xem hoạt họa`** chạy theo kim thời gian & so sánh **2 làn ❌ Trước / ✅ Sau song song**):

| Lĩnh vực khóa học | Simulator Engine đề xuất (thay cho DevTools Simulator) | Làn so sánh Trước vs. Sau |
| :--- | :--- | :--- |
| **Database & SQL Internals** | **SQL Query Execution Plan & B-Tree Index Simulator** | Full Table Scan (O(N), hàng nghìn page I/O) vs. Composite Index / Covering Index (O(log N)) |
| **Backend & Distributed Systems** | **Request Lifecycle, Cache & Rate-Limiter Timeline** | N+1 Query / Cache Stampede vs. DataLoader Batching + Redis Singleflight |
| **System Design & Scalability** | **Traffic Spike & Queue / Sharding Flow Simulator** | Sync Monolith nghẽn DB Connection Pool vs. Async Message Queue + Read Replicas |
| **Docker / Kubernetes / CI-CD** | **Container Layer & Pod Scheduling / Rolling Update Simulator** | Fat Image / Cold Start & Downtime vs. Multi-stage Build + Readiness Probe Zero-Downtime |
| **Web Security (Auth / OWASP)** | **HTTP Auth Flow & Attack Replay Visualizer** | Token lộ trong `localStorage` + XSS vs. `HttpOnly` Cookie + CSRF Token + PKCE |
| **React / Next.js Internals** | **Reconciliation, Hydration & Streaming SSR Waterfall** | Blocking CSR Waterfall vs. React Server Components + Selective Hydration |

---

## 6. Mẫu cấu trúc sư phạm cho mỗi bài giảng (9 phần chuẩn)

1. **Frontmatter chuẩn:** `title`, `description`, `courseId`, `lessonId`, `chapterTitle`, `badges`, `readingTime`.
2. **Badges + Sơ đồ khái niệm đầu bài** (nếu là bài mở chương).
3. **1. Giới thiệu & `::: tip Mục tiêu sau bài học`** (3–4 gạch đầu dòng súc tích).
4. **2. Các khái niệm & thuật ngữ quan trọng** (định nghĩa chính xác theo spec/tài liệu gốc).
5. **3. Giải thích kiến thức từ cơ bản đến chuyên sâu** (`::: info Nguồn tham khảo` dẫn link gốc uy tín).
6. **4. Phân tích bản chất & Cơ chế hoạt động** (`::: info Phân tích & Tổng hợp chuyên sâu` + hộp gập `::: details Góc nhìn thực tế: ...` cho ngoại lệ/chi tiết senior).
7. **5. Ví dụ minh họa cụ thể** (Simulator hoạt họa + `::: code-group` so sánh `❌ Trước` / `✅ Sau` với Shiki diff).
8. **6. Những lỗi thường gặp & Best Practices** (nêu rõ anti-pattern thực tế).
9. **7. Bài tập thực hành + Tài liệu tham khảo** (trỏ link trực tiếp tới bài giải ở `practice.md`, không tham chiếu file rời).

---

## 7. Prompt mẫu để khởi tạo nhanh một repo khóa học Fullstack mới

Copy prompt dưới đây khi bắt đầu dự án khóa học mới:

> *"Hãy dựng nền tảng khóa học cho chủ đề **[Tên khóa học, VD: Database & SQL Internals]** theo đúng kiến trúc của repo `frontend-perf`: dùng VitePress + Vue 3 + PWA (`@vite-pwa/vitepress` với `autoUpdate`, `NetworkFirst` cho HTML navigation, version `vX.Y.Z` tự tăng theo `GITHUB_RUN_NUMBER`), Checkpoint v2 tách theo `courseId` kèm Export/Import JSON, giao diện Dark-first (`#0c111d`), trang chủ Course Hub, các trang `qa`, `flashcards`, `quiz`, `practice`, `cheatsheet`, `sources`, và xây dựng một **[Tên Simulator của lĩnh vực]** tương tác 2 làn Trước/Sau chạy chung kim thời gian với spotlight highlight. Toàn bộ bài viết tuân thủ chuẩn trình bày VitePress native và đặt phần nâng cao trong hộp `::: details Góc nhìn thực tế` để giữ khóa học gọn nhẹ mà vẫn chuẩn xác về mặt kỹ thuật."*
