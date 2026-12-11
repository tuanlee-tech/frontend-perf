<script setup lang="ts">
import { Gauge } from 'lucide-vue-next'

const metrics = [
  {
    code: 'LCP',
    name: 'Largest Contentful Paint',
    focus: 'Tốc độ tải nội dung chính',
    good: '≤ 2.5s',
    needs: '2.5s – 4.0s',
    poor: '> 4.0s',
  },
  {
    code: 'INP',
    name: 'Interaction to Next Paint',
    focus: 'Độ mượt phản hồi tương tác',
    good: '≤ 200ms',
    needs: '200ms – 500ms',
    poor: '> 500ms',
  },
  {
    code: 'CLS',
    name: 'Cumulative Layout Shift',
    focus: 'Độ ổn định bố cục trang',
    good: '≤ 0.1',
    needs: '0.1 – 0.25',
    poor: '> 0.25',
  },
  {
    code: 'TBT',
    name: 'Total Blocking Time (Lab)',
    focus: 'Tổng thời gian nghẽn Main Thread',
    good: '≤ 200ms',
    needs: '200ms – 600ms',
    poor: '> 600ms',
  },
]
</script>

<template>
  <div class="cwv-card">
    <div class="cwv-header">
      <Gauge :size="18" />
      <span>Thước đo Ngưỡng Core Web Vitals (Chuẩn phân vị 75%)</span>
    </div>
    <div class="cwv-grid">
      <div v-for="m in metrics" :key="m.code" class="cwv-item">
        <div class="cwv-item-top">
          <span class="cwv-code">{{ m.code }}</span>
          <span class="cwv-name">{{ m.name }}</span>
        </div>
        <div class="cwv-focus">{{ m.focus }}</div>
        <div class="cwv-bar">
          <div class="cwv-seg good"><span>Tốt</span><strong>{{ m.good }}</strong></div>
          <div class="cwv-seg needs"><span>Cần sửa</span><strong>{{ m.needs }}</strong></div>
          <div class="cwv-seg poor"><span>Kém</span><strong>{{ m.poor }}</strong></div>
        </div>
      </div>
    </div>
  </div>
</template>
