<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { MessageSquareQuote, CheckCircle2, XCircle, RotateCcw } from 'lucide-vue-next'
import { BEGINNER_QUICK_CHECKS } from '../../data/beginner/quick-checks'
import { useCheckpoints } from '../storage/useCheckpoints'

const props = withDefaults(
  defineProps<{
    id: string
    courseId?: string
  }>(),
  { courseId: 'beginner' }
)

const { getQuickCheckState, saveQuickCheckAnswer } = useCheckpoints(() => props.courseId)

const item = computed(() => BEGINNER_QUICK_CHECKS[props.id])
const stored = computed(() => getQuickCheckState(props.id))

const localSelected = ref<number | null>(null)

watch(
  () => [props.id, stored.value.answer] as const,
  ([, savedIdx]) => {
    if (typeof savedIdx === 'number') {
      localSelected.value = savedIdx
    } else {
      localSelected.value = null
    }
  },
  { immediate: true }
)

const selectedIndex = computed(() =>
  localSelected.value !== null ? localSelected.value : stored.value.answer ?? null
)
const isAnswered = computed(() => selectedIndex.value !== null && item.value !== undefined)
const isCorrect = computed(
  () => isAnswered.value && item.value !== undefined && selectedIndex.value === item.value.answer
)

const labels = ['A', 'B', 'C'] as const

function choose(idx: number) {
  if (!item.value) return
  localSelected.value = idx
  saveQuickCheckAnswer(props.id, idx, idx === item.value.answer)
}

function resetChoice() {
  localSelected.value = null
}
</script>

<template>
  <section v-if="item" class="qc-card" :class="{ solved: isCorrect, wrong: isAnswered && !isCorrect }">
    <div class="qc-head">
      <div class="qc-kicker">
        <MessageSquareQuote :size="15" />
        <span>{{ item.promptLabel }}</span>
      </div>
      <span v-if="isAnswered" class="qc-status" :class="{ ok: isCorrect, err: !isCorrect }">
        <CheckCircle2 v-if="isCorrect" :size="14" />
        <XCircle v-else :size="14" />
        <span>{{ isCorrect ? 'Đúng rồi' : 'Chưa chính xác' }}</span>
      </span>
    </div>

    <p class="qc-question">{{ item.question }}</p>

    <div class="qc-options">
      <button
        v-for="(opt, idx) in item.options"
        :key="idx"
        type="button"
        class="qc-opt"
        :class="{
          chosen: selectedIndex === idx,
          correct: isAnswered && idx === item.answer,
          incorrect: isAnswered && selectedIndex === idx && idx !== item.answer,
        }"
        @click="choose(idx)"
      >
        <span class="qc-opt-letter">{{ labels[idx] }}</span>
        <span class="qc-opt-text">{{ opt }}</span>
      </button>
    </div>

    <div v-if="isAnswered" class="qc-feedback" :class="{ ok: isCorrect, err: !isCorrect }">
      <div class="qc-feedback-head">
        <strong>{{ isCorrect ? 'Chính xác.' : 'Thử nhìn lại một chút:' }}</strong>
        <button v-if="!isCorrect" type="button" class="qc-retry-btn" @click="resetChoice">
          <RotateCcw :size="13" />
          <span>Chọn lại</span>
        </button>
      </div>
      <p>{{ item.explanation }}</p>
    </div>
  </section>
</template>
