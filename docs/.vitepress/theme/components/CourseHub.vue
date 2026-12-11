<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { Play, Sparkles, CheckCircle2, Layers, Award, Database } from 'lucide-vue-next'
import { COURSES, BEGINNER_ALL_LESSONS } from '../../data/courses'
import { useCheckpoints } from '../storage/useCheckpoints'

const { site } = useData()
const { stats } = useCheckpoints('beginner')

const resumeHref = computed(() => {
  const fallback = BEGINNER_ALL_LESSONS[0]?.path ?? '/beginner/ch0/01-tong-quan-va-tu-duy-hieu-suat'
  const raw = stats.value.lastVisitedPath || fallback
  const base = site.value.base || '/'
  if (base !== '/' && raw.startsWith(base)) {
    return raw
  }
  return withBase(raw)
})

const resumeLessonTitle = computed(() => {
  const lid = stats.value.lastVisitedLessonId
  if (!lid) return ''
  return BEGINNER_ALL_LESSONS.find((l) => l.id === lid)?.title ?? ''
})
</script>

<template>
  <section class="hub-section">
    <div class="hub-head">
      <div>
        <h2>Lộ trình các khóa học</h2>
        <p>Chọn khóa học để bắt đầu hoặc tiếp tục từ Checkpoint gần nhất của bạn.</p>
      </div>
      <a class="fe-btn" :href="withBase('/checkpoints')">
        <Database :size="15" />
        <span>Sao lưu Checkpoint</span>
      </a>
    </div>

    <div class="hub-grid">
      <div
        v-for="course in COURSES"
        :key="course.id"
        class="hub-card"
        :class="{ 'coming-soon': course.status === 'coming-soon' }"
      >
        <div class="hub-card-top">
          <span class="fe-badge" :class="course.status === 'active' ? 'active' : 'muted'">
            {{ course.level }}
          </span>
          <span v-if="course.status === 'active'" class="hub-pct">
            {{ stats.lessonsPercent }}% hoàn thành
          </span>
          <span v-else class="hub-soon-tag">
            <Sparkles :size="13" />
            <span>Đang biên soạn</span>
          </span>
        </div>

        <h3>{{ course.title }}</h3>
        <p class="hub-sub">{{ course.subtitle }}</p>

        <ul class="hub-highlights">
          <li v-for="h in course.highlights" :key="h">{{ h }}</li>
        </ul>

        <template v-if="course.status === 'active'">
          <div class="hub-progress-wrap">
            <div class="hub-progress-track">
              <div class="hub-progress-fill" :style="{ width: stats.lessonsPercent + '%' }"></div>
            </div>
            <div class="hub-mini-stats">
              <span><CheckCircle2 :size="14" /> {{ stats.completedLessons }}/{{ stats.totalLessons }} bài</span>
              <span><Layers :size="14" /> {{ stats.masteredFlashcards }}/{{ stats.totalFlashcards }} thẻ</span>
              <span><Award :size="14" /> Quiz: {{ stats.bestQuizScore }}/{{ stats.totalQuizzes }}</span>
            </div>
          </div>

          <div v-if="resumeLessonTitle" class="hub-resume-note">
            Đang học dở: <strong>{{ resumeLessonTitle }}</strong>
          </div>

          <div class="hub-actions">
            <a class="fe-btn primary" :href="resumeHref">
              <Play :size="15" />
              <span>{{ stats.lastVisitedLessonId ? 'Tiếp tục học' : 'Bắt đầu học ngay' }}</span>
            </a>
            <a class="fe-btn" :href="withBase('/beginner/')">Xem lộ trình</a>
          </div>
        </template>

        <template v-else>
          <div class="hub-coming-box">
            Kiến trúc Checkpoint v2 (<code>courses.advanced</code>) đã sẵn sàng để bạn học nối tiếp ngay khi khóa nâng cao phát hành.
          </div>
        </template>
      </div>
    </div>
  </section>
</template>
