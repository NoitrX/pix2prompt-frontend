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
    match: (path: string) =>
      path.startsWith('/gallery') ||
      path.startsWith('/categories') ||
      path.startsWith('/inspirations'),
  },
  { to: '/favorites', label: 'Favorites', match: (path: string) => path.startsWith('/favorites') },
  { to: '/curate', label: 'Curate', match: (path: string) => path.startsWith('/curate') },
]
</script>

<template>
  <header class="sticky top-0 z-40 border-b-[3px] border-boundary bg-surface">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:border-2 focus:border-[#0F172A] focus:bg-[#FACC15] focus:px-5 focus:py-2.5 focus:font-display focus:font-bold focus:text-[#0F172A]"
    >
      Skip to main content
    </a>

    <div class="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
      <RouterLink
        to="/"
        class="group inline-flex min-h-[44px] min-w-0 items-center gap-2 rounded-full px-1 py-1 text-ink sm:gap-2.5 sm:px-2"
      >
        <span
          aria-hidden="true"
          class="inline-flex h-7 shrink-0 -rotate-3 items-center rounded-full border-[2.5px] border-boundary bg-[#FACC15] px-2 font-mono text-xs font-bold text-[#0F172A] shadow-brutal-sm transition-transform group-hover:rotate-0 sm:h-8 sm:px-2.5"
        >
          P2P
        </span>
        <span class="truncate font-display text-lg font-extrabold tracking-tight sm:text-xl">Pix2Prompt</span>
      </RouterLink>

      <nav aria-label="Primary navigation" class="hidden md:flex md:items-center md:gap-2.5">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :aria-current="item.match(route.path) ? 'page' : undefined"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-full border-[2.5px] px-4 py-1.5 font-display text-sm font-bold transition-all"
          :class="
            item.match(route.path)
              ? 'border-boundary bg-[#2563EB] text-white shadow-brutal-sm dark:bg-[#FACC15] dark:text-[#0F172A]'
              : 'border-transparent text-ink hover:border-boundary hover:bg-elevated hover:shadow-brutal-sm'
          "
        >
          <span>{{ item.label }}</span>
          <span
            v-if="item.to === '/favorites' && favorites.count > 0"
            class="rounded-full border-2 border-[#0F172A] bg-[#EC4899] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[#0F172A]"
          >
            {{ favorites.count }}
          </span>
        </RouterLink>
      </nav>

      <div class="flex shrink-0 items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          class="brutal-press inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full bg-[#FACC15] px-2.5 py-1.5 font-display text-xs font-bold text-[#0F172A] dark:bg-surface dark:text-ink sm:px-4"
          :aria-label="
            prefs.theme === 'dark' ? 'Switch to Sunny Light theme' : 'Switch to Deep Navy Dark theme'
          "
          :aria-pressed="prefs.theme === 'dark'"
          @click="prefs.toggleTheme()"
        >
          <svg
            v-if="prefs.theme === 'dark'"
            aria-hidden="true"
            class="h-4 w-4 text-[#FACC15]"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="10" cy="10" r="4" />
            <path
              d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M15.7 4.3l-1.4 1.4M5.7 14.3l-1.4 1.4"
              stroke-linecap="round"
            />
          </svg>
          <svg
            v-else
            aria-hidden="true"
            class="h-4 w-4 text-[#0F172A]"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M15.5 12.8A6.5 6.5 0 0 1 7.2 4.5a6.5 6.5 0 1 0 8.3 8.3Z" />
          </svg>
          <span class="hidden sm:inline">{{ prefs.theme === 'dark' ? 'Sunny Mode' : 'Navy Mode' }}</span>
        </button>

        <button
          type="button"
          class="brutal-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#2563EB] px-3 py-1.5 font-display text-xs font-bold text-white sm:text-sm md:hidden"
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
            stroke-width="2.2"
          >
            <path d="M2.5 5h13M2.5 9h13M2.5 13h13" stroke-linecap="round" />
          </svg>
          <span>Menu</span>
        </button>
      </div>
    </div>

    <UiDialog
      id="mobile-nav-dialog"
      v-model:open="mobileMenuOpen"
      title="Navigation"
      description="Jump to any workspace in Pix2Prompt."
      max-width-class="max-w-sm"
    >
      <nav aria-label="Mobile navigation" class="flex flex-col gap-3">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :aria-current="item.match(route.path) ? 'page' : undefined"
          class="brutal-press flex min-h-[48px] items-center justify-between rounded-full px-5 py-2.5 font-display text-base font-bold"
          :class="
            item.match(route.path)
              ? 'bg-[#2563EB] text-white dark:bg-[#FACC15] dark:text-[#0F172A]'
              : 'bg-surface text-ink'
          "
        >
          <span>{{ item.label }}</span>
          <span
            v-if="item.to === '/favorites' && favorites.count > 0"
            class="rounded-full border-2 border-[#0F172A] bg-[#EC4899] px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums text-[#0F172A]"
          >
            {{ favorites.count }} saved
          </span>
        </RouterLink>
      </nav>
    </UiDialog>
  </header>
</template>
