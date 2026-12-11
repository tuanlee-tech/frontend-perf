<script setup lang="ts">
import { computed, ref } from 'vue'
import { RotateCcw, Award, CheckCircle2, XCircle } from 'lucide-vue-next'
import { BEGINNER_QUIZZES } from '../../data/beginner/quizzes'
import { useCheckpoints } from '../storage/useCheckpoints'

const props = withDefaults(
  defineProps<{
    courseId?: string
    quizId?: string
  }>(),
  {
    courseId: 'beginner',
    quizId: 'main-quiz',
  }
)

const { getQuizState, saveQuizAnswer, resetQuiz } = useCheckpoints(props.courseId)

const activeFilter = ref('Tất cả')
const categories = computed(() => ['Tất cả', ...new Set(BEGINNER_QUIZZES.map((x) => x.ch))])

const quizState = computed(() => getQuizState(props.quizId))
const answers = computed(() => quizState.value.answers)

const currentScore = computed(() =>
  BEGINNER_QUIZZES.reduce((acc, q) => acc + (answers.value[q.id] === q.ans ? 1 : 0), 0)
)

const answeredCount = computed(() => Object.keys(answers.value).length)

const visibleQuestions = computed(() =>
  BEGINNER_QUIZZES.map((q, idx) => ({ ...q, order: idx + 1 })).filter(
    (q) => activeFilter.value === 'Tất cả' || q.ch === activeFilter.value
  )
)

function selectOption(questionId: string, optionIdx: number) {
  if (answers.value[questionId] !== undefined) return
  const q = BEGINNER_QUIZZES.find((item) => item.id === questionId)
  if (!q) return
  const projectedScore =
    BEGINNER_QUIZZES.reduce(
      (acc, item) => acc + ((item.id === questionId ? optionIdx : answers.value[item.id]) === item.ans ? 1 : 0),
      0
    )
  saveQuizAnswer(props.quizId, questionId, optionIdx, BEGINNER_QUIZZES.length, projectedScore)
}
</script>

<template>
  <div class="study-wrap">
    <div class="quiz-topbar">
      <div class="quiz-stats">
        <span class="quiz-score-pill">
          <Award :size="16" />
          <span>Điểm hiện tại: <strong>{{ currentScore }} / {{ BEGINNER_QUIZZES.length }}</strong></span>
        </span>
        <span class="quiz-meta-pill">Đã trả lời: {{ answeredCount }} / {{ BEGINNER_QUIZZES.length }}</span>
        <span v-if="quizState.bestScore > 0" class="quiz-meta-pill">
          Kỷ lục: <strong>{{ quizState.bestScore }} / {{ BEGINNER_QUIZZES.length }}</strong>
        </span>
      </div>
      <button type="button" class="fe-btn" @click="resetQuiz(quizId)">
        <RotateCcw :size="15" />
        <span>Làm lại</span>
      </button>
    </div>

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

    <div class="quiz-list">
      <div v-for="q in visibleQuestions" :key="q.id" class="quiz-card">
        <div class="quiz-q">
          <span class="fe-badge">{{ q.ch }}</span>
          <span>Câu {{ q.order }}: {{ q.q }}</span>
        </div>

        <div class="quiz-opts">
          <button
            v-for="(opt, oi) in q.opts"
            :key="oi"
            type="button"
            class="quiz-opt"
            :class="{
              correct: answers[q.id] !== undefined && oi === q.ans,
              wrong: answers[q.id] !== undefined && oi === answers[q.id] && oi !== q.ans,
            }"
            :disabled="answers[q.id] !== undefined"
            @click="selectOption(q.id, oi)"
          >
            <span class="quiz-opt-letter">{{ String.fromCharCode(65 + oi) }}.</span>
            <span class="quiz-opt-text">{{ opt }}</span>
            <CheckCircle2
              v-if="answers[q.id] !== undefined && oi === q.ans"
              :size="16"
              class="quiz-opt-icon"
            />
            <XCircle
              v-else-if="answers[q.id] !== undefined && oi === answers[q.id] && oi !== q.ans"
              :size="16"
              class="quiz-opt-icon"
            />
          </button>
        </div>

        <div v-if="answers[q.id] !== undefined" class="quiz-exp">
          <strong>Giải thích:</strong> {{ q.exp }}
        </div>
      </div>
    </div>
  </div>
</template>
