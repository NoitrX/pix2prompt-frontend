<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { extractApiError, fetchInspirations } from '@/services/api'
import { useFavoritesStore } from '@/stores/useFavoritesStore'
import { useToastStore } from '@/stores/useToastStore'
import InspirationCard from '@/components/gallery/InspirationCard.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDialog from '@/components/ui/UiDialog.vue'

const router = useRouter()
const favorites = useFavoritesStore()
const toast = useToastStore()
const confirmClearOpen = ref(false)

const slugsCsv = computed(() => favorites.slugs.join(','))

const {
  data: result,
  isPending,
  isError,
  error,
  refetch,
} = useQuery({
  queryKey: computed(() => ['favorites-list', slugsCsv.value]),
  queryFn: () => fetchInspirations({ slugs: slugsCsv.value, limit: 50 }),
  enabled: computed(() => favorites.count > 0),
})

function handleSelectTag(tagSlug: string) {
  router.push(`/gallery?tag=${encodeURIComponent(tagSlug)}`)
}

function handleClearAll() {
  favorites.clearAll()
  confirmClearOpen.value = false
  toast.push('Cleared saved favorites', 'Local favorites list is now empty.')
}
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
    <header class="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="font-mono text-xs text-signal">LOCAL VAULT BOOKMARKS</p>
        <h1 class="mt-1 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-semibold text-ink">
          Saved Favorites
        </h1>
        <p class="mt-1.5 text-sm text-muted">
          Bookmarked UI references stored in your browser for rapid prompt copying across sprints.
        </p>
      </div>

      <div v-if="favorites.count > 0" class="flex items-center gap-2.5">
        <span class="font-mono text-xs tabular-nums text-muted">
          {{ favorites.count }} {{ favorites.count === 1 ? 'BOOKMARK' : 'BOOKMARKS' }}
        </span>
        <UiButton variant="danger" size="sm" @click="confirmClearOpen = true">
          Clear Saved List
        </UiButton>
      </div>
    </header>

    <!-- Empty State when 0 favorites exist (R-27) -->
    <section
      v-if="favorites.count === 0"
      class="mt-8 rounded-panel border border-boundary bg-surface p-8 text-center sm:p-12"
    >
      <p class="font-mono text-xs text-signal">[NO SAVED FAVORITES]</p>
      <h2 class="mt-2 font-display text-xl font-semibold text-ink">
        You have not bookmarked any UI references yet
      </h2>
      <p class="mx-auto mt-2 max-w-md text-sm text-muted">
        Click the bookmark button on any gallery card or detail page to keep your most-used layout prompts pinned here.
      </p>
      <div class="mt-5 flex flex-wrap justify-center gap-3">
        <RouterLink
          to="/gallery"
          class="inline-flex min-h-[44px] items-center rounded-control border border-signal bg-signal px-5 py-2 text-sm font-semibold text-signal-fg"
        >
          Browse Reference Gallery
        </RouterLink>
        <RouterLink
          to="/"
          class="inline-flex min-h-[44px] items-center rounded-control border border-boundary bg-elevated px-4 py-2 text-sm font-medium text-ink hover:border-signal"
        >
          Explore 3D Portals
        </RouterLink>
      </div>
    </section>

    <!-- Loading State (R-27) -->
    <section
      v-else-if="isPending"
      aria-live="polite"
      class="mt-8 rounded-panel border border-boundary bg-surface p-10 text-center"
    >
      <p class="font-mono text-xs text-signal">SYNCING BOOKMARKS</p>
      <p class="mt-2 text-base font-medium text-ink">
        Loading your saved UI references from the database...
      </p>
    </section>

    <!-- Error State (R-27) -->
    <section
      v-else-if="isError"
      role="alert"
      class="mt-8 rounded-panel border border-danger bg-surface p-8 text-center"
    >
      <p class="font-mono text-xs text-danger">[LOAD ERROR]</p>
      <p class="mt-2 text-base font-semibold text-ink">Could not load saved favorites</p>
      <p class="mt-1 text-sm text-muted">{{ extractApiError(error) }}</p>
      <div class="mt-4">
        <UiButton variant="primary" @click="refetch()">Retry</UiButton>
      </div>
    </section>

    <section v-else class="mt-8" aria-labelledby="saved-bookmarks-heading">
      <h2 id="saved-bookmarks-heading" class="sr-only">Bookmarked UI References</h2>
      <div
        v-if="!result || result.data.length === 0"
        class="rounded-panel border border-boundary bg-surface p-8 text-center"
      >
        <p class="text-sm text-muted">
          The previously bookmarked slugs are no longer published in the database.
        </p>
        <div class="mt-4">
          <UiButton variant="secondary" @click="handleClearAll">Reset Stale Bookmarks</UiButton>
        </div>
      </div>

      <div v-else class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <InspirationCard
          v-for="(item, idx) in result.data"
          :key="item.id"
          :inspiration="item"
          :priority="idx === 0"
          @select-tag="handleSelectTag"
        />
      </div>
    </section>

    <UiDialog
      v-model:open="confirmClearOpen"
      title="Clear all saved favorites?"
      description="This removes all saved bookmarks from this browser. Published inspirations in the database will not be deleted."
      max-width-class="max-w-md"
    >
      <div class="flex justify-end gap-2.5">
        <UiButton variant="outline" @click="confirmClearOpen = false">Cancel</UiButton>
        <UiButton variant="danger" @click="handleClearAll">Clear All Favorites</UiButton>
      </div>
    </UiDialog>
  </div>
</template>
