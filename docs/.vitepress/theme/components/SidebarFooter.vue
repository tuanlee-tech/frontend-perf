<script setup lang="ts">
import { withBase } from 'vitepress'
import { Database } from 'lucide-vue-next'

const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'v2.0.0'
</script>

<template>
  <div class="sidebar-footer-box">
    <span class="sidebar-ver-text">PWA {{ appVersion }}</span>
    <a class="sidebar-cp-link" :href="withBase('/checkpoints')">
      <Database :size="13" />
      <span>Checkpoint</span>
    </a>
  </div>
</template>
