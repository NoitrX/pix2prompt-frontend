<script setup lang="ts">
withDefaults(
  defineProps<{
    color?: string
  }>(),
  {
    color: '#FACC15',
  },
)
</script>

<template>
  <span class="relative inline-block">
    <span class="relative z-10"><slot /></span>
    <svg
      aria-hidden="true"
      viewBox="0 0 220 18"
      preserveAspectRatio="none"
      class="pointer-events-none absolute -bottom-2 left-0 z-0 h-3.5 w-full overflow-visible"
    >
      <path
        d="M3 12 C 28 3, 52 17, 78 9 C 104 2, 128 16, 154 8 C 178 2, 198 15, 217 9"
        fill="none"
        :stroke="color"
        stroke-width="6"
        stroke-linecap="round"
      />
      <path
        d="M3 12 C 28 3, 52 17, 78 9 C 104 2, 128 16, 154 8 C 178 2, 198 15, 217 9"
        fill="none"
        stroke="#0F172A"
        stroke-width="2"
        stroke-linecap="round"
      />
    </svg>
  </span>
</template>
