<script setup lang="ts">
import { ref } from 'vue'
import { Download, Upload, Trash2, Database, CheckCircle2, AlertCircle } from 'lucide-vue-next'
import { COURSES } from '../../data/courses'
import { useCheckpoints } from '../storage/useCheckpoints'

const { stats, store, exportBackup, importBackup, resetCourse, resetAll } = useCheckpoints('beginner')

const importMode = ref<'merge' | 'replace'>('merge')
const statusMsg = ref('')
const statusError = ref('')
const confirmReset = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

function downloadBackup() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const payload = exportBackup()
  const json = JSON.stringify(payload, null, 2)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const dateStr = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `frontend-perf-checkpoints-${dateStr}.json`
  a.click()
  URL.revokeObjectURL(url)
  statusError.value = ''
  statusMsg.value = 'Đã xuất tệp sao lưu Checkpoint v2 (.json) thành công.'
}

function triggerFilePick() {
  fileInput.value?.click()
}

async function onFileSelected(e: Event) {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  try {
    const text = await file.text()
    const res = importBackup(text, importMode.value)
    if (res.ok) {
      statusError.value = ''
      statusMsg.value =
        importMode.value === 'merge'
          ? 'Đã gộp dữ liệu Checkpoint từ tệp sao lưu thành công!'
          : 'Đã khôi phục toàn bộ dữ liệu Checkpoint từ tệp sao lưu!'
    } else {
      statusMsg.value = ''
      statusError.value = res.error || 'Khôi phục thất bại.'
    }
  } finally {
    target.value = ''
  }
}

function handleResetBeginner() {
  if (!confirmReset.value) {
    confirmReset.value = true
    return
  }
  resetCourse()
  confirmReset.value = false
  statusError.value = ''
  statusMsg.value = 'Đã đặt lại toàn bộ tiến độ khóa Beginner.'
}
</script>

<template>
  <div class="cp-wrap">
    <div class="cp-grid">
      <div class="cp-stat-card">
        <span class="cp-stat-label">Bài giảng đã xong</span>
        <strong class="cp-stat-value">{{ stats.completedLessons }} / {{ stats.totalLessons }}</strong>
        <span class="cp-stat-sub">{{ stats.lessonsPercent }}% lộ trình</span>
      </div>
      <div class="cp-stat-card">
        <span class="cp-stat-label">Flashcards đã thuộc</span>
        <strong class="cp-stat-value">{{ stats.masteredFlashcards }} / {{ stats.totalFlashcards }}</strong>
        <span class="cp-stat-sub">Ôn tập chủ động</span>
      </div>
      <div class="cp-stat-card">
        <span class="cp-stat-label">Kỷ lục Trắc nghiệm</span>
        <strong class="cp-stat-value">{{ stats.bestQuizScore }} / {{ stats.totalQuizzes }}</strong>
        <span class="cp-stat-sub">Điểm cao nhất</span>
      </div>
      <div class="cp-stat-card">
        <span class="cp-stat-label">Ghi chú cá nhân</span>
        <strong class="cp-stat-value">{{ stats.notesCount }}</strong>
        <span class="cp-stat-sub">Bài có ghi chú</span>
      </div>
    </div>

    <div class="cp-card">
      <div class="cp-card-head">
        <Database :size="18" />
        <div>
          <h3>Sao lưu & Khôi phục đa thiết bị (Schema v{{ store.schemaVersion }})</h3>
          <p>
            Xuất file <code>.json</code> để chuyển toàn bộ bài đã học, ghi chú, flashcards, điểm quiz và checklist Lab
            giữa điện thoại và máy tính.
          </p>
        </div>
      </div>

      <div class="cp-actions">
        <button type="button" class="fe-btn primary" @click="downloadBackup">
          <Download :size="16" />
          <span>Xuất sao lưu JSON</span>
        </button>

        <div class="cp-import-box">
          <select v-model="importMode" class="cp-select" aria-label="Chế độ nhập dữ liệu">
            <option value="merge">Gộp vào tiến độ hiện tại (Merge)</option>
            <option value="replace">Thay thế toàn bộ (Replace)</option>
          </select>
          <button type="button" class="fe-btn" @click="triggerFilePick">
            <Upload :size="16" />
            <span>Nhập từ file JSON</span>
          </button>
          <input
            ref="fileInput"
            type="file"
            accept="application/json,.json"
            style="display: none"
            @change="onFileSelected"
          />
        </div>
      </div>

      <div v-if="statusMsg" class="cp-alert ok">
        <CheckCircle2 :size="16" />
        <span>{{ statusMsg }}</span>
      </div>
      <div v-if="statusError" class="cp-alert err">
        <AlertCircle :size="16" />
        <span>{{ statusError }}</span>
      </div>
    </div>

    <div class="cp-card">
      <h3>Kiến trúc đa khóa học đã sẵn sàng</h3>
      <p class="cp-muted">
        Mỗi khóa học sở hữu namespace độc lập trong <code>courses[courseId]</code> nên việc thêm khóa nâng cao sau này
        không làm ảnh hưởng dữ liệu cũ.
      </p>
      <div class="cp-course-list">
        <div v-for="c in COURSES" :key="c.id" class="cp-course-row">
          <div>
            <strong>{{ c.title }}</strong>
            <span class="cp-ns">courses.{{ c.id }}</span>
          </div>
          <span class="fe-badge">{{ c.status === 'active' ? 'Đang hoạt động' : 'Sắp ra mắt' }}</span>
        </div>
      </div>

      <div class="cp-danger-row">
        <button type="button" class="fe-btn danger" @click="handleResetBeginner">
          <Trash2 :size="15" />
          <span>{{ confirmReset ? 'Bấm lần nữa để xác nhận xóa tiến độ Beginner' : 'Đặt lại tiến độ khóa Beginner' }}</span>
        </button>
        <button v-if="confirmReset" type="button" class="fe-btn" @click="confirmReset = false">Hủy</button>
      </div>
    </div>
  </div>
</template>
