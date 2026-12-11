<script setup lang="ts">
import { computed } from 'vue'
import { CheckSquare, Square, ClipboardCheck } from 'lucide-vue-next'
import { CAPSTONE_SHOPFAST_CHECKLIST } from '../../data/beginner/labs'
import { useCheckpoints } from '../storage/useCheckpoints'

const props = withDefaults(
  defineProps<{
    courseId?: string
    labId?: string
  }>(),
  {
    courseId: 'beginner',
    labId: 'capstone-shopfast',
  }
)

const { isLabItemChecked, toggleLabItem } = useCheckpoints(props.courseId)

const completedCount = computed(
  () => CAPSTONE_SHOPFAST_CHECKLIST.filter((item) => isLabItemChecked(props.labId, item.id)).length
)
</script>

<template>
  <div class="lab-checklist-box">
    <div class="lab-checklist-head">
      <div class="lab-checklist-title">
        <ClipboardCheck :size="18" />
        <span>Checklist Thực Hành DevTools (Lưu vào Checkpoint)</span>
      </div>
      <span class="lab-checklist-count">{{ completedCount }} / {{ CAPSTONE_SHOPFAST_CHECKLIST.length }} bước</span>
    </div>

    <div class="lab-checklist-items">
      <button
        v-for="item in CAPSTONE_SHOPFAST_CHECKLIST"
        :key="item.id"
        type="button"
        class="lab-check-row"
        :class="{ checked: isLabItemChecked(props.labId, item.id) }"
        @click="toggleLabItem(props.labId, item.id, CAPSTONE_SHOPFAST_CHECKLIST.length)"
      >
        <span class="lab-check-icon">
          <CheckSquare v-if="isLabItemChecked(props.labId, item.id)" :size="18" />
          <Square v-else :size="18" />
        </span>
        <span class="lab-check-body">
          <span class="lab-check-phase">{{ item.phase }}</span>
          <strong>{{ item.title }}</strong>
          <span class="lab-check-detail">{{ item.detail }}</span>
        </span>
      </button>
    </div>
  </div>
</template>
