<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <footer class="border-t-[3px] border-boundary bg-[#0F172A] text-[#F8FAFC]">
    <div
      class="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-7 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6"
    >
      <div class="flex flex-wrap items-center gap-3">
        <span
          class="inline-flex -rotate-2 items-center rounded-full border-2 border-[#F8FAFC] bg-[#FACC15] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0F172A]"
        >
          P2P
        </span>
        <span class="font-display text-base font-extrabold text-[#F8FAFC]">Pix2Prompt</span>
        <span aria-hidden="true" class="text-[#CBD5E1]">/</span>
        <span class="text-[#CBD5E1]">3D UI Reference &amp; Prompt Vault</span>
      </div>

      <nav aria-label="Footer navigation" class="flex flex-wrap items-center gap-2.5">
        <RouterLink
          to="/"
          class="inline-flex min-h-[44px] items-center rounded-full border-2 border-[#F8FAFC]/40 px-4 font-display text-xs font-bold text-[#F8FAFC] transition-colors hover:border-[#F8FAFC] hover:bg-[#2563EB]"
        >
          Universe
        </RouterLink>
        <RouterLink
          to="/gallery"
          class="inline-flex min-h-[44px] items-center rounded-full border-2 border-[#F8FAFC]/40 px-4 font-display text-xs font-bold text-[#F8FAFC] transition-colors hover:border-[#F8FAFC] hover:bg-[#EC4899] hover:text-[#0F172A]"
        >
          Gallery
        </RouterLink>
        <RouterLink
          to="/favorites"
          class="inline-flex min-h-[44px] items-center rounded-full border-2 border-[#F8FAFC]/40 px-4 font-display text-xs font-bold text-[#F8FAFC] transition-colors hover:border-[#F8FAFC] hover:bg-[#FACC15] hover:text-[#0F172A]"
        >
          Favorites
        </RouterLink>
        <RouterLink
          to="/curate"
          class="inline-flex min-h-[44px] items-center rounded-full border-2 border-[#F8FAFC]/40 px-4 font-display text-xs font-bold text-[#F8FAFC] transition-colors hover:border-[#F8FAFC] hover:bg-[#22C55E] hover:text-[#0F172A]"
        >
          Curate
        </RouterLink>
      </nav>
    </div>
  </footer>
</template>
