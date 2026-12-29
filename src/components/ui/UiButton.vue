<script setup lang="ts">
import { computed } from 'vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-control font-medium transition-colors select-none min-h-[44px] px-4 py-2 text-sm border disabled:opacity-55 disabled:pointer-events-none active:translate-y-[1px]',
  {
    variants: {
      variant: {
        primary:
          'bg-signal text-signal-fg border-signal hover:brightness-110 active:brightness-95 font-semibold',
        secondary:
          'bg-elevated text-ink border-boundary hover:bg-surface hover:border-signal',
        outline:
          'bg-transparent text-ink border-boundary hover:bg-elevated hover:border-ink',
        ghost:
          'bg-transparent text-ink border-transparent hover:bg-elevated hover:border-boundary',
        danger:
          'bg-transparent text-danger border-danger hover:bg-danger/10',
      },
      size: {
        default: 'min-h-[44px] px-4 py-2 text-sm',
        sm: 'min-h-[44px] px-3 py-1.5 text-xs',
        lg: 'min-h-[48px] px-6 py-2.5 text-base',
        icon: 'min-h-[44px] min-w-[44px] p-2',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
)

type ButtonVariants = VariantProps<typeof buttonVariants>

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariants['variant']
    size?: ButtonVariants['size']
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    class?: string
  }>(),
  {
    variant: 'primary',
    size: 'default',
    type: 'button',
    disabled: false,
    class: '',
  },
)

const classes = computed(() => cn(buttonVariants({ variant: props.variant, size: props.size }), props.class))
</script>

<template>
  <button :type="props.type" :disabled="props.disabled" :class="classes">
    <slot />
  </button>
</template>
