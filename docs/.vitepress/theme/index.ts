import { nextTick, onMounted, watch } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { useRoute } from 'vitepress'
import mediumZoom from 'medium-zoom'

import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import 'virtual:group-icons.css'
import './custom.css'
import './devtools.css'

import Layout from './Layout.vue'
import CourseHub from './components/CourseHub.vue'
import VersionBadge from './components/VersionBadge.vue'
import TutorQA from './components/TutorQA.vue'
import FlashcardDeck from './components/FlashcardDeck.vue'
import QuizRunner from './components/QuizRunner.vue'
import CheckpointManager from './components/CheckpointManager.vue'
import CrpDiagram from './components/CrpDiagram.vue'
import ScriptLoadingDiagram from './components/ScriptLoadingDiagram.vue'
import EventLoopDiagram from './components/EventLoopDiagram.vue'
import CwvMeter from './components/CwvMeter.vue'
import ComparisonCard from './components/ComparisonCard.vue'
import LabChecklist from './components/LabChecklist.vue'
import DevToolsSim from './components/devtools/DevToolsSim.vue'
import QuickCheck from './components/QuickCheck.vue'
import ConceptFigure from './components/ConceptFigure.vue'
import CompositorLayersDemo from './components/CompositorLayersDemo.vue'
import BlockingRenderDemo from './components/BlockingRenderDemo.vue'
import ViewTransitionsDemo from './components/ViewTransitionsDemo.vue'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('CourseHub', CourseHub)
    app.component('VersionBadge', VersionBadge)
    app.component('TutorQA', TutorQA)
    app.component('FlashcardDeck', FlashcardDeck)
    app.component('QuizRunner', QuizRunner)
    app.component('CheckpointManager', CheckpointManager)
    app.component('CrpDiagram', CrpDiagram)
    app.component('ScriptLoadingDiagram', ScriptLoadingDiagram)
    app.component('EventLoopDiagram', EventLoopDiagram)
    app.component('CwvMeter', CwvMeter)
    app.component('ComparisonCard', ComparisonCard)
    app.component('LabChecklist', LabChecklist)
    app.component('DevToolsSim', DevToolsSim)
    app.component('QuickCheck', QuickCheck)
    app.component('ConceptFigure', ConceptFigure)
    app.component('CompositorLayersDemo', CompositorLayersDemo)
    app.component('BlockingRenderDemo', BlockingRenderDemo)
    app.component('ViewTransitionsDemo', ViewTransitionsDemo)
  },
  setup() {
    const route = useRoute()

    const initZoom = () => {
      if (typeof window === 'undefined') return
      mediumZoom('.vp-doc img:not(.no-zoom)', {
        background: 'var(--vp-c-bg)',
        margin: 24,
      })
    }

    onMounted(() => {
      initZoom()

      // Check for PWA Service Worker updates when returning to app or reconnecting
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        const triggerSwUpdate = () => {
          navigator.serviceWorker
            .getRegistration()
            .then((reg) => reg?.update())
            .catch(() => {})
        }
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') triggerSwUpdate()
        })
        window.addEventListener('online', triggerSwUpdate)
      }
    })

    watch(
      () => route.path,
      () => nextTick(() => initZoom())
    )
  },
} satisfies Theme
