<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { usePreferencesStore } from '@/stores/usePreferencesStore'
import { useFavoritesStore } from '@/stores/useFavoritesStore'
import UiDialog from '@/components/ui/UiDialog.vue'

const route = useRoute()
const prefs = usePreferencesStore()
const favorites = useFavoritesStore()
const mobileMenuOpen = ref(false)

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false
  },
)

const navItems = [
  { to: '/', label: 'Universe', match: (path: string) => path === '/' },
  {
    to: '/gallery',
    label: 'Gallery',
    match: (path: string) => path.startsWith('/gallery') || path.startsWith('/categories') || path.startsWith('/inspirations'),
  },
  { to: '/favorites', label: 'Favorites', match: (path: string) => path.startsWith('/favorites') },
  { to: '/curate', label: 'Curate', match: (path: string) => path.startsWith('/curate') },
]
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-control focus:bg-signal focus:px-4 focus:py-2.5 focus:font-semibold focus:text-signal-fg"
    >
      Skip to main content
    </a>

    <div class="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
      <RouterLink
        to="/"
        class="inline-flex min-h-[44px] items-center gap-2.5 rounded-control px-2 py-1 text-ink hover:bg-elevated"
      >
        <span
          aria-hidden="true"
          class="inline-flex h-7 items-center rounded-stamp border border-signal bg-signal/15 px-1.5 font-mono text-xs font-medium text-ink"
        >
          P2P
        </span>
        <span class="font-display text-lg font-semibold tracking-tight">Pix2Prompt</span>
      </RouterLink>

      <nav aria-label="Primary navigation" class="hidden md:flex md:items-center md:gap-1.5">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :aria-current="item.match(route.path) ? 'page' : undefined"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-control border px-3.5 py-2 text-sm font-medium transition-colors"
          :class="
            item.match(route.path)
              ? 'border-signal bg-elevated text-ink font-semibold'
              : 'border-transparent text-muted hover:border-boundary hover:bg-surface hover:text-ink'
          "
        >
          <span>{{ item.label }}</span>
          <span
            v-if="item.to === '/favorites' && favorites.count > 0"
            class="rounded-stamp border border-boundary bg-canvas px-1.5 py-0.5 font-mono text-xs tabular-nums text-ink"
          >
            {{ favorites.count }}
          </span>
        </RouterLink>
      </nav>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-control border border-boundary bg-surface px-3 py-2 text-xs font-medium text-ink hover:border-signal hover:bg-elevated"
          :aria-label="prefs.theme === 'dark' ? 'Switch to Archival Light theme' : 'Switch to Deep Observatory Dark theme'"
          :aria-pressed="prefs.theme === 'light'"
          @click="prefs.toggleTheme()"
        >
          <svg
            v-if="prefs.theme === 'dark'"
            aria-hidden="true"
            class="h-4 w-4 text-signal"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
          >
            <circle cx="10" cy="10" r="4" />
            <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M15.7 4.3l-1.4 1.4M5.7 14.3l-1.4 1.4" />
          </svg>
          <svg
            v-else
            aria-hidden="true"
            class="h-4 w-4 text-signal"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
          >
            <path d="M15.5 12.8A6.5 6.5 0 0 1 7.2 4.5a6.5 6.5 0 1 0 8.3 8.3Z" />
          </svg>
          <span class="hidden sm:inline">{{ prefs.theme === 'dark' ? 'Light Table' : 'Observatory' }}</span>
        </button>

        <button
          type="button"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-control border border-boundary bg-surface px-3 py-2 text-sm font-medium text-ink hover:border-signal md:hidden"
          :aria-expanded="mobileMenuOpen"
          aria-controls="mobile-nav-dialog"
          @click="mobileMenuOpen = true"
        >
          <svg
            aria-hidden="true"
            class="h-4 w-4"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
          >
            <path d="M2.5 5h13M2.5 9h13M2.5 13h13" stroke-linecap="square" />
          </svg>
          <span>Menu</span>
        </button>
      </div>
    </div>

    <UiDialog
      id="mobile-nav-dialog"
      v-model:open="mobileMenuOpen"
      title="Navigation"
      description="Jump to any section of the UI reference vault."
      max-width-class="max-w-sm"
    >
      <nav aria-label="Mobile navigation" class="flex flex-col gap-2">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :aria-current="item.match(route.path) ? 'page' : undefined"
          class="flex min-h-[48px] items-center justify-between rounded-control border px-4 py-2.5 text-base font-medium"
          :class="
            item.match(route.path)
              ? 'border-signal bg-elevated text-ink font-semibold'
              : 'border-boundary bg-canvas text-ink hover:border-signal'
          "
        >
          <span>{{ item.label }}</span>
          <span
            v-if="item.to === '/favorites' && favorites.count > 0"
            class="rounded-stamp border border-boundary bg-surface px-2 py-0.5 font-mono text-xs tabular-nums"
          >
            {{ favorites.count }} saved
          </span>
        </RouterLink>
      </nav>
    </UiDialog>
  </header>
</template>
