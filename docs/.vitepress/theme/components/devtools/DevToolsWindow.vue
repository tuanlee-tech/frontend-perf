<script setup lang="ts">
import { computed } from 'vue'
import type { DevToolsPanelType } from '../../../data/devtools/types'

const props = defineProps<{
  panel: DevToolsPanelType
  toolbarChips: string[]
  activeTopTab?: string
  hideSubToolbar?: boolean
  filterText?: string
  statusLeft?: string
  statusRight?: string
}>()

const TAB_LABELS: Record<string, string> = {
  elements: 'Elements',
  console: 'Console',
  sources: 'Sources',
  network: 'Network',
  performance: 'Performance',
  application: 'Application',
  coverage: 'Coverage',
  lighthouse: 'Lighthouse',
}

const visibleTabs = computed(() => {
  const sixth = props.panel === 'coverage' && !props.activeTopTab ? 'coverage' : 'application'
  const ids = ['elements', 'console', 'sources', 'network', 'performance', sixth, 'lighthouse']
  return ids.map((id) => ({ id, label: TAB_LABELS[id] }))
})

const currentTabId = computed(() => props.activeTopTab || props.panel)
const activeTabLabel = computed(() => TAB_LABELS[currentTabId.value] || 'DevTools')

const activeNetFilter = computed(() => (props.toolbarChips.includes('Img Filter') ? 'Img' : 'All'))
const NET_FILTERS = ['All', 'Fetch/XHR', 'Doc', 'CSS', 'JS', 'Font', 'Img']

function chipKind(chip: string): 'select' | 'check' {
  return /4G|CPU:|Filter|Mobile|Navigation|Column|Protocol|Waterfall|Main Thread|Interactions|Third-party|Ctrl\+/i.test(
    chip
  )
    ? 'select'
    : 'check'
}
</script>

<template>
  <div class="dt-window">
    <!-- Top Chrome DevTools Panel Tab Strip -->
    <div class="dt-chrome-tabbar">
      <div class="dt-chrome-left" aria-hidden="true">
        <span class="dt-chrome-ico" title="Select an element in the page to inspect it">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3">
            <path d="M2.5 5.5V3a.5.5 0 0 1 .5-.5h2.5M10.5 2.5H13a.5.5 0 0 1 .5.5v2.5M2.5 10.5V13a.5.5 0 0 0 .5.5h2.5" stroke-dasharray="1.5 1.2" />
            <path d="M8.5 8.5l5 2-2.2.8-.8 2.2-2-5z" fill="currentColor" stroke="none" />
          </svg>
        </span>
        <span class="dt-chrome-ico" title="Toggle device toolbar">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3">
            <rect x="2" y="2.5" width="8.5" height="11" rx="1.2" />
            <rect x="7.5" y="6" width="6.5" height="7.5" rx="1" fill="#f1f3f4" />
            <line x1="5.5" y1="11.5" x2="6.5" y2="11.5" />
          </svg>
        </span>
        <span class="dt-vsep"></span>
      </div>

      <div class="dt-tabs" role="tablist" aria-label="Chrome DevTools Panels">
        <span
          v-for="t in visibleTabs"
          :key="t.id"
          class="dt-tab"
          :class="{ active: t.id === currentTabId }"
          role="tab"
          :aria-selected="t.id === currentTabId"
        >
          {{ t.label }}
        </span>
      </div>

      <div class="dt-chrome-right" aria-hidden="true">
        <span class="dt-vsep"></span>
        <span class="dt-chrome-ico" title="Settings">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3">
            <circle cx="8" cy="8" r="2.2" />
            <path d="M8 2v1.3M8 12.7V14M2 8h1.3M12.7 8H14M3.8 3.8l.9.9M11.3 11.3l.9.9M12.2 3.8l-.9.9M4.7 11.3l-.9.9" />
          </svg>
        </span>
        <span class="dt-chrome-ico" title="Customize and control DevTools">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
            <circle cx="8" cy="3.5" r="1.2" />
            <circle cx="8" cy="8" r="1.2" />
            <circle cx="8" cy="12.5" r="1.2" />
          </svg>
        </span>
        <span class="dt-chrome-ico" title="Close">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" />
          </svg>
        </span>
      </div>
    </div>

    <!-- Secondary Panel Toolbar -->
    <div v-if="!hideSubToolbar" class="dt-subtoolbar">
      <div class="dt-sub-actions" aria-hidden="true">
        <template v-if="panel === 'network'">
          <span class="dt-act-ico rec" title="Recording network log">
            <svg viewBox="0 0 16 16" width="13" height="13"><circle cx="8" cy="8" r="4.8" fill="#d93025" /></svg>
          </span>
          <span class="dt-act-ico" title="Clear network log">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4">
              <circle cx="8" cy="8" r="5.2" /><line x1="4.4" y1="11.6" x2="11.6" y2="4.4" />
            </svg>
          </span>
          <span class="dt-act-ico active-blue" title="Filter">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4">
              <path d="M2.5 3.5h11L9.5 8.2v4.3l-3-1.5V8.2L2.5 3.5z" />
            </svg>
          </span>
          <span class="dt-act-ico" title="Search">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4">
              <circle cx="7" cy="7" r="4" /><line x1="10" y1="10" x2="13.5" y2="13.5" />
            </svg>
          </span>
        </template>
        <template v-else-if="panel === 'performance'">
          <span class="dt-act-ico" title="Record">
            <svg viewBox="0 0 16 16" width="13" height="13"><circle cx="8" cy="8" r="4.8" fill="#5f6368" /></svg>
          </span>
          <span class="dt-act-ico" title="Record and reload page">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4">
              <path d="M12.5 7.5A4.7 4.7 0 1 1 11 4.2" /><polyline points="11 2 11.4 4.5 8.9 4.5" />
            </svg>
          </span>
          <span class="dt-act-ico" title="Clear">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4">
              <circle cx="8" cy="8" r="5.2" /><line x1="4.4" y1="11.6" x2="11.6" y2="4.4" />
            </svg>
          </span>
        </template>
        <template v-else-if="panel === 'coverage'">
          <span class="dt-act-ico" title="Start instrumenting coverage and reload page">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4">
              <path d="M12.5 7.5A4.7 4.7 0 1 1 11 4.2" /><polyline points="11 2 11.4 4.5 8.9 4.5" />
            </svg>
          </span>
          <span class="dt-act-ico" title="Clear coverage">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4">
              <circle cx="8" cy="8" r="5.2" /><line x1="4.4" y1="11.6" x2="11.6" y2="4.4" />
            </svg>
          </span>
        </template>
        <template v-else>
          <span class="dt-act-ico" title="New Lighthouse report">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6">
              <line x1="8" y1="3" x2="8" y2="13" /><line x1="3" y1="8" x2="13" y2="8" />
            </svg>
          </span>
          <span class="dt-act-ico" title="Clear all">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4">
              <circle cx="8" cy="8" r="5.2" /><line x1="4.4" y1="11.6" x2="11.6" y2="4.4" />
            </svg>
          </span>
        </template>
        <span class="dt-vsep"></span>
      </div>

      <div class="dt-toolbar-chips">
        <template v-for="chip in toolbarChips" :key="chip">
          <span v-if="chipKind(chip) === 'select'" class="dt-tb-select">
            <span>{{ chip }}</span>
            <span class="dt-tb-caret" aria-hidden="true">▾</span>
          </span>
          <span v-else class="dt-tb-check">
            <span class="dt-tb-box" aria-hidden="true">✓</span>
            <span>{{ chip }}</span>
          </span>
        </template>
      </div>
    </div>

    <!-- Chrome Network Filter Strip -->
    <div v-if="panel === 'network'" class="dt-net-filterbar" aria-hidden="true">
      <span class="dt-filter-input" :class="{ filled: Boolean(filterText) }">
        {{ filterText || 'Filter' }}
      </span>
      <span class="dt-filter-invert">☐ Invert</span>
      <span class="dt-vsep"></span>
      <div class="dt-filter-pills">
        <span
          v-for="f in NET_FILTERS"
          :key="f"
          class="dt-filter-pill"
          :class="{ active: f === activeNetFilter }"
        >
          {{ f }}
        </span>
      </div>
    </div>

    <!-- Edge-to-Edge Panel Body -->
    <div class="dt-win-body">
      <slot />
    </div>

    <!-- Chrome DevTools Bottom Status Bar -->
    <div class="dt-statusbar">
      <slot name="status-left">
        <span>{{ statusLeft || `Chrome DevTools • ${activeTabLabel}` }}</span>
      </slot>
      <slot name="status-right">
        <span class="dt-status-hint">{{ statusRight || 'Vuốt ngang bảng nếu màn hình hẹp' }}</span>
      </slot>
    </div>
  </div>
</template>
