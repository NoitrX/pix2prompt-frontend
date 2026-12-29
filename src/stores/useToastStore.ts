import { ref } from 'vue'
import { defineStore } from 'pinia'

export interface ToastNotice {
  id: number
  title: string
  detail?: string
  tone: 'default' | 'danger'
}

export const useToastStore = defineStore('toast', () => {
  const items = ref<ToastNotice[]>([])
  let nextId = 1

  function push(title: string, detail?: string, tone: 'default' | 'danger' = 'default') {
    const id = nextId++
    items.value.push({ id, title, detail, tone })
    window.setTimeout(() => {
      dismiss(id)
    }, 3800)
  }

  function dismiss(id: number) {
    items.value = items.value.filter((t) => t.id !== id)
  }

  return {
    items,
    push,
    dismiss,
  }
})
