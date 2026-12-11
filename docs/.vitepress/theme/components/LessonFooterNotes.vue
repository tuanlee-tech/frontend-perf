<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { Download, CheckCircle2, Circle, NotebookPen } from 'lucide-vue-next'
import { useCheckpoints } from '../storage/useCheckpoints'

const { frontmatter } = useData()

const courseId = computed(() => String(frontmatter.value.courseId || 'beginner'))
const lessonId = computed(() =>
  typeof frontmatter.value.lessonId === 'string' ? frontmatter.value.lessonId : ''
)

const { isLessonCompleted, toggleLessonComplete, getLessonNote, setLessonNote, exportNotesMarkdown } =
  useCheckpoints(courseId)

const done = computed(() => (lessonId.value ? isLessonCompleted(lessonId.value) : false))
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
    <div class="lesson-notes-card">
      <div class="lesson-notes-head">
        <span class="lesson-notes-title">
          <NotebookPen :size="16" />
          <span>Ghi chú cá nhân cho bài này (tự động lưu vào Checkpoint)</span>
        </span>
        <div class="lesson-notes-actions">
          <button
            type="button"
            class="fe-btn-complete sm"
            :class="{ done }"
            @click="toggleLessonComplete(lessonId)"
          >
            <CheckCircle2 v-if="done" :size="15" />
            <Circle v-else :size="15" />
            <span>{{ done ? 'Đã hoàn thành' : 'Hoàn thành bài' }}</span>
          </button>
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
