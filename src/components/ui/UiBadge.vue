<script setup lang="ts">
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<{
    tone?: 'neutral' | 'accent' | 'danger'
    class?: string
  }>(),
  {
    tone: 'neutral',
    class: '',
  },
)
</script>

<template>
  <span
    :class="
      cn(
        'inline-flex items-center gap-1.5 rounded-stamp border px-2 py-0.5 font-mono text-xs leading-tight',
        props.tone === 'accent' && 'border-signal bg-signal/15 text-ink font-medium',
        props.tone === 'danger' && 'border-danger bg-danger/10 text-danger font-medium',
        props.tone === 'neutral' && 'border-boundary bg-elevated text-muted',
        props.class,
      )
    "
  >
    <slot />
  </span>
</template>
