<script setup lang="ts">
import { computed, watch } from 'vue'
import { useData, useRoute } from 'vitepress'
import { CheckCircle2, Circle, BookOpen, Flame } from 'lucide-vue-next'
import { getCourseById } from '../../data/courses'
import { useCheckpoints } from '../storage/useCheckpoints'

const { frontmatter, site } = useData()
const route = useRoute()

const courseId = computed(() => String(frontmatter.value.courseId || 'beginner'))
const lessonId = computed(() =>
  typeof frontmatter.value.lessonId === 'string' ? frontmatter.value.lessonId : ''
)
const chapterTitle = computed(() =>
  typeof frontmatter.value.chapterTitle === 'string' ? frontmatter.value.chapterTitle : ''
)

const { stats, isLessonCompleted, toggleLessonComplete, markLessonVisited } = useCheckpoints(courseId)

function normalizeLessonPath(lid: string, rawPath: string): string {
  const course = getCourseById(courseId.value)
  const canonical = course?.chapters.flatMap((c) => c.lessons).find((l) => l.id === lid)?.path
  if (canonical) return canonical
  const base = site.value.base || '/'
  if (base !== '/' && rawPath.startsWith(base)) {
    return '/' + rawPath.slice(base.length).replace(/^\/+/, '')
  }
  return rawPath
}

watch(
  () => [lessonId.value, route.path] as const,
  ([lid, path]) => {
    if (lid && typeof window !== 'undefined') {
      markLessonVisited(lid, normalizeLessonPath(lid, path))
    }
  },
  { immediate: true }
)

const done = computed(() => (lessonId.value ? isLessonCompleted(lessonId.value) : false))
</script>

<template>
  <div v-if="lessonId" class="lesson-top-bar">
    <div class="lesson-kicker-group">
      <div class="lesson-kicker">
        <BookOpen :size="15" />
        <span>{{ chapterTitle }}</span>
      </div>
      <span v-if="(stats.currentStreak ?? 0) > 0" class="streak-pill compact">
        <Flame :size="13" />
        <span>{{ stats.currentStreak }} ngày</span>
      </span>
    </div>
    <button
      type="button"
      class="fe-btn-complete"
      :class="{ done }"
      @click="toggleLessonComplete(lessonId)"
    >
      <CheckCircle2 v-if="done" :size="16" />
      <Circle v-else :size="16" />
      <span>{{ done ? 'Đã hoàn thành bài này' : 'Đánh dấu hoàn thành' }}</span>
    </button>
  </div>
</template>
