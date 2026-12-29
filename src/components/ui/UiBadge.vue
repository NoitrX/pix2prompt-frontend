<script setup lang="ts">
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<{
    tone?: 'neutral' | 'accent' | 'yellow' | 'pink' | 'green' | 'olive' | 'danger'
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
        'inline-flex items-center gap-1.5 rounded-full border-2 border-boundary px-3 py-0.5 font-mono text-xs font-bold leading-tight shadow-brutal-sm',
        props.tone === 'accent' && 'bg-[#2563EB] text-white',
        props.tone === 'yellow' && 'bg-[#FACC15] text-[#0F172A]',
        props.tone === 'pink' && 'bg-[#EC4899] text-[#0F172A]',
        props.tone === 'green' && 'bg-[#22C55E] text-[#0F172A]',
        props.tone === 'olive' && 'bg-[#856404] text-white',
        props.tone === 'danger' && 'bg-[#DC2626] text-white',
        props.tone === 'neutral' && 'bg-surface text-ink',
        props.class,
      )
    "
  >
    <slot />
  </span>
</template>
