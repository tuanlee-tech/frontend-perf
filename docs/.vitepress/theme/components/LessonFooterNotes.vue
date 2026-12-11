<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { Download, CheckCircle2, Circle, NotebookPen, Flame, ArrowRight, Trophy } from 'lucide-vue-next'
import { getCourseById } from '../../data/courses'
import { useCheckpoints } from '../storage/useCheckpoints'
import LessonMiniFlashcard from './LessonMiniFlashcard.vue'

const { frontmatter } = useData()

const courseId = computed(() => String(frontmatter.value.courseId || 'beginner'))
const lessonId = computed(() =>
  typeof frontmatter.value.lessonId === 'string' ? frontmatter.value.lessonId : ''
)

const {
  stats,
  isLessonCompleted,
  toggleLessonComplete,
  getChapterProgress,
  getLessonNote,
  setLessonNote,
  exportNotesMarkdown,
} = useCheckpoints(courseId)

const done = computed(() => (lessonId.value ? isLessonCompleted(lessonId.value) : false))
const chapterProgress = computed(() => (lessonId.value ? getChapterProgress(lessonId.value) : null))

const nextTarget = computed(() => {
  if (!lessonId.value) return null
  const course = getCourseById(courseId.value)
  const all = course?.chapters.flatMap((c) => c.lessons) ?? []
  const idx = all.findIndex((l) => l.id === lessonId.value)
  if (idx === -1) return null
  const next = all[idx + 1]
  if (next) {
    return {
      label: `Sang ${next.title.split(':')[0]}`,
      sub: next.title,
      href: withBase(next.path),
    }
  }
  return {
    label: 'Vào Phòng Lab Capstone',
    sub: 'Thực hành ShopFast v1 → v2 trên DevTools',
    href: withBase(`/${courseId.value}/practice`),
  }
})

const showCelebration = ref(false)
let celebrationTimer: ReturnType<typeof setTimeout> | undefined

onBeforeUnmount(() => {
  if (celebrationTimer) clearTimeout(celebrationTimer)
})

function handleToggleComplete() {
  if (!lessonId.value) return
  const wasDone = isLessonCompleted(lessonId.value)
  toggleLessonComplete(lessonId.value)
  if (!wasDone) {
    showCelebration.value = true
    if (celebrationTimer) clearTimeout(celebrationTimer)
    celebrationTimer = setTimeout(() => {
      showCelebration.value = false
    }, 3500)
  } else {
    showCelebration.value = false
  }
}

const noteText = computed({
  get: () => (lessonId.value ? getLessonNote(lessonId.value) : ''),
  set: (val: string) => {
    if (lessonId.value) setLessonNote(lessonId.value, val)
  },
})

function downloadNotes() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const md = exportNotesMarkdown()
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `my-${courseId.value}-notes.md`
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div v-if="lessonId" class="lesson-notes-section">
    <LessonMiniFlashcard :lesson-id="lessonId" :course-id="courseId" />

    <div class="lesson-reward-card" :class="{ celebrating: showCelebration, completed: done }">
      <div class="lesson-reward-meta">
        <div class="lesson-reward-pills">
          <span v-if="chapterProgress" class="reward-pill">
            <Trophy v-if="chapterProgress.isChapterComplete" :size="14" />
            <span>
              {{ chapterProgress.chapterTitle }}: {{ chapterProgress.completed }}/{{ chapterProgress.total }} bài
            </span>
          </span>
          <span v-if="(stats.currentStreak ?? 0) > 0" class="streak-pill">
            <Flame :size="14" />
            <span>Chuỗi {{ stats.currentStreak }} ngày</span>
          </span>
          <span class="reward-pill subtle">
            Tổng tiến độ: {{ stats.completedLessons }}/{{ stats.totalLessons }} ({{ stats.lessonsPercent }}%)
          </span>
        </div>

        <p v-if="showCelebration" class="reward-celebration-msg">
          <template v-if="chapterProgress?.isChapterComplete">
            Tuyệt vời! Bạn đã chinh phục trọn vẹn {{ chapterProgress.chapterTitle }}!
          </template>
          <template v-else>
            Đã ghi nhận mốc mới: {{ stats.completedLessons }}/{{ stats.totalLessons }} bài
            <template v-if="(stats.currentStreak ?? 0) > 0"> • Chuỗi {{ stats.currentStreak }} ngày liên tiếp</template>!
          </template>
        </p>
      </div>

      <div class="lesson-reward-actions">
        <button
          type="button"
          class="fe-btn-complete"
          :class="{ done }"
          @click="handleToggleComplete"
        >
          <CheckCircle2 v-if="done" :size="16" />
          <Circle v-else :size="16" />
          <span>{{ done ? 'Đã hoàn thành bài này' : 'Đánh dấu hoàn thành bài' }}</span>
        </button>
        <a v-if="nextTarget" class="fe-btn primary" :href="nextTarget.href" :title="nextTarget.sub">
          <span>{{ nextTarget.label }}</span>
          <ArrowRight :size="15" />
        </a>
      </div>
    </div>

    <div class="lesson-notes-card">
      <div class="lesson-notes-head">
        <span class="lesson-notes-title">
          <NotebookPen :size="16" />
          <span>Ghi chú cá nhân cho bài này (tự động lưu vào Checkpoint)</span>
        </span>
        <div class="lesson-notes-actions">
          <button type="button" class="fe-btn sm" @click="downloadNotes">
            <Download :size="14" />
            <span>Xuất ghi chú (.md)</span>
          </button>
        </div>
      </div>

      <textarea
        v-model="noteText"
        class="lesson-note-input"
        placeholder="Ghi lại ý chính, câu hỏi hoặc cách áp dụng vào dự án của bạn..."
      ></textarea>
    </div>
  </div>
</template>
