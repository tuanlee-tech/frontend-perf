<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from 'vue'

type ProductId = 'blue' | 'sand' | 'mint'

interface ProductItem {
  id: ProductId
  name: string
  price: string
  color: ProductId
  tag: string
  desc: string
}

const products: ProductItem[] = [
  {
    id: 'blue',
    name: 'Aero Cloud',
    price: '1.290.000đ',
    color: 'blue',
    tag: 'NHẸ · ÊM',
    desc: 'Thiết kế tối giản, đế nhẹ và phối màu xanh dịu cho sử dụng hằng ngày.',
  },
  {
    id: 'sand',
    name: 'Studio Sand',
    price: '1.490.000đ',
    color: 'sand',
    tag: 'TỐI GIẢN',
    desc: 'Tông màu trung tính, kiểu dáng gọn gàng, dễ phối cùng trang phục thường ngày.',
  },
  {
    id: 'mint',
    name: 'Moss Runner',
    price: '1.390.000đ',
    color: 'mint',
    tag: 'LINH HOẠT',
    desc: 'Phối màu xanh mint, cảm giác thoải mái cho những chuyến đi trong thành phố.',
  },
]

const supportsVT = ref(false)
const view = ref<'list' | 'detail'>('list')
const selectedId = ref<ProductId>('blue')
const sharedId = ref<ProductId | null>(null)

const selectedProduct = computed(
  () => products.find((p) => p.id === selectedId.value) ?? products[0]
)

onMounted(() => {
  supportsVT.value =
    typeof document !== 'undefined' &&
    typeof (document as Document & { startViewTransition?: unknown }).startViewTransition ===
      'function'
})

function runWithTransition(update: () => Promise<void>) {
  const doc =
    typeof document !== 'undefined'
      ? (document as Document & {
          startViewTransition?: (cb: () => Promise<void>) => { finished?: Promise<void> }
        })
      : null
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (doc?.startViewTransition && supportsVT.value && !reducedMotion) {
    return doc.startViewTransition(update)
  }
  return { finished: update() }
}

async function openDetail(id: ProductId) {
  sharedId.value = id
  await nextTick()
  runWithTransition(async () => {
    selectedId.value = id
    view.value = 'detail'
    await nextTick()
  })
}

async function backToList() {
  sharedId.value = selectedId.value
  await nextTick()
  const transition = runWithTransition(async () => {
    view.value = 'list'
    await nextTick()
  })
  Promise.resolve(transition?.finished)
    .catch(() => {})
    .finally(() => {
      if (view.value === 'list') {
        sharedId.value = null
      }
    })
}
</script>

<template>
  <div class="vt-shell">
    <div class="vt-head">
      <strong class="vt-title">
        {{ view === 'list' ? 'Bộ sưu tập giày tối giản' : 'Chi tiết sản phẩm' }}
      </strong>
      <span class="vt-status" :class="{ supported: supportsVT }">
        {{
          supportsVT
            ? '✓ Trình duyệt có startViewTransition()'
            : 'Fallback mode · API chưa được hỗ trợ'
        }}
      </span>
    </div>

    <div class="vt-stage" aria-live="polite">
      <div v-if="view === 'list'" class="vt-product-grid">
        <button
          v-for="item in products"
          :key="item.id"
          type="button"
          class="vt-product"
          :aria-label="`Xem chi tiết ${item.name}`"
          @click="openDetail(item.id)"
        >
          <div
            class="vt-art"
            :class="[item.color, { 'vt-shared-visual': sharedId === item.id }]"
            role="img"
            :aria-label="`Ảnh minh họa ${item.name}`"
          >
            <i>{{ item.tag }}</i>
          </div>
          <strong class="vt-product-name">{{ item.name }}</strong>
          <small class="vt-product-price">{{ item.price }}</small>
        </button>
      </div>

      <div v-else class="vt-detail">
        <div
          class="vt-art vt-art-large"
          :class="[selectedProduct.color, { 'vt-shared-visual': sharedId === selectedProduct.id }]"
          role="img"
          :aria-label="`Ảnh minh họa ${selectedProduct.name}`"
        >
          <i>{{ selectedProduct.tag }}</i>
        </div>

        <div class="vt-detail-info">
          <span class="vt-badge">ĐANG CÒN HÀNG</span>
          <h4 class="vt-detail-name">{{ selectedProduct.name }}</h4>
          <div class="vt-detail-price">{{ selectedProduct.price }}</div>
          <p class="vt-detail-desc">{{ selectedProduct.desc }}</p>
          <button type="button" class="vt-back-btn" @click="backToList">
            ← Quay lại danh sách
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.vt-shared-visual {
  view-transition-name: vt-demo-product-visual;
}
::view-transition-group(vt-demo-product-visual) {
  animation-duration: 480ms;
  animation-timing-function: cubic-bezier(0.2, 0.75, 0.25, 1);
}
::view-transition-image-pair(vt-demo-product-visual) {
  overflow: clip;
}
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(vt-demo-product-visual) {
    animation-duration: 0.01ms !important;
  }
}
</style>

<style scoped>
.vt-shell {
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  padding: 18px;
  margin: 18px 0 22px;
}
.vt-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
  margin-bottom: 14px;
}
.vt-title {
  font-size: 0.98rem;
  color: var(--vp-c-text-1);
}
.vt-status {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--vp-c-text-2);
}
.vt-status.supported {
  color: #17734c;
}
.vt-product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 170px), 1fr));
  gap: 12px;
}
.vt-product {
  border: 1px solid var(--vp-c-divider);
  border-radius: 13px;
  background: var(--vp-c-bg);
  padding: 10px;
  text-align: left;
  cursor: pointer;
  min-width: 0;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}
.vt-product:hover {
  transform: translateY(-2px);
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 10px 22px rgba(23, 43, 85, 0.12);
}
.vt-product-name {
  display: block;
  margin-top: 9px;
  font-size: 0.9rem;
  color: var(--vp-c-text-1);
}
.vt-product-price {
  display: block;
  margin-top: 2px;
  font-size: 0.8rem;
  color: var(--vp-c-text-2);
}
.vt-art {
  height: 124px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  overflow: hidden;
  position: relative;
}
.vt-art.vt-art-large {
  height: 240px;
  border-radius: 14px;
}
.vt-art::before {
  content: '';
  width: 78%;
  height: 38%;
  border-radius: 55% 35% 35% 45%;
  transform: rotate(-13deg);
  background: linear-gradient(145deg, #ffffff, #d8deed);
  box-shadow: 0 14px 15px rgba(27, 41, 64, 0.16);
  position: absolute;
  bottom: 28px;
  left: 11%;
}
.vt-art::after {
  content: '';
  position: absolute;
  width: 60%;
  height: 8px;
  border-radius: 50%;
  background: rgba(22, 33, 58, 0.14);
  bottom: 18px;
  left: 20%;
}
.vt-art.blue {
  background: linear-gradient(135deg, #dce8ff, #9bb7ef);
}
.vt-art.sand {
  background: linear-gradient(135deg, #f6e8d4, #d5b88d);
}
.vt-art.mint {
  background: linear-gradient(135deg, #d9f1e6, #94cbb6);
}
.vt-art.blue::before {
  background: linear-gradient(145deg, #ffffff, #dbe7ff);
}
.vt-art.sand::before {
  background: linear-gradient(145deg, #fffaf0, #b9a17e);
}
.vt-art.mint::before {
  background: linear-gradient(145deg, #ffffff, #badccc);
}
.vt-art i {
  position: absolute;
  z-index: 1;
  font-style: normal;
  font-size: 0.68rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  color: #263b69;
  bottom: 44px;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
}
.vt-art.vt-art-large::before {
  bottom: 58px;
}
.vt-art.vt-art-large::after {
  bottom: 42px;
}
.vt-art.vt-art-large i {
  bottom: 92px;
  font-size: 0.78rem;
}
.vt-detail {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 18px;
  align-items: center;
}
.vt-detail-info {
  min-width: 0;
}
.vt-badge {
  display: inline-block;
  background: #e7f7ed;
  color: #137348;
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 0.72rem;
  font-weight: 900;
}
.vt-detail-name {
  margin: 8px 0 6px !important;
  font-size: 1.45rem;
  line-height: 1.25;
  color: var(--vp-c-text-1);
}
.vt-detail-price {
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--vp-c-brand-1);
}
.vt-detail-desc {
  margin: 10px 0 16px !important;
  font-size: 0.92rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}
.vt-back-btn {
  border: 0;
  background: var(--vp-c-brand-1);
  color: #ffffff;
  padding: 9px 14px;
  border-radius: 9px;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.16s ease;
}
.vt-back-btn:hover {
  opacity: 0.9;
}

:global(.dark) .vt-status.supported {
  color: #4ade80;
}
:global(.dark) .vt-badge {
  background: rgba(74, 222, 128, 0.16);
  color: #86efac;
}
:global(.dark) .vt-product:hover {
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.36);
}
</style>
