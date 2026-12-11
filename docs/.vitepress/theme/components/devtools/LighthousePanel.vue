<script setup lang="ts">
import { computed } from 'vue'
import type { LighthouseLane } from '../../../data/devtools/types'

const props = defineProps<{
  lanes: LighthouseLane[]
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
  if (score >= 90) return '#22c55e'
  if (score >= 50) return '#f59e0b'
  return '#ef4444'
}

function strokeDashoffset(score: number): number {
  const val = Math.max(0, Math.min(100, score * animFactor.value))
  return CIRCUMFERENCE * (1 - val / 100)
}
</script>

<template>
  <div class="dt-lanes">
    <div v-for="lane in lanes" :key="lane.id" class="dt-lane" :class="lane.tone">
      <div class="dt-lane-head">
        <div class="dt-lane-title">{{ lane.title }}</div>
        <div class="dt-lane-meta">
          <span class="dt-lane-finish" :class="[lane.tone, { reached: animFactor >= 1 }]">
            {{ lane.badge }}
          </span>
        </div>
      </div>

      <div class="lh-body">
        <!-- Circular Performance Score Gauge -->
        <div class="lh-gauge-col">
          <svg viewBox="0 0 90 90" class="lh-gauge-svg">
            <circle
              cx="45"
              cy="45"
              r="36"
              fill="none"
              stroke="rgba(148,163,184,0.18)"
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
              y="50"
              text-anchor="middle"
              font-size="22"
              font-weight="800"
              :fill="scoreColor(lane.score)"
            >
              {{ displayScore(lane.score) }}
            </text>
          </svg>
          <span class="lh-gauge-label">Performance</span>
        </div>

        <!-- 5 Core Metrics -->
        <div class="lh-metrics-grid">
          <div
            v-for="m in lane.metrics"
            :key="m.code"
            class="lh-metric-card"
            :class="`rate-${m.rating}`"
          >
            <div class="lh-m-top">
              <span class="lh-m-dot" :class="`rate-${m.rating}`"></span>
              <span class="lh-m-code">{{ m.code }}</span>
              <span v-if="m.pin" class="dt-pin-inline info">{{ m.pin }}</span>
            </div>
            <div class="lh-m-val">{{ m.value }}</div>
            <div class="lh-m-name">{{ m.name }}</div>
          </div>
        </div>
      </div>

      <!-- Opportunities -->
      <div v-if="lane.opportunities?.length" class="lh-opps">
        <div class="lh-opps-title">Diagnostics &amp; Opportunities</div>
        <div v-for="op in lane.opportunities" :key="op.title" class="lh-opp-row">
          <span class="lh-opp-dot" :class="`imp-${op.impact}`"></span>
          <span class="lh-opp-name">{{ op.title }}</span>
          <span class="lh-opp-save">{{ op.savings }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
