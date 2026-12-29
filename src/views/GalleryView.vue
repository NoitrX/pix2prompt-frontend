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
import { getPopSwatch } from '@/lib/utils'
import InspirationCard from '@/components/gallery/InspirationCard.vue'
import UiButton from '@/components/ui/UiButton.vue'
import SquiggleText from '@/components/ui/SquiggleText.vue'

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

const { data: categoryDetail, isError: isCategoryNotFound } = useQuery({
  queryKey: computed(() => ['category-detail', routeCategorySlug.value]),
  queryFn: () => fetchCategoryBySlug(routeCategorySlug.value),
  enabled: computed(() => Boolean(routeCategorySlug.value)),
  retry: false,
})

const categorySwatch = computed(() =>
  getPopSwatch((categoryDetail.value?.orbit_index ?? 0)),
)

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
    <section
      v-if="routeCategorySlug && isCategoryNotFound"
      role="alert"
      class="brutal-card p-8 text-center sm:p-12"
    >
      <span
        class="sticker-pill inline-flex -rotate-1 bg-[#DC2626] px-3.5 py-1 font-mono text-xs font-bold text-white"
      >
        404 PORTAL NOT FOUND
      </span>
      <h1 class="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
        Category "{{ routeCategorySlug }}" does not exist or is inactive
      </h1>
      <p class="mt-2 text-sm text-muted">
        Return to the 3D Playground or browse the complete UI reference gallery.
      </p>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <RouterLink
          to="/"
          class="brutal-press inline-flex min-h-[44px] items-center rounded-full bg-surface px-5 py-2 font-display text-sm font-bold text-ink"
        >
          Back to Universe
        </RouterLink>
        <RouterLink
          to="/gallery"
          class="brutal-press inline-flex min-h-[44px] items-center rounded-full bg-[#2563EB] px-5 py-2 font-display text-sm font-bold text-white"
        >
          Open All References
        </RouterLink>
      </div>
    </section>

    <template v-else>
      <header class="brutal-card p-6 sm:p-8">
        <nav aria-label="Breadcrumb" class="mb-3 flex flex-wrap items-center gap-2 font-mono text-xs font-bold text-muted">
          <RouterLink to="/" class="inline-flex min-h-[44px] items-center hover:text-ink">
            Universe
          </RouterLink>
          <span>/</span>
          <RouterLink
            v-if="routeCategorySlug"
            to="/gallery"
            class="inline-flex min-h-[44px] items-center hover:text-ink"
          >
            Gallery
          </RouterLink>
          <span v-if="routeCategorySlug">/</span>
          <span class="text-ink">{{ categoryDetail?.name || 'All UI References' }}</span>
        </nav>

        <div class="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end">
          <div class="lg:col-span-8">
            <div v-if="categoryDetail" class="mb-3 flex items-center gap-2">
              <span
                class="inline-flex -rotate-1 items-center rounded-full border-2 border-boundary px-3.5 py-1 font-mono text-xs font-bold shadow-brutal-sm"
                :class="[categorySwatch.bgClass, categorySwatch.textClass]"
              >
                {{ categoryDetail.coordinate_code }}
              </span>
            </div>

            <h1 class="font-display text-[clamp(1.95rem,3.6vw,3rem)] font-extrabold leading-tight tracking-tight text-ink">
              <template v-if="categoryDetail">
                <SquiggleText color="#FACC15">{{ categoryDetail.name }}</SquiggleText> Interfaces
              </template>
              <template v-else>
                UI Reference &amp; <SquiggleText color="#FACC15">Prompt Gallery</SquiggleText>
              </template>
            </h1>

            <p class="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              {{
                categoryDetail?.description ||
                'Filter interface screenshots by domain, keyword, or intersecting tags, then copy the primary prompt in one click.'
              }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
            <RouterLink
              to="/"
              class="brutal-press inline-flex min-h-[44px] items-center rounded-full bg-surface px-4 py-2 font-display text-xs font-bold text-ink"
            >
              Orbital View
            </RouterLink>
            <RouterLink
              to="/curate"
              class="brutal-press inline-flex min-h-[44px] items-center rounded-full bg-[#FACC15] px-5 py-2 font-display text-xs font-bold text-[#0F172A]"
            >
              Add Reference
            </RouterLink>
          </div>
        </div>
      </header>

      <section aria-label="Search and filter references" class="brutal-card mt-6 p-5 sm:p-6">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div class="md:col-span-7">
            <label for="gallery-search" class="block font-display text-xs font-bold text-ink">
              Keyword Search (Title &amp; Notes)
            </label>
            <input
              id="gallery-search"
              type="search"
              :value="searchInput"
              placeholder="Search layouts, e.g. ledger, split-rail, configurator..."
              class="mt-1.5 min-h-[46px] w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2 text-sm text-ink shadow-brutal-sm placeholder:text-muted"
              @input="onSearchInput"
            />
          </div>

          <div class="md:col-span-5">
            <label for="category-filter" class="block font-display text-xs font-bold text-ink">
              Category Portal
            </label>
            <select
              id="category-filter"
              :value="activeCategorySlug"
              class="mt-1.5 min-h-[46px] w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2 text-sm font-semibold text-ink shadow-brutal-sm"
              @change="handleCategoryChange"
            >
              <option value="">All Active Categories</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.slug">
                {{ cat.coordinate_code }} - {{ cat.name }} ({{ cat.inspiration_count }})
              </option>
            </select>
          </div>
        </div>

        <div v-if="allTags && allTags.length > 0" class="mt-5 border-t-2 border-boundary pt-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-display text-xs font-bold text-ink">
              Filter by Tags
              <span class="font-sans font-normal text-muted">(multiple tags narrow results with AND logic)</span>
            </span>
            <UiButton
              v-if="hasActiveFilters"
              variant="secondary"
              size="sm"
              @click="resetFilters"
            >
              Clear Active Filters
            </UiButton>
          </div>

          <div class="mt-3 flex flex-wrap gap-2">
            <button
              v-for="tag in allTags"
              :key="tag.id"
              type="button"
              :aria-pressed="selectedTags.includes(tag.slug)"
              class="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-boundary px-3.5 py-1.5 font-mono text-xs font-bold shadow-brutal-sm transition-transform hover:-translate-y-0.5"
              :class="
                selectedTags.includes(tag.slug)
                  ? 'bg-[#2563EB] text-white dark:bg-[#FACC15] dark:text-[#0F172A]'
                  : 'bg-surface text-ink hover:bg-[#FACC15] hover:text-[#0F172A]'
              "
              @click="toggleTag(tag.slug)"
            >
              <span>#{{ tag.slug }}</span>
              <span v-if="tag.usage_count" class="tabular-nums opacity-85">({{ tag.usage_count }})</span>
            </button>
          </div>
        </div>
      </section>

      <section
        v-if="isPending"
        aria-live="polite"
        class="brutal-card mt-8 p-10 text-center"
      >
        <span
          class="sticker-pill inline-flex -rotate-1 bg-[#FACC15] px-3.5 py-1 font-mono text-xs font-bold text-[#0F172A]"
        >
          LOADING ARCHIVE
        </span>
        <p class="mt-3 font-display text-lg font-bold text-ink">
          Fetching matching UI screenshots and prompts...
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
          QUERY FAILED
        </span>
        <p class="mt-3 font-display text-lg font-bold text-ink">
          Could not retrieve UI references from the server
        </p>
        <p class="mt-1 text-sm text-muted">{{ extractApiError(error) }}</p>
        <div class="mt-5">
          <UiButton variant="primary" @click="refetch()">Retry Search</UiButton>
        </div>
      </section>

      <section
        v-else-if="!inspirationsResult || inspirationsResult.data.length === 0"
        class="brutal-card mt-8 p-8 text-center sm:p-12"
      >
        <span
          class="sticker-pill inline-flex rotate-1 bg-[#EC4899] px-3.5 py-1 font-mono text-xs font-bold text-[#0F172A]"
        >
          {{ hasActiveFilters ? 'NO MATCHING RESULTS' : 'EMPTY PORTAL' }}
        </span>
        <h2 class="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink">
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
              : 'Open Curate to paste a screenshot with Ctrl+V and attach its implementation prompt.'
          }}
        </p>
        <div class="mt-6 flex flex-wrap justify-center gap-3">
          <UiButton v-if="hasActiveFilters" variant="primary" @click="resetFilters">
            Reset Active Filters
          </UiButton>
          <RouterLink
            v-else
            to="/curate"
            class="brutal-press inline-flex min-h-[46px] items-center rounded-full bg-[#FACC15] px-6 py-2.5 font-display text-sm font-bold text-[#0F172A]"
          >
            Paste Screenshot in Curate
          </RouterLink>
        </div>
      </section>

      <section v-else class="mt-8" aria-labelledby="gallery-results-heading">
        <div class="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="gallery-results-heading"
            class="inline-flex items-center rounded-full border-2 border-boundary bg-surface px-4 py-1 font-mono text-xs font-bold tabular-nums text-ink shadow-brutal-sm"
          >
            SHOWING {{ inspirationsResult.data.length }} OF {{ inspirationsResult.meta.total }} REFERENCES
          </h2>
          <span
            v-if="inspirationsResult.meta.total_pages > 1"
            class="rounded-full border-2 border-boundary bg-[#FACC15] px-3.5 py-1 font-mono text-xs font-bold tabular-nums text-[#0F172A] shadow-brutal-sm"
          >
            PAGE {{ inspirationsResult.meta.page }} / {{ inspirationsResult.meta.total_pages }}
          </span>
        </div>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          <InspirationCard
            v-for="(item, idx) in inspirationsResult.data"
            :key="item.id"
            :inspiration="item"
            :priority="idx === 0"
            @select-tag="toggleTag"
          />
        </div>

        <nav
          v-if="inspirationsResult.meta.total_pages > 1"
          aria-label="Pagination"
          class="mt-10 flex flex-wrap items-center justify-between gap-3 border-t-2 border-boundary pt-6"
        >
          <UiButton
            variant="outline"
            size="sm"
            :disabled="currentPage <= 1"
            @click="goToPage(currentPage - 1)"
          >
            Previous Page
          </UiButton>

          <span class="font-mono text-xs font-bold tabular-nums text-muted">
            Page {{ inspirationsResult.meta.page }} of {{ inspirationsResult.meta.total_pages }}
          </span>

          <UiButton
            variant="outline"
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
