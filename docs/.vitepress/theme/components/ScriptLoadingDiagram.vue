<script setup lang="ts">
import type { PerfLane, CalloutAnnotation, TimelineMilestone } from '../../data/devtools/types'
import DevToolsShell from './devtools/DevToolsShell.vue'
import PerformancePanel from './devtools/PerformancePanel.vue'

const durationMs = 1400

const milestones: TimelineMilestone[] = [
  { ms: 0, label: '0ms: Cả 3 cách bắt đầu parse HTML đồng thời.', tone: 'info' },
  { ms: 260, label: '260ms: Gặp thẻ script! <script> trần DỪNG parse; async & defer tải song song trong lúc parse tiếp!', tone: 'warn' },
  { ms: 620, label: '620ms: script async tải xong → NGẮT NGANG HTML Parser để chạy ngay! Còn defer vẫn chờ parse xong!', tone: 'warn' },
  { ms: 920, label: '920ms: HTML Parser xong sớm nhất ở làn <script defer>, chạy đúng thứ tự trước DOMContentLoaded!', tone: 'good' },
]

const annotations: CalloutAnnotation[] = [
  {
    pin: 1,
    title: '<script> đồng bộ: Chặn kép',
    text: 'Dừng HTML Parser suốt thời gian tải lẫn thực thi → kéo dài tổng thời gian tải trang lên 1340ms.',
    tone: 'bad',
  },
  {
    pin: 2,
    title: '<script async>: Tải song song nhưng ngắt giữa chừng',
    text: 'Không chặn lúc tải, nhưng hễ tải xong là ngắt ngang HTML Parser để chạy ngay — KHÔNG đảm bảo thứ tự giữa nhiều script.',
    tone: 'warn',
  },
  {
    pin: 3,
    title: '<script defer>: Chuẩn mực cho script ứng dụng',
    text: 'Tải song song không ngắt HTML Parser, chỉ thực thi sau khi DOM xong hoàn toàn và giữ nguyên thứ tự khai báo.',
    tone: 'good',
  },
]

const lanes: PerfLane[] = [
  {
    id: 'sync',
    title: '❌ <script src="app.js"> (Đồng bộ mặc định)',
    badge: 'Xong ở 1340ms',
    tone: 'bad',
    finishMs: 1340,
    finishSummary: 'HTML bị dừng suốt 580ms để Fetch + Execute',
    tracks: [
      {
        name: 'HTML Parser',
        height: 'sm',
        blocks: [
          { id: 's-h1', label: 'Parse HTML', startMs: 0, endMs: 260, color: 'html' },
          { id: 's-wait', label: 'BỊ CHẶN!', startMs: 260, endMs: 840, color: 'longtask', isLongTask: true, spotlight: true, spotlightTone: 'bad', pin: 1 },
          { id: 's-h2', label: 'Parse tiếp', startMs: 840, endMs: 1340, color: 'html' },
        ],
      },
      {
        name: 'JS Fetch/Exec',
        height: 'sm',
        blocks: [
          { id: 's-f', label: 'Fetch JS', startMs: 260, endMs: 600, color: 'net' },
          { id: 's-e', label: 'Execute (Chặn!)', startMs: 600, endMs: 840, color: 'js' },
        ],
      },
    ],
  },
  {
    id: 'async',
    title: '⚠️ <script async src="tracker.js"> (Độc lập)',
    badge: 'Xong ở 1120ms',
    tone: 'neutral',
    finishMs: 1120,
    finishSummary: 'Tải song song, nhưng ngắt Parser lúc thực thi',
    tracks: [
      {
        name: 'HTML Parser',
        height: 'sm',
        blocks: [
          { id: 'a-h1', label: 'Parse HTML song song', startMs: 0, endMs: 620, color: 'html' },
          { id: 'a-gap', label: 'Ngắt!', startMs: 620, endMs: 840, color: 'cls', spotlight: true, spotlightTone: 'warn', pin: 2 },
          { id: 'a-h2', label: 'Parse tiếp', startMs: 840, endMs: 1120, color: 'html' },
        ],
      },
      {
        name: 'JS Fetch/Exec',
        height: 'sm',
        blocks: [
          { id: 'a-f', label: 'Fetch song song', startMs: 260, endMs: 620, color: 'net' },
          { id: 'a-e', label: 'Exec ngay', startMs: 620, endMs: 840, color: 'js' },
        ],
      },
    ],
  },
  {
    id: 'defer',
    title: '✅ <script defer src="app.js"> (Khuyên dùng)',
    badge: 'DOM xong ở 900ms',
    tone: 'good',
    finishMs: 1140,
    finishSummary: 'HTML Parse liền mạch 100%, JS chạy đúng thứ tự',
    markers: [{ ms: 1140, label: 'DOMContentLoaded', color: '#22c55e' }],
    tracks: [
      {
        name: 'HTML Parser',
        height: 'sm',
        blocks: [
          { id: 'd-h1', label: 'Parse HTML liên tục KHÔNG BỊ NGẮT', startMs: 0, endMs: 900, color: 'html', spotlight: true, spotlightTone: 'good', pin: 3 },
        ],
      },
      {
        name: 'JS Fetch/Exec',
        height: 'sm',
        blocks: [
          { id: 'd-f', label: 'Fetch song song', startMs: 260, endMs: 620, color: 'net' },
          { id: 'd-e', label: 'Exec đúng thứ tự', startMs: 900, endMs: 1140, color: 'yield' },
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
    subtitle="Bấm Xem hoạt họa để quan sát cùng 1 kim thời gian chạy qua 3 cách nhúng script: ai bị chặn, ai ngắt ngang, và ai về đích mượt mà nhất."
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
