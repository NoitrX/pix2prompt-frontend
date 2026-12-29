<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { TresCanvas } from '@tresjs/core'
import type { Category } from '@/types/domain'
import { usePreferencesStore } from '@/stores/usePreferencesStore'
import OrbitalUniverseScene from '@/components/three/OrbitalUniverseScene.vue'
import CategoryAtlasGrid from '@/components/three/CategoryAtlasGrid.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiBadge from '@/components/ui/UiBadge.vue'

const props = defineProps<{
  categories: Category[]
}>()

const router = useRouter()
const prefs = usePreferencesStore()

const activeCategory = ref<Category | null>(props.categories[0] ?? null)
const sceneRef = ref<InstanceType<typeof OrbitalUniverseScene> | null>(null)

watch(
  () => props.categories,
  (list) => {
    if (!activeCategory.value && list.length > 0) {
      activeCategory.value = list[0]
    } else if (activeCategory.value) {
      const refreshed = list.find((c) => c.slug === activeCategory.value?.slug)
      activeCategory.value = refreshed ?? list[0] ?? null
    }
  },
  { immediate: true },
)

const clearColor = computed(() => (prefs.theme === 'dark' ? '#0D0C0A' : '#F7F4EE'))

function handleHoverPortal(cat: Category | null) {
  if (cat) {
    activeCategory.value = cat
  }
}

function handleEnterPortal(cat: Category) {
  router.push(`/categories/${cat.slug}`)
}

function triggerPortalFlyThrough(cat: Category) {
  activeCategory.value = cat
  if (prefs.shouldUse3DUniverse && sceneRef.value) {
    sceneRef.value.flyToPortal(cat)
  } else {
    handleEnterPortal(cat)
  }
}
</script>

<template>
  <div>
    <!-- 3D Spatial Universe Stage (Desktop WebGL + Motion Permitted) -->
    <section
      v-if="prefs.shouldUse3DUniverse"
      aria-label="Interactive 3D UI Category Observatory"
      class="relative min-h-[calc(100dvh-4.25rem)] w-full overflow-hidden border-b border-line"
    >
      <!-- Persistent WebGL Canvas -->
      <div class="absolute inset-0 z-0 h-full w-full">
        <TresCanvas :clear-color="clearColor" shadows :alpha="false">
          <OrbitalUniverseScene
            ref="sceneRef"
            :categories="props.categories"
            :active-slug="activeCategory?.slug ?? null"
            :paused="prefs.orbitPaused"
            :theme="prefs.theme"
            :reduced-motion="prefs.prefersReducedMotion"
            @hover-portal="handleHoverPortal"
            @enter-portal="handleEnterPortal"
          />
        </TresCanvas>
      </div>

      <!-- Foreground Observatory HUD Overlay -->
      <div class="pointer-events-none relative z-10 mx-auto flex min-h-[calc(100dvh-4.25rem)] max-w-7xl flex-col justify-between gap-6 px-4 py-6 sm:px-6 lg:py-8">
        <!-- Top Asymmetric Brief + Motion Controls -->
        <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div class="pointer-events-auto max-w-xl rounded-panel border border-boundary bg-surface/95 p-5">
            <h1 class="font-display text-[clamp(1.85rem,3.1vw,2.9rem)] font-semibold leading-[1.12] text-ink">
              Spatial UI Reference &amp; Prompt Observatory
            </h1>
            <p class="mt-2.5 text-sm leading-relaxed text-muted sm:text-base">
              Select an orbital portal in 3D space or pick a coordinate below to inspect high-resolution interface layouts and copy verbatim build prompts.
            </p>
            <div class="mt-4 flex flex-wrap items-center gap-2.5">
              <RouterLink
                to="/gallery"
                class="inline-flex min-h-[44px] items-center justify-center rounded-control border border-signal bg-signal px-4 py-2 text-sm font-semibold text-signal-fg hover:brightness-110"
              >
                Browse All References
              </RouterLink>
              <RouterLink
                to="/curate"
                class="inline-flex min-h-[44px] items-center justify-center rounded-control border border-boundary bg-elevated px-4 py-2 text-sm font-medium text-ink hover:border-signal"
              >
                Paste New Screenshot
              </RouterLink>
            </div>
          </div>

          <!-- Pause Control (>5s motion rule R-39) & 2D Mode Toggle -->
          <div class="pointer-events-auto flex flex-wrap items-center gap-2 self-start">
            <UiButton
              v-if="!prefs.prefersReducedMotion"
              variant="secondary"
              size="sm"
              :aria-pressed="prefs.orbitPaused"
              @click="prefs.toggleOrbitPause()"
            >
              <span>{{ prefs.orbitPaused ? 'Resume Orbit' : 'Pause Orbit' }}</span>
            </UiButton>
            <span
              v-else
              class="inline-flex min-h-[44px] items-center rounded-control border border-boundary bg-surface/95 px-3 font-mono text-xs text-muted"
            >
              STATIC 3D (REDUCED MOTION)
            </span>
            <UiButton
              variant="outline"
              size="sm"
              class="bg-surface/95"
              @click="prefs.toggleViewMode()"
            >
              <span>Switch to 2D Atlas</span>
            </UiButton>
          </div>
        </div>

        <!-- Bottom Active Portal Inspector + Keyboard-Accessible Orbital Rail -->
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <div
            v-if="activeCategory"
            class="reticle-corners pointer-events-auto rounded-panel border border-boundary bg-surface/95 p-5 lg:col-span-5"
          >
            <div class="flex items-center justify-between gap-2">
              <UiBadge tone="accent">{{ activeCategory.coordinate_code }}</UiBadge>
              <span class="font-mono text-xs tabular-nums text-muted">
                {{ activeCategory.inspiration_count }}
                {{ activeCategory.inspiration_count === 1 ? 'reference' : 'references' }}
              </span>
            </div>
            <h2 class="mt-2.5 font-display text-2xl font-semibold text-ink">
              {{ activeCategory.name }}
            </h2>
            <p class="mt-1 text-sm text-muted">
              {{ activeCategory.description }}
            </p>
            <div class="mt-4">
              <UiButton variant="primary" @click="triggerPortalFlyThrough(activeCategory)">
                Enter {{ activeCategory.name }} Portal
              </UiButton>
            </div>
          </div>

          <div class="pointer-events-auto rounded-panel border border-boundary bg-surface/95 p-4 lg:col-span-7">
            <p class="mb-2.5 font-mono text-xs text-muted">
              ORBITAL COORDINATES ({{ props.categories.length }} ACTIVE PORTALS)
            </p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="cat in props.categories"
                :key="cat.id"
                type="button"
                class="inline-flex min-h-[44px] items-center gap-2 rounded-control border px-3 py-1.5 text-left text-xs font-medium transition-colors"
                :class="
                  activeCategory?.slug === cat.slug
                    ? 'border-signal bg-elevated text-ink font-semibold'
                    : 'border-boundary bg-canvas text-muted hover:border-signal hover:text-ink'
                "
                @mouseenter="activeCategory = cat"
                @focus="activeCategory = cat"
                @click="triggerPortalFlyThrough(cat)"
              >
                <span class="font-mono text-signal">{{ cat.coordinate_code }}</span>
                <span>{{ cat.name }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2D Fallback Mode (Mobile, Reduced Motion, No WebGL, or User Toggled) -->
    <div v-else>
      <section class="border-b border-line bg-surface/50">
        <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
          <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div class="max-w-2xl">
              <h1 class="font-display text-[clamp(1.85rem,4vw,3rem)] font-semibold leading-tight text-ink">
                Spatial UI Reference &amp; Prompt Observatory
              </h1>
              <p class="mt-3 text-base text-muted">
                Browse curated interface screenshots organized by domain and copy structured prompts directly into your coding workflow.
              </p>
              <div class="mt-5 flex flex-wrap items-center gap-3">
                <RouterLink
                  to="/gallery"
                  class="inline-flex min-h-[44px] items-center justify-center rounded-control border border-signal bg-signal px-4 py-2 text-sm font-semibold text-signal-fg hover:brightness-110"
                >
                  Browse Full Gallery
                </RouterLink>
                <RouterLink
                  to="/curate"
                  class="inline-flex min-h-[44px] items-center justify-center rounded-control border border-boundary bg-elevated px-4 py-2 text-sm font-medium text-ink hover:border-signal"
                >
                  Paste New Screenshot
                </RouterLink>
                <UiButton
                  v-if="prefs.webglSupported && !prefs.isCompactViewport"
                  variant="outline"
                  size="sm"
                  @click="prefs.toggleViewMode()"
                >
                  {{ prefs.prefersReducedMotion ? 'Open Static 3D Stage' : 'Enable 3D Orbit View' }}
                </UiButton>
              </div>
            </div>

            <p class="font-mono text-xs text-muted">
              <span v-if="prefs.isCompactViewport">MOBILE 2D ATLAS ACTIVE</span>
              <span v-else-if="prefs.prefersReducedMotion">REDUCED-MOTION 2D ATLAS ACTIVE</span>
              <span v-else-if="!prefs.webglSupported">WEBGL FALLBACK 2D ATLAS ACTIVE</span>
              <span v-else>2D ATLAS MODE SELECTED</span>
            </p>
          </div>
        </div>
      </section>

      <CategoryAtlasGrid :categories="props.categories" />
    </div>
  </div>
</template>
