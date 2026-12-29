import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { ADMIN_STORAGE_KEY, verifyAdminKey } from '@/services/api'

export const useAdminStore = defineStore('admin', () => {
  const adminKey = ref<string>(window.localStorage.getItem(ADMIN_STORAGE_KEY) || '')
  const isVerified = ref<boolean>(false)
  const checking = ref<boolean>(false)

  const hasSavedKey = computed(() => adminKey.value.trim().length > 0)

  async function authenticate(candidateKey: string): Promise<boolean> {
    const trimmed = candidateKey.trim()
    if (!trimmed) return false
    checking.value = true
    try {
      const ok = await verifyAdminKey(trimmed)
      if (ok) {
        adminKey.value = trimmed
        isVerified.value = true
        window.localStorage.setItem(ADMIN_STORAGE_KEY, trimmed)
        return true
      }
      return false
    } catch {
      isVerified.value = false
      return false
    } finally {
      checking.value = false
    }
  }

  async function checkExistingSession(): Promise<boolean> {
    if (!adminKey.value) {
      isVerified.value = false
      return false
    }
    return authenticate(adminKey.value)
  }

  function signOut() {
    adminKey.value = ''
    isVerified.value = false
    window.localStorage.removeItem(ADMIN_STORAGE_KEY)
  }

  return {
    adminKey,
    isVerified,
    checking,
    hasSavedKey,
    authenticate,
    checkExistingSession,
    signOut,
  }
})
