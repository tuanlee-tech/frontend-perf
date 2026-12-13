<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import VersionBadge from './components/VersionBadge.vue'
import SidebarProgress from './components/SidebarProgress.vue'
import SidebarFooter from './components/SidebarFooter.vue'
import LessonHeaderActions from './components/LessonHeaderActions.vue'
import LessonFooterNotes from './components/LessonFooterNotes.vue'
import DeepDiveBar from './components/DeepDiveBar.vue'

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
      <DeepDiveBar position="top" />
    </template>

    <template #doc-footer-before>
      <LessonFooterNotes />
    </template>

    <template #doc-after>
      <DeepDiveBar position="bottom" />
    </template>
  </Layout>
</template>
