<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { Play, Pause, RotateCcw, Sparkles, Monitor } from 'lucide-vue-next'
import type { CalloutAnnotation, DevToolsPanelType, TimelineMilestone } from '../../../data/devtools/types'

const props = defineProps<{
  panel: DevToolsPanelType
  title: string
  subtitle: string
  toolbarChips: string[]
  durationMs: number
  savingsBadge?: string
  milestones: TimelineMilestone[]
  annotations: CalloutAnnotation[]
}>()

const currentMs = ref(props.durationMs)
const isPlaying = ref(false)
const speed = ref<0.5 | 1>(1)
let rafId: number | null = null
let lastTs: number | null = null

const TABS: Array<{ id: DevToolsPanelType; label: string }> = [
  { id: 'network', label: 'Network' },
  { id: 'performance', label: 'Performance' },
  { id: 'coverage', label: 'Coverage' },
  { id: 'lighthouse', label: 'Lighthouse' },
]

watch(
  () => props.durationMs,
  (d) => {
    stopRaf()
    isPlaying.value = false
    currentMs.value = d
  }
)

function stopRaf() {
  if (typeof window !== 'undefined' && rafId !== null) {
    window.cancelAnimationFrame(rafId)
  }
  rafId = null
  lastTs = null
}

function tick(ts: number) {
  if (!isPlaying.value) return
  if (lastTs === null) lastTs = ts
  const elapsedReal = ts - lastTs
  lastTs = ts

  // Map ~3.6 seconds real time to full timeline at 1x speed
  const simRate = (props.durationMs / 3600) * speed.value
  const next = Math.min(props.durationMs, currentMs.value + elapsedReal * simRate)
  currentMs.value = Math.round(next)

  if (currentMs.value >= props.durationMs) {
    isPlaying.value = false
    stopRaf()
    return
  }
  if (typeof window !== 'undefined') {
    rafId = window.requestAnimationFrame(tick)
  }
}

function startAnimation() {
  if (typeof window === 'undefined') return
  stopRaf()
  if (currentMs.value >= props.durationMs) {
    currentMs.value = 0
  }
  isPlaying.value = true
  rafId = window.requestAnimationFrame(tick)
}

function togglePlay() {
  if (isPlaying.value) {
    isPlaying.value = false
    stopRaf()
  } else {
    startAnimation()
  }
}

function replay() {
  if (typeof window === 'undefined') return
  stopRaf()
  currentMs.value = 0
  isPlaying.value = true
  rafId = window.requestAnimationFrame(tick)
}

function toggleSpeed() {
  speed.value = speed.value === 1 ? 0.5 : 1
}

function onScrub(e: Event) {
  stopRaf()
  isPlaying.value = false
  const val = Number((e.target as HTMLInputElement).value)
  currentMs.value = Number.isFinite(val) ? val : props.durationMs
}

const activeMilestone = computed(() => {
  const sorted = [...props.milestones].sort((a, b) => a.ms - b.ms)
  let found = sorted[0]
  for (const m of sorted) {
    if (currentMs.value >= m.ms) found = m
  }
  return found
})

const progressPct = computed(() =>
  props.durationMs > 0 ? Math.min(100, (currentMs.value / props.durationMs) * 100) : 100
)

onUnmounted(() => stopRaf())
</script>

<template>
  <div class="dt-shell">
    <!-- Top explanation header -->
    <div class="dt-intro">
      <div class="dt-intro-text">
        <div class="dt-intro-title">
          <Monitor :size="16" />
          <span>{{ title }}</span>
        </div>
        <p class="dt-intro-sub">{{ subtitle }}</p>
      </div>
      <span v-if="savingsBadge" class="dt-savings-pill">
        <Sparkles :size="13" />
        <span>{{ savingsBadge }}</span>
      </span>
    </div>

    <!-- Chrome DevTools Window Frame -->
    <div class="dt-window">
      <div class="dt-chrome-bar">
        <div class="dt-window-dots" aria-hidden="true">
          <span class="dot r"></span>
          <span class="dot y"></span>
          <span class="dot g"></span>
        </div>
        <div class="dt-tabs" role="tablist" aria-label="Chrome DevTools Panels">
          <span
            v-for="t in TABS"
            :key="t.id"
            class="dt-tab"
            :class="{ active: t.id === panel }"
          >
            {{ t.label }}
          </span>
        </div>
        <div class="dt-toolbar-chips">
          <span v-for="chip in toolbarChips" :key="chip" class="dt-chip">{{ chip }}</span>
        </div>
      </div>

      <!-- Playback & Scrubber Bar -->
      <div class="dt-controls">
        <div class="dt-ctrl-btns">
          <button type="button" class="dt-play-btn" @click="togglePlay">
            <Pause v-if="isPlaying" :size="14" />
            <Play v-else :size="14" />
            <span>{{ isPlaying ? 'Tạm dừng' : currentMs >= durationMs ? 'Xem hoạt họa' : 'Tiếp tục' }}</span>
          </button>
          <button type="button" class="dt-icon-btn" title="Chạy lại từ 0ms" @click="replay">
            <RotateCcw :size="14" />
            <span>Từ 0ms</span>
          </button>
          <button type="button" class="dt-icon-btn" title="Đổi tốc độ phát" @click="toggleSpeed">
            <span>{{ speed }}x</span>
          </button>
        </div>

        <div class="dt-scrubber-wrap">
          <input
            type="range"
            class="dt-scrubber"
            :min="0"
            :max="durationMs"
            :value="currentMs"
            aria-label="Thanh tua mốc thời gian"
            @input="onScrub"
          />
          <span class="dt-timer">{{ currentMs }} / {{ durationMs }} ms</span>
        </div>
      </div>

      <!-- Synced Milestone Narration -->
      <div v-if="activeMilestone" class="dt-milestone-bar" :class="activeMilestone.tone || 'info'">
        <span class="dt-milestone-dot"></span>
        <span>{{ activeMilestone.label }}</span>
      </div>

      <!-- Panel Body -->
      <div class="dt-body">
        <slot :current-ms="currentMs" :progress-pct="progressPct" :duration-ms="durationMs" />
      </div>
    </div>

    <!-- Numbered Callout Annotations -->
    <div v-if="annotations.length" class="dt-annotations">
      <div
        v-for="note in annotations"
        :key="note.pin"
        class="dt-ann-card"
        :class="note.tone || 'info'"
      >
        <span class="dt-pin-badge" :class="note.tone || 'info'">{{ note.pin }}</span>
        <div class="dt-ann-body">
          <strong>{{ note.title }}</strong>
          <p>{{ note.text }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
