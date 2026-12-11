<script setup lang="ts">
import { Workflow } from 'lucide-vue-next'
</script>

<template>
  <div class="fe-diagram-card">
    <div class="fe-diagram-title">
      <Workflow :size="16" />
      <span>Sơ đồ trực quan: Chuỗi 6 bước Critical Rendering Path (CRP)</span>
    </div>
    <div class="fe-diagram-scroll">
      <svg viewBox="0 0 880 150" xmlns="http://www.w3.org/2000/svg" class="fe-diagram-svg">
        <defs>
          <marker id="crp-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#64748b" />
          </marker>
        </defs>
        <rect x="10" y="15" width="120" height="46" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="2" />
        <text x="70" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="#1e3a8a">HTML → DOM</text>

        <rect x="10" y="88" width="120" height="46" rx="8" fill="#fce7f3" stroke="#db2777" stroke-width="2" />
        <text x="70" y="116" text-anchor="middle" font-size="13" font-weight="700" fill="#831843">CSS → CSSOM</text>

        <line x1="130" y1="38" x2="185" y2="68" stroke="#64748b" stroke-width="2" marker-end="url(#crp-arr)" />
        <line x1="130" y1="111" x2="185" y2="82" stroke="#64748b" stroke-width="2" marker-end="url(#crp-arr)" />

        <rect x="190" y="50" width="135" height="50" rx="8" fill="#ede9fe" stroke="#7c3aed" stroke-width="2" />
        <text x="257" y="72" text-anchor="middle" font-size="13" font-weight="700" fill="#4c1d95">Render Tree</text>
        <text x="257" y="90" text-anchor="middle" font-size="10.5" fill="#5b21b6">(Bỏ display:none)</text>

        <line x1="325" y1="75" x2="365" y2="75" stroke="#64748b" stroke-width="2" marker-end="url(#crp-arr)" />

        <rect x="370" y="50" width="130" height="50" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2" />
        <text x="435" y="72" text-anchor="middle" font-size="13" font-weight="700" fill="#78350f">Layout (Reflow)</text>
        <text x="435" y="90" text-anchor="middle" font-size="10.5" fill="#92400e">Tính x, y, w, h</text>

        <line x1="500" y1="75" x2="540" y2="75" stroke="#64748b" stroke-width="2" marker-end="url(#crp-arr)" />

        <rect x="545" y="50" width="125" height="50" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2" />
        <text x="607" y="72" text-anchor="middle" font-size="13" font-weight="700" fill="#14532d">Paint</text>
        <text x="607" y="90" text-anchor="middle" font-size="10.5" fill="#166534">Ghi Display List</text>

        <line x1="670" y1="75" x2="710" y2="75" stroke="#64748b" stroke-width="2" marker-end="url(#crp-arr)" />

        <rect x="715" y="50" width="150" height="50" rx="8" fill="#cffafe" stroke="#0891b2" stroke-width="2" />
        <text x="790" y="72" text-anchor="middle" font-size="12.5" font-weight="700" fill="#164e63">Raster &amp; Composite</text>
        <text x="790" y="90" text-anchor="middle" font-size="10.5" fill="#155e75">Vẽ pixel &amp; ghép GPU</text>
      </svg>
    </div>
  </div>
</template>
