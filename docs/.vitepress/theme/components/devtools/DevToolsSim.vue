<script setup lang="ts">
import { computed } from 'vue'
import { DEVTOOLS_SCENARIOS } from '../../../data/devtools/scenarios'
import DevToolsShell from './DevToolsShell.vue'
import NetworkPanel from './NetworkPanel.vue'
import PerformancePanel from './PerformancePanel.vue'
import CoveragePanel from './CoveragePanel.vue'
import LighthousePanel from './LighthousePanel.vue'

const props = defineProps<{
  preset: string
}>()

const scenario = computed(() => DEVTOOLS_SCENARIOS[props.preset])
</script>

<template>
  <DevToolsShell
    v-if="scenario"
    :panel="scenario.panel"
    :title="scenario.title"
    :subtitle="scenario.subtitle"
    :toolbar-chips="scenario.toolbarChips"
    :duration-ms="scenario.durationMs"
    :savings-badge="scenario.savingsBadge"
    :milestones="scenario.milestones"
    :annotations="scenario.annotations"
  >
    <template #default="{ currentMs, durationMs }">
      <NetworkPanel
        v-if="scenario.panel === 'network' && scenario.networkLanes"
        :lanes="scenario.networkLanes"
        :toolbar-chips="scenario.toolbarChips"
        :duration-ms="durationMs"
        :current-ms="currentMs"
      />
      <PerformancePanel
        v-else-if="scenario.panel === 'performance' && scenario.perfLanes"
        :lanes="scenario.perfLanes"
        :toolbar-chips="scenario.toolbarChips"
        :duration-ms="durationMs"
        :current-ms="currentMs"
      />
      <CoveragePanel
        v-else-if="scenario.panel === 'coverage' && scenario.coverageLanes"
        :lanes="scenario.coverageLanes"
        :toolbar-chips="scenario.toolbarChips"
        :duration-ms="durationMs"
        :current-ms="currentMs"
      />
      <LighthousePanel
        v-else-if="scenario.panel === 'lighthouse' && scenario.lighthouseLanes"
        :lanes="scenario.lighthouseLanes"
        :toolbar-chips="scenario.toolbarChips"
        :duration-ms="durationMs"
        :current-ms="currentMs"
      />
    </template>
  </DevToolsShell>
</template>
