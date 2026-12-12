<script setup lang="ts">
import { useRouter, withBase } from 'vitepress'

defineProps<{
  compact?: boolean
}>()

const router = useRouter()
const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'v2.0.0'

function goCheckpoints() {
  router.go(withBase('/checkpoints'))
}
</script>

<template>
  <span
    v-if="compact"
    role="link"
    tabindex="0"
    class="version-pill"
    :title="`Phiên bản PWA hiện tại: ${appVersion} — Bấm để quản lý Checkpoint`"
    @click.prevent.stop="goCheckpoints"
    @keydown.enter.prevent.stop="goCheckpoints"
  >
    {{ appVersion }}
  </span>
  <div v-else class="version-detail">
    <span>Phiên bản <strong>{{ appVersion }}</strong></span>
    <span class="version-dot">•</span>
    <a :href="withBase('/checkpoints')">Sao lưu Checkpoint</a>
  </div>
</template>
