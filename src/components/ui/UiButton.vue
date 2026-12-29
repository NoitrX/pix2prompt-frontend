<script setup lang="ts">
import { computed } from 'vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-display font-bold tracking-tight select-none min-h-[44px] px-5 py-2 text-sm border-[2.5px] border-boundary shadow-brutal transition-all duration-150 hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-brutal-hover active:translate-x-[3px] active:translate-y-[3px] active:shadow-brutal-active disabled:opacity-55 disabled:pointer-events-none disabled:shadow-none',
  {
    variants: {
      variant: {
        primary: 'bg-[#2563EB] text-white dark:bg-[#FACC15] dark:text-[#0F172A]',
        secondary: 'bg-[#FACC15] text-[#0F172A] dark:bg-[#2563EB] dark:text-white',
        outline: 'bg-surface text-ink hover:bg-elevated',
        ghost:
          'bg-transparent text-ink border-transparent shadow-none hover:border-boundary hover:bg-surface hover:shadow-brutal-sm',
        danger: 'bg-[#DC2626] text-white',
      },
      size: {
        default: 'min-h-[44px] px-5 py-2 text-sm',
        sm: 'min-h-[44px] px-4 py-1.5 text-xs',
        lg: 'min-h-[50px] px-7 py-3 text-base',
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

const classes = computed(() =>
  cn(buttonVariants({ variant: props.variant, size: props.size }), props.class),
)
</script>

<template>
  <button :type="props.type" :disabled="props.disabled" :class="classes">
    <slot />
  </button>
</template>
