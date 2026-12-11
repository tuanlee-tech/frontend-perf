export interface LessonMeta {
  id: string
  title: string
  path: string
}

export interface ChapterMeta {
  id: string
  title: string
  lessons: LessonMeta[]
}

export interface CourseMeta {
  id: string
  title: string
  subtitle: string
  level: string
  status: 'active' | 'coming-soon'
  basePath: string
  firstLessonPath: string
  totalLessons: number
  totalFlashcards: number
  totalQuizzes: number
  chapters: ChapterMeta[]
  highlights: string[]
}

export const BEGINNER_CHAPTERS: ChapterMeta[] = [
  {
    id: 'ch0',
    title: 'Phần 0: Giới thiệu khóa học',
    lessons: [
      {
        id: 'ch0_l1',
        title: 'Bài 0.1: Tổng quan khóa học & Tư duy tối ưu hiệu suất Web',
        path: '/beginner/ch0/01-tong-quan-va-tu-duy-hieu-suat',
      },
      {
        id: 'ch0_l2',
        title: 'Bài 0.2: Tài liệu, Source Code & Thiết lập môi trường thực hành',
        path: '/beginner/ch0/02-tai-lieu-source-code-moi-truong',
      },
    ],
  },
  {
    id: 'ch1',
    title: 'Chương 1: Gốc rễ tối ưu',
    lessons: [
      {
        id: 'ch1_l1',
        title: 'Bài 1.1: Critical Rendering Path (CRP)',
        path: '/beginner/ch1/01-critical-rendering-path',
      },
      {
        id: 'ch1_l2',
        title: 'Bài 1.2: Blocking Resource — Render Blocking',
        path: '/beginner/ch1/02-render-blocking',
      },
      {
        id: 'ch1_l3',
        title: 'Bài 1.3: Blocking Resource — Parser Blocking',
        path: '/beginner/ch1/03-parser-blocking',
      },
      {
        id: 'ch1_l4',
        title: 'Bài 1.4: Blocking Resource — Preload Scanner',
        path: '/beginner/ch1/04-preload-scanner',
      },
      {
        id: 'ch1_l5',
        title: 'Bài 1.5: Blocking Resource — Giải đáp lời khuyên',
        path: '/beginner/ch1/05-giai-dap-loi-khuyen',
      },
      {
        id: 'ch1_l6',
        title: 'Bài 1.6: Liên kết việc Tối ưu — Tư duy hệ thống',
        path: '/beginner/ch1/06-lien-ket-tu-duy-he-thong',
      },
    ],
  },
  {
    id: 'ch2',
    title: 'Chương 2: Tối ưu dung lượng Resource',
    lessons: [
      {
        id: 'ch2_l1',
        title: 'Bài 2.1: Giới thiệu tối ưu dung lượng Resource',
        path: '/beginner/ch2/01-gioi-thieu-toi-uu-dung-luong',
      },
      {
        id: 'ch2_l2',
        title: 'Bài 2.2: Code Splitting',
        path: '/beginner/ch2/02-code-splitting',
      },
      {
        id: 'ch2_l3',
        title: 'Bài 2.3: Tree Shaking',
        path: '/beginner/ch2/03-tree-shaking',
      },
      {
        id: 'ch2_l4',
        title: 'Bài 2.4: Minify và Compress',
        path: '/beginner/ch2/04-minify-va-compress',
      },
    ],
  },
  {
    id: 'ch3',
    title: 'Chương 3: Tối ưu tải Resource',
    lessons: [
      {
        id: 'ch3_l1',
        title: 'Bài 3.1: Lazy Loading',
        path: '/beginner/ch3/01-lazy-loading',
      },
      {
        id: 'ch3_l2',
        title: 'Bài 3.2: Async và Defer',
        path: '/beginner/ch3/02-async-va-defer',
      },
      {
        id: 'ch3_l3',
        title: 'Bài 3.3: Preload và Prefetch',
        path: '/beginner/ch3/03-preload-va-prefetch',
      },
      {
        id: 'ch3_l4',
        title: 'Bài 3.4: Preconnect và DNS-Prefetch',
        path: '/beginner/ch3/04-preconnect-va-dns-prefetch',
      },
      {
        id: 'ch3_l5',
        title: 'Bài 3.5: Critical và Non-Critical Resources',
        path: '/beginner/ch3/05-critical-va-non-critical',
      },
    ],
  },
  {
    id: 'ch4',
    title: 'Chương 4: Tối ưu JS khi Runtime',
    lessons: [
      {
        id: 'ch4_l1',
        title: 'Bài 4.1: Event Loop',
        path: '/beginner/ch4/01-event-loop',
      },
      {
        id: 'ch4_l2',
        title: 'Bài 4.2: Tối ưu Long Task',
        path: '/beginner/ch4/02-toi-uu-long-task',
      },
    ],
  },
  {
    id: 'ch5',
    title: 'Chương 5: Công cụ tối ưu (DevTools)',
    lessons: [
      {
        id: 'ch5_l1',
        title: 'Bài 5.1: Network Tab (Cơ bản & Đọc Waterfall)',
        path: '/beginner/ch5/01-network-tab-co-ban',
      },
      {
        id: 'ch5_l2',
        title: 'Bài 5.2: Network Tab (Bổ sung — Chẩn đoán chuyên sâu)',
        path: '/beginner/ch5/02-network-tab-bo-sung',
      },
      {
        id: 'ch5_l3',
        title: 'Bài 5.3: Lighthouse Tab',
        path: '/beginner/ch5/03-lighthouse-tab',
      },
      {
        id: 'ch5_l4',
        title: 'Bài 5.4: Coverage Tab',
        path: '/beginner/ch5/04-coverage-tab',
      },
      {
        id: 'ch5_l5',
        title: 'Bài 5.5: Performance Tab',
        path: '/beginner/ch5/05-performance-tab',
      },
    ],
  },
]

export const BEGINNER_ALL_LESSONS: LessonMeta[] = BEGINNER_CHAPTERS.flatMap((c) => c.lessons)

export const COURSES: CourseMeta[] = [
  {
    id: 'beginner',
    title: 'Optimize Frontend for Beginner',
    subtitle: 'Từ Browser Internals, Core Web Vitals (LCP, INP, CLS) đến Chrome DevTools thực chiến',
    level: 'Cơ bản → Trung cấp',
    status: 'active',
    basePath: '/beginner/',
    firstLessonPath: '/beginner/ch0/01-tong-quan-va-tu-duy-hieu-suat',
    totalLessons: BEGINNER_ALL_LESSONS.length,
    totalFlashcards: 24,
    totalQuizzes: 20,
    chapters: BEGINNER_CHAPTERS,
    highlights: [
      '6 phần • 24 bài giảng chuyên sâu',
      '24 Flashcards + 20 Trắc nghiệm có giải thích',
      'Phòng Lab ShopFast v1 → v2 đo Chrome DevTools',
    ],
  },
  {
    id: 'advanced',
    title: 'Optimize Frontend — Advanced',
    subtitle: 'Kiến trúc hiệu suất nâng cao: Streaming SSR, React Server Components, Speculation Rules, RUM & Performance Budget',
    level: 'Nâng cao (Sắp ra mắt)',
    status: 'coming-soon',
    basePath: '/advanced/',
    firstLessonPath: '',
    totalLessons: 0,
    totalFlashcards: 0,
    totalQuizzes: 0,
    chapters: [],
    highlights: [
      'Speculation Rules API & Instant Navigations',
      'Hydration, Selective Hydration & Islands Architecture',
      'Real User Monitoring (RUM), CrUX API & Lighthouse CI',
    ],
  },
]

export function getCourseById(courseId: string): CourseMeta | undefined {
  return COURSES.find((c) => c.id === courseId)
}
