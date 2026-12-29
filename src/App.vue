<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import UiToastRegion from '@/components/ui/UiToastRegion.vue'
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-canvas text-ink">
    <AppHeader />

    <main id="main-content" class="flex-1">
      <RouterView />
    </main>

    <AppFooter />
    <UiToastRegion />
  </div>
</template>
