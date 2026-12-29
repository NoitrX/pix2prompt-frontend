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
      <DialogOverlay class="fixed inset-0 z-50 bg-[#0F172A]/70" />
      <DialogContent
        :class="
          cn(
            'fixed left-1/2 top-1/2 z-50 w-[calc(100vw-1.5rem)] -translate-x-1/2 -translate-y-1/2 max-h-[90dvh] overflow-y-auto rounded-3xl border-[3px] border-boundary bg-surface p-5 sm:p-7 text-ink shadow-brutal-lg',
            props.maxWidthClass,
          )
        "
      >
        <div class="flex items-start justify-between gap-4 border-b-2 border-boundary pb-4">
          <div>
            <DialogTitle class="font-display text-2xl font-extrabold tracking-tight text-ink">
              {{ props.title }}
            </DialogTitle>
            <DialogDescription v-if="props.description" class="mt-1 text-sm text-muted">
              {{ props.description }}
            </DialogDescription>
          </div>
          <DialogClose
            class="brutal-press inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#FACC15] text-[#0F172A]"
            aria-label="Close dialog"
          >
            <svg
              aria-hidden="true"
              class="h-4 w-4"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="2.4"
            >
              <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" stroke-linecap="round" />
            </svg>
          </DialogClose>
        </div>

        <div class="mt-5">
          <slot />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
