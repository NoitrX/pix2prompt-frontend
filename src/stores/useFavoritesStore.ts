import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'

const FAVORITES_KEY = 'pix2prompt:favorites'

function readInitialFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string' && item.length > 0)
    }
    return []
  } catch {
    return []
  }
}

export const useFavoritesStore = defineStore('favorites', () => {
  const slugs = ref<string[]>(readInitialFavorites())

  watch(
    slugs,
    (next) => {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next))
    },
    { deep: true },
  )

  const count = computed(() => slugs.value.length)

  function isFavorite(slug: string): boolean {
    return slugs.value.includes(slug)
  }

  function toggleFavorite(slug: string): boolean {
    const idx = slugs.value.indexOf(slug)
    if (idx >= 0) {
      slugs.value.splice(idx, 1)
      return false
    }
    slugs.value.unshift(slug)
    return true
  }

  function removeFavorite(slug: string) {
    slugs.value = slugs.value.filter((item) => item !== slug)
  }

  function clearAll() {
    slugs.value = []
  }

  return {
    slugs,
    count,
    isFavorite,
    toggleFavorite,
    removeFavorite,
    clearAll,
  }
})
