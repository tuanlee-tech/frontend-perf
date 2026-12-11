<script setup lang="ts">
import type { NetworkLane, NetworkRequest } from '../../../data/devtools/types'

const props = defineProps<{
  lanes: NetworkLane[]
  durationMs: number
  currentMs: number
}>()

function pct(ms: number): number {
  if (props.durationMs <= 0) return 0
  return Math.max(0, Math.min(100, (ms / props.durationMs) * 100))
}

function visibleSegmentStyle(req: NetworkRequest, segStart: number, segDur: number) {
  if (segDur <= 0 || props.currentMs <= segStart) {
    return { width: '0%' }
  }
  const visibleDur = Math.min(segDur, props.currentMs - segStart)
  const totalReqDur = Math.max(1, req.endMs - req.startMs)
  return { width: `${(visibleDur / totalReqDur) * 100}%` }
}

function segmentOffsets(req: NetworkRequest) {
  const p = req.phases
  let cursor = req.startMs
  const list: Array<{ key: string; label: string; start: number; dur: number; cls: string }> = []
  const entries: Array<[string, string, number | undefined, string]> = [
    ['q', 'Queueing', p.queueing, 'wf-queue'],
    ['d', 'DNS', p.dns, 'wf-dns'],
    ['t', 'TCP', p.tcp, 'wf-tcp'],
    ['s', 'SSL', p.ssl, 'wf-ssl'],
    ['w', 'TTFB', p.ttfb, 'wf-ttfb'],
    ['dl', 'Download', p.download, 'wf-dl'],
  ]
  for (const [key, label, dur, cls] of entries) {
    if (dur && dur > 0) {
      list.push({ key, label, start: cursor, dur, cls })
      cursor += dur
    }
  }
  return list
}

function reqBarStyle(req: NetworkRequest) {
  if (req.endMs <= req.startMs) return { left: '0%', width: '0%' }
  return {
    left: `${pct(req.startMs)}%`,
    width: `${Math.max(0.6, pct(req.endMs - req.startMs))}%`,
  }
}

function reqDurationLabel(req: NetworkRequest): string {
  if (req.endMs <= req.startMs) return '0 ms'
  if (props.currentMs < req.startMs) return 'Chờ...'
  if (props.currentMs < req.endMs) return `${Math.round(props.currentMs - req.startMs)} ms`
  return `${req.endMs - req.startMs} ms`
}

function railBadgeStyle(ms: number, color: string) {
  const p = pct(ms)
  const translate = p > 78 ? 'translateX(-100%)' : p > 18 ? 'translateX(-50%)' : 'translateX(0)'
  return {
    left: `${p}%`,
    background: color,
    transform: translate,
  }
}
</script>

<template>
  <div class="dt-lanes">
    <div v-for="lane in lanes" :key="lane.id" class="dt-lane" :class="lane.tone">
      <div class="dt-lane-head">
        <div class="dt-lane-title">{{ lane.title }}</div>
        <div class="dt-lane-meta">
          <span
            class="dt-lane-finish"
            :class="[lane.tone, { reached: currentMs >= lane.finishMs }]"
          >
            {{ currentMs >= lane.finishMs ? `✓ ${lane.finishSummary}` : lane.badge }}
          </span>
        </div>
      </div>

      <div class="dt-scroll-x">
        <div class="dt-net-table">
          <!-- Header row -->
          <div class="dt-net-row dt-net-header">
            <div class="col-name">Name</div>
            <div class="col-status">Status</div>
            <div class="col-type">Type</div>
            <div class="col-init">Initiator</div>
            <div class="col-prio">Priority</div>
            <div class="col-size">Size</div>
            <div class="col-time">Time</div>
            <div class="col-wf">
              <span>Waterfall</span>
              <span class="wf-axis-max">0 ms → {{ durationMs }} ms</span>
            </div>
          </div>

          <!-- Dedicated Milestone Marker Rail for Network Waterfall -->
          <div v-if="lane.markers?.length" class="dt-net-row dt-net-marker-rail">
            <div class="col-span-meta">Mốc sự kiện</div>
            <div class="col-wf dt-marker-rail-canvas">
              <template v-for="mk in lane.markers" :key="mk.label">
                <div
                  v-if="currentMs >= mk.ms"
                  class="dt-rail-badge"
                  :style="railBadgeStyle(mk.ms, mk.color)"
                >
                  {{ mk.label }}
                </div>
              </template>
            </div>
          </div>

          <!-- Request rows -->
          <div
            v-for="req in lane.requests"
            :key="req.id"
            class="dt-net-row dt-net-item"
            :class="[
              req.spotlight ? `spot-${req.spotlight}` : '',
              req.spotlightTone ? `tone-${req.spotlightTone}` : '',
              { pending: req.endMs > 0 && currentMs < req.startMs },
            ]"
          >
            <div class="col-name">
              <span v-if="req.pin" class="dt-pin-inline" :class="req.spotlightTone || 'info'">
                {{ req.pin }}
              </span>
              <span class="req-name-text" :title="req.name">{{ req.name }}</span>
              <span v-if="req.tag" class="req-tag" :class="req.spotlightTone || 'info'">
                {{ req.tag }}
              </span>
            </div>
            <div class="col-status">{{ req.status }}</div>
            <div class="col-type">{{ req.type }}</div>
            <div class="col-init" :class="{ 'cell-spot': req.spotlight === 'initiator' }">
              {{ req.initiator }}
            </div>
            <div class="col-prio" :class="{ 'cell-spot': req.spotlight === 'priority' }">
              <span class="prio-pill" :class="req.priority.toLowerCase()">{{ req.priority }}</span>
            </div>
            <div class="col-size" :class="{ 'cell-spot': req.spotlight === 'size' }">
              <div>{{ req.sizeTransferred }}</div>
              <div class="size-sub">{{ req.sizeResource }}</div>
            </div>
            <div class="col-time">{{ reqDurationLabel(req) }}</div>
            <div
              class="col-wf wf-track"
              :class="{ 'cell-spot': req.spotlight === 'waterfall' || req.spotlight === 'ttfb' || req.spotlight === 'dns-ssl' }"
            >
              <!-- Vertical milestone lines (labels moved to top marker rail) -->
              <template v-for="mk in lane.markers || []" :key="mk.label">
                <div
                  v-if="currentMs >= mk.ms"
                  class="wf-marker"
                  :style="{ left: `${pct(mk.ms)}%`, borderColor: mk.color }"
                ></div>
              </template>

              <!-- Synchronized Playhead -->
              <div
                v-if="currentMs < durationMs"
                class="dt-playhead"
                :style="{ left: `${pct(currentMs)}%` }"
              ></div>

              <!-- Waterfall multi-phase bar -->
              <div v-if="req.endMs > req.startMs" class="wf-bar" :style="reqBarStyle(req)">
                <div
                  v-for="seg in segmentOffsets(req)"
                  :key="seg.key"
                  class="wf-seg"
                  :class="seg.cls"
                  :style="visibleSegmentStyle(req, seg.start, seg.dur)"
                  :title="`${seg.label}: ${seg.dur}ms`"
                ></div>
              </div>
              <span v-else class="wf-deferred-note">Chưa tải (tiết kiệm)</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Optional Response Headers Inspector -->
      <div v-if="lane.headersPreview?.length" class="dt-headers-wrap">
        <div v-for="hb in lane.headersPreview" :key="hb.title" class="dt-headers-box">
          <div class="dt-headers-title">{{ hb.title }}</div>
          <div
            v-for="hr in hb.rows"
            :key="hr.key"
            class="dt-header-row"
            :class="hr.highlight ? `hl-${hr.highlight}` : ''"
          >
            <span v-if="hr.pin" class="dt-pin-inline" :class="hr.highlight || 'info'">{{ hr.pin }}</span>
            <span class="hr-k">{{ hr.key }}:</span>
            <span class="hr-v">{{ hr.value }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Chrome Waterfall Legend -->
    <div class="wf-legend">
      <span><i class="lg-dot wf-queue"></i> Queueing</span>
      <span><i class="lg-dot wf-dns"></i> DNS Lookup</span>
      <span><i class="lg-dot wf-tcp"></i> Initial Connection (TCP)</span>
      <span><i class="lg-dot wf-ssl"></i> SSL / TLS</span>
      <span><i class="lg-dot wf-ttfb"></i> Waiting (TTFB)</span>
      <span><i class="lg-dot wf-dl"></i> Content Download</span>
      <span class="wf-mobile-hint">← Vuốt ngang trong bảng nếu dùng màn hình hẹp →</span>
    </div>
  </div>
</template>
