<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'radix-vue'
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    description?: string
    maxWidthClass?: string
  }>(),
  {
    description: '',
    maxWidthClass: 'max-w-2xl',
  },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()
</script>

<template>
  <DialogRoot :open="props.open" @update:open="(val) => emit('update:open', val)">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-black/75 transition-opacity" />
      <DialogContent
        :class="
          cn(
            'fixed left-1/2 top-1/2 z-50 w-[calc(100vw-1.5rem)] -translate-x-1/2 -translate-y-1/2 max-h-[90dvh] overflow-y-auto rounded-panel border border-boundary bg-surface p-5 sm:p-6 text-ink shadow-2xl',
            props.maxWidthClass,
          )
        "
      >
        <div class="flex items-start justify-between gap-4 border-b border-line pb-3">
          <div>
            <DialogTitle class="font-display text-xl font-semibold text-ink">
              {{ props.title }}
            </DialogTitle>
            <DialogDescription v-if="props.description" class="mt-1 text-sm text-muted">
              {{ props.description }}
            </DialogDescription>
          </div>
          <DialogClose
            class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control border border-boundary bg-elevated text-ink hover:border-signal"
            aria-label="Close dialog"
          >
            <svg
              aria-hidden="true"
              class="h-4 w-4"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
            >
              <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" stroke-linecap="square" />
            </svg>
          </DialogClose>
        </div>

        <div class="mt-4">
          <slot />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
