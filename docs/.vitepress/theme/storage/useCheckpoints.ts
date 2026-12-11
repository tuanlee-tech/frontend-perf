import { computed, onMounted, toValue, type MaybeRefOrGetter } from 'vue'
import { checkpointManager } from './checkpointStore'
import type { CourseProgressStats } from './types'
import { getCourseById } from '../../data/courses'

function nowIso(): string {
  return new Date().toISOString()
}

export function useCheckpoints(courseIdInput: MaybeRefOrGetter<string> = 'beginner') {
  onMounted(() => {
    checkpointManager.init()
  })

  const store = checkpointManager.state
  const activeCourseId = computed(() => toValue(courseIdInput) || 'beginner')

  const course = computed(() => {
    const cid = activeCourseId.value
    return store.value.courses[cid] ?? {
      courseId: cid,
      lessons: {},
      quizzes: {},
      flashcards: {},
      labs: {},
      meta: {},
    }
  })

  function isLessonCompleted(lessonId: string): boolean {
    return !!course.value.lessons[lessonId]?.completed
  }

  function toggleLessonComplete(lessonId: string) {
    const c = checkpointManager.ensureCourse(activeCourseId.value)
    const prev = c.lessons[lessonId] ?? { completed: false }
    const nextCompleted = !prev.completed
    const ts = nowIso()
    c.lessons[lessonId] = {
      ...prev,
      completed: nextCompleted,
      completedAt: nextCompleted ? ts : undefined,
      updatedAt: ts,
    }
    checkpointManager.persist()
  }

  function getLessonNote(lessonId: string): string {
    return course.value.lessons[lessonId]?.note ?? ''
  }

  function setLessonNote(lessonId: string, note: string) {
    const c = checkpointManager.ensureCourse(activeCourseId.value)
    const prev = c.lessons[lessonId] ?? { completed: false }
    c.lessons[lessonId] = {
      ...prev,
      note,
      updatedAt: nowIso(),
    }
    checkpointManager.persist()
  }

  function markLessonVisited(lessonId: string, path: string) {
    const cid = activeCourseId.value
    const c = checkpointManager.ensureCourse(cid)
    c.lastVisitedLessonId = lessonId
    c.lastVisitedPath = path
    c.lastVisitedAt = nowIso()
    store.value.activeCourseId = cid
    checkpointManager.persist()
  }

  function isFlashcardMastered(cardId: string): boolean {
    return !!course.value.flashcards[cardId]?.mastered
  }

  function getFlashcardReviewCount(cardId: string): number {
    return course.value.flashcards[cardId]?.reviewCount ?? 0
  }

  function recordFlashcardReview(cardId: string) {
    const c = checkpointManager.ensureCourse(activeCourseId.value)
    const prev = c.flashcards[cardId] ?? { mastered: false, reviewCount: 0 }
    c.flashcards[cardId] = {
      ...prev,
      reviewCount: prev.reviewCount + 1,
      lastReviewedAt: nowIso(),
    }
    checkpointManager.persist()
  }

  function toggleFlashcardMastered(cardId: string) {
    const c = checkpointManager.ensureCourse(activeCourseId.value)
    const prev = c.flashcards[cardId] ?? { mastered: false, reviewCount: 0 }
    c.flashcards[cardId] = {
      mastered: !prev.mastered,
      reviewCount: Math.max(1, prev.reviewCount + (prev.mastered ? 0 : 1)),
      lastReviewedAt: nowIso(),
    }
    checkpointManager.persist()
  }

  function getQuizState(quizId = 'main-quiz') {
    return course.value.quizzes[quizId] ?? {
      answers: {},
      bestScore: 0,
      total: 0,
      attempts: 0,
    }
  }

  function saveQuizAnswer(
    quizId: string,
    questionId: string,
    optionIndex: number,
    totalQuestions: number,
    currentScore: number
  ) {
    const c = checkpointManager.ensureCourse(activeCourseId.value)
    const prev = c.quizzes[quizId] ?? {
      answers: {},
      bestScore: 0,
      total: totalQuestions,
      attempts: 0,
    }
    const isNewAnswer = prev.answers[questionId] === undefined
    const nextAnswers = { ...prev.answers, [questionId]: optionIndex }
    const answeredCount = Object.keys(nextAnswers).length
    c.quizzes[quizId] = {
      answers: nextAnswers,
      total: totalQuestions,
      bestScore: Math.max(prev.bestScore, currentScore),
      attempts:
        isNewAnswer && answeredCount === totalQuestions ? prev.attempts + 1 : Math.max(prev.attempts, 1),
      lastAttemptAt: nowIso(),
    }
    checkpointManager.persist()
  }

  function resetQuiz(quizId = 'main-quiz') {
    const c = checkpointManager.ensureCourse(activeCourseId.value)
    const prev = c.quizzes[quizId]
    c.quizzes[quizId] = {
      answers: {},
      bestScore: prev?.bestScore ?? 0,
      total: prev?.total ?? 0,
      attempts: prev?.attempts ?? 0,
      lastAttemptAt: prev?.lastAttemptAt,
    }
    checkpointManager.persist()
  }

  function isLabItemChecked(labId: string, itemId: string): boolean {
    return !!course.value.labs[labId]?.checklist[itemId]
  }

  function toggleLabItem(labId: string, itemId: string, totalItems: number) {
    const c = checkpointManager.ensureCourse(activeCourseId.value)
    const prev = c.labs[labId] ?? { completed: false, checklist: {} }
    const nextChecklist = {
      ...prev.checklist,
      [itemId]: !prev.checklist[itemId],
    }
    const doneCount = Object.values(nextChecklist).filter(Boolean).length
    const allDone = totalItems > 0 && doneCount >= totalItems
    c.labs[labId] = {
      checklist: nextChecklist,
      completed: allDone,
      completedAt: allDone ? nowIso() : undefined,
    }
    checkpointManager.persist()
  }

  function exportNotesMarkdown(): string {
    const cid = activeCourseId.value
    const meta = getCourseById(cid)
    const title = meta?.title ?? cid.toUpperCase()
    const lines: string[] = [`# GHI CHÚ HỌC TẬP — ${title.toUpperCase()}`, '']
    const lessonsList = meta?.chapters.flatMap((ch) => ch.lessons) ?? []

    if (lessonsList.length) {
      for (const l of lessonsList) {
        const note = course.value.lessons[l.id]?.note?.trim()
        if (note) {
          lines.push(`## ${l.title}`, note, '')
        }
      }
    } else {
      for (const [lid, data] of Object.entries(course.value.lessons)) {
        if (data.note?.trim()) {
          lines.push(`## ${lid}`, data.note.trim(), '')
        }
      }
    }
    return lines.join('\n')
  }

  const stats = computed<CourseProgressStats>(() => {
    const meta = getCourseById(activeCourseId.value)
    const totalLessons = meta?.totalLessons ?? 0
    const totalFlashcards = meta?.totalFlashcards ?? 0
    const totalQuizzes = meta?.totalQuizzes ?? 0

    const completedLessons = meta
      ? meta.chapters.flatMap((c) => c.lessons).filter((l) => course.value.lessons[l.id]?.completed).length
      : Object.values(course.value.lessons).filter((l) => l.completed).length

    const masteredFlashcards = Object.values(course.value.flashcards).filter((f) => f.mastered).length
    const bestQuizScore = Object.values(course.value.quizzes).reduce(
      (max, q) => Math.max(max, q.bestScore),
      0
    )
    const notesCount = Object.values(course.value.lessons).filter((l) => l.note && l.note.trim()).length

    return {
      completedLessons,
      totalLessons,
      lessonsPercent: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
      masteredFlashcards,
      totalFlashcards,
      bestQuizScore,
      totalQuizzes,
      notesCount,
      lastVisitedLessonId: course.value.lastVisitedLessonId,
      lastVisitedPath: course.value.lastVisitedPath,
    }
  })

  return {
    store,
    course,
    stats,
    isLessonCompleted,
    toggleLessonComplete,
    getLessonNote,
    setLessonNote,
    markLessonVisited,
    isFlashcardMastered,
    getFlashcardReviewCount,
    recordFlashcardReview,
    toggleFlashcardMastered,
    getQuizState,
    saveQuizAnswer,
    resetQuiz,
    isLabItemChecked,
    toggleLabItem,
    exportNotesMarkdown,
    exportBackup: () => checkpointManager.exportBackup(),
    importBackup: (json: string, mode?: 'merge' | 'replace') => checkpointManager.importBackup(json, mode),
    resetCourse: () => checkpointManager.resetCourse(activeCourseId.value),
    resetAll: () => checkpointManager.resetAll(),
  }
}
