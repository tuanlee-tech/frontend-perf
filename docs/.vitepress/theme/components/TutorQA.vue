<script setup lang="ts">
import { computed, ref } from 'vue'
import { MessageCircleQuestion, ChevronDown } from 'lucide-vue-next'
import { BEGINNER_TUTOR_QA } from '../../data/beginner/tutor-qa'

defineProps<{
  courseId?: string
}>()

const activeFilter = ref('Tất cả')
const openIds = ref<Record<string, boolean>>({ [BEGINNER_TUTOR_QA[0]?.id ?? 'qa-01']: true })

const categories = computed(() => ['Tất cả', ...new Set(BEGINNER_TUTOR_QA.map((x) => x.ch))])
const filteredItems = computed(() =>
  activeFilter.value === 'Tất cả'
    ? BEGINNER_TUTOR_QA
    : BEGINNER_TUTOR_QA.filter((x) => x.ch === activeFilter.value)
)

function toggle(id: string) {
  openIds.value[id] = !openIds.value[id]
}
</script>

<template>
  <div class="study-wrap">
    <div class="filter-row">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        class="fe-chip"
        :class="{ active: cat === activeFilter }"
        @click="activeFilter = cat"
      >
        {{ cat }}
      </button>
    </div>

    <div class="qa-stack">
      <div
        v-for="item in filteredItems"
        :key="item.id"
        class="qa-card"
        :class="{ open: !!openIds[item.id] }"
      >
        <button type="button" class="qa-trigger" @click="toggle(item.id)">
          <span class="qa-trigger-main">
            <MessageCircleQuestion :size="17" class="qa-icon" />
            <span class="fe-badge">{{ item.ch }}</span>
            <span class="qa-q">{{ item.q }}</span>
          </span>
          <ChevronDown :size="18" class="qa-chev" />
        </button>
        <div v-if="openIds[item.id]" class="qa-body" v-html="item.a"></div>
      </div>
    </div>
  </div>
</template>
