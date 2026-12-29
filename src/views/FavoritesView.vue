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
import SquiggleText from '@/components/ui/SquiggleText.vue'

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
    <header class="brutal-card flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
      <div>
        <h1 class="font-display text-[clamp(1.95rem,3.5vw,2.9rem)] font-extrabold tracking-tight text-ink">
          Saved <SquiggleText color="#EC4899">Favorites</SquiggleText>
        </h1>
        <p class="mt-2 text-sm text-muted sm:text-base">
          Bookmarked UI references stored in your browser for rapid prompt copying across sprints.
        </p>
      </div>

      <div v-if="favorites.count > 0" class="flex flex-wrap items-center gap-3">
        <span
          class="sticker-pill inline-flex -rotate-1 bg-[#FACC15] px-3.5 py-1 font-mono text-xs font-bold tabular-nums text-[#0F172A]"
        >
          {{ favorites.count }} {{ favorites.count === 1 ? 'BOOKMARK' : 'BOOKMARKS' }}
        </span>
        <UiButton variant="danger" size="sm" @click="confirmClearOpen = true">
          Clear Saved List
        </UiButton>
      </div>
    </header>

    <section
      v-if="favorites.count === 0"
      class="brutal-card mt-8 p-8 text-center sm:p-12"
    >
      <span
        class="sticker-pill inline-flex rotate-1 bg-[#FACC15] px-3.5 py-1 font-mono text-xs font-bold text-[#0F172A]"
      >
        NO SAVED FAVORITES
      </span>
      <h2 class="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink">
        You have not bookmarked any UI references yet
      </h2>
      <p class="mx-auto mt-2 max-w-md text-sm text-muted">
        Click the bookmark button on any gallery card or detail page to keep your most-used layout prompts pinned here.
      </p>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <RouterLink
          to="/gallery"
          class="brutal-press inline-flex min-h-[46px] items-center rounded-full bg-[#2563EB] px-6 py-2.5 font-display text-sm font-bold text-white"
        >
          Browse Reference Gallery
        </RouterLink>
        <RouterLink
          to="/"
          class="brutal-press inline-flex min-h-[46px] items-center rounded-full bg-[#FACC15] px-5 py-2.5 font-display text-sm font-bold text-[#0F172A]"
        >
          Explore 3D Portals
        </RouterLink>
      </div>
    </section>

    <section
      v-else-if="isPending"
      aria-live="polite"
      class="brutal-card mt-8 p-10 text-center"
    >
      <span
        class="sticker-pill inline-flex bg-[#FACC15] px-3.5 py-1 font-mono text-xs font-bold text-[#0F172A]"
      >
        SYNCING BOOKMARKS
      </span>
      <p class="mt-3 font-display text-lg font-bold text-ink">
        Loading your saved UI references from the database...
      </p>
    </section>

    <section
      v-else-if="isError"
      role="alert"
      class="brutal-card mt-8 p-8 text-center"
    >
      <span
        class="sticker-pill inline-flex bg-[#DC2626] px-3.5 py-1 font-mono text-xs font-bold text-white"
      >
        LOAD ERROR
      </span>
      <p class="mt-3 font-display text-lg font-bold text-ink">Could not load saved favorites</p>
      <p class="mt-1 text-sm text-muted">{{ extractApiError(error) }}</p>
      <div class="mt-5">
        <UiButton variant="primary" @click="refetch()">Retry</UiButton>
      </div>
    </section>

    <section v-else class="mt-8" aria-labelledby="saved-bookmarks-heading">
      <h2 id="saved-bookmarks-heading" class="sr-only">Bookmarked UI References</h2>
      <div
        v-if="!result || result.data.length === 0"
        class="brutal-card p-8 text-center"
      >
        <p class="text-sm text-muted">
          The previously bookmarked slugs are no longer published in the database.
        </p>
        <div class="mt-4">
          <UiButton variant="secondary" @click="handleClearAll">Reset Stale Bookmarks</UiButton>
        </div>
      </div>

      <div v-else class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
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
