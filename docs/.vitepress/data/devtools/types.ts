export type DevToolsPanelType = 'network' | 'performance' | 'coverage' | 'lighthouse'

export interface TimelineMilestone {
  ms: number
  label: string
  tone?: 'info' | 'warn' | 'bad' | 'good'
}

export interface CalloutAnnotation {
  pin: number
  title: string
  text: string
  tone?: 'info' | 'warn' | 'bad' | 'good'
}

export interface WaterfallPhases {
  queueing?: number
  dns?: number
  tcp?: number
  ssl?: number
  ttfb: number
  download: number
}

export interface NetworkRequest {
  id: string
  name: string
  status: string
  type: string
  initiator: string
  priority: 'Highest' | 'High' | 'Medium' | 'Low' | 'Lowest'
  protocol?: string
  sizeTransferred: string
  sizeResource: string
  startMs: number
  endMs: number
  phases: WaterfallPhases
  spotlight?: 'row' | 'priority' | 'initiator' | 'size' | 'waterfall' | 'ttfb' | 'dns-ssl'
  spotlightTone?: 'bad' | 'good' | 'warn' | 'info'
  pin?: number
  tag?: string
}

export interface TimelineMarker {
  ms: number
  label: string
  color: string
}

export interface HeaderHighlightBox {
  title: string
  rows: Array<{
    key: string
    value: string
    highlight?: 'good' | 'bad' | 'info'
    pin?: number
  }>
}

export interface ConsoleLogEntry {
  level: 'error' | 'warn' | 'info'
  message: string
  source?: string
  pin?: number
}

export interface TimingPreviewRow {
  label: string
  ms: number
  cls: 'wf-queue' | 'wf-dns' | 'wf-tcp' | 'wf-ssl' | 'wf-ttfb' | 'wf-dl'
  highlight?: 'bad' | 'good' | 'info'
  pin?: number
}

export interface TimingPreviewBox {
  requestName: string
  totalMs: number
  rows: TimingPreviewRow[]
}

export interface NetworkLane {
  id: string
  title: string
  badge: string
  tone: 'bad' | 'good' | 'neutral'
  finishMs: number
  finishSummary: string
  requests: NetworkRequest[]
  markers?: TimelineMarker[]
  headersPreview?: HeaderHighlightBox[]
  filterText?: string
  timingPreview?: TimingPreviewBox
  consoleLogs?: ConsoleLogEntry[]
}

export interface PerfBlock {
  id: string
  label: string
  startMs: number
  endMs: number
  color: 'html' | 'css' | 'js' | 'render' | 'longtask' | 'yield' | 'idle' | 'net' | 'input' | 'cls'
  isLongTask?: boolean
  spotlight?: boolean
  spotlightTone?: 'bad' | 'good' | 'warn' | 'info'
  pin?: number
}

export interface PerfTrack {
  name: string
  height?: 'sm' | 'md' | 'lg'
  blocks: PerfBlock[]
}

export interface BottomUpRow {
  fnName: string
  location: string
  selfTimeMs: string
  totalTimeMs: string
  selfPct: string
  spotlight?: boolean
  pin?: number
}

export interface PerfLane {
  id: string
  title: string
  badge: string
  tone: 'bad' | 'good' | 'neutral'
  finishMs: number
  finishSummary: string
  tracks: PerfTrack[]
  markers?: TimelineMarker[]
  bottomUp?: BottomUpRow[]
  consoleLogs?: ConsoleLogEntry[]
}

export interface CoverageFileRow {
  id: string
  url: string
  type: 'JS' | 'CSS'
  totalBytes: string
  unusedBytes: string
  unusedPct: number
  usedPct: number
  spotlight?: boolean
  spotlightTone?: 'bad' | 'good' | 'warn' | 'info'
  pin?: number
  tag?: string
}

export interface SourcesLine {
  num: number
  code: string
  status: 'used' | 'unused' | 'neutral'
  note?: string
}

export interface SourcesPreview {
  filename: string
  pin?: number
  lines: SourcesLine[]
}

export interface CoverageLane {
  id: string
  title: string
  badge: string
  tone: 'bad' | 'good' | 'neutral'
  summaryTotal: string
  summaryUnused: string
  summaryUnusedPct: number
  rows: CoverageFileRow[]
  sources?: SourcesPreview
}

export interface LighthouseMetric {
  code: string
  name: string
  value: string
  rating: 'good' | 'needs' | 'poor'
  pin?: number
}

export interface LighthouseOpportunity {
  title: string
  savings: string
  impact: 'high' | 'medium' | 'low'
}

export interface LighthouseLane {
  id: string
  title: string
  badge: string
  tone: 'bad' | 'good' | 'neutral'
  score: number
  metrics: LighthouseMetric[]
  opportunities?: LighthouseOpportunity[]
}

export interface DevToolsScenario {
  id: string
  panel: DevToolsPanelType
  title: string
  subtitle: string
  toolbarChips: string[]
  durationMs: number
  savingsBadge?: string
  milestones: TimelineMilestone[]
  annotations: CalloutAnnotation[]
  networkLanes?: NetworkLane[]
  perfLanes?: PerfLane[]
  coverageLanes?: CoverageLane[]
  lighthouseLanes?: LighthouseLane[]
}
