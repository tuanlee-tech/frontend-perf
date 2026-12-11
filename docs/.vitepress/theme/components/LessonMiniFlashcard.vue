<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Layers, RotateCw, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { withBase } from 'vitepress'
import { getFlashcardsForLesson } from '../../data/beginner/flashcards'
import { useCheckpoints } from '../storage/useCheckpoints'

const props = withDefaults(
  defineProps<{
    lessonId: string
    courseId?: string
  }>(),
  { courseId: 'beginner' }
)

const { isFlashcardMastered, recordFlashcardReview, toggleFlashcardMastered } = useCheckpoints(
  () => props.courseId
)

const cards = computed(() => getFlashcardsForLesson(props.lessonId))
const cardIndex = ref(0)
const flipped = ref(false)

watch(
  () => props.lessonId,
  () => {
    cardIndex.value = 0
    flipped.value = false
  }
)

const currentCard = computed(() => cards.value[cardIndex.value] ?? cards.value[0])
const mastered = computed(() => (currentCard.value ? isFlashcardMastered(currentCard.value.id) : false))

function flipCard() {
  flipped.value = !flipped.value
  if (flipped.value && currentCard.value) {
    recordFlashcardReview(currentCard.value.id)
  }
}

function stepCard(delta: number) {
  const len = cards.value.length
  if (len <= 1) return
  cardIndex.value = (cardIndex.value + delta + len) % len
  flipped.value = false
}
</script>

<template>
  <section v-if="currentCard" class="mini-fc-card">
    <div class="mini-fc-head">
      <div class="mini-fc-title">
        <Layers :size="15" />
        <span>Flashcard chốt bài</span>
        <span v-if="cards.length > 1" class="mini-fc-counter">
          Thẻ {{ cardIndex + 1 }}/{{ cards.length }}
        </span>
      </div>
      <div class="mini-fc-head-right">
        <button
          v-if="cards.length > 1"
          type="button"
          class="mini-fc-nav"
          aria-label="Thẻ trước"
          @click="stepCard(-1)"
        >
          <ChevronLeft :size="15" />
        </button>
        <button
          v-if="cards.length > 1"
          type="button"
          class="mini-fc-nav"
          aria-label="Thẻ sau"
          @click="stepCard(1)"
        >
          <ChevronRight :size="15" />
        </button>
        <a class="mini-fc-all-link" :href="withBase(`/${courseId}/flashcards`)">Xem cả bộ →</a>
      </div>
    </div>

    <button type="button" class="mini-fc-stage" :class="{ flipped }" @click="flipCard">
      <span class="mini-fc-side-tag">{{ flipped ? 'ĐÁP ÁN CỐT LÕI' : 'CÂU HỎI TỰ KIỂM TRA' }}</span>
      <span :class="flipped ? 'mini-fc-a' : 'mini-fc-q'">
        {{ flipped ? currentCard.a : currentCard.q }}
      </span>
      <span class="mini-fc-hint">
        <RotateCw :size="13" />
        <span>{{ flipped ? 'Chạm để quay lại câu hỏi' : 'Chạm để lật xem đáp án' }}</span>
      </span>
    </button>

    <div class="mini-fc-actions">
      <button
        type="button"
        class="fe-btn-complete sm"
        :class="{ done: mastered }"
        @click="toggleFlashcardMastered(currentCard.id)"
      >
        <CheckCircle2 :size="15" />
        <span>{{ mastered ? 'Đã nhớ thẻ này (đã đồng bộ)' : 'Đánh dấu đã nhớ thẻ này' }}</span>
      </button>
    </div>
  </section>
</template>
