<script setup lang="ts">
import { computed } from 'vue'
import type { CoverageLane } from '../../../data/devtools/types'

const props = defineProps<{
  lanes: CoverageLane[]
  durationMs: number
  currentMs: number
}>()

const animFactor = computed(() => {
  if (props.durationMs <= 0) return 1
  return Math.max(0, Math.min(1, props.currentMs / props.durationMs))
})
</script>

<template>
  <div class="dt-lanes">
    <div v-for="lane in lanes" :key="lane.id" class="dt-lane" :class="lane.tone">
      <div class="dt-lane-head">
        <div class="dt-lane-title">{{ lane.title }}</div>
        <div class="dt-lane-meta">
          <span class="dt-lane-finish" :class="[lane.tone, { reached: animFactor >= 1 }]">
            Tổng: {{ lane.summaryTotal }} • Unused: {{ lane.summaryUnused }} ({{ lane.summaryUnusedPct }}%)
          </span>
        </div>
      </div>

      <div class="dt-scroll-x">
        <div class="dt-cov-table">
          <div class="dt-cov-row dt-cov-header">
            <div class="cov-url">URL</div>
            <div class="cov-type">Type</div>
            <div class="cov-total">Total Bytes</div>
            <div class="cov-unused">Unused Bytes</div>
            <div class="cov-bar-col">Usage Visualization (Đỏ = Chưa dùng • Xanh = Đã dùng)</div>
          </div>

          <div
            v-for="row in lane.rows"
            :key="row.id"
            class="dt-cov-row dt-cov-item"
            :class="[
              row.spotlight ? 'spot-row' : '',
              row.spotlightTone ? `tone-${row.spotlightTone}` : '',
            ]"
          >
            <div class="cov-url">
              <span v-if="row.pin" class="dt-pin-inline" :class="row.spotlightTone || 'info'">
                {{ row.pin }}
              </span>
              <span class="req-name-text">{{ row.url }}</span>
              <span v-if="row.tag" class="req-tag" :class="row.spotlightTone || 'info'">
                {{ row.tag }}
              </span>
            </div>
            <div class="cov-type">{{ row.type }}</div>
            <div class="cov-total">{{ row.totalBytes }}</div>
            <div class="cov-unused">{{ row.unusedBytes }}</div>
            <div class="cov-bar-col">
              <div class="cov-bar-track">
                <div
                  class="cov-bar-unused"
                  :style="{ width: `${row.unusedPct * animFactor}%` }"
                ></div>
                <div
                  class="cov-bar-used"
                  :style="{ width: `${row.usedPct * animFactor}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sources Panel Gutter Preview -->
      <div v-if="lane.sources" class="dt-sources-box">
        <div class="dt-sources-head">
          <span v-if="lane.sources.pin" class="dt-pin-inline info">{{ lane.sources.pin }}</span>
          <span>Sources Panel — {{ lane.sources.filename }}</span>
        </div>
        <div class="dt-sources-lines">
          <div
            v-for="ln in lane.sources.lines"
            :key="ln.num"
            class="dt-src-line"
            :class="`st-${ln.status}`"
          >
            <span class="src-gutter" :class="`st-${ln.status}`"></span>
            <span class="src-num">{{ ln.num }}</span>
            <code class="src-code">{{ ln.code }}</code>
            <span v-if="ln.note" class="src-note">{{ ln.note }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
