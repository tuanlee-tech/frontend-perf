<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'

const props = withDefaults(
  defineProps<{
    src?: string
    srcRight?: string
    video?: string
    alt: string
    altRight?: string
    labelLeft?: string
    labelRight?: string
    caption: string
    sourceLabel?: string
    sourceUrl?: string
    maxHeight?: number
  }>(),
  {
    maxHeight: 380,
  }
)

const mediaStyle = computed(() => ({
  maxHeight: `${props.maxHeight}px`,
}))
</script>

<template>
  <figure class="fe-figure">
    <div class="fe-figure-stage">
      <video
        v-if="video"
        :src="withBase(video)"
        autoplay
        loop
        muted
        playsinline
        controls
        class="fe-figure-video"
        :style="mediaStyle"
        :aria-label="alt"
      />

      <div v-else-if="src && srcRight" class="fe-figure-pair">
        <div class="fe-figure-pane">
          <span v-if="labelLeft" class="fe-figure-tag">{{ labelLeft }}</span>
          <img
            :src="withBase(src)"
            :alt="alt"
            loading="lazy"
            class="fe-figure-img"
            :style="mediaStyle"
          />
        </div>
        <div class="fe-figure-pane">
          <span v-if="labelRight" class="fe-figure-tag warn">{{ labelRight }}</span>
          <img
            :src="withBase(srcRight)"
            :alt="altRight || alt"
            loading="lazy"
            class="fe-figure-img"
            :style="mediaStyle"
          />
        </div>
      </div>

      <img
        v-else-if="src"
        :src="withBase(src)"
        :alt="alt"
        loading="lazy"
        class="fe-figure-img"
        :style="mediaStyle"
      />
    </div>

    <figcaption class="fe-figure-cap">
      <span class="fe-figure-cap-text">{{ caption }}</span>
      <a
        v-if="sourceLabel && sourceUrl"
        :href="sourceUrl"
        target="_blank"
        rel="noopener"
        class="fe-figure-src"
      >
        Nguồn: {{ sourceLabel }}
      </a>
    </figcaption>
  </figure>
</template>
