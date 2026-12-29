<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { extractApiError, fetchCategories } from '@/services/api'
import UiButton from '@/components/ui/UiButton.vue'

const UniverseStage = defineAsyncComponent(() => import('@/components/three/UniverseStage.vue'))

const {
  data: categories,
  isPending,
  isError,
  error,
  refetch,
} = useQuery({
  queryKey: ['categories', 'active'],
  queryFn: () => fetchCategories(false),
})
</script>

<template>
  <div>
    <section
      v-if="isPending"
      aria-live="polite"
      class="mx-auto flex min-h-[70dvh] max-w-2xl flex-col items-center justify-center px-4 text-center"
    >
      <div class="brutal-card w-full p-8 sm:p-10">
        <span
          class="sticker-pill inline-flex -rotate-2 bg-[#FACC15] px-3.5 py-1 font-mono text-xs font-bold text-[#0F172A]"
        >
          LOADING PORTALS
        </span>
        <h1 class="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Loading active UI category portals from MySQL...
        </h1>
        <p class="mt-2 text-sm text-muted">
          Fetching portal geometry and reference counts from the Pix2Prompt API.
        </p>
      </div>
    </section>

    <section
      v-else-if="isError"
      role="alert"
      class="mx-auto flex min-h-[70dvh] max-w-2xl flex-col items-center justify-center px-4 text-center"
    >
      <div class="brutal-card w-full p-8 sm:p-10">
        <span
          class="sticker-pill inline-flex -rotate-1 bg-[#DC2626] px-3.5 py-1 font-mono text-xs font-bold text-white"
        >
          CONNECTION ERROR
        </span>
        <h1 class="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink">
          Unable to load the 3D Category Playground
        </h1>
        <p class="mt-2 text-sm text-muted">
          {{ extractApiError(error) }}
        </p>
        <div class="mt-6">
          <UiButton variant="primary" @click="refetch()">Retry API Connection</UiButton>
        </div>
      </div>
    </section>

    <section
      v-else-if="!categories || categories.length === 0"
      class="mx-auto flex min-h-[70dvh] max-w-2xl flex-col items-center justify-center px-4 text-center"
    >
      <div class="brutal-card w-full p-8 sm:p-10">
        <span
          class="sticker-pill inline-flex rotate-1 bg-[#FACC15] px-3.5 py-1 font-mono text-xs font-bold text-[#0F172A]"
        >
          EMPTY VAULT
        </span>
        <h1 class="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink">
          No active category portals are configured yet
        </h1>
        <p class="mt-2 text-sm text-muted">
          Open the Curate workspace to create or activate your first UI category portal.
        </p>
        <div class="mt-6">
          <RouterLink
            to="/curate"
            class="brutal-press inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#2563EB] px-6 py-2.5 font-display text-sm font-bold text-white"
          >
            Open Curate Studio
          </RouterLink>
        </div>
      </div>
    </section>

    <UniverseStage v-else :categories="categories" />
  </div>
</template>
