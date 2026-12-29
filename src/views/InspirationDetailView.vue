<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { extractApiError, fetchInspirationBySlug } from '@/services/api'
import { getPopSwatch, resolveMediaUrl } from '@/lib/utils'
import { useFavoritesStore } from '@/stores/useFavoritesStore'
import { useToastStore } from '@/stores/useToastStore'
import UiButton from '@/components/ui/UiButton.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiDialog from '@/components/ui/UiDialog.vue'

const route = useRoute()
const favorites = useFavoritesStore()
const toast = useToastStore()

const slug = computed(() => (typeof route.params.slug === 'string' ? route.params.slug : ''))

const {
  data: inspiration,
  isPending,
  isError,
  error,
  refetch,
} = useQuery({
  queryKey: computed(() => ['inspiration', slug.value]),
  queryFn: () => fetchInspirationBySlug(slug.value),
  enabled: computed(() => Boolean(slug.value)),
  retry: false,
})

const selectedImageIdx = ref(0)
const selectedPromptIdx = ref(0)
const lightboxOpen = ref(false)
const copiedPromptId = ref<number | null>(null)

watch(slug, () => {
  selectedImageIdx.value = 0
  selectedPromptIdx.value = 0
  lightboxOpen.value = false
})

const activeImage = computed(() => {
  const imgs = inspiration.value?.images ?? []
  return imgs[selectedImageIdx.value] ?? imgs[0] ?? null
})

const activePrompt = computed(() => {
  const prompts = inspiration.value?.prompts ?? []
  return prompts[selectedPromptIdx.value] ?? prompts[0] ?? null
})

const isSaved = computed(() =>
  inspiration.value ? favorites.isFavorite(inspiration.value.slug) : false,
)

const swatch = computed(() =>
  getPopSwatch((inspiration.value?.category_id || 1) - 1),
)

async function copyPromptText(text: string, id?: number) {
  try {
    await navigator.clipboard.writeText(text)
    copiedPromptId.value = id ?? -1
    toast.push('Prompt copied verbatim', 'Line breaks and indentation preserved on clipboard.')
    window.setTimeout(() => {
      copiedPromptId.value = null
    }, 2200)
  } catch {
    toast.push(
      'Clipboard write blocked',
      'Select the prompt text inside the code block to copy manually.',
      'danger',
    )
  }
}

function toggleSave() {
  if (!inspiration.value) return
  const added = favorites.toggleFavorite(inspiration.value.slug)
  toast.push(
    added ? 'Saved to Favorites' : 'Removed from Favorites',
    inspiration.value.title,
  )
}
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
    <section
      v-if="isPending"
      aria-live="polite"
      class="brutal-card p-10 text-center"
    >
      <span
        class="sticker-pill inline-flex -rotate-1 bg-[#FACC15] px-3.5 py-1 font-mono text-xs font-bold text-[#0F172A]"
      >
        LOADING REFERENCE
      </span>
      <h1 class="mt-3 font-display text-2xl font-extrabold text-ink">
        Opening UI artifact and prompt specifications...
      </h1>
    </section>

    <section
      v-else-if="isError || !inspiration"
      role="alert"
      class="brutal-card p-8 text-center sm:p-12"
    >
      <span
        class="sticker-pill inline-flex bg-[#DC2626] px-3.5 py-1 font-mono text-xs font-bold text-white"
      >
        REFERENCE NOT FOUND
      </span>
      <h1 class="mt-3 font-display text-2xl font-extrabold text-ink">
        Could not open "{{ slug }}"
      </h1>
      <p class="mt-2 text-sm text-muted">{{ extractApiError(error) }}</p>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <UiButton variant="outline" @click="refetch()">Retry</UiButton>
        <RouterLink
          to="/gallery"
          class="brutal-press inline-flex min-h-[44px] items-center rounded-full bg-[#2563EB] px-5 py-2 font-display text-sm font-bold text-white"
        >
          Back to Gallery
        </RouterLink>
      </div>
    </section>

    <article v-else>
      <nav aria-label="Breadcrumb" class="mb-4 flex flex-wrap items-center gap-2 font-mono text-xs font-bold text-muted">
        <RouterLink to="/" class="inline-flex min-h-[44px] items-center hover:text-ink">
          Universe
        </RouterLink>
        <span>/</span>
        <RouterLink
          v-if="inspiration.category"
          :to="`/categories/${inspiration.category.slug}`"
          class="inline-flex min-h-[44px] items-center hover:text-ink"
        >
          {{ inspiration.category.name }}
        </RouterLink>
        <span>/</span>
        <span class="text-ink">{{ inspiration.title }}</span>
      </nav>

      <header class="brutal-card flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
        <div class="max-w-3xl">
          <div class="flex flex-wrap items-center gap-2.5">
            <span
              v-if="inspiration.category"
              class="inline-flex -rotate-1 items-center rounded-full border-2 border-boundary px-3.5 py-1 font-mono text-xs font-bold shadow-brutal-sm"
              :class="[swatch.bgClass, swatch.textClass]"
            >
              {{ inspiration.category.coordinate_code }} / {{ inspiration.category.name }}
            </span>
            <UiBadge v-if="inspiration.status === 'draft'" tone="yellow">DRAFT</UiBadge>
          </div>

          <h1 class="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-tight tracking-tight text-ink">
            {{ inspiration.title }}
          </h1>

          <p v-if="inspiration.description" class="mt-2.5 text-sm leading-relaxed text-muted sm:text-base">
            {{ inspiration.description }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <UiButton
            :variant="isSaved ? 'secondary' : 'outline'"
            :aria-pressed="isSaved"
            @click="toggleSave"
          >
            <svg
              aria-hidden="true"
              class="h-4 w-4"
              viewBox="0 0 18 18"
              :fill="isSaved ? 'currentColor' : 'none'"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M4.5 2.75h9v12.5L9 12l-4.5 3.25V2.75Z" stroke-linejoin="round" />
            </svg>
            <span>{{ isSaved ? 'Saved in Favorites' : 'Save Favorite' }}</span>
          </UiButton>

          <a
            v-if="inspiration.source_url"
            :href="inspiration.source_url"
            target="_blank"
            rel="noopener noreferrer"
            class="brutal-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-surface px-5 py-2 font-display text-sm font-bold text-ink hover:bg-elevated"
          >
            <span>Original Source</span>
          </a>

          <RouterLink
            :to="`/curate?edit=${inspiration.slug}`"
            class="brutal-press inline-flex min-h-[44px] items-center rounded-full bg-[#22C55E] px-5 py-2 font-display text-sm font-bold text-[#0F172A]"
          >
            Edit in Curate
          </RouterLink>
        </div>
      </header>

      <div class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section aria-label="Interface screenshots" class="lg:col-span-7">
          <div class="brutal-card overflow-hidden">
            <div v-if="activeImage" class="relative aspect-[16/10] w-full bg-elevated">
              <img
                :src="resolveMediaUrl(activeImage.file_path)"
                :alt="`${inspiration.title} screenshot ${selectedImageIdx + 1}`"
                :width="activeImage.width || 1280"
                :height="activeImage.height || 800"
                fetchpriority="high"
                class="h-full w-full object-contain"
              />
            </div>
            <div
              v-else
              class="flex aspect-[16/10] w-full items-center justify-center font-mono text-xs font-bold text-muted"
            >
              [NO SCREENSHOT UPLOADED]
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 border-t-[3px] border-boundary px-5 py-3.5">
              <span class="font-mono text-xs font-bold tabular-nums text-muted">
                <template v-if="activeImage">
                  FRAME {{ selectedImageIdx + 1 }} OF {{ inspiration.images.length }} ({{ activeImage.width }}x{{ activeImage.height }})
                </template>
                <template v-else>0 FRAMES</template>
              </span>

              <UiButton
                v-if="activeImage"
                variant="secondary"
                size="sm"
                @click="lightboxOpen = true"
              >
                Inspect Full Resolution
              </UiButton>
            </div>
          </div>

          <div
            v-if="inspiration.images.length > 1"
            role="list"
            aria-label="Screenshot thumbnails"
            class="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4"
          >
            <button
              v-for="(img, idx) in inspiration.images"
              :key="img.id || idx"
              type="button"
              :aria-pressed="selectedImageIdx === idx"
              :aria-label="`View screenshot ${idx + 1}`"
              class="aspect-[16/10] overflow-hidden rounded-2xl border-[2.5px] border-boundary bg-surface shadow-brutal-sm"
              :class="
                selectedImageIdx === idx
                  ? 'ring-4 ring-[#FACC15]'
                  : 'opacity-80 hover:opacity-100'
              "
              @click="selectedImageIdx = idx"
            >
              <img
                :src="resolveMediaUrl(img.file_path)"
                :alt="`${inspiration.title} thumbnail ${idx + 1}`"
                :width="img.width || 1280"
                :height="img.height || 800"
                loading="lazy"
                class="h-full w-full object-cover"
              />
            </button>
          </div>

          <div v-if="inspiration.tags?.length" class="mt-6">
            <h2 class="font-display text-sm font-extrabold text-ink">Assigned Tags</h2>
            <div class="mt-2.5 flex flex-wrap gap-2">
              <RouterLink
                v-for="tag in inspiration.tags"
                :key="tag.id"
                :to="`/gallery?tag=${encodeURIComponent(tag.slug)}`"
                class="brutal-press inline-flex min-h-[44px] items-center rounded-full bg-surface px-4 font-mono text-xs font-bold text-ink hover:bg-[#FACC15] hover:text-[#0F172A]"
              >
                #{{ tag.slug }}
              </RouterLink>
            </div>
          </div>
        </section>

        <section aria-label="Implementation prompts" class="lg:col-span-5">
          <div class="brutal-card p-6">
            <div class="flex items-center justify-between gap-2 border-b-2 border-boundary pb-4">
              <div>
                <UiBadge tone="yellow" class="-rotate-1">VERBATIM PROMPT</UiBadge>
                <h2 class="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">
                  Ready-to-Copy Prompt
                </h2>
              </div>
              <span class="rounded-full border-2 border-boundary bg-elevated px-3 py-0.5 font-mono text-xs font-bold tabular-nums text-ink">
                {{ inspiration.prompts?.length || 0 }} {{ inspiration.prompts?.length === 1 ? 'prompt' : 'prompts' }}
              </span>
            </div>

            <div
              v-if="inspiration.prompts && inspiration.prompts.length > 1"
              role="tablist"
              aria-label="Prompt variants"
              class="mt-4 flex flex-wrap gap-2"
            >
              <button
                v-for="(p, idx) in inspiration.prompts"
                :key="p.id || idx"
                type="button"
                role="tab"
                :aria-selected="selectedPromptIdx === idx"
                class="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-boundary px-4 py-1.5 font-display text-xs font-bold shadow-brutal-sm"
                :class="
                  selectedPromptIdx === idx
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-surface text-ink hover:bg-elevated'
                "
                @click="selectedPromptIdx = idx"
              >
                <span>{{ p.title }}</span>
                <span v-if="p.is_primary" class="font-mono text-[10px]">[PRIMARY]</span>
              </button>
            </div>

            <div v-if="activePrompt" class="mt-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="font-display text-base font-extrabold text-ink">{{ activePrompt.title }}</h3>
                  <p v-if="activePrompt.target_tool" class="font-mono text-xs font-bold text-muted">
                    Target: {{ activePrompt.target_tool }}
                  </p>
                </div>
                <UiBadge v-if="activePrompt.is_primary" tone="green">PRIMARY</UiBadge>
              </div>

              <pre
                class="mt-3 max-h-[26rem] overflow-auto rounded-xl border-[2.5px] border-boundary bg-canvas p-4 font-mono text-xs leading-relaxed text-ink whitespace-pre-wrap break-words shadow-brutal-sm"
              >{{ activePrompt.prompt_text }}</pre>

              <div class="mt-5">
                <UiButton
                  :variant="copiedPromptId !== null ? 'secondary' : 'primary'"
                  class="w-full"
                  size="lg"
                  @click="copyPromptText(activePrompt.prompt_text, activePrompt.id)"
                >
                  <span>
                    {{ copiedPromptId !== null ? 'Copied Verbatim to Clipboard!' : 'Copy Prompt to Clipboard' }}
                  </span>
                </UiButton>
              </div>
            </div>

            <div v-else class="mt-4 rounded-2xl border-2 border-boundary bg-canvas p-5 text-center">
              <p class="text-sm text-muted">No prompt is attached to this draft yet.</p>
              <RouterLink
                :to="`/curate?edit=${inspiration.slug}`"
                class="brutal-press mt-3 inline-flex min-h-[44px] items-center rounded-full bg-[#FACC15] px-5 font-display text-xs font-bold text-[#0F172A]"
              >
                Attach Prompt in Curate
              </RouterLink>
            </div>
          </div>
        </section>
      </div>

      <UiDialog
        v-model:open="lightboxOpen"
        :title="inspiration.title"
        :description="
          activeImage
            ? `Full-resolution frame ${selectedImageIdx + 1} of ${inspiration.images.length} (${activeImage.width}x${activeImage.height})`
            : ''
        "
        max-width-class="max-w-6xl"
      >
        <div v-if="activeImage" class="flex flex-col gap-4">
          <div class="overflow-auto rounded-2xl border-[2.5px] border-boundary bg-canvas p-2">
            <img
              :src="resolveMediaUrl(activeImage.file_path)"
              :alt="`${inspiration.title} full resolution preview`"
              :width="activeImage.width || 1280"
              :height="activeImage.height || 800"
              class="mx-auto max-h-[72dvh] w-auto object-contain"
            />
          </div>

          <div
            v-if="inspiration.images.length > 1"
            class="flex items-center justify-between gap-2"
          >
            <UiButton
              variant="outline"
              size="sm"
              :disabled="selectedImageIdx <= 0"
              @click="selectedImageIdx = Math.max(0, selectedImageIdx - 1)"
            >
              Previous Frame
            </UiButton>
            <span class="font-mono text-xs font-bold tabular-nums text-muted">
              {{ selectedImageIdx + 1 }} / {{ inspiration.images.length }}
            </span>
            <UiButton
              variant="outline"
              size="sm"
              :disabled="selectedImageIdx >= inspiration.images.length - 1"
              @click="selectedImageIdx = Math.min(inspiration.images.length - 1, selectedImageIdx + 1)"
            >
              Next Frame
            </UiButton>
          </div>
        </div>
      </UiDialog>
    </article>
  </div>
</template>
