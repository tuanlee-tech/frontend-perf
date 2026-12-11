import { ref } from 'vue'
import type {
  CheckpointBackupEnvelope,
  CheckpointStoreV2,
  CourseCheckpoint,
  StorageAdapter,
} from './types'
import { LocalStorageAdapter } from './adapter'
import { BEGINNER_FLASHCARDS } from '../../data/beginner/flashcards'
import { BEGINNER_ALL_LESSONS } from '../../data/courses'

export const CHECKPOINT_STORAGE_KEY = 'fe_perf_checkpoints_v2'
export const LEGACY_STORAGE_KEY = 'opt_fe_course_v1'
const LEGACY_MIGRATED_FLAG = 'fe_perf_migrated_v1'

function nowIso(): string {
  return new Date().toISOString()
}

export function createEmptyCourseCheckpoint(courseId: string): CourseCheckpoint {
  return {
    courseId,
    lessons: {},
    quizzes: {},
    flashcards: {},
    labs: {},
    meta: {},
  }
}

export function createDefaultStore(): CheckpointStoreV2 {
  return {
    schemaVersion: 2,
    updatedAt: nowIso(),
    activeCourseId: 'beginner',
    preferences: {},
    courses: {
      beginner: createEmptyCourseCheckpoint('beginner'),
    },
  }
}

function normalizeCourse(courseId: string, raw?: Partial<CourseCheckpoint>): CourseCheckpoint {
  return {
    courseId,
    lastVisitedLessonId: typeof raw?.lastVisitedLessonId === 'string' ? raw.lastVisitedLessonId : undefined,
    lastVisitedPath: typeof raw?.lastVisitedPath === 'string' ? raw.lastVisitedPath : undefined,
    lastVisitedAt: typeof raw?.lastVisitedAt === 'string' ? raw.lastVisitedAt : undefined,
    lessons: raw?.lessons && typeof raw.lessons === 'object' ? { ...raw.lessons } : {},
    quizzes: raw?.quizzes && typeof raw.quizzes === 'object' ? { ...raw.quizzes } : {},
    flashcards: raw?.flashcards && typeof raw.flashcards === 'object' ? { ...raw.flashcards } : {},
    labs: raw?.labs && typeof raw.labs === 'object' ? { ...raw.labs } : {},
    meta: raw?.meta && typeof raw.meta === 'object' ? { ...raw.meta } : {},
  }
}

export function normalizeStore(raw: unknown): CheckpointStoreV2 {
  const fallback = createDefaultStore()
  if (!raw || typeof raw !== 'object') return fallback
  const obj = raw as Partial<CheckpointStoreV2>
  if (obj.schemaVersion !== 2 || !obj.courses || typeof obj.courses !== 'object') {
    return fallback
  }
  const courses: Record<string, CourseCheckpoint> = {}
  for (const [cid, cval] of Object.entries(obj.courses)) {
    courses[cid] = normalizeCourse(cid, cval)
  }
  if (!courses.beginner) {
    courses.beginner = createEmptyCourseCheckpoint('beginner')
  }
  return {
    schemaVersion: 2,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : nowIso(),
    activeCourseId: typeof obj.activeCourseId === 'string' ? obj.activeCourseId : 'beginner',
    preferences: obj.preferences && typeof obj.preferences === 'object' ? { ...obj.preferences } : {},
    courses,
  }
}

function migrateLegacyV1(store: CheckpointStoreV2, adapter: StorageAdapter): boolean {
  if (adapter.read(LEGACY_MIGRATED_FLAG) === '1') return false
  const legacyRaw = adapter.read(LEGACY_STORAGE_KEY)
  if (!legacyRaw) return false

  try {
    const legacy = JSON.parse(legacyRaw) as {
      completed?: Record<string, boolean>
      notes?: Record<string, string>
      masteredFc?: Record<string, boolean>
      currentLessonId?: string
    }
    const beginner = store.courses.beginner ?? createEmptyCourseCheckpoint('beginner')
    const ts = nowIso()

    if (legacy.completed && typeof legacy.completed === 'object') {
      for (const [lessonId, done] of Object.entries(legacy.completed)) {
        if (!done) continue
        const existing = beginner.lessons[lessonId] ?? { completed: false }
        beginner.lessons[lessonId] = {
          ...existing,
          completed: true,
          completedAt: existing.completedAt ?? ts,
          updatedAt: ts,
        }
      }
    }

    if (legacy.notes && typeof legacy.notes === 'object') {
      for (const [lessonId, note] of Object.entries(legacy.notes)) {
        if (typeof note !== 'string' || !note.trim()) continue
        const existing = beginner.lessons[lessonId] ?? { completed: false }
        beginner.lessons[lessonId] = {
          ...existing,
          note: existing.note || note,
          updatedAt: ts,
        }
      }
    }

    if (legacy.masteredFc && typeof legacy.masteredFc === 'object') {
      const byLegacyKey = new Map(BEGINNER_FLASHCARDS.map((fc) => [fc.legacyKey, fc.id]))
      for (const [qText, mastered] of Object.entries(legacy.masteredFc)) {
        if (!mastered) continue
        const cardId = byLegacyKey.get(qText)
        if (!cardId) continue
        const existing = beginner.flashcards[cardId]
        beginner.flashcards[cardId] = {
          mastered: true,
          reviewCount: Math.max(1, existing?.reviewCount ?? 1),
          lastReviewedAt: existing?.lastReviewedAt ?? ts,
        }
      }
    }

    if (typeof legacy.currentLessonId === 'string' && !beginner.lastVisitedLessonId) {
      const found = BEGINNER_ALL_LESSONS.find((l) => l.id === legacy.currentLessonId)
      if (found) {
        beginner.lastVisitedLessonId = found.id
        beginner.lastVisitedPath = found.path
        beginner.lastVisitedAt = ts
      }
    }

    store.courses.beginner = beginner
    store.updatedAt = ts
    adapter.write(LEGACY_MIGRATED_FLAG, '1')
    return true
  } catch {
    return false
  }
}

class CheckpointStoreManager {
  private adapter: StorageAdapter = new LocalStorageAdapter()
  private initialized = false
  public readonly state = ref<CheckpointStoreV2>(createDefaultStore())

  setAdapter(adapter: StorageAdapter) {
    this.adapter = adapter
    this.initialized = false
    this.init()
  }

  init() {
    if (this.initialized || typeof window === 'undefined') return
    this.initialized = true
    const raw = this.adapter.read(CHECKPOINT_STORAGE_KEY)
    let loaded = createDefaultStore()
    if (raw) {
      try {
        loaded = normalizeStore(JSON.parse(raw))
      } catch {
        loaded = createDefaultStore()
      }
    }
    const migrated = migrateLegacyV1(loaded, this.adapter)
    this.state.value = loaded
    if (migrated || !raw) {
      this.persist()
    }
  }

  persist() {
    this.state.value.updatedAt = nowIso()
    this.adapter.write(CHECKPOINT_STORAGE_KEY, JSON.stringify(this.state.value))
  }

  ensureCourse(courseId: string): CourseCheckpoint {
    this.init()
    if (!this.state.value.courses[courseId]) {
      this.state.value.courses[courseId] = createEmptyCourseCheckpoint(courseId)
    }
    return this.state.value.courses[courseId]
  }

  exportBackup(): CheckpointBackupEnvelope {
    this.init()
    return {
      app: 'frontend-perf',
      schemaVersion: 2,
      exportedAt: nowIso(),
      store: JSON.parse(JSON.stringify(this.state.value)) as CheckpointStoreV2,
    }
  }

  importBackup(rawJson: string, mode: 'merge' | 'replace' = 'merge'): { ok: boolean; error?: string } {
    this.init()
    try {
      const parsed = JSON.parse(rawJson) as Partial<CheckpointBackupEnvelope> | Partial<CheckpointStoreV2>
      const candidate =
        parsed && typeof parsed === 'object' && 'store' in parsed && parsed.store
          ? parsed.store
          : parsed

      if (!candidate || typeof candidate !== 'object' || (candidate as CheckpointStoreV2).schemaVersion !== 2) {
        return { ok: false, error: 'File sao lưu không đúng định dạng Checkpoint v2 (schemaVersion: 2).' }
      }

      const incoming = normalizeStore(candidate)
      if (mode === 'replace') {
        this.state.value = incoming
      } else {
        const merged = normalizeStore(this.state.value)
        for (const [courseId, incCourse] of Object.entries(incoming.courses)) {
          const cur = merged.courses[courseId] ?? createEmptyCourseCheckpoint(courseId)
          merged.courses[courseId] = {
            courseId,
            lastVisitedLessonId: incCourse.lastVisitedLessonId ?? cur.lastVisitedLessonId,
            lastVisitedPath: incCourse.lastVisitedPath ?? cur.lastVisitedPath,
            lastVisitedAt: incCourse.lastVisitedAt ?? cur.lastVisitedAt,
            lessons: { ...cur.lessons, ...incCourse.lessons },
            quizzes: { ...cur.quizzes, ...incCourse.quizzes },
            flashcards: { ...cur.flashcards, ...incCourse.flashcards },
            labs: { ...cur.labs, ...incCourse.labs },
            meta: { ...(cur.meta ?? {}), ...(incCourse.meta ?? {}) },
          }
        }
        this.state.value = merged
      }
      this.persist()
      return { ok: true }
    } catch {
      return { ok: false, error: 'Không thể đọc JSON. Vui lòng kiểm tra lại tệp sao lưu.' }
    }
  }

  resetCourse(courseId: string) {
    this.init()
    this.state.value.courses[courseId] = createEmptyCourseCheckpoint(courseId)
    this.persist()
  }

  resetAll() {
    this.init()
    this.state.value = createDefaultStore()
    this.persist()
  }
}

export const checkpointManager = new CheckpointStoreManager()
