<script setup lang="ts">
import { withBase } from 'vitepress'

defineProps<{
  compact?: boolean
}>()

const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'v2.0.0'
</script>

<template>
  <a
    v-if="compact"
    :href="withBase('/checkpoints')"
    class="version-pill"
    :title="`Phiên bản PWA hiện tại: ${appVersion} — Bấm để quản lý Checkpoint`"
  >
    {{ appVersion }}
  </a>
  <div v-else class="version-detail">
    <span>Phiên bản <strong>{{ appVersion }}</strong></span>
    <span class="version-dot">•</span>
    <a :href="withBase('/checkpoints')">Sao lưu Checkpoint</a>
  </div>
</template>
