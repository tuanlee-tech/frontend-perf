<script setup lang="ts">
import type { NetworkLane, NetworkRequest, TimelineMarker } from '../../../data/devtools/types'
import DevToolsWindow from './DevToolsWindow.vue'

const props = defineProps<{
  lanes: NetworkLane[]
  toolbarChips: string[]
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

function layoutMarkers(markers?: TimelineMarker[]) {
  if (!markers?.length) return []
  const sorted = [...markers].sort((a, b) => a.ms - b.ms)
  let lastRow0Pct = -100
  return sorted.map((mk) => {
    const p = pct(mk.ms)
    const row = p - lastRow0Pct < 22 ? 1 : 0
    if (row === 0) lastRow0Pct = p
    return { ...mk, row }
  })
}

function markerRailHeight(markers?: TimelineMarker[]): string {
  const laid = layoutMarkers(markers)
  return laid.some((m) => m.row === 1) ? '44px' : '26px'
}

function railBadgeStyle(ms: number, color: string, row = 0) {
  const p = pct(ms)
  const translate = p > 78 ? 'translateX(-100%)' : p > 18 ? 'translateX(-50%)' : 'translateX(0)'
  return {
    left: `${p}%`,
    top: row === 0 ? '3px' : '21px',
    background: color,
    transform: translate,
  }
}

function laneStatus(lane: NetworkLane): string {
  return `${lane.requests.length} requests  |  Finish: ${lane.finishMs} ms`
}

function hasProtocol(lane: NetworkLane): boolean {
  return lane.requests.some((r) => Boolean(r.protocol))
}

function consoleIssueCount(lane: NetworkLane): number {
  return (lane.consoleLogs ?? []).filter((l) => l.level === 'error' || l.level === 'warn').length
}

function timingBarPct(ms: number, totalMs: number): string {
  if (totalMs <= 0 || ms <= 0) return '0%'
  return `${Math.max(2, Math.min(100, (ms / totalMs) * 100))}%`
}

function resourceIconType(type: string): string {
  const t = type.toLowerCase()
  if (t.includes('doc')) return 'doc'
  if (t.includes('style') || t.includes('css')) return 'css'
  if (t.includes('script') || t === 'js') return 'js'
  if (['webp', 'png', 'jpg', 'jpeg', 'avif', 'svg', 'gif', 'image'].some((k) => t.includes(k))) {
    return 'img'
  }
  if (t.includes('font') || t.includes('woff')) return 'font'
  if (t.includes('fetch') || t.includes('xhr')) return 'fetch'
  return 'other'
}
</script>

<template>
  <div class="dt-compare-stack">
    <div v-for="lane in lanes" :key="lane.id" class="dt-compare-unit">
      <!-- External Lane Header -->
      <div class="dt-compare-head">
        <div class="dt-compare-title">{{ lane.title }}</div>
        <span
          class="dt-compare-badge"
          :class="[lane.tone, { reached: currentMs >= lane.finishMs }]"
        >
          {{ currentMs >= lane.finishMs ? `✓ ${lane.finishSummary}` : lane.badge }}
        </span>
      </div>

      <!-- Standalone Chrome DevTools Network Window -->
      <DevToolsWindow
        panel="network"
        :toolbar-chips="toolbarChips"
        :filter-text="lane.filterText"
        :status-left="laneStatus(lane)"
      >
        <div class="dt-scroll-x">
          <div class="dt-net-table" :class="{ 'has-proto': hasProtocol(lane) }">
            <!-- Header row -->
            <div class="dt-net-row dt-net-header" :class="{ 'has-proto': hasProtocol(lane) }">
              <div class="col-name">Name</div>
              <div class="col-status">Status</div>
              <div class="col-type">Type</div>
              <div class="col-init">Initiator</div>
              <div class="col-prio">Priority</div>
              <div v-if="hasProtocol(lane)" class="col-proto">Protocol</div>
              <div class="col-size">Size</div>
              <div class="col-time">Time</div>
              <div class="col-wf">
                <span>Waterfall</span>
                <span class="wf-axis-max">0 ms → {{ durationMs }} ms</span>
              </div>
            </div>

            <!-- Dedicated Milestone Marker Rail -->
            <div v-if="lane.markers?.length" class="dt-net-row dt-net-marker-rail" :class="{ 'has-proto': hasProtocol(lane) }">
              <div class="col-span-meta">
                <span class="dt-caret" aria-hidden="true">▾</span>
                <span>Timings</span>
              </div>
              <div
                class="col-wf dt-marker-rail-canvas"
                :style="{ height: markerRailHeight(lane.markers) }"
              >
                <template v-for="mk in layoutMarkers(lane.markers)" :key="mk.label">
                  <div
                    v-if="currentMs >= mk.ms"
                    class="dt-rail-badge"
                    :style="railBadgeStyle(mk.ms, mk.color, mk.row)"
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
                hasProtocol(lane) ? 'has-proto' : '',
                req.spotlight ? `spot-${req.spotlight}` : '',
                req.spotlightTone ? `tone-${req.spotlightTone}` : '',
                { pending: req.endMs > 0 && currentMs < req.startMs },
              ]"
            >
              <div class="col-name">
                <div class="col-name-main">
                  <span v-if="req.pin" class="dt-pin-inline" :class="req.spotlightTone || 'info'">
                    {{ req.pin }}
                  </span>
                  <span class="dt-res-ico" :class="resourceIconType(req.type)" aria-hidden="true"></span>
                  <span class="req-name-text" :title="req.name">{{ req.name }}</span>
                </div>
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
              <div v-if="hasProtocol(lane)" class="col-proto">{{ req.protocol || 'h2' }}</div>
              <div class="col-size" :class="{ 'cell-spot': req.spotlight === 'size' }">
                <div>{{ req.sizeTransferred }}</div>
                <div class="size-sub">{{ req.sizeResource }}</div>
              </div>
              <div class="col-time">{{ reqDurationLabel(req) }}</div>
              <div
                class="col-wf wf-track"
                :class="{ 'cell-spot': req.spotlight === 'waterfall' || req.spotlight === 'ttfb' || req.spotlight === 'dns-ssl' }"
              >
                <template v-for="mk in lane.markers || []" :key="mk.label">
                  <div
                    v-if="currentMs >= mk.ms"
                    class="wf-marker"
                    :style="{ left: `${pct(mk.ms)}%`, borderColor: mk.color }"
                  ></div>
                </template>

                <div
                  v-if="currentMs < durationMs"
                  class="dt-playhead"
                  :style="{ left: `${pct(currentMs)}%` }"
                ></div>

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

        <!-- Optional Network Details Sub-Pane (Headers / Payload / Preview / Response / Timing) -->
        <div v-if="lane.headersPreview?.length" class="dt-subpane">
          <div class="dt-subpane-tabs" aria-hidden="true">
            <span class="dt-subpane-tab active">Headers</span>
            <span class="dt-subpane-tab">Payload</span>
            <span class="dt-subpane-tab">Preview</span>
            <span class="dt-subpane-tab">Response</span>
            <span class="dt-subpane-tab">Timing</span>
          </div>
          <div class="dt-headers-wrap">
            <div v-for="hb in lane.headersPreview" :key="hb.title" class="dt-headers-box">
              <div class="dt-headers-title">
                <span class="dt-caret" aria-hidden="true">▾</span>
                <span>{{ hb.title }}</span>
              </div>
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
        <!-- Optional Network Details Sub-Pane: Timing Breakdown -->
        <div v-if="lane.timingPreview" class="dt-subpane">
          <div class="dt-subpane-tabs" aria-hidden="true">
            <span class="dt-subpane-tab">Headers</span>
            <span class="dt-subpane-tab">Payload</span>
            <span class="dt-subpane-tab">Preview</span>
            <span class="dt-subpane-tab">Response</span>
            <span class="dt-subpane-tab active">Timing</span>
          </div>
          <div class="dt-timing-wrap">
            <div class="dt-timing-head">
              <span>Request Timing — <code>{{ lane.timingPreview.requestName }}</code></span>
              <span class="dt-timing-total">Total: {{ lane.timingPreview.totalMs }} ms</span>
            </div>
            <div
              v-for="tr in lane.timingPreview.rows"
              :key="tr.label"
              class="dt-timing-row"
              :class="tr.highlight ? `hl-${tr.highlight}` : ''"
            >
              <div class="dt-timing-lbl">
                <span v-if="tr.pin" class="dt-pin-inline" :class="tr.highlight || 'info'">{{ tr.pin }}</span>
                <span>{{ tr.label }}</span>
              </div>
              <div class="dt-timing-bar-track">
                <div
                  class="dt-timing-bar-fill"
                  :class="tr.cls"
                  :style="{ width: timingBarPct(tr.ms, lane.timingPreview.totalMs) }"
                ></div>
              </div>
              <div class="dt-timing-ms">{{ tr.ms }} ms</div>
            </div>
          </div>
        </div>

        <!-- Optional Chrome Console Drawer -->
        <div v-if="lane.consoleLogs?.length" class="dt-console-drawer">
          <div class="dt-drawer-tabbar" aria-hidden="true">
            <div class="dt-drawer-tabs">
              <span class="dt-drawer-tab active">
                <span>Console</span>
                <span v-if="consoleIssueCount(lane) > 0" class="dt-console-badge">
                  {{ consoleIssueCount(lane) }}
                </span>
              </span>
              <span class="dt-drawer-tab">Coverage</span>
            </div>
            <div class="dt-drawer-right">
              <span class="dt-chrome-ico">⋮</span>
              <span class="dt-chrome-ico">×</span>
            </div>
          </div>
          <div class="dt-console-list">
            <div
              v-for="(log, idx) in lane.consoleLogs"
              :key="idx"
              class="dt-console-row"
              :class="`lvl-${log.level}`"
            >
              <span class="dt-console-ico" aria-hidden="true">
                {{ log.level === 'error' ? '⊘' : log.level === 'warn' ? '⚠' : '›' }}
              </span>
              <span v-if="log.pin" class="dt-pin-inline" :class="log.level === 'error' ? 'bad' : log.level === 'warn' ? 'warn' : 'good'">
                {{ log.pin }}
              </span>
              <span class="dt-console-msg">{{ log.message }}</span>
              <span v-if="log.source" class="dt-console-src">{{ log.source }}</span>
            </div>
          </div>
        </div>
      </DevToolsWindow>
    </div>

    <!-- Chrome Waterfall Legend (Shown once outside DevTools windows) -->
    <div class="wf-legend">
      <span><i class="lg-dot wf-queue"></i> Queueing</span>
      <span><i class="lg-dot wf-dns"></i> DNS Lookup</span>
      <span><i class="lg-dot wf-tcp"></i> Initial Connection (TCP)</span>
      <span><i class="lg-dot wf-ssl"></i> SSL / TLS</span>
      <span><i class="lg-dot wf-ttfb"></i> Waiting (TTFB)</span>
      <span><i class="lg-dot wf-dl"></i> Content Download</span>
    </div>
  </div>
</template>
