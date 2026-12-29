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
    <!-- Loading State (R-27) -->
    <section
      v-if="isPending"
      aria-live="polite"
      class="mx-auto flex min-h-[70dvh] max-w-3xl flex-col items-center justify-center px-4 text-center"
    >
      <p class="font-mono text-xs text-signal">CALIBRATING ORBITAL PORTALS</p>
      <h1 class="mt-2 font-display text-2xl font-semibold text-ink">
        Loading active UI category coordinates from MySQL...
      </h1>
      <p class="mt-2 text-sm text-muted">
        Fetching portal geometry and reference counts from the Pix2Prompt API.
      </p>
    </section>

    <!-- Error State (R-27) -->
    <section
      v-else-if="isError"
      role="alert"
      class="mx-auto flex min-h-[70dvh] max-w-2xl flex-col items-center justify-center px-4 text-center"
    >
      <p class="font-mono text-xs text-danger">[CONNECTION ERROR]</p>
      <h1 class="mt-2 font-display text-2xl font-semibold text-ink">
        Unable to load the 3D Category Observatory
      </h1>
      <p class="mt-2 text-sm text-muted">
        {{ extractApiError(error) }}
      </p>
      <div class="mt-5">
        <UiButton variant="primary" @click="refetch()">Retry API Connection</UiButton>
      </div>
    </section>

    <!-- Empty State (R-27) -->
    <section
      v-else-if="!categories || categories.length === 0"
      class="mx-auto flex min-h-[70dvh] max-w-2xl flex-col items-center justify-center px-4 text-center"
    >
      <p class="font-mono text-xs text-signal">[EMPTY OBSERVATORY]</p>
      <h1 class="mt-2 font-display text-2xl font-semibold text-ink">
        No active category portals are configured yet
      </h1>
      <p class="mt-2 text-sm text-muted">
        Open the Curate workspace to create or activate your first UI category portal.
      </p>
      <div class="mt-5">
        <RouterLink
          to="/curate"
          class="inline-flex min-h-[44px] items-center justify-center rounded-control border border-signal bg-signal px-5 py-2.5 text-sm font-semibold text-signal-fg"
        >
          Open Curate Studio
        </RouterLink>
      </div>
    </section>

    <!-- Populated 3D Universe / 2D Fallback Stage -->
    <UniverseStage v-else :categories="categories" />
  </div>
</template>
