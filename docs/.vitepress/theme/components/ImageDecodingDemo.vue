<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

const MAX_MS = 80
const CHECKPOINTS = [0, 15, 30, 45, 65]

const currentMs = ref(30)
const isPlaying = ref(false)
const hasCompleted = ref(false)
let rafId: number | null = null

const progressPct = computed(() => Math.min(100, (currentMs.value / MAX_MS) * 100))

const syncStage = computed<'loading' | 'decoding' | 'painted'>(() => {
  if (currentMs.value < 20) return 'loading'
  if (currentMs.value < 40) return 'decoding'
  return 'painted'
})

const asyncStage = computed<'loading' | 'blank' | 'painted'>(() => {
  if (currentMs.value < 20) return 'loading'
  if (currentMs.value < 56) return 'blank'
  return 'painted'
})

const captionText = computed(() => {
  if (currentMs.value < 20) {
    return '0–20ms: Cả hai đều đang tải file ảnh qua mạng giống hệt nhau (decoding không làm thay đổi tốc độ tải mạng).'
  }
  if (currentMs.value < 40) {
    return '20–40ms (Khoảnh khắc chớp trắng): decoding="async" đã vẽ chữ ra trước nhưng khung ảnh Hero còn trống vì đang giải mã ngầm; còn sync chờ thêm chút để vẽ cả chữ lẫn ảnh cùng lúc.'
  }
  if (currentMs.value < 56) {
    return '40–56ms: sync đã hiển thị trọn vẹn ảnh Hero (LCP hoàn tất), trong khi async vẫn giữ ô trống chờ tới nhịp khung hình tiếp theo.'
  }
  return '56ms+: Ảnh async mới "bật" (pop-in) vào khung — thực tế chỉ diễn ra trong ~16–32ms nên mắt thường khó thấy trên máy mạnh, nhưng trên điện thoại yếu hoặc quay Filmstrip DevTools sẽ lộ rõ nhịp chớp này.'
})

function stopAnim() {
  if (rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
    cancelAnimationFrame(rafId)
  }
  rafId = null
  isPlaying.value = false
}

function togglePlay() {
  if (isPlaying.value) {
    stopAnim()
    return
  }

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reducedMotion || typeof requestAnimationFrame === 'undefined') {
    stepNext()
    return
  }

  isPlaying.value = true
  hasCompleted.value = false
  currentMs.value = 0

  let startTime: number | null = null
  const duration = 3600

  const tick = (ts: number) => {
    if (startTime === null) startTime = ts
    const elapsed = ts - startTime
    const nextMs = Math.min(MAX_MS, (elapsed / duration) * MAX_MS)
    currentMs.value = nextMs

    if (nextMs < MAX_MS) {
      rafId = requestAnimationFrame(tick)
    } else {
      stopAnim()
      hasCompleted.value = true
    }
  }

  rafId = requestAnimationFrame(tick)
}

function stepNext() {
  stopAnim()
  hasCompleted.value = false
  const next = CHECKPOINTS.find((point) => point > currentMs.value + 1) ?? 0
  currentMs.value = next
}

function onSliderInput(event: Event) {
  stopAnim()
  hasCompleted.value = false
  const target = event.target as HTMLInputElement
  currentMs.value = Number(target.value)
}

onBeforeUnmount(() => {
  stopAnim()
})
</script>

<template>
  <div class="id-demo">
    <div class="id-top">
      <div class="id-controls">
        <button type="button" class="id-btn id-btn-primary" @click="togglePlay">
          {{ isPlaying ? '⏸ Dừng' : hasCompleted ? '↺ Chạy lại' : '▶ Chạy Slow-mo' }}
        </button>
        <button type="button" class="id-btn" @click="stepNext">Bước kế →</button>
      </div>
      <label class="id-slider-wrap">
        <span>Thời gian</span>
        <input
          type="range"
          min="0"
          :max="MAX_MS"
          :value="currentMs"
          class="id-slider"
          aria-label="Mốc thời gian mô phỏng"
          @input="onSliderInput"
        />
        <span class="id-time">{{ Math.round(currentMs) }}ms</span>
      </label>
    </div>

    <div class="id-grid">
      <!-- SYNC -->
      <div class="id-card">
        <div class="id-card-head">
          <code>decoding="sync" / auto</code>
          <span class="id-badge" :class="`is-${syncStage}`">
            {{
              syncStage === 'loading'
                ? 'Đang tải'
                : syncStage === 'decoding'
                  ? 'Decoding'
                  : '✓ Vẽ đủ 1 lần'
            }}
          </span>
        </div>

        <div class="id-screen">
          <div class="id-screen-content" :class="{ visible: syncStage === 'painted' }">
            <div class="id-hero-title">Khóa học tối ưu Frontend</div>
            <div class="id-hero-banner">
              <svg class="id-hero-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
              <span>Hero Banner (LCP)</span>
            </div>
          </div>
          <div v-if="syncStage !== 'painted'" class="id-waiting">
            {{
              syncStage === 'loading'
                ? 'Đang tải file ảnh...'
                : 'Đang giải mã (decode) đồng bộ...'
            }}
          </div>
        </div>

        <div class="id-timeline">
          <div class="id-bar">
            <div class="id-seg is-dl" style="width: 25%" title="Tải mạng (0–20ms)" />
            <div class="id-seg is-decode" style="width: 25%" title="Decode đồng bộ (20–40ms)" />
            <div class="id-seg is-done" style="width: 50%" title="Đã vẽ đủ chữ + ảnh" />
            <div class="id-needle" :style="{ left: `${progressPct}%` }" />
          </div>
          <div class="id-bar-labels">
            <span>0ms: Tải</span>
            <span>40ms: Vẽ chữ + ảnh cùng lúc</span>
          </div>
        </div>
      </div>

      <!-- ASYNC -->
      <div class="id-card">
        <div class="id-card-head">
          <code>decoding="async"</code>
          <span class="id-badge" :class="`is-${asyncStage}`">
            {{
              asyncStage === 'loading'
                ? 'Đang tải'
                : asyncStage === 'blank'
                  ? '⚠ Chớp ô trắng!'
                  : 'Pop-in (trễ 16ms)'
            }}
          </span>
        </div>

        <div class="id-screen">
          <div class="id-screen-content" :class="{ visible: asyncStage !== 'loading' }">
            <div class="id-hero-title">Khóa học tối ưu Frontend</div>
            <div class="id-async-slot" :class="{ 'is-blank': asyncStage === 'blank' }">
              <span v-if="asyncStage === 'blank'" class="id-blank-label">
                ⚠ Ô trống (đang decode ngầm...)
              </span>
              <div class="id-hero-banner id-pop-img" :class="{ visible: asyncStage === 'painted' }">
                <svg class="id-hero-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 21" />
                </svg>
                <span>Hero Banner (Pop-in!)</span>
              </div>
            </div>
          </div>
          <div v-if="asyncStage === 'loading'" class="id-waiting">
            Đang tải dữ liệu...
          </div>
        </div>

        <div class="id-timeline">
          <div class="id-bar">
            <div class="id-seg is-dl" style="width: 25%" title="Tải mạng (0–20ms)" />
            <div class="id-seg is-warn" style="width: 45%" title="Chớp ô trống (20–56ms)" />
            <div class="id-seg is-done" style="width: 30%" title="Ảnh bật vào (56ms)" />
            <div class="id-needle" :style="{ left: `${progressPct}%` }" />
          </div>
          <div class="id-bar-labels">
            <span>20ms: Vẽ chữ + ô trống</span>
            <span>56ms: Ảnh mới bật vào</span>
          </div>
        </div>
      </div>
    </div>

    <p class="id-caption">{{ captionText }}</p>
  </div>
</template>

<style scoped>
.id-demo {
  margin: 14px 0 4px;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}

.id-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.id-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.id-btn {
  padding: 5px 11px;
  border-radius: 7px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.3;
  cursor: pointer;
  transition: opacity 0.15s ease, border-color 0.15s ease;
}

.id-btn:hover {
  border-color: var(--vp-c-brand-1);
}

.id-btn-primary {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #ffffff;
}

.id-btn-primary:hover {
  opacity: 0.9;
}

.id-slider-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 170px;
  max-width: 260px;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}

.id-slider {
  flex: 1;
  min-width: 80px;
  accent-color: var(--vp-c-brand-1);
  cursor: pointer;
}

.id-time {
  font-family: var(--vp-font-family-mono);
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-1);
  min-width: 40px;
  text-align: right;
  font-weight: 600;
}

.id-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 640px) {
  .id-grid {
    grid-template-columns: 1fr;
  }
}

.id-card {
  padding: 12px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.id-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
}

.id-card-head code {
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  background: transparent;
  padding: 0;
}

.id-badge {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  border: 1px solid var(--vp-c-divider);
}

.id-badge.is-decoding {
  color: #3b82f6;
  border-color: rgba(59, 130, 246, 0.35);
}

.id-badge.is-blank {
  color: #d97706;
  border-color: rgba(217, 119, 6, 0.45);
  background: rgba(217, 119, 6, 0.08);
}

.dark .id-badge.is-blank {
  color: #fbbf24;
  border-color: rgba(251, 191, 36, 0.45);
  background: rgba(251, 191, 36, 0.12);
}

.id-badge.is-painted {
  color: #10b981;
  border-color: rgba(16, 185, 129, 0.4);
}

.id-screen {
  position: relative;
  height: 126px;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  overflow: hidden;
}

.id-screen-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.id-screen-content.visible {
  opacity: 1;
}

.id-hero-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  line-height: 1.25;
}

.id-hero-banner {
  flex: 1;
  border-radius: 6px;
  background: linear-gradient(135deg, #2563eb 0%, #0ea5e9 55%, #10b981 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 12.5px;
  font-weight: 600;
}

.id-hero-icon {
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  opacity: 0.92;
}

.id-async-slot {
  position: relative;
  flex: 1;
  border-radius: 6px;
  border: 1.5px dashed transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.id-async-slot.is-blank {
  border-color: #d97706;
  background: rgba(217, 119, 6, 0.06);
}

.dark .id-async-slot.is-blank {
  border-color: #fbbf24;
  background: rgba(251, 191, 36, 0.08);
}

.id-blank-label {
  font-size: 12px;
  font-weight: 600;
  color: #d97706;
  text-align: center;
  padding: 0 8px;
}

.dark .id-blank-label {
  color: #fbbf24;
}

.id-pop-img {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.id-pop-img.visible {
  opacity: 1;
}

.id-waiting {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: var(--vp-c-text-2);
  padding: 0 12px;
  text-align: center;
}

.id-timeline {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.id-bar {
  position: relative;
  height: 8px;
  border-radius: 999px;
  background: var(--vp-c-bg);
  overflow: hidden;
  display: flex;
}

.id-seg.is-dl {
  background: #3b82f6;
}

.id-seg.is-decode {
  background: #8b5cf6;
}

.id-seg.is-warn {
  background: #f59e0b;
}

.id-seg.is-done {
  background: rgba(16, 185, 129, 0.45);
}

.id-needle {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--vp-c-text-1);
}

.id-bar-labels {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  color: var(--vp-c-text-2);
}

.id-caption {
  margin: 12px 0 0;
  padding-top: 10px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}
</style>
