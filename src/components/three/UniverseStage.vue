<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { TresCanvas } from '@tresjs/core'
import { getPopSwatch } from '@/lib/utils'
import type { Category } from '@/types/domain'
import { usePreferencesStore } from '@/stores/usePreferencesStore'
import OrbitalUniverseScene from '@/components/three/OrbitalUniverseScene.vue'
import CategoryAtlasGrid from '@/components/three/CategoryAtlasGrid.vue'
import UiButton from '@/components/ui/UiButton.vue'
import SquiggleText from '@/components/ui/SquiggleText.vue'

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

const clearColor = computed(() => (prefs.theme === 'dark' ? '#0F172A' : '#F4F8FF'))

const activeSwatch = computed(() => {
  const idx = props.categories.findIndex((c) => c.slug === activeCategory.value?.slug)
  return getPopSwatch(idx >= 0 ? idx : 0)
})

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
    <!-- 3D Spatial Pop-Brutalist Universe Stage -->
    <section
      v-if="prefs.shouldUse3DUniverse"
      aria-label="Interactive 3D UI Category Playground"
      class="relative min-h-[calc(100dvh-4.5rem)] w-full overflow-hidden"
    >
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

      <!-- Foreground Neo-Brutalist Sticker HUD -->
      <div
        class="pointer-events-none relative z-10 mx-auto flex min-h-[calc(100dvh-4.5rem)] max-w-7xl flex-col justify-between gap-6 px-4 py-6 sm:px-6 lg:py-8"
      >
        <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div class="brutal-card pointer-events-auto relative max-w-xl p-6">
            <!-- Floating Sticker Compass Icon -->
            <span
              aria-hidden="true"
              class="sticker-pill absolute -right-3 -top-3 flex h-11 w-11 rotate-6 items-center justify-center bg-[#FACC15] text-[#0F172A]"
            >
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2">
                <circle cx="10" cy="10" r="7.5" />
                <polygon points="12.8,7.2 11,11 7.2,12.8 9,9" fill="currentColor" />
              </svg>
            </span>

            <h1
              class="font-display text-[clamp(1.9rem,3.2vw,2.95rem)] font-extrabold leading-[1.08] tracking-tight text-ink"
            >
              3D UI Reference &amp; <SquiggleText color="#FACC15">Prompt Vault</SquiggleText>
            </h1>
            <p class="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Click any floating 3D portal ring or pick a sticker coordinate below to inspect real interface screenshots and copy verbatim prompts.
            </p>
            <div class="mt-5 flex flex-wrap items-center gap-3">
              <RouterLink
                to="/gallery"
                class="brutal-press inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#2563EB] px-5 py-2 font-display text-sm font-bold text-white"
              >
                Browse All References
              </RouterLink>
              <RouterLink
                to="/curate"
                class="brutal-press inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#FACC15] px-5 py-2 font-display text-sm font-bold text-[#0F172A]"
              >
                Paste New Screenshot
              </RouterLink>
            </div>
          </div>

          <!-- Pause Control (>5s motion rule R-39) & 2D Mode Toggle -->
          <div class="pointer-events-auto flex flex-wrap items-center gap-2.5 self-start">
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
              class="sticker-pill inline-flex min-h-[44px] items-center bg-[#FACC15] px-4 font-mono text-xs font-bold text-[#0F172A]"
            >
              STATIC 3D (REDUCED MOTION)
            </span>
            <UiButton variant="outline" size="sm" @click="prefs.toggleViewMode()">
              <span>Switch to 2D Board</span>
            </UiButton>
          </div>
        </div>

        <!-- Bottom Active Portal Sticker Card + Keyboard-Accessible Coordinate Pills -->
        <div class="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end">
          <div
            v-if="activeCategory"
            class="brutal-card pointer-events-auto relative p-5 sm:-rotate-[0.8deg] lg:col-span-5"
          >
            <div class="flex items-center justify-between gap-2">
              <span
                class="inline-flex items-center rounded-full border-2 border-boundary px-3 py-1 font-mono text-xs font-bold shadow-brutal-sm"
                :class="[activeSwatch.bgClass, activeSwatch.textClass]"
              >
                {{ activeCategory.coordinate_code }}
              </span>
              <span
                class="rounded-full border-2 border-boundary bg-elevated px-3 py-0.5 font-mono text-xs font-bold tabular-nums text-ink"
              >
                {{ activeCategory.inspiration_count }}
                {{ activeCategory.inspiration_count === 1 ? 'reference' : 'references' }}
              </span>
            </div>
            <h2 class="mt-3 font-display text-2xl font-extrabold tracking-tight text-ink">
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

          <div class="brutal-card pointer-events-auto p-5 lg:col-span-7">
            <p class="mb-3 font-mono text-xs font-bold text-muted">
              ORBITAL STICKER PORTALS ({{ props.categories.length }} ACTIVE)
            </p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="(cat, idx) in props.categories"
                :key="cat.id"
                type="button"
                class="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-boundary px-3.5 py-1.5 text-left font-display text-xs font-bold shadow-brutal-sm transition-transform hover:-translate-y-0.5"
                :class="
                  activeCategory?.slug === cat.slug
                    ? [getPopSwatch(idx).bgClass, getPopSwatch(idx).textClass]
                    : 'bg-surface text-ink hover:bg-elevated'
                "
                @mouseenter="activeCategory = cat"
                @focus="activeCategory = cat"
                @click="triggerPortalFlyThrough(cat)"
              >
                <span class="font-mono">{{ cat.coordinate_code }}</span>
                <span>{{ cat.name }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2D Fallback Mode Hero + Wave-Divided Navy Category Atlas -->
    <div v-else>
      <section class="bg-canvas pt-8 pb-6 sm:pt-12 sm:pb-10">
        <div class="mx-auto max-w-7xl px-4 sm:px-6">
          <div class="brutal-card relative p-6 sm:p-10">
            <!-- Floating Camera & Sun Sticker Badges -->
            <span
              aria-hidden="true"
              class="sticker-pill absolute -right-3 -top-4 hidden h-12 w-12 rotate-6 items-center justify-center bg-[#FACC15] text-[#0F172A] sm:flex"
            >
              <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <rect x="3" y="6" width="18" height="13" rx="3" />
                <circle cx="12" cy="12.5" r="3.2" />
                <path d="M8.5 6L10 4h4l1.5 2" />
              </svg>
            </span>

            <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div class="max-w-2xl">
                <h1
                  class="font-display text-[clamp(2rem,4.2vw,3.35rem)] font-extrabold leading-[1.08] tracking-tight text-ink"
                >
                  3D UI Reference &amp; <SquiggleText color="#FACC15">Prompt Vault</SquiggleText>
                </h1>
                <p class="mt-4 text-base leading-relaxed text-muted sm:text-lg">
                  Organize your favorite interface screenshots by category and copy ready-to-run build prompts straight into your editor.
                </p>
                <div class="mt-6 flex flex-wrap items-center gap-3">
                  <RouterLink
                    to="/gallery"
                    class="brutal-press inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#2563EB] px-6 py-2.5 font-display text-sm font-bold text-white"
                  >
                    Browse Full Gallery
                  </RouterLink>
                  <RouterLink
                    to="/curate"
                    class="brutal-press inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#FACC15] px-6 py-2.5 font-display text-sm font-bold text-[#0F172A]"
                  >
                    Paste New Screenshot
                  </RouterLink>
                  <UiButton
                    v-if="prefs.webglSupported && !prefs.isCompactViewport"
                    variant="outline"
                    @click="prefs.toggleViewMode()"
                  >
                    {{ prefs.prefersReducedMotion ? 'Open Static 3D Stage' : 'Enable 3D Orbit View' }}
                  </UiButton>
                </div>
              </div>

              <span
                class="sticker-pill inline-flex -rotate-1 self-start bg-[#22C55E] px-3.5 py-1.5 font-mono text-xs font-bold text-[#0F172A] lg:self-end"
              >
                <span v-if="prefs.isCompactViewport">MOBILE 2D BOARD</span>
                <span v-else-if="prefs.prefersReducedMotion">REDUCED-MOTION 2D BOARD</span>
                <span v-else-if="!prefs.webglSupported">WEBGL FALLBACK BOARD</span>
                <span v-else>2D BOARD SELECTED</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <CategoryAtlasGrid :categories="props.categories" />
    </div>

    <!-- Also show the Navy Category Board & Guided 4-Step Flow below the 3D Stage on Desktop -->
    <CategoryAtlasGrid v-if="prefs.shouldUse3DUniverse" :categories="props.categories" />
  </div>
</template>
