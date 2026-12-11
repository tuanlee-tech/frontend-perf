<script setup lang="ts">
import { withBase } from 'vitepress'
import { ExternalLink, AlertTriangle, CheckCircle2 } from 'lucide-vue-next'
</script>

<template>
  <div class="lab-banner">
    <div class="lab-card bad">
      <div class="lab-badge bad">
        <AlertTriangle :size="15" />
        <span>Trước tối ưu • Dùng để đo Baseline</span>
      </div>
      <h3>ShopFast v1.0</h3>
      <p>
        Chứa đầy đủ 5 lỗi hiệu suất: <code>print.css</code> chặn render, <code>app.js</code> chặn parser,
        nhảy layout <strong>CLS</strong> ở banner, ảnh tải <code>eager</code> và <strong>Long Task</strong> khi tìm 20.000 sản phẩm.
      </p>
      <a
        class="lab-link bad"
        :href="withBase('/capstone-shopfast/v1-before/index.html')"
        target="_blank"
        rel="noopener"
      >
        <span>Mở bản v1.0 để đo DevTools</span>
        <ExternalLink :size="15" />
      </a>
    </div>

    <div class="lab-card good">
      <div class="lab-badge good">
        <CheckCircle2 :size="15" />
        <span>Đã tối ưu • Đối chiếu sau sửa</span>
      </div>
      <h3>ShopFast v2.0</h3>
      <p>
        Áp dụng <code>media="print"</code>, <code>defer</code>, <code>fetchpriority="high"</code>, giữ chỗ chống
        <strong>Zero CLS</strong>, <code>loading="lazy"</code> và <strong>Debounce + <code>scheduler.yield()</code></strong>.
      </p>
      <a
        class="lab-link good"
        :href="withBase('/capstone-shopfast/v2-after/index.html')"
        target="_blank"
        rel="noopener"
      >
        <span>Mở bản v2.0 để so sánh</span>
        <ExternalLink :size="15" />
      </a>
    </div>
  </div>
</template>
