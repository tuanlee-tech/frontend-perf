<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { ArrowLeft, Layers } from 'lucide-vue-next'

defineProps<{
  position: 'top' | 'bottom'
}>()

const { frontmatter } = useData()

const isDeepDive = computed(() => frontmatter.value.deepDive === true)
const parentTitle = computed(() =>
  typeof frontmatter.value.parentTitle === 'string' && frontmatter.value.parentTitle.trim()
    ? frontmatter.value.parentTitle
    : 'Bài học chính'
)
const parentSection = computed(() =>
  typeof frontmatter.value.parentSection === 'string' ? frontmatter.value.parentSection : ''
)
const backHref = computed(() => {
  const basePath = withBase(String(frontmatter.value.parentPath || '/beginner/'))
  const anchor =
    typeof frontmatter.value.parentAnchor === 'string'
      ? frontmatter.value.parentAnchor.replace(/^#/, '').trim()
      : ''
  return anchor ? `${basePath}#${anchor}` : basePath
})
</script>

<template>
  <template v-if="isDeepDive">
    <div v-if="position === 'top'" class="deep-dive-top-bar">
      <a class="deep-dive-back-link" :href="backHref">
        <ArrowLeft :size="15" />
        <span>Quay lại {{ parentTitle }}</span>
      </a>
      <div class="deep-dive-kicker">
        <Layers :size="14" />
        <span>Đào sâu khái niệm</span>
        <span v-if="parentSection" class="deep-dive-section-chip">{{ parentSection }}</span>
      </div>
    </div>

    <div v-else class="deep-dive-bottom-card">
      <p class="deep-dive-bottom-text">
        Đã hình dung rõ hơn? Quay lại đúng vị trí đang đọc để tiếp tục mạch bài chính.
      </p>
      <a class="fe-btn primary" :href="backHref">
        <ArrowLeft :size="15" />
        <span>Quay lại {{ parentTitle }}</span>
      </a>
    </div>
  </template>
</template>
