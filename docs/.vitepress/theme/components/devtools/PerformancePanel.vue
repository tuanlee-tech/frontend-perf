<script setup lang="ts">
import { ref } from 'vue'
import type { PerfBlock, PerfLane, TimelineMarker } from '../../../data/devtools/types'
import DevToolsWindow from './DevToolsWindow.vue'

const props = defineProps<{
  lanes: PerfLane[]
  toolbarChips: string[]
  durationMs: number
  currentMs: number
}>()

interface LaidOutBlock {
  block: PerfBlock
  rowIndex: number
  leftPct: number
  visualWidthPct: number
}

interface TrackLayout {
  name: string
  rowsCount: number
  items: LaidOutBlock[]
}

const ROW_PITCH = 42
const hoveredBlockByLane = ref<Record<string, PerfBlock | null>>({})

function pct(ms: number): number {
  if (props.durationMs <= 0) return 0
  return Math.max(0, Math.min(100, (ms / props.durationMs) * 100))
}

function computeVisualSpan(b: PerfBlock) {
  const startPct = pct(b.startMs)
  const actualWidthPct = Math.max(0.8, pct(b.endMs - b.startMs))
  // Ensure narrow blocks remain readable over 2 lines without mid-word clipping
  const neededPx = Math.min(
    185,
    Math.max(
      54,
      Math.ceil(b.label.length / 2) * 6.6 + 14 + (b.pin ? 18 : 0) + (b.isLongTask ? 8 : 0)
    )
  )
  const minReadablePct = Math.min(28, (neededPx / 560) * 100)
  const visualWidthPct = Math.max(actualWidthPct, minReadablePct)
  const leftPct = Math.min(startPct, Math.max(0, 100 - visualWidthPct))
  return { leftPct, visualWidthPct, visualEndPct: leftPct + visualWidthPct }
}

function layoutTrackBlocks(blocks: PerfBlock[]): LaidOutBlock[] {
  const sorted = [...blocks].sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs)
  const rowEndsPct: number[] = []
  const items: LaidOutBlock[] = []

  for (const block of sorted) {
    const span = computeVisualSpan(block)
    let assignedRow = -1
    for (let r = 0; r < rowEndsPct.length; r++) {
      if (span.leftPct >= rowEndsPct[r] - 0.25) {
        assignedRow = r
        rowEndsPct[r] = span.visualEndPct
        break
      }
    }
    if (assignedRow === -1) {
      assignedRow = rowEndsPct.length
      rowEndsPct.push(span.visualEndPct)
    }
    items.push({
      block,
      rowIndex: assignedRow,
      leftPct: span.leftPct,
      visualWidthPct: span.visualWidthPct,
    })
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

function blockStyle(item: LaidOutBlock) {
  const b = item.block
  const topPx = 6 + item.rowIndex * ROW_PITCH
  if (props.currentMs <= b.startMs) {
    return { left: `${item.leftPct}%`, width: '0%', opacity: '0', top: `${topPx}px` }
  }
  const totalDur = Math.max(1, b.endMs - b.startMs)
  const progress = Math.min(1, Math.max(0, (props.currentMs - b.startMs) / totalDur))
  const w = Math.max(0.8, item.visualWidthPct * progress)
  return {
    left: `${item.leftPct}%`,
    width: `${w}%`,
    opacity: '1',
    top: `${topPx}px`,
  }
}

function onBlockEnter(laneId: string, b: PerfBlock) {
  hoveredBlockByLane.value = { ...hoveredBlockByLane.value, [laneId]: b }
}

function onBlockLeave(laneId: string) {
  hoveredBlockByLane.value = { ...hoveredBlockByLane.value, [laneId]: null }
}

function onBlockClick(laneId: string, b: PerfBlock) {
  const cur = hoveredBlockByLane.value[laneId]
  hoveredBlockByLane.value = {
    ...hoveredBlockByLane.value,
    [laneId]: cur?.id === b.id ? null : b,
  }
}

function laneStatus(lane: PerfLane): string {
  const b = hoveredBlockByLane.value[lane.id]
  if (b) {
    return `${b.label} (${b.startMs}–${b.endMs} ms • ${b.endMs - b.startMs} ms)`
  }
  return `Range: 0 ms – ${props.durationMs} ms  |  ${lane.badge}`
}

function layoutMarkers(markers?: TimelineMarker[]) {
  if (!markers?.length) return []
  const sorted = [...markers].sort((a, b) => a.ms - b.ms)
  let lastRow0Pct = -100
  return sorted.map((mk) => {
    const p = pct(mk.ms)
    const row = p - lastRow0Pct < 22 ? 1 : 0
    if (row === 0) lastRow0Pct = p
    return { ...mk, row }
  })
}

function markerRailHeight(markers?: TimelineMarker[]): string {
  const laid = layoutMarkers(markers)
  return laid.some((m) => m.row === 1) ? '44px' : '26px'
}

function railBadgeStyle(ms: number, color: string, row = 0) {
  const p = pct(ms)
  const translate = p > 78 ? 'translateX(-100%)' : p > 18 ? 'translateX(-50%)' : 'translateX(0)'
  return {
    left: `${p}%`,
    top: row === 0 ? '3px' : '21px',
    background: color,
    transform: translate,
  }
}

function consoleIssueCount(lane: PerfLane): number {
  return (lane.consoleLogs ?? []).filter((l) => l.level === 'error' || l.level === 'warn').length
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
          :class="[lane.tone, { reached: currentMs >= lane.finishMs }]"
        >
          {{ currentMs >= lane.finishMs ? `✓ ${lane.finishSummary}` : lane.badge }}
        </span>
      </div>

      <!-- Standalone Chrome DevTools Performance Window -->
      <DevToolsWindow
        panel="performance"
        :toolbar-chips="toolbarChips"
        :status-left="laneStatus(lane)"
      >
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

            <!-- Dedicated Timings Track (2-row stagger prevents badge collisions) -->
            <div v-if="lane.markers?.length" class="dt-marker-rail">
              <div class="dt-track-label">
                <span class="dt-caret" aria-hidden="true">▾</span>
                <span>Timings</span>
              </div>
              <div
                class="dt-marker-rail-canvas"
                :style="{ height: markerRailHeight(lane.markers) }"
              >
                <template v-for="mk in layoutMarkers(lane.markers)" :key="mk.label">
                  <div
                    v-if="currentMs >= mk.ms"
                    class="dt-rail-badge"
                    :style="railBadgeStyle(mk.ms, mk.color, mk.row)"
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
              :style="{ minHeight: `${track.rowsCount * ROW_PITCH + 12}px` }"
            >
              <div class="dt-track-label">
                <span class="dt-caret" aria-hidden="true">▾</span>
                <span>{{ track.name }}</span>
              </div>
              <div class="dt-track-canvas">
                <template v-for="mk in lane.markers || []" :key="mk.label">
                  <div
                    v-if="currentMs >= mk.ms"
                    class="wf-marker"
                    :style="{ left: `${pct(mk.ms)}%`, borderColor: mk.color }"
                  ></div>
                </template>

                <div
                  v-if="currentMs < durationMs"
                  class="dt-playhead"
                  :style="{ left: `${pct(currentMs)}%` }"
                ></div>

                <div
                  v-for="item in track.items"
                  :key="item.block.id"
                  class="dt-perf-block"
                  :class="[
                    `clr-${item.block.color}`,
                    {
                      longtask: item.block.isLongTask,
                      spotlight: item.block.spotlight,
                      [`tone-${item.block.spotlightTone || 'info'}`]: item.block.spotlight,
                    },
                  ]"
                  :style="blockStyle(item)"
                  :title="`${item.block.label} (${item.block.startMs}–${item.block.endMs}ms)`"
                  @mouseenter="onBlockEnter(lane.id, item.block)"
                  @mouseleave="onBlockLeave(lane.id)"
                  @click="onBlockClick(lane.id, item.block)"
                >
                  <span v-if="item.block.pin" class="dt-pin-inline" :class="item.block.spotlightTone || 'info'">
                    {{ item.block.pin }}
                  </span>
                  <span class="dt-perf-block-lbl">{{ item.block.label }}</span>
                  <span v-if="item.block.isLongTask" class="dt-longtask-tri" title="Long Task (> 50ms)"></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Authentic Chrome Performance Bottom Details Pane -->
        <div v-if="lane.bottomUp?.length" class="dt-subpane">
          <div class="dt-subpane-tabs" aria-hidden="true">
            <span class="dt-subpane-tab">Summary</span>
            <span class="dt-subpane-tab active">Bottom-Up</span>
            <span class="dt-subpane-tab">Call Tree</span>
            <span class="dt-subpane-tab">Event Log</span>
          </div>
          <div class="dt-bottomup">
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
        <!-- Optional Chrome Console Drawer -->
        <div v-if="lane.consoleLogs?.length" class="dt-console-drawer">
          <div class="dt-drawer-tabbar" aria-hidden="true">
            <div class="dt-drawer-tabs">
              <span class="dt-drawer-tab active">
                <span>Console</span>
                <span v-if="consoleIssueCount(lane) > 0" class="dt-console-badge">
                  {{ consoleIssueCount(lane) }}
                </span>
              </span>
              <span class="dt-drawer-tab">Coverage</span>
            </div>
            <div class="dt-drawer-right">
              <span class="dt-chrome-ico">⋮</span>
              <span class="dt-chrome-ico">×</span>
            </div>
          </div>
          <div class="dt-console-list">
            <div
              v-for="(log, idx) in lane.consoleLogs"
              :key="idx"
              class="dt-console-row"
              :class="`lvl-${log.level}`"
            >
              <span class="dt-console-ico" aria-hidden="true">
                {{ log.level === 'error' ? '⊘' : log.level === 'warn' ? '⚠' : '›' }}
              </span>
              <span v-if="log.pin" class="dt-pin-inline" :class="log.level === 'error' ? 'bad' : log.level === 'warn' ? 'warn' : 'good'">
                {{ log.pin }}
              </span>
              <span class="dt-console-msg">{{ log.message }}</span>
              <span v-if="log.source" class="dt-console-src">{{ log.source }}</span>
            </div>
          </div>
        </div>
      </DevToolsWindow>
    </div>
  </div>
</template>
