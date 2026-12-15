<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCw, Layers } from 'lucide-vue-next'
import { BEGINNER_FLASHCARDS, formatFlashcardAnswer } from '../../data/beginner/flashcards'
import { useCheckpoints } from '../storage/useCheckpoints'

const props = withDefaults(
  defineProps<{
    courseId?: string
  }>(),
  { courseId: 'beginner' }
)

const {
  isFlashcardMastered,
  getFlashcardReviewCount,
  recordFlashcardReview,
  toggleFlashcardMastered,
} = useCheckpoints(props.courseId)

const activeFilter = ref('Tất cả')
const index = ref(0)
const flipped = ref(false)

const categories = computed(() => ['Tất cả', ...new Set(BEGINNER_FLASHCARDS.map((x) => x.ch))])
const filteredList = computed(() =>
  activeFilter.value === 'Tất cả'
    ? BEGINNER_FLASHCARDS
    : BEGINNER_FLASHCARDS.filter((x) => x.ch === activeFilter.value)
)

watch(activeFilter, () => {
  index.value = 0
  flipped.value = false
})

const currentCard = computed(() => filteredList.value[index.value] ?? filteredList.value[0])
const masteredTotal = computed(
  () => BEGINNER_FLASHCARDS.filter((c) => isFlashcardMastered(c.id)).length
)

function flipCard() {
  flipped.value = !flipped.value
  if (flipped.value && currentCard.value) {
    recordFlashcardReview(currentCard.value.id)
  }
}

function prevCard() {
  const len = filteredList.value.length
  if (!len) return
  index.value = (index.value - 1 + len) % len
  flipped.value = false
}

function nextCard() {
  const len = filteredList.value.length
  if (!len) return
  index.value = (index.value + 1) % len
  flipped.value = false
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

    <div v-if="currentCard" class="fc-wrap">
      <div class="fc-meta">
        <span><Layers :size="15" /> Thẻ {{ index + 1 }} / {{ filteredList.length }}</span>
        <span>
          Đã thuộc: <strong>{{ masteredTotal }} / {{ BEGINNER_FLASHCARDS.length }}</strong>
          <template v-if="getFlashcardReviewCount(currentCard.id) > 0">
            · Đã ôn {{ getFlashcardReviewCount(currentCard.id) }} lần
          </template>
        </span>
      </div>

      <button type="button" class="fc-stage" :class="{ flipped }" @click="flipCard">
        <span class="fe-badge">{{ currentCard.ch }} • {{ flipped ? 'ĐÁP ÁN' : 'CÂU HỎI' }}</span>
        <span :class="flipped ? 'fc-answer' : 'fc-question'">
          {{ flipped ? formatFlashcardAnswer(currentCard.a) : currentCard.q }}
        </span>
        <span class="fc-hint">
          <RotateCw :size="14" />
          <span>Bấm vào thẻ để {{ flipped ? 'quay lại câu hỏi' : 'xem đáp án' }}</span>
        </span>
      </button>

      <div class="fc-controls">
        <button type="button" class="fe-btn" @click="prevCard">
          <ArrowLeft :size="16" />
          <span>Thẻ trước</span>
        </button>
        <button
          type="button"
          class="fe-btn-complete"
          :class="{ done: isFlashcardMastered(currentCard.id) }"
          @click="toggleFlashcardMastered(currentCard.id)"
        >
          <CheckCircle2 :size="16" />
          <span>{{ isFlashcardMastered(currentCard.id) ? 'Đã thuộc thẻ này' : 'Đánh dấu đã thuộc' }}</span>
        </button>
        <button type="button" class="fe-btn primary" @click="nextCard">
          <span>Thẻ tiếp</span>
          <ArrowRight :size="16" />
        </button>
      </div>
    </div>
  </div>
</template>
