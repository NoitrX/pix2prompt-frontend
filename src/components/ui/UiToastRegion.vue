<script setup lang="ts">
import { useToastStore } from '@/stores/useToastStore'

const toastStore = useToastStore()
</script>

<template>
  <div
    aria-live="polite"
    aria-atomic="false"
    class="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3"
  >
    <div
      v-for="notice in toastStore.items"
      :key="notice.id"
      role="status"
      class="pointer-events-auto flex items-start justify-between gap-3 rounded-3xl border-[3px] border-boundary bg-surface px-4 py-3.5 text-sm shadow-brutal"
    >
      <div class="min-w-0">
        <p class="flex items-center gap-2 font-display font-bold text-ink">
          <span
            v-if="notice.tone === 'danger'"
            class="rounded-full border-2 border-boundary bg-[#DC2626] px-2 py-0.5 font-mono text-[11px] text-white"
          >
            ERROR
          </span>
          <span
            v-else
            class="rounded-full border-2 border-boundary bg-[#22C55E] px-2 py-0.5 font-mono text-[11px] text-[#0F172A]"
          >
            OK
          </span>
          <span>{{ notice.title }}</span>
        </p>
        <p v-if="notice.detail" class="mt-1 text-xs text-muted break-words">
          {{ notice.detail }}
        </p>
      </div>
      <button
        type="button"
        class="brutal-press inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full bg-[#FACC15] px-3 font-display text-xs font-bold text-[#0F172A]"
        aria-label="Dismiss notification"
        @click="toastStore.dismiss(notice.id)"
      >
        Close
      </button>
    </div>
  </div>
</template>
