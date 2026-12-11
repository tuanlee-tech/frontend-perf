<script setup lang="ts">
import type { PerfLane, CalloutAnnotation, TimelineMilestone } from '../../data/devtools/types'
import DevToolsShell from './devtools/DevToolsShell.vue'
import PerformancePanel from './devtools/PerformancePanel.vue'

const durationMs = 1400

const milestones: TimelineMilestone[] = [
  { ms: 0, label: '0ms: Cả 3 cách bắt đầu parse HTML đồng thời (tổng thời lượng Parse HTML = 800ms, Fetch = 340ms, Exec = 220ms).', tone: 'info' },
  { ms: 260, label: '260ms: Gặp thẻ script! <script> trần DỪNG Parser để chờ tải & chạy; async và defer tải song song trong lúc parse tiếp!', tone: 'warn' },
  { ms: 600, label: '600ms: script async tải xong → NGẮT NGANG HTML Parser để chạy ngay 220ms! Còn defer vẫn chờ parse xong!', tone: 'warn' },
  { ms: 800, label: '800ms: HTML Parser hoàn tất sớm nhất ở làn <script defer>, chạy JS đúng thứ tự rồi kích hoạt DOMContentLoaded ở 1020ms!', tone: 'good' },
]

const annotations: CalloutAnnotation[] = [
  {
    pin: 1,
    title: '<script> đồng bộ: Chặn kép',
    text: 'Dừng HTML Parser suốt 340ms tải mạng + 220ms chạy JS (Long Task trên Main Thread) → kéo dài DOMContentLoaded tới 1360ms.',
    tone: 'bad',
  },
  {
    pin: 2,
    title: '<script async>: Tải song song nhưng ngắt giữa chừng',
    text: 'Không chặn lúc tải, nhưng hễ tải xong ở 600ms là ngắt ngang HTML Parser để chạy ngay — KHÔNG đảm bảo thứ tự giữa nhiều script.',
    tone: 'warn',
  },
  {
    pin: 3,
    title: '<script defer>: Chuẩn mực cho script ứng dụng',
    text: 'Tải song song không ngắt HTML Parser (xong 800ms), chỉ thực thi sau khi DOM xong hoàn toàn và giữ nguyên thứ tự khai báo.',
    tone: 'good',
  },
]

const lanes: PerfLane[] = [
  {
    id: 'sync',
    title: '❌ <script src="app.js"> (Đồng bộ mặc định)',
    badge: 'DCL = 1360ms',
    tone: 'bad',
    finishMs: 1360,
    finishSummary: 'HTML Parser dừng 560ms để chờ Fetch (340ms) + Exec (220ms)',
    markers: [{ ms: 1360, label: 'DOMContentLoaded (1360ms)', color: '#ef4444' }],
    tracks: [
      {
        name: 'HTML Parser',
        blocks: [
          { id: 's-h1', label: 'Parse HTML (260ms)', startMs: 0, endMs: 260, color: 'html' },
          { id: 's-wait', label: 'Parser tạm dừng (Chờ Fetch + Exec)', startMs: 260, endMs: 820, color: 'cls', spotlight: true, spotlightTone: 'bad', pin: 1 },
          { id: 's-h2', label: 'Parse tiếp (540ms)', startMs: 820, endMs: 1360, color: 'html' },
        ],
      },
      {
        name: 'JS Fetch/Exec',
        blocks: [
          { id: 's-f', label: 'Fetch JS (340ms)', startMs: 260, endMs: 600, color: 'net' },
          { id: 's-e', label: 'Exec JS (220ms — Long Task ▲)', startMs: 600, endMs: 820, color: 'longtask', isLongTask: true },
        ],
      },
    ],
  },
  {
    id: 'async',
    title: '⚠️ <script async src="tracker.js"> (Độc lập)',
    badge: 'DCL = 1020ms',
    tone: 'neutral',
    finishMs: 1020,
    finishSummary: 'Tải song song, nhưng ngắt ngang Parser 220ms lúc thực thi',
    markers: [{ ms: 1020, label: 'DOMContentLoaded (1020ms)', color: '#f59e0b' }],
    tracks: [
      {
        name: 'HTML Parser',
        blocks: [
          { id: 'a-h1', label: 'Parse HTML (600ms)', startMs: 0, endMs: 600, color: 'html' },
          { id: 'a-gap', label: 'Bị ngắt!', startMs: 600, endMs: 820, color: 'cls', spotlight: true, spotlightTone: 'warn', pin: 2 },
          { id: 'a-h2', label: 'Parse nốt (200ms)', startMs: 820, endMs: 1020, color: 'html' },
        ],
      },
      {
        name: 'JS Fetch/Exec',
        blocks: [
          { id: 'a-f', label: 'Fetch song song (340ms)', startMs: 260, endMs: 600, color: 'net' },
          { id: 'a-e', label: 'Exec ngay (220ms)', startMs: 600, endMs: 820, color: 'longtask', isLongTask: true },
        ],
      },
    ],
  },
  {
    id: 'defer',
    title: '✅ <script defer src="app.js"> (Khuyên dùng)',
    badge: 'DOM xong ở 800ms • DCL = 1020ms',
    tone: 'good',
    finishMs: 1020,
    finishSummary: 'HTML Parse liền mạch 800ms, JS chạy đúng thứ tự trước DCL',
    markers: [{ ms: 1020, label: 'DOMContentLoaded (1020ms)', color: '#22c55e' }],
    tracks: [
      {
        name: 'HTML Parser',
        blocks: [
          { id: 'd-h1', label: 'Parse trọn 800ms HTML liên tục KHÔNG BỊ NGẮT', startMs: 0, endMs: 800, color: 'html', spotlight: true, spotlightTone: 'good', pin: 3 },
        ],
      },
      {
        name: 'JS Fetch/Exec',
        blocks: [
          { id: 'd-f', label: 'Fetch song song (340ms)', startMs: 260, endMs: 600, color: 'net' },
          { id: 'd-e', label: 'Exec đúng thứ tự (220ms)', startMs: 800, endMs: 1020, color: 'yield' },
        ],
      },
    ],
  },
]
</script>

<template>
  <DevToolsShell
    panel="performance"
    title="Hoạt họa Dòng thời gian: <script> vs. async vs. defer (3 Làn song song)"
    subtitle="Bấm Xem hoạt họa để quan sát cùng 1 kim thời gian chạy qua 3 cách nhúng script với cùng khối lượng công việc (800ms Parse + 340ms Fetch + 220ms Exec)."
    :toolbar-chips="['HTML Parser', 'Network Fetch', 'Main Thread']"
    :duration-ms="durationMs"
    savings-badge="defer không chặn HTML Parser"
    :milestones="milestones"
    :annotations="annotations"
  >
    <template #default="{ currentMs, durationMs: d }">
      <PerformancePanel :lanes="lanes" :duration-ms="d" :current-ms="currentMs" />
    </template>
  </DevToolsShell>
</template>
