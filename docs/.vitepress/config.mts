import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import { withPwa } from '@vite-pwa/vitepress'
import { groupIconMdPlugin, groupIconVitePlugin } from 'vitepress-plugin-group-icons'

const __dirname = dirname(fileURLToPath(import.meta.url))
const pkg = JSON.parse(readFileSync(resolve(__dirname, '../../package.json'), 'utf-8'))
const [major = '2', minor = '0'] = String(pkg.version || '2.0.0').split('.')

let patch = process.env.GITHUB_RUN_NUMBER
if (!patch) {
  try {
    patch = execSync('git rev-list --count HEAD', { encoding: 'utf-8' }).trim()
  } catch {
    patch = '0'
  }
}
const APP_VERSION = `v${major}.${minor}.${patch}`
const BASE_PATH = '/frontend-perf/'

const baseConfig = defineConfig({
  base: BASE_PATH,
  lang: 'vi-VN',
  title: 'Optimize Frontend',
  description:
    'Khoá học tự học tối ưu hiệu suất Frontend: Critical Rendering Path, Core Web Vitals (LCP, INP, CLS), Flashcards, Trắc nghiệm & Phòng Lab Chrome DevTools.',
  appearance: 'dark',
  lastUpdated: true,
  cleanUrls: false,

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${BASE_PATH}favicon.svg` }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: `${BASE_PATH}icons/favicon-32x32.png` }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: `${BASE_PATH}icons/apple-touch-icon.png` }],
    ['meta', { name: 'theme-color', content: '#0c111d' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: 'Optimize Frontend — Khóa Học Tối Ưu Hiệu Suất Web' }],
    [
      'meta',
      {
        property: 'og:description',
        content: 'Học tối ưu hiệu suất Frontend từ Browser Internals, Core Web Vitals đến Chrome DevTools thực chiến.',
      },
    ],
    ['meta', { property: 'og:image', content: `https://tuanlee-tech.github.io${BASE_PATH}og-image.png` }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  ],

  markdown: {
    lineNumbers: true,
    config(md) {
      md.use(groupIconMdPlugin)
      const wrapContainerClass = (
        ruleName: string,
        matcher: (info: string, env: any) => { replaceFrom?: string; replaceTo?: string } | null
      ) => {
        const orig = md.renderer.rules[ruleName]
        if (!orig) return
        md.renderer.rules[ruleName] = (tokens, idx, options, env, self) => {
          const html = orig(tokens, idx, options, env, self)
          const res = matcher(tokens[idx]?.info || '', env)
          if (!res?.replaceFrom || !res?.replaceTo) return html
          return html.replace(res.replaceFrom, res.replaceTo)
        }
      }
      const isLessonFile = (env: any) => {
        const p = String(env?.relativePath || env?.path || '')
        return p.includes('beginner/ch')
      }
      wrapContainerClass('container_details_open', (info) =>
        info.includes('Góc nhìn thực tế')
          ? { replaceFrom: 'custom-block"', replaceTo: 'custom-block deep-dive"' }
          : null
      )
      wrapContainerClass('container_warning_open', (_info, env) =>
        isLessonFile(env)
          ? { replaceFrom: 'class="warning custom-block"', replaceTo: 'class="story-lead custom-block"' }
          : null
      )
      wrapContainerClass('container_tip_open', (_info, env) =>
        isLessonFile(env)
          ? { replaceFrom: 'class="tip custom-block"', replaceTo: 'class="tip custom-block story-payoff"' }
          : null
      )
    },
  },

  vite: {
    define: {
      __APP_VERSION__: JSON.stringify(APP_VERSION),
    },
    optimizeDeps: {
      include: ['mermaid', 'fastdom', 'cytoscape-fcose'],
    },
    plugins: [groupIconVitePlugin()],
  },

  themeConfig: {
    logo: '/favicon.svg',
    siteTitle: 'Optimize Frontend',

    nav: [
      { text: 'Course Hub', link: '/' },
      {
        text: 'Khóa Beginner',
        activeMatch: '/beginner/',
        items: [
          { text: 'Tổng quan lộ trình', link: '/beginner/' },
          { text: 'Bắt đầu Bài 0.1', link: '/beginner/ch0/01-tong-quan-va-tu-duy-hieu-suat' },
          { text: 'Phòng Lab & Capstone', link: '/beginner/practice' },
        ],
      },
      {
        text: 'Ôn tập',
        items: [
          { text: 'Flashcards (27 thẻ)', link: '/beginner/flashcards' },
          { text: 'Trắc nghiệm (20 câu)', link: '/beginner/quiz' },
          { text: 'Hỏi đáp Tutor (14 câu)', link: '/beginner/qa' },
          { text: 'Cheat Sheet 1 trang', link: '/beginner/cheatsheet' },
          { text: 'Kho nguồn kiểm chứng', link: '/beginner/sources' },
        ],
      },
      { text: 'Checkpoint', link: '/checkpoints' },
    ],

    sidebar: {
      '/beginner/': [
        {
          text: 'Tổng quan & Công cụ ôn tập',
          collapsed: false,
          items: [
            { text: 'Tổng quan khóa học', link: '/beginner/' },
            { text: 'Hỏi đáp Tutor (14 câu)', link: '/beginner/qa' },
            { text: 'Flashcards (27 thẻ)', link: '/beginner/flashcards' },
            { text: 'Trắc nghiệm (20 câu)', link: '/beginner/quiz' },
            { text: 'Thực hành & Capstone Lab', link: '/beginner/practice' },
            { text: 'Cheat Sheet 1 trang', link: '/beginner/cheatsheet' },
            { text: 'Kho nguồn kiểm chứng', link: '/beginner/sources' },
          ],
        },
        {
          text: 'Phần 0: Giới thiệu khóa học',
          collapsed: false,
          items: [
            { text: 'Bài 0.1: Tổng quan & Tư duy hiệu suất', link: '/beginner/ch0/01-tong-quan-va-tu-duy-hieu-suat' },
            { text: 'Bài 0.2: Tài liệu & Môi trường đo', link: '/beginner/ch0/02-tai-lieu-source-code-moi-truong' },
          ],
        },
        {
          text: 'Chương 1: Gốc rễ tối ưu',
          collapsed: false,
          items: [
            { text: 'Bài 1.1: Critical Rendering Path (CRP)', link: '/beginner/ch1/01-critical-rendering-path' },
            { text: 'Bài 1.2: Render Blocking', link: '/beginner/ch1/02-render-blocking' },
            { text: 'Bài 1.3: Parser Blocking', link: '/beginner/ch1/03-parser-blocking' },
            { text: 'Bài 1.4: Preload Scanner', link: '/beginner/ch1/04-preload-scanner' },
            { text: 'Bài 1.5: Giải đáp lời khuyên', link: '/beginner/ch1/05-giai-dap-loi-khuyen' },
            { text: 'Bài 1.6: Liên kết tư duy hệ thống', link: '/beginner/ch1/06-lien-ket-tu-duy-he-thong' },
          ],
        },
        {
          text: 'Chương 2: Tối ưu dung lượng Resource',
          collapsed: true,
          items: [
            { text: 'Bài 2.1: Giới thiệu dung lượng Resource', link: '/beginner/ch2/01-gioi-thieu-toi-uu-dung-luong' },
            { text: 'Bài 2.2: Code Splitting', link: '/beginner/ch2/02-code-splitting' },
            { text: 'Bài 2.3: Tree Shaking', link: '/beginner/ch2/03-tree-shaking' },
            { text: 'Bài 2.4: Minify và Compress', link: '/beginner/ch2/04-minify-va-compress' },
          ],
        },
        {
          text: 'Chương 3: Tối ưu tải Resource',
          collapsed: true,
          items: [
            { text: 'Bài 3.1: Lazy Loading', link: '/beginner/ch3/01-lazy-loading' },
            { text: 'Bài 3.2: Async và Defer', link: '/beginner/ch3/02-async-va-defer' },
            { text: 'Bài 3.3: Preload và Prefetch', link: '/beginner/ch3/03-preload-va-prefetch' },
            { text: 'Bài 3.4: Preconnect và DNS-Prefetch', link: '/beginner/ch3/04-preconnect-va-dns-prefetch' },
            { text: 'Bài 3.5: Critical & Non-Critical', link: '/beginner/ch3/05-critical-va-non-critical' },
          ],
        },
        {
          text: 'Chương 4: Tối ưu JS khi Runtime',
          collapsed: true,
          items: [
            { text: 'Bài 4.1: Event Loop', link: '/beginner/ch4/01-event-loop' },
            { text: 'Bài 4.2: Tối ưu Long Task', link: '/beginner/ch4/02-toi-uu-long-task' },
          ],
        },
        {
          text: 'Chương 5: Công cụ tối ưu (DevTools)',
          collapsed: true,
          items: [
            { text: 'Bài 5.1: Network Tab (Cơ bản)', link: '/beginner/ch5/01-network-tab-co-ban' },
            { text: 'Bài 5.2: Network Tab (Bổ sung)', link: '/beginner/ch5/02-network-tab-bo-sung' },
            { text: 'Bài 5.3: Lighthouse Tab', link: '/beginner/ch5/03-lighthouse-tab' },
            { text: 'Bài 5.4: Coverage Tab', link: '/beginner/ch5/04-coverage-tab' },
            { text: 'Bài 5.5: Performance Tab', link: '/beginner/ch5/05-performance-tab' },
          ],
        },
        {
          text: 'Đào sâu khái niệm',
          collapsed: true,
          items: [
            {
              text: 'Paint, Rasterization & Compositor Layer',
              link: '/beginner/deep-dive/compositor-layers',
            },
            {
              text: 'Thuộc tính blocking="render" (3 ví dụ)',
              link: '/beginner/deep-dive/blocking-render-examples',
            },
            {
              text: 'View Transitions API (SPA & MPA)',
              link: '/beginner/deep-dive/view-transitions-api',
            },
          ],
        },
      ],
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: 'Tìm nhanh',
            buttonAriaLabel: 'Tìm nhanh toàn khóa',
          },
          modal: {
            noResultsText: 'Không tìm thấy kết quả phù hợp',
            resetButtonTitle: 'Xóa từ khóa',
            footer: {
              selectText: 'để chọn',
              navigateText: 'để di chuyển',
              closeText: 'để đóng',
            },
          },
        },
      },
    },

    outline: {
      level: [2, 3],
      label: 'Trên trang này',
    },

    docFooter: {
      prev: 'Bài trước',
      next: 'Bài tiếp theo',
    },

    darkModeSwitchLabel: 'Giao diện',
    sidebarMenuLabel: 'Danh mục bài học',
    returnToTopLabel: 'Lên đầu trang',
    lastUpdatedText: 'Cập nhật lần cuối',

    socialLinks: [{ icon: 'github', link: 'https://github.com/tuanlee-tech/frontend-perf' }],

    footer: {
      message: `Optimize Frontend Learning Hub • Phiên bản <strong>${APP_VERSION}</strong> • Lưu Checkpoint cục bộ & Hỗ trợ Offline PWA`,
      copyright: '© 2026 tuanlee-tech/frontend-perf',
    },
  },
})

export default withPwa({
  ...withMermaid(baseConfig),
  pwa: {
    outDir: '.vitepress/dist',
    registerType: 'autoUpdate',
    injectRegister: 'script-defer',
    includeAssets: ['favicon.svg', 'og-image.png', 'robots.txt', 'icons/*.png'],
    manifest: {
      name: 'Optimize Frontend for Beginner',
      short_name: 'FE Perf',
      description:
        'Khóa học tự học tối ưu hiệu suất Frontend: Critical Rendering Path, Core Web Vitals (LCP, INP, CLS), Flashcards, Quiz và Phòng Lab Chrome DevTools.',
      id: BASE_PATH,
      start_url: BASE_PATH,
      scope: BASE_PATH,
      display: 'standalone',
      background_color: '#0c111d',
      theme_color: '#0c111d',
      lang: 'vi',
      icons: [
        {
          src: `${BASE_PATH}icons/icon-192.png`,
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: `${BASE_PATH}icons/icon-512.png`,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: `${BASE_PATH}icons/icon-maskable-192.png`,
          sizes: '192x192',
          type: 'image/png',
          purpose: 'maskable',
        },
        {
          src: `${BASE_PATH}icons/icon-maskable-512.png`,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    workbox: {
      mode: process.platform === 'android' ? 'development' : 'production',
      disableDevLogs: true,
      skipWaiting: true,
      clientsClaim: true,
      cleanupOutdatedCaches: true,
      maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      globPatterns: ['**/*.{js,css,ico,png,jpg,webp,svg,mp4,woff2,json}'],
      globIgnores: ['**/capstone-shopfast/**'],
      navigateFallback: null,
      runtimeCaching: [
        {
          urlPattern: ({ request }) => request.mode === 'navigate',
          handler: 'NetworkFirst',
          options: {
            cacheName: 'html-pages',
            networkTimeoutSeconds: 3,
            cacheableResponse: {
              statuses: [0, 200],
            },
          },
        },
        {
          urlPattern: ({ url }) => url.pathname.includes('/capstone-shopfast/'),
          handler: 'NetworkFirst',
          options: {
            cacheName: 'capstone-lab',
            networkTimeoutSeconds: 3,
            cacheableResponse: {
              statuses: [0, 200],
            },
          },
        },
      ],
    },
  },
} as any)
