<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { getPopSwatch, resolveMediaUrl } from '@/lib/utils'
import { getCoverImage, getPrimaryPrompt, type Inspiration } from '@/types/domain'
import { useFavoritesStore } from '@/stores/useFavoritesStore'
import { useToastStore } from '@/stores/useToastStore'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'

const props = withDefaults(
  defineProps<{
    inspiration: Inspiration
    priority?: boolean
  }>(),
  {
    priority: false,
  },
)

const emit = defineEmits<{
  'select-tag': [tagSlug: string]
}>()

const favorites = useFavoritesStore()
const toast = useToastStore()
const copiedJustNow = ref(false)

const cover = computed(() => getCoverImage(props.inspiration))
const primaryPrompt = computed(() => getPrimaryPrompt(props.inspiration))
const saved = computed(() => favorites.isFavorite(props.inspiration.slug))
const swatch = computed(() => getPopSwatch((props.inspiration.category_id || 1) - 1))

async function copyPrimaryPrompt() {
  if (!primaryPrompt.value) {
    toast.push('No prompt attached', 'Open Curate to attach a prompt to this reference.', 'danger')
    return
  }
  try {
    await navigator.clipboard.writeText(primaryPrompt.value.prompt_text)
    copiedJustNow.value = true
    toast.push('Prompt copied verbatim', `"${props.inspiration.title}" is on your clipboard.`)
    window.setTimeout(() => {
      copiedJustNow.value = false
    }, 2000)
  } catch {
    toast.push(
      'Clipboard permission blocked',
      'Open the reference detail view to select and copy manually.',
      'danger',
    )
  }
}

function handleToggleFavorite() {
  const added = favorites.toggleFavorite(props.inspiration.slug)
  toast.push(
    added ? 'Saved to Favorites' : 'Removed from Favorites',
    props.inspiration.title,
  )
}
</script>

<template>
  <article
    class="group flex flex-col overflow-hidden rounded-3xl border-[3px] border-boundary bg-surface shadow-brutal-lg transition-transform duration-150 hover:-translate-y-1"
  >
    <RouterLink
      :to="`/inspirations/${props.inspiration.slug}`"
      class="relative block aspect-[16/10] w-full overflow-hidden border-b-[3px] border-boundary bg-elevated"
    >
      <img
        v-if="cover"
        :src="resolveMediaUrl(cover.file_path)"
        :alt="`UI screenshot preview for ${props.inspiration.title}`"
        :width="cover.width || 1280"
        :height="cover.height || 800"
        :loading="props.priority ? undefined : 'lazy'"
        :fetchpriority="props.priority ? 'high' : undefined"
        class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
      <div
        v-else
        class="flex h-full w-full items-center justify-center font-mono text-xs font-bold text-muted"
      >
        [NO SCREENSHOT ATTACHED]
      </div>

      <span
        v-if="props.inspiration.status === 'draft'"
        class="absolute left-3 top-3 -rotate-2 rounded-full border-2 border-boundary bg-[#FACC15] px-3 py-0.5 font-mono text-xs font-bold text-[#0F172A] shadow-brutal-sm"
      >
        DRAFT
      </span>
    </RouterLink>

    <div class="flex flex-1 flex-col justify-between gap-4 p-5">
      <div>
        <div class="flex items-center justify-between gap-2">
          <RouterLink
            v-if="props.inspiration.category"
            :to="`/categories/${props.inspiration.category.slug}`"
            class="inline-flex min-h-[44px] items-center"
          >
            <span
              class="inline-flex items-center gap-1.5 rounded-full border-2 border-boundary px-3 py-1 font-mono text-xs font-bold shadow-brutal-sm transition-transform hover:rotate-0"
              :class="[swatch.bgClass, swatch.textClass, swatch.tiltClass]"
            >
              <span>{{ props.inspiration.category.coordinate_code }}</span>
              <span>/</span>
              <span>{{ props.inspiration.category.name }}</span>
            </span>
          </RouterLink>

          <button
            type="button"
            class="brutal-press inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full"
            :class="
              saved
                ? 'bg-[#EC4899] text-[#0F172A]'
                : 'bg-surface text-ink hover:bg-[#FACC15] hover:text-[#0F172A]'
            "
            :aria-pressed="saved"
            :aria-label="
              saved
                ? `Remove ${props.inspiration.title} from favorites`
                : `Save ${props.inspiration.title} to favorites`
            "
            @click="handleToggleFavorite"
          >
            <svg
              aria-hidden="true"
              class="h-4 w-4"
              viewBox="0 0 18 18"
              :fill="saved ? 'currentColor' : 'none'"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M4.5 2.75h9v12.5L9 12l-4.5 3.25V2.75Z" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <h3 class="mt-3 font-display text-xl font-extrabold leading-snug tracking-tight text-ink">
          <RouterLink
            :to="`/inspirations/${props.inspiration.slug}`"
            class="hover:text-[#2563EB] dark:hover:text-[#FACC15]"
          >
            {{ props.inspiration.title }}
          </RouterLink>
        </h3>

        <p v-if="props.inspiration.description" class="mt-1.5 line-clamp-2 text-sm text-muted">
          {{ props.inspiration.description }}
        </p>

        <div v-if="props.inspiration.tags?.length" class="mt-3.5 flex flex-wrap gap-1.5">
          <button
            v-for="tag in props.inspiration.tags"
            :key="tag.id"
            type="button"
            class="inline-flex min-h-[44px] items-center rounded-full px-0.5"
            :aria-label="`Filter by tag ${tag.name}`"
            @click="emit('select-tag', tag.slug)"
          >
            <UiBadge class="hover:bg-[#FACC15] hover:text-[#0F172A]">
              #{{ tag.slug }}
            </UiBadge>
          </button>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 border-t-2 border-boundary pt-4">
        <UiButton
          :variant="copiedJustNow ? 'secondary' : 'primary'"
          size="sm"
          class="flex-1"
          :disabled="!primaryPrompt"
          @click="copyPrimaryPrompt"
        >
          <svg
            v-if="!copiedJustNow"
            aria-hidden="true"
            class="h-4 w-4 shrink-0"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="6" y="6" width="9" height="9" rx="2" />
            <path d="M3 12V3h9" stroke-linecap="round" />
          </svg>
          <svg
            v-else
            aria-hidden="true"
            class="h-4 w-4 shrink-0"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
          >
            <path d="M3.5 9.5L7.2 13L14.5 5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>{{ copiedJustNow ? 'Copied Prompt!' : 'Copy Prompt' }}</span>
        </UiButton>

        <RouterLink
          :to="`/inspirations/${props.inspiration.slug}`"
          class="brutal-press inline-flex min-h-[44px] items-center justify-center rounded-full bg-surface px-4 py-2 font-display text-xs font-bold text-ink hover:bg-[#FACC15] hover:text-[#0F172A]"
        >
          Inspect
        </RouterLink>
      </div>
    </div>
  </article>
</template>
