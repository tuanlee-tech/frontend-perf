<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'

type DemoMode = 'flicker' | 'blocked'
type DemoPhase = 'initial' | 'switched'

const mode = ref<DemoMode>('flicker')
const phase = ref<DemoPhase>('switched')
let timer: ReturnType<typeof setTimeout> | null = null

function clearTimer() {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

function triggerMode(nextMode: DemoMode) {
  mode.value = nextMode
  clearTimer()

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reducedMotion) {
    phase.value = 'switched'
    return
  }

  phase.value = 'initial'
  timer = setTimeout(() => {
    phase.value = 'switched'
    timer = null
  }, 550)
}

onBeforeUnmount(() => {
  clearTimer()
})
</script>

<template>
  <div class="br-sim">
    <div class="br-sim-top">
      <strong class="br-sim-title">Mô phỏng hai cách hiển thị A/B Testing</strong>
      <div class="br-toggle-group">
        <div class="br-toggle" role="group" aria-label="Chọn chế độ mô phỏng">
          <button
            type="button"
            class="br-toggle-btn"
            :aria-pressed="mode === 'flicker'"
            @click="triggerMode('flicker')"
          >
            Không chặn
          </button>
          <button
            type="button"
            class="br-toggle-btn"
            :aria-pressed="mode === 'blocked'"
            @click="triggerMode('blocked')"
          >
            Chặn render
          </button>
        </div>
        <button type="button" class="br-replay-btn" @click="triggerMode(mode)">
          Chạy lại
        </button>
      </div>
    </div>

    <div class="br-stage">
      <div class="br-stage-box">
        <span class="br-box-label">Trạng thái hiển thị</span>
        <div v-if="mode === 'blocked' && phase === 'initial'" class="br-blank-wait">
          <span>Đang giữ màn hình chờ script chọn nhóm...</span>
        </div>
        <template v-else>
          <div>
            <span
              class="br-fake-btn"
              :class="{ red: phase === 'switched' }"
            >
              Mua ngay
            </span>
          </div>
          <small class="br-state-note">
            {{
              mode === 'flicker'
                ? phase === 'initial'
                  ? 'First paint: nút mặc định (Nhóm A)'
                  : 'Sau khi script chạy: chuyển sang Nhóm B'
                : 'Đã chọn Nhóm B trước first paint'
            }}
          </small>
        </template>
      </div>

      <div class="br-stage-box">
        <span class="br-box-label">Kết quả mô phỏng</span>
        <p class="br-result-text">
          <template v-if="mode === 'flicker'">
            {{
              phase === 'initial'
                ? 'Đang render nút mặc định (Nhóm A)...'
                : 'Đổi sang Nhóm B sau khi script chạy → lộ nhấp nháy.'
            }}
          </template>
          <template v-else>
            {{
              phase === 'initial'
                ? 'Trình duyệt tạm hoãn first paint cho tới khi script chọn xong biến thể...'
                : 'Đã chọn Nhóm B trước first paint — không lộ trạng thái trung gian.'
            }}
          </template>
        </p>
        <span class="br-status" :class="mode === 'flicker' ? 'bad' : 'good'">
          {{ mode === 'flicker' ? 'Có thể nhấp nháy (FOUC)' : 'Tránh trạng thái trung gian' }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.br-sim {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 16px;
  background: var(--vp-c-bg-soft);
  margin: 18px 0 22px;
}
.br-sim-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 12px;
}
.br-sim-title {
  font-size: 0.95rem;
  color: var(--vp-c-text-1);
}
.br-toggle-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.br-toggle {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
}
.br-toggle-btn,
.br-replay-btn {
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  border-radius: 8px;
  padding: 6px 11px;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease;
}
.br-toggle-btn:hover,
.br-replay-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.br-toggle-btn[aria-pressed='true'] {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #ffffff;
}
.br-stage {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 12px;
  margin-top: 14px;
}
.br-stage-box {
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  padding: 14px;
  border-radius: 12px;
  min-height: 116px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}
.br-box-label {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}
.br-blank-wait {
  padding: 12px;
  border-radius: 8px;
  border: 1px dashed var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 0.82rem;
  text-align: center;
}
.br-fake-btn {
  display: inline-block;
  padding: 8px 16px;
  border-radius: 8px;
  background: #1877f2;
  color: #ffffff;
  font-weight: 800;
  font-size: 0.9rem;
  transition: background-color 0.18s ease;
}
.br-fake-btn.red {
  background: #de4a42;
}
.br-state-note {
  display: block;
  color: var(--vp-c-text-2);
  font-size: 0.8rem;
  line-height: 1.4;
}
.br-result-text {
  margin: 0 !important;
  font-size: 0.9rem;
  line-height: 1.5;
  color: var(--vp-c-text-1);
}
.br-status {
  display: inline-block;
  align-self: flex-start;
  padding: 2px 9px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 0.76rem;
}
.br-status.bad {
  background: #fff0ed;
  color: #b42318;
  border: 1px solid #f7c7be;
}
.br-status.good {
  background: #e9f8f0;
  color: #137a52;
  border: 1px solid #b5e4ca;
}

:global(.dark) .br-status.bad {
  background: rgba(248, 113, 113, 0.16);
  color: #fca5a5;
  border-color: rgba(248, 113, 113, 0.35);
}
:global(.dark) .br-status.good {
  background: rgba(74, 222, 128, 0.16);
  color: #86efac;
  border-color: rgba(74, 222, 128, 0.35);
}
</style>
