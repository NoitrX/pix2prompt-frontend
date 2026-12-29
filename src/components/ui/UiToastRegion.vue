<script setup lang="ts">
import { useToastStore } from '@/stores/useToastStore'

const toastStore = useToastStore()
</script>

<template>
  <div
    aria-live="polite"
    aria-atomic="false"
    class="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
  >
    <div
      v-for="notice in toastStore.items"
      :key="notice.id"
      role="status"
      class="pointer-events-auto flex items-start justify-between gap-3 rounded-panel border bg-surface px-4 py-3 text-sm shadow-xl"
      :class="notice.tone === 'danger' ? 'border-danger text-ink' : 'border-signal text-ink'"
    >
      <div class="min-w-0">
        <p class="font-semibold text-ink">
          <span v-if="notice.tone === 'danger'" class="mr-1.5 font-mono text-xs text-danger">[ERROR]</span>
          <span v-else class="mr-1.5 font-mono text-xs text-signal">[OK]</span>
          {{ notice.title }}
        </p>
        <p v-if="notice.detail" class="mt-0.5 text-xs text-muted break-words">
          {{ notice.detail }}
        </p>
      </div>
      <button
        type="button"
        class="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-control border border-boundary text-xs text-muted hover:text-ink"
        aria-label="Dismiss notification"
        @click="toastStore.dismiss(notice.id)"
      >
        Close
      </button>
    </div>
  </div>
</template>
