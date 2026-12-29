<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <footer class="border-t border-line bg-surface/60">
    <div class="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span class="font-display font-semibold text-ink">Pix2Prompt</span>
        <span aria-hidden="true" class="text-boundary">/</span>
        <span>Spatial UI Reference &amp; Prompt Vault</span>
      </div>

      <nav aria-label="Footer navigation" class="flex flex-wrap items-center gap-2">
        <RouterLink
          to="/"
          class="inline-flex min-h-[44px] items-center rounded-control px-3 text-muted hover:bg-elevated hover:text-ink"
        >
          Universe
        </RouterLink>
        <RouterLink
          to="/gallery"
          class="inline-flex min-h-[44px] items-center rounded-control px-3 text-muted hover:bg-elevated hover:text-ink"
        >
          Gallery
        </RouterLink>
        <RouterLink
          to="/favorites"
          class="inline-flex min-h-[44px] items-center rounded-control px-3 text-muted hover:bg-elevated hover:text-ink"
        >
          Favorites
        </RouterLink>
        <RouterLink
          to="/curate"
          class="inline-flex min-h-[44px] items-center rounded-control px-3 text-muted hover:bg-elevated hover:text-ink"
        >
          Curate
        </RouterLink>
      </nav>
    </div>
  </footer>
</template>
