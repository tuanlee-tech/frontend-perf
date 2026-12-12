<script setup lang="ts">
import { computed } from 'vue'
import type { LighthouseLane } from '../../../data/devtools/types'
import DevToolsWindow from './DevToolsWindow.vue'

const props = defineProps<{
  lanes: LighthouseLane[]
  toolbarChips: string[]
  durationMs: number
  currentMs: number
}>()

const animFactor = computed(() => {
  if (props.durationMs <= 0) return 1
  return Math.max(0, Math.min(1, props.currentMs / props.durationMs))
})

const CIRCUMFERENCE = 2 * Math.PI * 36

function displayScore(score: number): number {
  return Math.round(score * animFactor.value)
}

function scoreColor(score: number): string {
  if (score >= 90) return '#0cce6b'
  if (score >= 50) return '#ffa400'
  return '#ff4e42'
}

function scoreTextColor(score: number): string {
  if (score >= 90) return '#018642'
  if (score >= 50) return '#c33300'
  return '#c7221f'
}

function scoreBg(score: number): string {
  if (score >= 90) return 'rgba(12, 206, 107, 0.12)'
  if (score >= 50) return 'rgba(255, 164, 0, 0.12)'
  return 'rgba(255, 78, 66, 0.12)'
}

function strokeDashoffset(score: number): number {
  const val = Math.max(0, Math.min(100, score * animFactor.value))
  return CIRCUMFERENCE * (1 - val / 100)
}

function impactShapeClass(impact: 'high' | 'medium' | 'low'): string {
  if (impact === 'high') return 'poor'
  if (impact === 'medium') return 'needs'
  return 'good'
}
</script>

<template>
  <div class="dt-compare-stack">
    <div v-for="lane in lanes" :key="lane.id" class="dt-compare-unit">
      <!-- External Lane Header -->
      <div class="dt-compare-head">
        <div class="dt-compare-title">{{ lane.title }}</div>
        <span
          class="dt-compare-badge"
          :class="[lane.tone, { reached: animFactor >= 1 }]"
        >
          {{ lane.badge }}
        </span>
      </div>

      <!-- Standalone Chrome DevTools Lighthouse Window -->
      <DevToolsWindow
        panel="lighthouse"
        :toolbar-chips="toolbarChips"
        status-left="Emulated Moto G Power • Slow 4G • Lighthouse 12"
        :status-right="lane.badge"
      >
        <!-- Lighthouse Report Header Strip -->
        <div class="lh-report-topbar">
          <span class="lh-brand">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <polygon points="8,1.5 11.5,6 4.5,6" fill="#ff4e42" />
              <rect x="5" y="6" width="6" height="8" fill="#304ffe" />
              <polygon points="5,8.5 11,7 11,10 5,11.5" fill="#ffa400" />
            </svg>
            <span>Lighthouse</span>
          </span>
          <div class="lh-report-pills">
            <span class="lh-pill">Mobile</span>
            <span class="lh-pill">Navigation</span>
          </div>
        </div>

        <!-- Centered Score Gauge + Official 0-49 / 50-89 / 90-100 Legend -->
        <div class="lh-hero">
          <div class="lh-gauge-col">
            <svg viewBox="0 0 90 90" class="lh-gauge-svg">
              <circle
                cx="45"
                cy="45"
                r="36"
                :fill="scoreBg(lane.score)"
                stroke="#e8eaed"
                stroke-width="7"
              />
              <circle
                cx="45"
                cy="45"
                r="36"
                fill="none"
                :stroke="scoreColor(lane.score)"
                stroke-width="7"
                stroke-linecap="round"
                :stroke-dasharray="CIRCUMFERENCE"
                :stroke-dashoffset="strokeDashoffset(lane.score)"
                transform="rotate(-90 45 45)"
              />
              <text
                x="45"
                y="52"
                text-anchor="middle"
                font-size="22"
                font-weight="800"
                :fill="scoreTextColor(lane.score)"
              >
                {{ displayScore(lane.score) }}
              </text>
            </svg>
            <span class="lh-gauge-label">Performance</span>
          </div>

          <div class="lh-scale-legend" aria-label="Thang điểm Lighthouse">
            <span class="lh-scale-item"><i class="lh-shape poor"></i> 0–49</span>
            <span class="lh-scale-item"><i class="lh-shape needs"></i> 50–89</span>
            <span class="lh-scale-item"><i class="lh-shape good"></i> 90–100</span>
          </div>
        </div>

        <!-- Authentic 2-Column METRICS Section -->
        <div class="lh-metrics-section">
          <div class="lh-section-hdr">METRICS</div>
          <div class="lh-metrics-list">
            <div
              v-for="m in lane.metrics"
              :key="m.code"
              class="lh-metric-row"
            >
              <div class="lh-m-left">
                <i class="lh-shape" :class="m.rating" aria-hidden="true"></i>
                <span class="lh-m-fullname">{{ m.name }}</span>
                <span class="lh-m-code">({{ m.code }})</span>
                <span v-if="m.pin" class="dt-pin-inline info">{{ m.pin }}</span>
              </div>
              <div class="lh-m-val" :class="`rate-${m.rating}`">{{ m.value }}</div>
            </div>
          </div>
        </div>

        <!-- Authentic DIAGNOSTICS Accordion List -->
        <div v-if="lane.opportunities?.length" class="lh-opps">
          <div class="lh-section-hdr">DIAGNOSTICS</div>
          <div v-for="op in lane.opportunities" :key="op.title" class="lh-opp-row">
            <i class="lh-shape" :class="impactShapeClass(op.impact)" aria-hidden="true"></i>
            <span class="lh-opp-name">{{ op.title }}</span>
            <span class="lh-opp-save" :class="`imp-${op.impact}`">{{ op.savings }}</span>
            <span class="lh-opp-chev" aria-hidden="true">⌄</span>
          </div>
        </div>
      </DevToolsWindow>
    </div>
  </div>
</template>
