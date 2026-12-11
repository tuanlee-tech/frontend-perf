<script setup lang="ts">
import type { PerfBlock, PerfLane } from '../../../data/devtools/types'

const props = defineProps<{
  lanes: PerfLane[]
  durationMs: number
  currentMs: number
}>()

interface LaidOutBlock {
  block: PerfBlock
  rowIndex: number
}

interface TrackLayout {
  name: string
  rowsCount: number
  items: LaidOutBlock[]
}

function pct(ms: number): number {
  if (props.durationMs <= 0) return 0
  return Math.max(0, Math.min(100, (ms / props.durationMs) * 100))
}

function layoutTrackBlocks(blocks: PerfBlock[]): TrackLayout['items'] & { rowsCount?: number } {
  // Greedy interval row-packing so concurrent blocks stack onto separate sub-rows without overlapping
  const sorted = [...blocks].sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs)
  const rowEnds: number[] = []
  const items: LaidOutBlock[] = []

  for (const block of sorted) {
    let assignedRow = -1
    for (let r = 0; r < rowEnds.length; r++) {
      if (block.startMs >= rowEnds[r]) {
        assignedRow = r
        rowEnds[r] = block.endMs
        break
      }
    }
    if (assignedRow === -1) {
      assignedRow = rowEnds.length
      rowEnds.push(block.endMs)
    }
    items.push({ block, rowIndex: assignedRow })
  }
  return items
}

function getTrackLayout(name: string, blocks: PerfBlock[]): TrackLayout {
  const items = layoutTrackBlocks(blocks)
  const maxRow = items.reduce((m, it) => Math.max(m, it.rowIndex), 0)
  return {
    name,
    rowsCount: Math.max(1, maxRow + 1),
    items,
  }
}

function blockStyle(b: PerfBlock, rowIndex: number) {
  const topPx = 6 + rowIndex * 32
  if (props.currentMs <= b.startMs) {
    return { left: `${pct(b.startMs)}%`, width: '0%', opacity: '0', top: `${topPx}px` }
  }
  const visEnd = Math.min(b.endMs, props.currentMs)
  const w = Math.max(0.5, pct(visEnd - b.startMs))
  return {
    left: `${pct(b.startMs)}%`,
    width: `${w}%`,
    opacity: '1',
    top: `${topPx}px`,
  }
}

function railBadgeStyle(ms: number, color: string) {
  const p = pct(ms)
  const translate = p > 78 ? 'translateX(-100%)' : p > 18 ? 'translateX(-50%)' : 'translateX(0)'
  return {
    left: `${p}%`,
    background: color,
    transform: translate,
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

          <!-- Dedicated Milestone Marker Rail (never overlaps track blocks) -->
          <div v-if="lane.markers?.length" class="dt-marker-rail">
            <div class="dt-track-label">Mốc</div>
            <div class="dt-marker-rail-canvas">
              <template v-for="mk in lane.markers" :key="mk.label">
                <div
                  v-if="currentMs >= mk.ms"
                  class="dt-rail-badge"
                  :style="railBadgeStyle(mk.ms, mk.color)"
                >
                  {{ mk.label }}
                </div>
              </template>
            </div>
          </div>

          <!-- Tracks with stacked sub-rows -->
          <div
            v-for="track in lane.tracks.map((t) => getTrackLayout(t.name, t.blocks))"
            :key="track.name"
            class="dt-perf-track"
            :style="{ minHeight: `${track.rowsCount * 32 + 12}px` }"
          >
            <div class="dt-track-label">{{ track.name }}</div>
            <div class="dt-track-canvas">
              <!-- Vertical dashed milestone lines -->
              <template v-for="mk in lane.markers || []" :key="mk.label">
                <div
                  v-if="currentMs >= mk.ms"
                  class="wf-marker"
                  :style="{ left: `${pct(mk.ms)}%`, borderColor: mk.color }"
                ></div>
              </template>

              <!-- Synchronized Playhead -->
              <div
                v-if="currentMs < durationMs"
                class="dt-playhead"
                :style="{ left: `${pct(currentMs)}%` }"
              ></div>

              <!-- Stacked Flame / Task blocks -->
              <div
                v-for="{ block: b, rowIndex } in track.items"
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
                :style="blockStyle(b, rowIndex)"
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
