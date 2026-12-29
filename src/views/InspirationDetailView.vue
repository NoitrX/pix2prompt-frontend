<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { extractApiError, fetchInspirationBySlug } from '@/services/api'
import { resolveMediaUrl } from '@/lib/utils'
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

async function copyPromptText(text: string, id?: number) {
  try {
    await navigator.clipboard.writeText(text)
    copiedPromptId.value = id ?? -1
    toast.push('Prompt copied verbatim', 'Line breaks and indentation preserved on clipboard.')
    window.setTimeout(() => {
      copiedPromptId.value = null
    }, 2200)
  } catch {
    toast.push('Clipboard write blocked', 'Select the prompt text inside the code block to copy manually.', 'danger')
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
    <!-- Loading State (R-27) -->
    <section
      v-if="isPending"
      aria-live="polite"
      class="rounded-panel border border-boundary bg-surface p-10 text-center"
    >
      <p class="font-mono text-xs text-signal">LOADING REFERENCE</p>
      <h1 class="mt-2 font-display text-2xl font-semibold text-ink">
        Opening UI artifact and prompt specifications...
      </h1>
    </section>

    <!-- Error / Not Found State (R-27) -->
    <section
      v-else-if="isError || !inspiration"
      role="alert"
      class="rounded-panel border border-danger bg-surface p-8 text-center sm:p-12"
    >
      <p class="font-mono text-xs text-danger">[REFERENCE NOT FOUND]</p>
      <h1 class="mt-2 font-display text-2xl font-semibold text-ink">
        Could not open "{{ slug }}"
      </h1>
      <p class="mt-2 text-sm text-muted">{{ extractApiError(error) }}</p>
      <div class="mt-5 flex flex-wrap justify-center gap-3">
        <UiButton variant="secondary" @click="refetch()">Retry</UiButton>
        <RouterLink
          to="/gallery"
          class="inline-flex min-h-[44px] items-center rounded-control border border-signal bg-signal px-4 py-2 text-sm font-semibold text-signal-fg"
        >
          Back to Gallery
        </RouterLink>
      </div>
    </section>

    <!-- Populated Two-Column Artifact Inspection View -->
    <article v-else>
      <nav aria-label="Breadcrumb" class="mb-4 flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
        <RouterLink to="/" class="inline-flex min-h-[44px] items-center hover:text-signal">
          Universe
        </RouterLink>
        <span>/</span>
        <RouterLink
          v-if="inspiration.category"
          :to="`/categories/${inspiration.category.slug}`"
          class="inline-flex min-h-[44px] items-center hover:text-signal"
        >
          {{ inspiration.category.name }}
        </RouterLink>
        <span>/</span>
        <span class="text-ink">{{ inspiration.title }}</span>
      </nav>

      <header class="flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div class="max-w-3xl">
          <div class="flex flex-wrap items-center gap-2">
            <UiBadge v-if="inspiration.category" tone="accent">
              {{ inspiration.category.coordinate_code }} / {{ inspiration.category.name }}
            </UiBadge>
            <UiBadge v-if="inspiration.status === 'draft'" tone="danger">DRAFT</UiBadge>
          </div>

          <h1 class="mt-2 font-display text-[clamp(1.8rem,3.3vw,2.75rem)] font-semibold leading-tight text-ink">
            {{ inspiration.title }}
          </h1>

          <p v-if="inspiration.description" class="mt-2 text-sm text-muted sm:text-base">
            {{ inspiration.description }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <UiButton
            variant="secondary"
            :aria-pressed="isSaved"
            @click="toggleSave"
          >
            <svg
              aria-hidden="true"
              class="h-4 w-4"
              viewBox="0 0 18 18"
              :fill="isSaved ? 'currentColor' : 'none'"
              stroke="currentColor"
              stroke-width="1.6"
            >
              <path d="M4.5 2.75h9v12.5L9 12l-4.5 3.25V2.75Z" />
            </svg>
            <span>{{ isSaved ? 'Saved in Favorites' : 'Save Favorite' }}</span>
          </UiButton>

          <a
            v-if="inspiration.source_url"
            :href="inspiration.source_url"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-[44px] items-center gap-1.5 rounded-control border border-boundary bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-signal hover:bg-elevated"
          >
            <span>Original Source</span>
          </a>

          <RouterLink
            :to="`/curate?edit=${inspiration.slug}`"
            class="inline-flex min-h-[44px] items-center rounded-control border border-boundary bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-signal hover:bg-elevated"
          >
            Edit in Curate
          </RouterLink>
        </div>
      </header>

      <div class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <!-- Left Column: Multi-Image Viewer & Lightbox Trigger -->
        <section aria-label="Interface screenshots" class="lg:col-span-7">
          <div class="reticle-corners overflow-hidden rounded-panel border border-boundary bg-surface">
            <div v-if="activeImage" class="relative aspect-[16/10] w-full bg-canvas">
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
              class="flex aspect-[16/10] w-full items-center justify-center font-mono text-xs text-muted"
            >
              [NO SCREENSHOT UPLOADED]
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3">
              <span class="font-mono text-xs tabular-nums text-muted">
                <template v-if="activeImage">
                  FRAME {{ selectedImageIdx + 1 }} OF {{ inspiration.images.length }} ({{ activeImage.width }}x{{ activeImage.height }})
                </template>
                <template v-else>0 FRAMES</template>
              </span>

              <UiButton
                v-if="activeImage"
                variant="outline"
                size="sm"
                @click="lightboxOpen = true"
              >
                Inspect Full Resolution
              </UiButton>
            </div>
          </div>

          <!-- Thumbnail Selector Strip for Multi-Image Inspirations -->
          <div
            v-if="inspiration.images.length > 1"
            role="list"
            aria-label="Screenshot thumbnails"
            class="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4"
          >
            <button
              v-for="(img, idx) in inspiration.images"
              :key="img.id || idx"
              type="button"
              :aria-pressed="selectedImageIdx === idx"
              :aria-label="`View screenshot ${idx + 1}`"
              class="overflow-hidden rounded-control border aspect-[16/10] bg-canvas"
              :class="selectedImageIdx === idx ? 'border-signal ring-2 ring-signal' : 'border-boundary opacity-80 hover:opacity-100'"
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

          <!-- Tag Links -->
          <div v-if="inspiration.tags?.length" class="mt-6">
            <h2 class="text-xs font-semibold text-ink">Assigned Tags</h2>
            <div class="mt-2 flex flex-wrap gap-2">
              <RouterLink
                v-for="tag in inspiration.tags"
                :key="tag.id"
                :to="`/gallery?tag=${encodeURIComponent(tag.slug)}`"
                class="inline-flex min-h-[44px] items-center rounded-control border border-boundary bg-surface px-3 font-mono text-xs text-muted hover:border-signal hover:text-ink"
              >
                #{{ tag.slug }}
              </RouterLink>
            </div>
          </div>
        </section>

        <!-- Right Column: Verbatim Prompt Library & One-Click Copy (BR-PRM-03) -->
        <section aria-label="Implementation prompts" class="lg:col-span-5">
          <div class="rounded-panel border border-boundary bg-surface p-5">
            <div class="flex items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <p class="font-mono text-xs text-signal">VERBATIM PROMPT SPECIFICATION</p>
                <h2 class="mt-0.5 font-display text-xl font-semibold text-ink">
                  Ready-to-Copy Prompt
                </h2>
              </div>
              <span class="font-mono text-xs tabular-nums text-muted">
                {{ inspiration.prompts?.length || 0 }} {{ inspiration.prompts?.length === 1 ? 'prompt' : 'prompts' }}
              </span>
            </div>

            <!-- Prompt Variant Switcher when multiple prompts exist -->
            <div
              v-if="inspiration.prompts && inspiration.prompts.length > 1"
              role="tablist"
              aria-label="Prompt variants"
              class="mt-3 flex flex-wrap gap-2"
            >
              <button
                v-for="(p, idx) in inspiration.prompts"
                :key="p.id || idx"
                type="button"
                role="tab"
                :aria-selected="selectedPromptIdx === idx"
                class="inline-flex min-h-[44px] items-center gap-1.5 rounded-control border px-3 py-1.5 text-xs font-medium"
                :class="
                  selectedPromptIdx === idx
                    ? 'border-signal bg-elevated text-ink font-semibold'
                    : 'border-boundary bg-canvas text-muted hover:text-ink'
                "
                @click="selectedPromptIdx = idx"
              >
                <span>{{ p.title }}</span>
                <span v-if="p.is_primary" class="font-mono text-[10px] text-signal">[PRIMARY]</span>
              </button>
            </div>

            <div v-if="activePrompt" class="mt-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="text-sm font-semibold text-ink">{{ activePrompt.title }}</h3>
                  <p v-if="activePrompt.target_tool" class="font-mono text-xs text-muted">
                    Target: {{ activePrompt.target_tool }}
                  </p>
                </div>
                <UiBadge v-if="activePrompt.is_primary" tone="accent">PRIMARY</UiBadge>
              </div>

              <pre
                class="mt-3 max-h-[26rem] overflow-auto rounded-control border border-boundary bg-canvas p-4 font-mono text-xs leading-relaxed text-ink whitespace-pre-wrap break-words"
              >{{ activePrompt.prompt_text }}</pre>

              <div class="mt-4">
                <UiButton
                  variant="primary"
                  class="w-full"
                  @click="copyPromptText(activePrompt.prompt_text, activePrompt.id)"
                >
                  <span>
                    {{ copiedPromptId !== null ? 'Copied Verbatim to Clipboard' : 'Copy Prompt to Clipboard' }}
                  </span>
                </UiButton>
              </div>
            </div>

            <div v-else class="mt-4 rounded-control border border-line bg-canvas p-5 text-center">
              <p class="text-sm text-muted">No prompt is attached to this draft yet.</p>
              <RouterLink
                :to="`/curate?edit=${inspiration.slug}`"
                class="mt-3 inline-flex min-h-[44px] items-center rounded-control border border-signal px-4 text-xs font-semibold text-ink hover:bg-elevated"
              >
                Attach Prompt in Curate
              </RouterLink>
            </div>
          </div>
        </section>
      </div>

      <!-- Accessible Lightbox Dialog (Escape closes via Radix Dialog) -->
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
          <div class="overflow-auto rounded-control border border-line bg-canvas p-2">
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
              variant="secondary"
              size="sm"
              :disabled="selectedImageIdx <= 0"
              @click="selectedImageIdx = Math.max(0, selectedImageIdx - 1)"
            >
              Previous Frame
            </UiButton>
            <span class="font-mono text-xs tabular-nums text-muted">
              {{ selectedImageIdx + 1 }} / {{ inspiration.images.length }}
            </span>
            <UiButton
              variant="secondary"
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
