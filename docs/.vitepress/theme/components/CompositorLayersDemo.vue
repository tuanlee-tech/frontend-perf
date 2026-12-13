<script setup lang="ts">
import { ref } from 'vue'

const movePx = ref(0)

function resetMove() {
  movePx.value = 0
}
</script>

<template>
  <div class="cl-demo-grid">
    <div class="cl-panel">
      <h4 class="cl-panel-title">Khung hình sau khi ghép</h4>
      <div class="cl-stage" aria-label="Mô phỏng trang web gồm nền, nội dung và avatar">
        <div class="cl-stage-label">Layer nền</div>
        <div class="cl-stage-copy">
          <strong>Hello World</strong>
          <small>Nội dung nằm trên nền</small>
        </div>
        <div
          class="cl-avatar"
          :style="{ transform: `translateX(${movePx}px)` }"
          aria-label="Avatar"
        >
          ●
        </div>
        <div class="cl-stage-foot">Avatar là layer đang được di chuyển</div>
      </div>

      <div class="cl-controls">
        <label class="cl-label" for="cl-move-slider">Di chuyển avatar:</label>
        <input
          id="cl-move-slider"
          v-model.number="movePx"
          class="cl-slider"
          type="range"
          min="0"
          max="220"
          step="1"
        />
        <output class="cl-value" for="cl-move-slider">{{ movePx }} px</output>
        <button type="button" class="cl-reset-btn" @click="resetMove">Đặt lại</button>
      </div>
      <p class="cl-hint">
        Kéo thanh trượt: trong mô phỏng này, chỉ vị trí avatar thay đổi; nền và khối chữ đứng yên.
      </p>
    </div>

    <div class="cl-panel">
      <h4 class="cl-panel-title">Các bề mặt được ghép theo thứ tự</h4>
      <div class="cl-stack">
        <div class="cl-layer-card cl-layer-avatar" :class="{ active: movePx > 0 }">
          <div class="cl-layer-head">
            <b>Layer 3 · Avatar</b>
            <span v-if="movePx > 0" class="cl-transform-badge">
              translateX({{ movePx }}px)
            </span>
          </div>
          <span>Bề mặt ở phía trước; có thể thay đổi vị trí độc lập.</span>
        </div>

        <div class="cl-layer-card cl-layer-content">
          <b>Layer 2 · Nội dung</b>
          <span>Chứa khối chữ màu xanh lá — giữ nguyên pixel, không vẽ lại.</span>
        </div>

        <div class="cl-layer-card cl-layer-bg">
          <b>Layer 1 · Background</b>
          <span>Bề mặt nền nằm phía sau — giữ nguyên pixel, không vẽ lại.</span>
        </div>

        <div class="cl-merge">Compositor sắp xếp và ghép</div>

        <div class="cl-result">Final Frame · Khung hình hoàn chỉnh</div>
      </div>
      <p class="cl-hint">
        Sơ đồ đơn giản hóa để dễ hình dung. Trong trình duyệt thật, layer có thể chứa nhiều phần nội
        dung và không nhất thiết trùng với từng phần tử HTML.
      </p>
    </div>
  </div>
</template>

<style scoped>
.cl-demo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: 18px;
  align-items: start;
  margin: 18px 0 22px;
}
.cl-panel {
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
  min-width: 0;
}
.cl-panel-title {
  margin: 0 0 12px !important;
  font-size: 0.98rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}
.cl-stage {
  position: relative;
  height: 260px;
  overflow: hidden;
  border: 1px solid #9ec2eb;
  border-radius: 12px;
  background: linear-gradient(135deg, #dcecff, #eaf4ff);
  isolation: isolate;
}
.cl-stage-label {
  position: absolute;
  top: 12px;
  left: 14px;
  color: #315b88;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.cl-stage-copy {
  position: absolute;
  left: 18px;
  top: 66px;
  width: 68%;
  padding: 12px 14px;
  border: 1px solid rgba(35, 131, 76, 0.25);
  border-radius: 11px;
  background: rgba(223, 243, 230, 0.96);
  color: #205a39;
  box-shadow: 0 8px 20px rgba(38, 100, 63, 0.08);
}
.cl-stage-copy strong {
  display: block;
  font-size: 1.12rem;
  color: #16482b;
}
.cl-stage-copy small {
  display: block;
  margin-top: 3px;
  font-size: 0.82rem;
  color: #3d6d50;
}
.cl-avatar {
  position: absolute;
  z-index: 2;
  top: 152px;
  left: 20px;
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  border: 4px solid #ffffff;
  border-radius: 50%;
  background: linear-gradient(145deg, #d9996e, #a95d3d);
  color: #ffffff;
  font-size: 1.4rem;
  box-shadow: 0 8px 18px rgba(90, 48, 27, 0.24);
  will-change: transform;
  transition: transform 0.08s linear;
}
.cl-stage-foot {
  position: absolute;
  bottom: 10px;
  right: 12px;
  color: #4b6887;
  font-size: 0.73rem;
  font-weight: 600;
}
.cl-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 10px;
  margin-top: 12px;
}
.cl-label {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.cl-slider {
  flex: 1 1 130px;
  min-width: 110px;
  accent-color: var(--vp-c-brand-1);
  cursor: pointer;
}
.cl-value {
  min-width: 56px;
  font-variant-numeric: tabular-nums;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
}
.cl-reset-btn {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 6px 12px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.16s ease, color 0.16s ease;
}
.cl-reset-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.cl-hint {
  margin: 10px 0 0 !important;
  font-size: 0.83rem;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
.cl-stack {
  display: grid;
  gap: 9px;
}
.cl-layer-card {
  padding: 11px 13px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.cl-layer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
}
.cl-layer-card b {
  display: block;
  font-size: 0.9rem;
}
.cl-layer-card span:not(.cl-transform-badge) {
  display: block;
  margin-top: 2px;
  font-size: 0.82rem;
  line-height: 1.45;
}
.cl-transform-badge {
  display: inline-block;
  padding: 1px 7px;
  border-radius: 999px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.72rem;
  font-weight: 700;
  background: rgba(185, 96, 32, 0.16);
  color: #9a4912;
}
.cl-layer-avatar {
  background: #ffead8;
  border-color: #f4d8c0;
  color: #4a2810;
}
.cl-layer-avatar.active {
  border-color: #d97706;
  box-shadow: 0 0 0 2px rgba(217, 119, 6, 0.22);
}
.cl-layer-content {
  background: #dff3e6;
  border-color: #c9e9d4;
  color: #164429;
}
.cl-layer-bg {
  background: #dcecff;
  border-color: #c4dcfa;
  color: #1b3b64;
}
.cl-merge {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--vp-c-text-2);
  font-size: 0.8rem;
  font-weight: 700;
  margin: 2px 0;
}
.cl-merge::before,
.cl-merge::after {
  content: '';
  height: 1px;
  flex: 1;
  background: var(--vp-c-divider);
}
.cl-result {
  padding: 12px;
  border: 1px solid #d5caef;
  border-radius: 10px;
  background: #eee6ff;
  color: #52378c;
  text-align: center;
  font-size: 0.9rem;
  font-weight: 800;
}

:global(.dark) .cl-stage {
  border-color: rgba(96, 165, 250, 0.32);
  background: linear-gradient(135deg, #172742, #1e3354);
}
:global(.dark) .cl-stage-label {
  color: #93c5fd;
}
:global(.dark) .cl-stage-copy {
  border-color: rgba(74, 222, 128, 0.35);
  background: rgba(20, 62, 43, 0.92);
  color: #d1fae5;
}
:global(.dark) .cl-stage-copy strong {
  color: #ffffff;
}
:global(.dark) .cl-stage-copy small {
  color: #a7f3d0;
}
:global(.dark) .cl-stage-foot {
  color: #93c5fd;
}
:global(.dark) .cl-layer-avatar {
  background: rgba(180, 83, 9, 0.22);
  border-color: rgba(251, 146, 60, 0.38);
  color: #fed7aa;
}
:global(.dark) .cl-layer-avatar.active {
  border-color: #fb923c;
  box-shadow: 0 0 0 2px rgba(251, 146, 60, 0.25);
}
:global(.dark) .cl-transform-badge {
  background: rgba(251, 146, 60, 0.22);
  color: #fdba74;
}
:global(.dark) .cl-layer-content {
  background: rgba(22, 101, 52, 0.25);
  border-color: rgba(74, 222, 128, 0.32);
  color: #bbf7d0;
}
:global(.dark) .cl-layer-bg {
  background: rgba(30, 64, 175, 0.26);
  border-color: rgba(96, 165, 250, 0.35);
  color: #bfdbfe;
}
:global(.dark) .cl-result {
  background: rgba(109, 40, 217, 0.25);
  border-color: rgba(167, 139, 250, 0.4);
  color: #ddd6fe;
}

@media (prefers-reduced-motion: reduce) {
  .cl-avatar {
    transition-duration: 0.01ms !important;
  }
}
</style>
