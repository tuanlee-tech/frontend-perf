<script setup lang="ts">
import { RefreshCw } from 'lucide-vue-next'
</script>

<template>
  <div class="fe-diagram-card">
    <div class="fe-diagram-title">
      <RefreshCw :size="16" />
      <span>Sơ đồ vòng lặp Event Loop trên Main Thread (Mục tiêu 60fps ≈ 16.67ms)</span>
    </div>
    <div class="fe-diagram-scroll">
      <svg viewBox="0 0 860 130" xmlns="http://www.w3.org/2000/svg" class="fe-diagram-svg">
        <defs>
          <marker id="ev-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#64748b" />
          </marker>
        </defs>
        <rect x="15" y="28" width="180" height="68" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2" />
        <text x="105" y="54" text-anchor="middle" font-size="13" font-weight="700" fill="#78350f">1. Chạy 1 Macrotask</text>
        <text x="105" y="76" text-anchor="middle" font-size="11" fill="#92400e">click, input, setTimeout, XHR</text>
        <line x1="195" y1="62" x2="238" y2="62" stroke="#64748b" stroke-width="2" marker-end="url(#ev-arr)" />

        <rect x="243" y="28" width="205" height="68" rx="10" fill="#ede9fe" stroke="#7c3aed" stroke-width="2" />
        <text x="345" y="54" text-anchor="middle" font-size="13" font-weight="700" fill="#4c1d95">2. Xả SẠCH Microtasks</text>
        <text x="345" y="76" text-anchor="middle" font-size="11" fill="#5b21b6">Promise.then, await, queueMicrotask</text>
        <line x1="448" y1="62" x2="491" y2="62" stroke="#64748b" stroke-width="2" marker-end="url(#ev-arr)" />

        <rect x="496" y="28" width="225" height="68" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2" />
        <text x="608" y="54" text-anchor="middle" font-size="13" font-weight="700" fill="#14532d">3. Render Pipeline (nếu đến nhịp)</text>
        <text x="608" y="76" text-anchor="middle" font-size="10.2" fill="#166534">rAF → Style → Layout → Paint → Composite</text>
        <line x1="721" y1="62" x2="764" y2="62" stroke="#64748b" stroke-width="2" marker-end="url(#ev-arr)" />

        <rect x="769" y="38" width="78" height="48" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2" />
        <text x="808" y="67" text-anchor="middle" font-size="12" font-weight="700" fill="#0c4a6e">Lặp lại ↺</text>
      </svg>
    </div>
  </div>
</template>
