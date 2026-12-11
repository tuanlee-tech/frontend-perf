<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vitepress'
import { Flame } from 'lucide-vue-next'
import { getCourseById } from '../../data/courses'
import { useCheckpoints } from '../storage/useCheckpoints'

const route = useRoute()

const activeCourseId = computed(() => {
  if (route.path.includes('/advanced')) return 'advanced'
  if (route.path.includes('/beginner')) return 'beginner'
  return ''
})

const courseMeta = computed(() => (activeCourseId.value ? getCourseById(activeCourseId.value) : undefined))
const { stats } = useCheckpoints(() => activeCourseId.value || 'beginner')
</script>

<template>
  <div v-if="activeCourseId && courseMeta" class="sidebar-progress-box">
    <div class="sidebar-progress-label">
      <span>Tiến độ {{ courseMeta.id === 'beginner' ? 'Beginner' : courseMeta.title }}</span>
      <strong>{{ stats.completedLessons }}/{{ stats.totalLessons }} ({{ stats.lessonsPercent }}%)</strong>
    </div>
    <div class="sidebar-progress-track">
      <div class="sidebar-progress-fill" :style="{ width: stats.lessonsPercent + '%' }"></div>
    </div>
    <div v-if="(stats.currentStreak ?? 0) > 0" class="sidebar-streak-row">
      <span class="streak-pill compact">
        <Flame :size="12" />
        <span>Chuỗi {{ stats.currentStreak }} ngày</span>
      </span>
      <span v-if="(stats.quickChecksSolved ?? 0) > 0" class="sidebar-qc-count">
        QuickCheck: {{ stats.quickChecksSolved }}/{{ stats.totalLessons }}
      </span>
    </div>
  </div>
</template>
