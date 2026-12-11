<script setup lang="ts">
import { Clock } from 'lucide-vue-next'
</script>

<template>
  <div class="fe-diagram-card">
    <div class="fe-diagram-title">
      <Clock :size="16" />
      <span>Sơ đồ so sánh dòng thời gian: &lt;script&gt; vs. async vs. defer</span>
    </div>
    <div class="fe-diagram-scroll">
      <svg viewBox="0 0 860 175" xmlns="http://www.w3.org/2000/svg" class="fe-diagram-svg">
        <text x="10" y="32" font-size="13" font-weight="700" fill="currentColor">&lt;script&gt;</text>
        <rect x="130" y="16" width="140" height="24" rx="4" fill="#22c55e" />
        <text x="200" y="32" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">HTML Parse</text>
        <rect x="270" y="16" width="130" height="24" rx="4" fill="#3b82f6" />
        <text x="335" y="32" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">Fetch JS</text>
        <rect x="400" y="16" width="110" height="24" rx="4" fill="#ef4444" />
        <text x="455" y="32" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">Execute (Chặn!)</text>
        <rect x="510" y="16" width="240" height="24" rx="4" fill="#22c55e" />
        <text x="630" y="32" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">HTML Parse tiếp</text>

        <text x="10" y="88" font-size="13" font-weight="700" fill="currentColor">&lt;script async&gt;</text>
        <rect x="130" y="64" width="270" height="20" rx="4" fill="#22c55e" />
        <text x="265" y="78" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">HTML Parse</text>
        <rect x="200" y="86" width="200" height="16" rx="4" fill="#3b82f6" />
        <text x="300" y="98" text-anchor="middle" font-size="10" font-weight="600" fill="#fff">Fetch JS song song</text>
        <rect x="400" y="64" width="110" height="20" rx="4" fill="#f97316" />
        <text x="455" y="78" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">Exec (Ngắt!)</text>
        <rect x="510" y="64" width="240" height="20" rx="4" fill="#22c55e" />
        <text x="630" y="78" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">HTML Parse tiếp</text>

        <text x="10" y="144" font-size="13" font-weight="700" fill="currentColor">&lt;script defer&gt;</text>
        <rect x="130" y="122" width="520" height="20" rx="4" fill="#22c55e" />
        <text x="390" y="136" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">HTML Parse liên tục KHÔNG bị ngắt</text>
        <rect x="200" y="144" width="200" height="16" rx="4" fill="#3b82f6" />
        <text x="300" y="156" text-anchor="middle" font-size="10" font-weight="600" fill="#fff">Fetch JS song song</text>
        <rect x="650" y="122" width="140" height="20" rx="4" fill="#8b5cf6" />
        <text x="720" y="136" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">Exec đúng thứ tự</text>
      </svg>
    </div>
  </div>
</template>
