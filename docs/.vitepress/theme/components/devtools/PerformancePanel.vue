<script setup lang="ts">
import type { PerfBlock, PerfLane } from '../../../data/devtools/types'

const props = defineProps<{
  lanes: PerfLane[]
  durationMs: number
  currentMs: number
}>()

function pct(ms: number): number {
  if (props.durationMs <= 0) return 0
  return Math.max(0, Math.min(100, (ms / props.durationMs) * 100))
}

function blockStyle(b: PerfBlock) {
  if (props.currentMs <= b.startMs) {
    return { left: `${pct(b.startMs)}%`, width: '0%', opacity: '0' }
  }
  const visEnd = Math.min(b.endMs, props.currentMs)
  const w = Math.max(0.5, pct(visEnd - b.startMs))
  return {
    left: `${pct(b.startMs)}%`,
    width: `${w}%`,
    opacity: '1',
  }
}
</script>

<template>
  <div class="dt-lanes">
    <div v-for="lane in lanes" :key="lane.id" class="dt-lane" :class="lane.tone">
      <div class="dt-lane-head">
        <div class="dt-lane-title">{{ lane.title }}</div>
        <div class="dt-lane-meta">
          <span
            class="dt-lane-finish"
            :class="[lane.tone, { reached: currentMs >= lane.finishMs }]"
          >
            {{ currentMs >= lane.finishMs ? `✓ ${lane.finishSummary}` : lane.badge }}
          </span>
        </div>
      </div>

      <div class="dt-scroll-x">
        <div class="dt-perf-board">
          <!-- Time ruler -->
          <div class="dt-perf-ruler">
            <div class="dt-track-label">Track</div>
            <div class="dt-ruler-ticks">
              <span>0 ms</span>
              <span>{{ Math.round(durationMs * 0.25) }} ms</span>
              <span>{{ Math.round(durationMs * 0.5) }} ms</span>
              <span>{{ Math.round(durationMs * 0.75) }} ms</span>
              <span>{{ durationMs }} ms</span>
            </div>
          </div>

          <!-- Tracks -->
          <div
            v-for="track in lane.tracks"
            :key="track.name"
            class="dt-perf-track"
            :class="`h-${track.height || 'md'}`"
          >
            <div class="dt-track-label">{{ track.name }}</div>
            <div class="dt-track-canvas">
              <!-- Milestones -->
              <template v-for="mk in lane.markers || []" :key="mk.label">
                <div
                  v-if="currentMs >= mk.ms"
                  class="wf-marker"
                  :style="{ left: `${pct(mk.ms)}%`, borderColor: mk.color }"
                >
                  <span class="wf-marker-lbl" :style="{ background: mk.color }">{{ mk.label }}</span>
                </div>
              </template>

              <!-- Synchronized Playhead -->
              <div
                v-if="currentMs < durationMs"
                class="dt-playhead"
                :style="{ left: `${pct(currentMs)}%` }"
              ></div>

              <!-- Flame / Task blocks -->
              <div
                v-for="b in track.blocks"
                :key="b.id"
                class="dt-perf-block"
                :class="[
                  `clr-${b.color}`,
                  {
                    longtask: b.isLongTask,
                    spotlight: b.spotlight,
                    [`tone-${b.spotlightTone || 'info'}`]: b.spotlight,
                  },
                ]"
                :style="blockStyle(b)"
                :title="`${b.label} (${b.startMs}–${b.endMs}ms)`"
              >
                <span v-if="b.pin" class="dt-pin-inline" :class="b.spotlightTone || 'info'">
                  {{ b.pin }}
                </span>
                <span class="dt-perf-block-lbl">{{ b.label }}</span>
                <span v-if="b.isLongTask" class="dt-longtask-tri" title="Long Task (> 50ms)"></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Optional Bottom-Up Summary Table -->
      <div v-if="lane.bottomUp?.length" class="dt-bottomup">
        <div class="dt-bottomup-title">Bottom-Up (Sắp xếp theo Self Time)</div>
        <div class="dt-scroll-x">
          <table class="dt-bu-table">
            <thead>
              <tr>
                <th>Activity / Function</th>
                <th>Location</th>
                <th>Self Time</th>
                <th>Total Time</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in lane.bottomUp"
                :key="row.fnName"
                :class="{ 'bu-spot': row.spotlight }"
              >
                <td>
                  <span v-if="row.pin" class="dt-pin-inline info">{{ row.pin }}</span>
                  <code>{{ row.fnName }}</code>
                </td>
                <td class="bu-loc">{{ row.location }}</td>
                <td class="bu-self">
                  <strong>{{ row.selfTimeMs }}</strong>
                  <span class="bu-pct">({{ row.selfPct }})</span>
                </td>
                <td>{{ row.totalTimeMs }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
