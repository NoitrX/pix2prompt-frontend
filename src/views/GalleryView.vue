<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { useDebounceFn } from '@vueuse/core'
import {
  extractApiError,
  fetchCategories,
  fetchCategoryBySlug,
  fetchInspirations,
  fetchTags,
} from '@/services/api'
import InspirationCard from '@/components/gallery/InspirationCard.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiBadge from '@/components/ui/UiBadge.vue'

const route = useRoute()
const router = useRouter()

const routeCategorySlug = computed(() =>
  typeof route.params.slug === 'string' && route.params.slug.length > 0 ? route.params.slug : '',
)

const queryCategorySlug = computed(() =>
  typeof route.query.category === 'string' ? route.query.category : '',
)

const activeCategorySlug = computed(() => routeCategorySlug.value || queryCategorySlug.value)

const searchInput = ref<string>(typeof route.query.q === 'string' ? route.query.q : '')

const selectedTags = computed<string[]>(() => {
  const raw = typeof route.query.tag === 'string' ? route.query.tag : ''
  return raw
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
})

const currentPage = computed<number>(() => {
  const parsed = Number(route.query.page || 1)
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1
})

watch(
  () => route.query.q,
  (nextQ) => {
    const normalized = typeof nextQ === 'string' ? nextQ : ''
    if (normalized !== searchInput.value) {
      searchInput.value = normalized
    }
  },
)

function updateQueryParams(patch: Record<string, string | undefined>) {
  const nextQuery: Record<string, string> = {}
  for (const [k, v] of Object.entries(route.query)) {
    if (typeof v === 'string' && v.length > 0) {
      nextQuery[k] = v
    }
  }
  for (const [k, v] of Object.entries(patch)) {
    if (!v) {
      delete nextQuery[k]
    } else {
      nextQuery[k] = v
    }
  }
  router.replace({ query: nextQuery })
}

const syncSearchDebounced = useDebounceFn((val: string) => {
  updateQueryParams({
    q: val.trim() || undefined,
    page: undefined,
  })
}, 260)

function onSearchInput(event: Event) {
  const target = event.target as HTMLInputElement
  searchInput.value = target.value
  syncSearchDebounced(target.value)
}

function toggleTag(slug: string) {
  const current = new Set(selectedTags.value)
  if (current.has(slug)) {
    current.delete(slug)
  } else {
    current.add(slug)
  }
  const joined = Array.from(current).join(',')
  updateQueryParams({
    tag: joined || undefined,
    page: undefined,
  })
}

function handleCategoryChange(event: Event) {
  const slug = (event.target as HTMLSelectElement).value
  const preservedQuery: Record<string, string> = {}
  if (searchInput.value.trim()) preservedQuery.q = searchInput.value.trim()
  if (selectedTags.value.length > 0) preservedQuery.tag = selectedTags.value.join(',')

  if (!slug) {
    router.push({ path: '/gallery', query: preservedQuery })
  } else {
    router.push({ path: `/categories/${slug}`, query: preservedQuery })
  }
}

function resetFilters() {
  searchInput.value = ''
  if (routeCategorySlug.value) {
    router.replace({ path: `/categories/${routeCategorySlug.value}`, query: {} })
  } else {
    router.replace({ path: '/gallery', query: {} })
  }
}

function goToPage(page: number) {
  updateQueryParams({ page: page <= 1 ? undefined : String(page) })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const { data: categories } = useQuery({
  queryKey: ['categories', 'active'],
  queryFn: () => fetchCategories(false),
})

const {
  data: categoryDetail,
  isError: isCategoryNotFound,
} = useQuery({
  queryKey: computed(() => ['category-detail', routeCategorySlug.value]),
  queryFn: () => fetchCategoryBySlug(routeCategorySlug.value),
  enabled: computed(() => Boolean(routeCategorySlug.value)),
  retry: false,
})

const { data: allTags } = useQuery({
  queryKey: ['tags', 'public'],
  queryFn: () => fetchTags(false),
})

const {
  data: inspirationsResult,
  isPending,
  isError,
  error,
  refetch,
} = useQuery({
  queryKey: computed(() => [
    'inspirations',
    activeCategorySlug.value,
    typeof route.query.q === 'string' ? route.query.q : '',
    selectedTags.value.join(','),
    currentPage.value,
  ]),
  queryFn: () =>
    fetchInspirations({
      category: activeCategorySlug.value || undefined,
      q: typeof route.query.q === 'string' ? route.query.q : undefined,
      tag: selectedTags.value.length > 0 ? selectedTags.value.join(',') : undefined,
      page: currentPage.value,
      limit: 12,
    }),
})

const hasActiveFilters = computed(
  () => Boolean(searchInput.value.trim()) || selectedTags.value.length > 0,
)
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
    <!-- Category Not Found Error -->
    <section
      v-if="routeCategorySlug && isCategoryNotFound"
      role="alert"
      class="rounded-panel border border-danger bg-surface p-6 text-center sm:p-10"
    >
      <p class="font-mono text-xs text-danger">[404 PORTAL NOT FOUND]</p>
      <h1 class="mt-2 font-display text-2xl font-semibold text-ink">
        Category "{{ routeCategorySlug }}" does not exist or is inactive
      </h1>
      <p class="mt-2 text-sm text-muted">
        Return to the 3D Observatory or browse the complete UI reference archive.
      </p>
      <div class="mt-5 flex flex-wrap justify-center gap-3">
        <RouterLink
          to="/"
          class="inline-flex min-h-[44px] items-center rounded-control border border-boundary bg-elevated px-4 py-2 text-sm font-medium text-ink hover:border-signal"
        >
          Back to Universe
        </RouterLink>
        <RouterLink
          to="/gallery"
          class="inline-flex min-h-[44px] items-center rounded-control border border-signal bg-signal px-4 py-2 text-sm font-semibold text-signal-fg"
        >
          Open All References
        </RouterLink>
      </div>
    </section>

    <template v-else>
      <!-- Asymmetric Editorial Split Header -->
      <header class="border-b border-line pb-6">
        <nav aria-label="Breadcrumb" class="mb-3 flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
          <RouterLink to="/" class="inline-flex min-h-[44px] items-center hover:text-signal">
            Universe
          </RouterLink>
          <span>/</span>
          <RouterLink
            v-if="routeCategorySlug"
            to="/gallery"
            class="inline-flex min-h-[44px] items-center hover:text-signal"
          >
            Gallery
          </RouterLink>
          <span v-if="routeCategorySlug">/</span>
          <span class="text-ink">{{ categoryDetail?.name || 'All UI References' }}</span>
        </nav>

        <div class="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <div class="lg:col-span-8">
            <div v-if="categoryDetail" class="mb-2 flex items-center gap-2">
              <UiBadge tone="accent">{{ categoryDetail.coordinate_code }}</UiBadge>
              <span class="font-mono text-xs text-muted">PORTAL ARCHIVE</span>
            </div>
            <h1 class="font-display text-[clamp(1.85rem,3.4vw,2.85rem)] font-semibold leading-tight text-ink">
              {{ categoryDetail ? `${categoryDetail.name} Interfaces` : 'UI Reference & Prompt Gallery' }}
            </h1>
            <p class="mt-2 max-w-2xl text-sm text-muted sm:text-base">
              {{
                categoryDetail?.description ||
                'Filter interface screenshots by domain, keyword, or intersecting tags, then copy the primary prompt in one click.'
              }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 lg:col-span-4 lg:justify-end">
            <RouterLink
              to="/"
              class="inline-flex min-h-[44px] items-center rounded-control border border-boundary bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:border-signal"
            >
              Orbital View
            </RouterLink>
            <RouterLink
              to="/curate"
              class="inline-flex min-h-[44px] items-center rounded-control border border-signal bg-signal px-3.5 py-2 text-xs font-semibold text-signal-fg hover:brightness-110"
            >
              Add Reference
            </RouterLink>
          </div>
        </div>
      </header>

      <!-- Search, Category & AND-Tag Filter Bar -->
      <section aria-label="Search and filter references" class="mt-6 rounded-panel border border-boundary bg-surface p-4 sm:p-5">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div class="md:col-span-7">
            <label for="gallery-search" class="block text-xs font-semibold text-ink">
              Keyword Search (Title &amp; Notes)
            </label>
            <input
              id="gallery-search"
              type="search"
              :value="searchInput"
              placeholder="Search layouts, e.g. ledger, split-rail, configurator..."
              class="mt-1.5 min-h-[44px] w-full rounded-control border border-boundary bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-muted"
              @input="onSearchInput"
            />
          </div>

          <div class="md:col-span-5">
            <label for="category-filter" class="block text-xs font-semibold text-ink">
              Category Portal
            </label>
            <select
              id="category-filter"
              :value="activeCategorySlug"
              class="mt-1.5 min-h-[44px] w-full rounded-control border border-boundary bg-canvas px-3.5 py-2 text-sm text-ink"
              @change="handleCategoryChange"
            >
              <option value="">All Active Categories</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.slug">
                {{ cat.coordinate_code }} - {{ cat.name }} ({{ cat.inspiration_count }})
              </option>
            </select>
          </div>
        </div>

        <!-- Multi-Tag AND Filter Chips (BR-SRC-02) -->
        <div v-if="allTags && allTags.length > 0" class="mt-4 border-t border-line pt-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold text-ink">
              Filter by Tags
              <span class="font-normal text-muted">(selecting multiple tags narrows results with AND logic)</span>
            </span>
            <button
              v-if="hasActiveFilters"
              type="button"
              class="inline-flex min-h-[44px] items-center rounded-control border border-boundary bg-elevated px-3 text-xs font-medium text-ink hover:border-signal"
              @click="resetFilters"
            >
              Clear Active Filters
            </button>
          </div>

          <div class="mt-2 flex flex-wrap gap-2">
            <button
              v-for="tag in allTags"
              :key="tag.id"
              type="button"
              :aria-pressed="selectedTags.includes(tag.slug)"
              class="inline-flex min-h-[44px] items-center gap-1.5 rounded-control border px-3 py-1.5 font-mono text-xs transition-colors"
              :class="
                selectedTags.includes(tag.slug)
                  ? 'border-signal bg-signal text-signal-fg font-semibold'
                  : 'border-boundary bg-canvas text-muted hover:border-signal hover:text-ink'
              "
              @click="toggleTag(tag.slug)"
            >
              <span>#{{ tag.slug }}</span>
              <span v-if="tag.usage_count" class="tabular-nums opacity-80">({{ tag.usage_count }})</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Loading State (R-27) -->
      <section
        v-if="isPending"
        aria-live="polite"
        class="mt-8 rounded-panel border border-boundary bg-surface p-10 text-center"
      >
        <p class="font-mono text-xs text-signal">LOADING ARCHIVE</p>
        <p class="mt-2 text-base font-medium text-ink">
          Fetching matching UI screenshots and prompts...
        </p>
      </section>

      <!-- Error State (R-27) -->
      <section
        v-else-if="isError"
        role="alert"
        class="mt-8 rounded-panel border border-danger bg-surface p-8 text-center"
      >
        <p class="font-mono text-xs text-danger">[QUERY FAILED]</p>
        <p class="mt-2 text-base font-semibold text-ink">
          Could not retrieve UI references from the server
        </p>
        <p class="mt-1 text-sm text-muted">{{ extractApiError(error) }}</p>
        <div class="mt-4">
          <UiButton variant="primary" @click="refetch()">Retry Search</UiButton>
        </div>
      </section>

      <!-- Empty State (R-27: distinct filtered-to-nothing vs empty category) -->
      <section
        v-else-if="!inspirationsResult || inspirationsResult.data.length === 0"
        class="mt-8 rounded-panel border border-boundary bg-surface p-8 text-center sm:p-12"
      >
        <p class="font-mono text-xs text-signal">
          {{ hasActiveFilters ? '[NO MATCHING RESULTS]' : '[EMPTY CATEGORY]' }}
        </p>
        <h2 class="mt-2 font-display text-xl font-semibold text-ink">
          {{
            hasActiveFilters
              ? 'No UI references matched all active search and tag filters'
              : 'No published UI references live in this portal yet'
          }}
        </h2>
        <p class="mx-auto mt-2 max-w-md text-sm text-muted">
          {{
            hasActiveFilters
              ? 'Try removing one of the selected AND tags or clearing the search keyword.'
              : 'Open Curate to paste a screenshot and attach its implementation prompt.'
          }}
        </p>
        <div class="mt-5 flex flex-wrap justify-center gap-3">
          <UiButton v-if="hasActiveFilters" variant="primary" @click="resetFilters">
            Reset Active Filters
          </UiButton>
          <RouterLink
            v-else
            to="/curate"
            class="inline-flex min-h-[44px] items-center rounded-control border border-signal bg-signal px-4 py-2 text-sm font-semibold text-signal-fg"
          >
            Paste Screenshot in Curate
          </RouterLink>
        </div>
      </section>

      <section v-else class="mt-8" aria-labelledby="gallery-results-heading">
        <div class="mb-4 flex items-center justify-between text-xs font-mono text-muted">
          <h2 id="gallery-results-heading" class="tabular-nums font-normal">
            SHOWING {{ inspirationsResult.data.length }} OF {{ inspirationsResult.meta.total }} REFERENCES
          </h2>
          <span v-if="inspirationsResult.meta.total_pages > 1" class="tabular-nums">
            PAGE {{ inspirationsResult.meta.page }} / {{ inspirationsResult.meta.total_pages }}
          </span>
        </div>

        <div class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          <InspirationCard
            v-for="(item, idx) in inspirationsResult.data"
            :key="item.id"
            :inspiration="item"
            :priority="idx === 0"
            @select-tag="toggleTag"
          />
        </div>

        <!-- Pagination Controls -->
        <nav
          v-if="inspirationsResult.meta.total_pages > 1"
          aria-label="Pagination"
          class="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6"
        >
          <UiButton
            variant="secondary"
            size="sm"
            :disabled="currentPage <= 1"
            @click="goToPage(currentPage - 1)"
          >
            Previous Page
          </UiButton>

          <span class="font-mono text-xs tabular-nums text-muted">
            Page {{ inspirationsResult.meta.page }} of {{ inspirationsResult.meta.total_pages }}
          </span>

          <UiButton
            variant="secondary"
            size="sm"
            :disabled="currentPage >= inspirationsResult.meta.total_pages"
            @click="goToPage(currentPage + 1)"
          >
            Next Page
          </UiButton>
        </nav>
      </section>
    </template>
  </div>
</template>
