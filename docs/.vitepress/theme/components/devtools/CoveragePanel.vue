<script setup lang="ts">
import { computed } from 'vue'
import type { CoverageLane } from '../../../data/devtools/types'
import DevToolsWindow from './DevToolsWindow.vue'

const props = defineProps<{
  lanes: CoverageLane[]
  toolbarChips: string[]
  durationMs: number
  currentMs: number
}>()

const animFactor = computed(() => {
  if (props.durationMs <= 0) return 1
  return Math.max(0, Math.min(1, props.currentMs / props.durationMs))
})

function statusSummary(lane: CoverageLane): string {
  return `${lane.summaryTotal} total  •  ${lane.summaryUnused} unused (${lane.summaryUnusedPct}%)`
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
          Tổng: {{ lane.summaryTotal }} • Unused: {{ lane.summaryUnused }} ({{ lane.summaryUnusedPct }}%)
        </span>
      </div>

      <!-- Standalone Chrome DevTools Window (Sources + Coverage Drawer OR Coverage Panel) -->
      <DevToolsWindow
        panel="coverage"
        :active-top-tab="lane.sources ? 'sources' : undefined"
        :hide-sub-toolbar="Boolean(lane.sources)"
        :toolbar-chips="toolbarChips"
        :status-left="statusSummary(lane)"
      >
        <!-- Top Sources Editor Pane when sources preview exists -->
        <div v-if="lane.sources" class="dt-sources-box">
          <div class="dt-src-tabbar">
            <div class="dt-src-tab active">
              <span v-if="lane.sources.pin" class="dt-pin-inline info">{{ lane.sources.pin }}</span>
              <span class="dt-res-ico js" aria-hidden="true"></span>
              <span>{{ lane.sources.filename }}</span>
              <span class="dt-src-tab-close" aria-hidden="true">×</span>
            </div>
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

        <!-- Bottom Chrome Coverage Drawer Header when Sources is on top -->
        <template v-if="lane.sources">
          <div class="dt-drawer-tabbar" aria-hidden="true">
            <div class="dt-drawer-tabs">
              <span class="dt-drawer-tab">Console</span>
              <span class="dt-drawer-tab active">Coverage</span>
            </div>
            <div class="dt-drawer-right">
              <span class="dt-chrome-ico">⋮</span>
              <span class="dt-chrome-ico">×</span>
            </div>
          </div>
          <div class="dt-drawer-toolbar" aria-hidden="true">
            <span class="dt-act-ico" title="Instrument coverage and reload">
              <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4">
                <path d="M12.5 7.5A4.7 4.7 0 1 1 11 4.2" /><polyline points="11 2 11.4 4.5 8.9 4.5" />
              </svg>
            </span>
            <span class="dt-act-ico" title="Clear coverage">
              <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4">
                <circle cx="8" cy="8" r="5.2" /><line x1="4.4" y1="11.6" x2="11.6" y2="4.4" />
              </svg>
            </span>
            <span class="dt-vsep"></span>
            <span class="dt-filter-input">URL filter</span>
            <span class="dt-tb-select">All <span class="dt-tb-caret">▾</span></span>
          </div>
        </template>

        <!-- Coverage Table -->
        <div class="dt-scroll-x">
          <div class="dt-cov-table">
            <div class="dt-cov-row dt-cov-header">
              <div class="cov-url">URL</div>
              <div class="cov-type">Type</div>
              <div class="cov-total">Total Bytes</div>
              <div class="cov-unused">Unused Bytes</div>
              <div class="cov-bar-col">Usage Visualization (Xám = Chưa dùng • Xanh = Đã dùng)</div>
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
                <div class="cov-url-main">
                  <span v-if="row.pin" class="dt-pin-inline" :class="row.spotlightTone || 'info'">
                    {{ row.pin }}
                  </span>
                  <span class="req-name-text" :title="row.url">{{ row.url }}</span>
                </div>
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
      </DevToolsWindow>
    </div>
  </div>
</template>
