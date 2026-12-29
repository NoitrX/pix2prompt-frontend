import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { useMediaQuery, usePreferredReducedMotion } from '@vueuse/core'
import { detectWebGLSupport } from '@/lib/utils'

const THEME_KEY = 'pix2prompt:theme-v2'
const VIEW_MODE_KEY = 'pix2prompt:force-2d'

export type ThemeMode = 'dark' | 'light'

export const usePreferencesStore = defineStore('preferences', () => {
  const savedTheme = (window.localStorage.getItem(THEME_KEY) as ThemeMode | null) || 'light'
  const theme = ref<ThemeMode>(savedTheme === 'dark' ? 'dark' : 'light')
  const force2D = ref<boolean>(window.localStorage.getItem(VIEW_MODE_KEY) === 'true')
  const allowStatic3DUnderReducedMotion = ref<boolean>(false)
  const orbitPaused = ref<boolean>(false)
  const webglSupported = ref<boolean>(detectWebGLSupport())

  const isCompactViewport = useMediaQuery('(max-width: 767px)')
  const reducedMotion = usePreferredReducedMotion()

  const prefersReducedMotion = computed(() => reducedMotion.value === 'reduce')

  const shouldUse3DUniverse = computed(() => {
    if (!webglSupported.value) return false
    if (isCompactViewport.value) return false
    if (force2D.value) return false
    if (prefersReducedMotion.value && !allowStatic3DUnderReducedMotion.value) return false
    return true
  })

  function applyThemeClass(mode: ThemeMode) {
    document.documentElement.classList.toggle('dark', mode === 'dark')
  }

  applyThemeClass(theme.value)

  watch(theme, (next) => {
    window.localStorage.setItem(THEME_KEY, next)
    applyThemeClass(next)
  })

  watch(force2D, (next) => {
    window.localStorage.setItem(VIEW_MODE_KEY, String(next))
  })

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  function toggleOrbitPause() {
    orbitPaused.value = !orbitPaused.value
  }

  function toggleViewMode() {
    if (prefersReducedMotion.value) {
      if (shouldUse3DUniverse.value) {
        allowStatic3DUnderReducedMotion.value = false
        force2D.value = true
      } else {
        force2D.value = false
        allowStatic3DUnderReducedMotion.value = true
        orbitPaused.value = true
      }
      return
    }
    force2D.value = !force2D.value
  }

  return {
    theme,
    force2D,
    allowStatic3DUnderReducedMotion,
    orbitPaused,
    webglSupported,
    isCompactViewport,
    prefersReducedMotion,
    shouldUse3DUniverse,
    toggleTheme,
    toggleOrbitPause,
    toggleViewMode,
  }
})
