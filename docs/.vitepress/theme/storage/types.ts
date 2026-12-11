export interface LessonCheckpoint {
  completed: boolean
  completedAt?: string
  note?: string
  updatedAt?: string
  custom?: Record<string, unknown>
}

export interface QuizCheckpoint {
  answers: Record<string, number>
  bestScore: number
  total: number
  attempts: number
  lastAttemptAt?: string
}

export interface FlashcardCheckpoint {
  mastered: boolean
  reviewCount: number
  lastReviewedAt?: string
}

export interface LabCheckpoint {
  completed: boolean
  checklist: Record<string, boolean>
  completedAt?: string
}

export interface CourseCheckpoint {
  courseId: string
  lastVisitedLessonId?: string
  lastVisitedPath?: string
  lastVisitedAt?: string
  lessons: Record<string, LessonCheckpoint>
  quizzes: Record<string, QuizCheckpoint>
  flashcards: Record<string, FlashcardCheckpoint>
  labs: Record<string, LabCheckpoint>
  meta?: Record<string, unknown>
}

export interface CheckpointStoreV2 {
  schemaVersion: 2
  updatedAt: string
  activeCourseId: string
  preferences: Record<string, unknown>
  courses: Record<string, CourseCheckpoint>
}

export interface CheckpointBackupEnvelope {
  app: 'frontend-perf'
  schemaVersion: 2
  exportedAt: string
  store: CheckpointStoreV2
}

export interface StorageAdapter {
  read(key: string): string | null
  write(key: string, value: string): void
  remove(key: string): void
}

export interface CourseProgressStats {
  completedLessons: number
  totalLessons: number
  lessonsPercent: number
  masteredFlashcards: number
  totalFlashcards: number
  bestQuizScore: number
  totalQuizzes: number
  notesCount: number
  currentStreak?: number
  bestStreak?: number
  quickChecksSolved?: number
  lastVisitedLessonId?: string
  lastVisitedPath?: string
}
