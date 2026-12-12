<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import VersionBadge from './components/VersionBadge.vue'
import SidebarProgress from './components/SidebarProgress.vue'
import SidebarFooter from './components/SidebarFooter.vue'
import LessonHeaderActions from './components/LessonHeaderActions.vue'
import LessonFooterNotes from './components/LessonFooterNotes.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #nav-bar-title-after>
      <VersionBadge compact />
    </template>

    <template #sidebar-nav-before>
      <SidebarProgress />
    </template>

    <template #sidebar-nav-after>
      <SidebarFooter />
    </template>

    <template #doc-before>
      <LessonHeaderActions />
    </template>

    <template #doc-footer-before>
      <LessonFooterNotes />
    </template>
  </Layout>
</template>
