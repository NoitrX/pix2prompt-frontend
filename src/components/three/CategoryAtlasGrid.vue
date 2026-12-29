<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { Category } from '@/types/domain'
import UiBadge from '@/components/ui/UiBadge.vue'

defineProps<{
  categories: Category[]
}>()
</script>

<template>
  <section aria-labelledby="atlas-heading" class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
    <div class="flex flex-col gap-3 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        <p class="font-mono text-xs text-signal">2D CATEGORY ATLAS</p>
        <h2 id="atlas-heading" class="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
          Browse Interface Portals by Domain
        </h2>
      </div>
      <p class="max-w-md text-sm text-muted">
        Select any category below to inspect curated UI layouts and copy their structured build prompts.
      </p>
    </div>

    <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <RouterLink
        v-for="cat in categories"
        :key="cat.id"
        :to="`/categories/${cat.slug}`"
        class="group flex flex-col justify-between rounded-panel border border-boundary bg-surface p-5 transition-colors hover:border-signal hover:bg-elevated"
      >
        <div>
          <div class="flex items-center justify-between gap-2">
            <UiBadge tone="accent">{{ cat.coordinate_code }}</UiBadge>
            <span class="font-mono text-xs tabular-nums text-muted">
              {{ cat.inspiration_count }} {{ cat.inspiration_count === 1 ? 'reference' : 'references' }}
            </span>
          </div>

          <h3 class="mt-3 font-display text-xl font-semibold text-ink group-hover:text-signal">
            {{ cat.name }}
          </h3>

          <p class="mt-1.5 text-sm text-muted">
            {{ cat.description || 'Curated interface references and ready-to-copy implementation prompts.' }}
          </p>
        </div>

        <div class="mt-5 flex items-center justify-between border-t border-line pt-3 text-xs font-semibold text-ink">
          <span>Open {{ cat.name }} Portal</span>
          <span class="font-mono text-signal">/{{ cat.slug }}</span>
        </div>
      </RouterLink>
    </div>
  </section>
</template>
