<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { getPopSwatch } from '@/lib/utils'
import type { Category } from '@/types/domain'
import SquiggleText from '@/components/ui/SquiggleText.vue'

defineProps<{
  categories: Category[]
}>()

const workflowSteps = [
  {
    num: '1',
    title: 'Pick a Domain Portal',
    desc: 'Jump into Dashboard, SaaS, Mobile, or Finance portals from the 3D ring or 2D board.',
    swatchClass: 'bg-[#2563EB] text-white',
    tilt: '-rotate-1',
  },
  {
    num: '2',
    title: 'Paste UI Screenshot',
    desc: 'Open Curate and hit Ctrl+V to drop screenshots straight from your clipboard.',
    swatchClass: 'bg-[#FACC15] text-[#0F172A]',
    tilt: 'rotate-1',
  },
  {
    num: '3',
    title: 'Pair Verbatim Prompt',
    desc: 'Attach the exact layout prompt with preserved indentation and target coding tool.',
    swatchClass: 'bg-[#EC4899] text-[#0F172A]',
    tilt: '-rotate-1',
  },
  {
    num: '4',
    title: 'Copy in One Click',
    desc: 'Filter by intersecting tags and copy ready-to-run UI prompts into your editor.',
    swatchClass: 'bg-[#22C55E] text-[#0F172A]',
    tilt: 'rotate-1',
  },
]
</script>

<template>
  <div>
    <!-- Curved Organic Wave Divider into High-Contrast Dark Slate-Navy Section -->
    <div aria-hidden="true" class="w-full overflow-hidden bg-canvas leading-none">
      <svg
        viewBox="0 0 1440 74"
        preserveAspectRatio="none"
        class="block h-10 w-full sm:h-14"
      >
        <path
          d="M0 36 C 240 76, 480 -4, 720 34 C 960 72, 1200 6, 1440 38 L 1440 74 L 0 74 Z"
          fill="#0F172A"
        />
        <path
          d="M0 36 C 240 76, 480 -4, 720 34 C 960 72, 1200 6, 1440 38"
          fill="none"
          stroke="#0F172A"
          stroke-width="4"
        />
      </svg>
    </div>

    <!-- High-Contrast Dark Navy Section where Colorful Cards Pop with Crisp White Borders -->
    <section aria-labelledby="atlas-heading" class="bg-[#0F172A] py-12 text-[#F8FAFC] sm:py-16">
      <div class="mx-auto max-w-7xl px-4 sm:px-6">
        <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span
              class="inline-flex -rotate-2 items-center rounded-full border-2 border-[#F8FAFC] bg-[#EC4899] px-3.5 py-1 font-mono text-xs font-bold text-[#0F172A]"
            >
              CATEGORY PORTALS
            </span>
            <h2
              id="atlas-heading"
              class="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-4xl"
            >
              Explore Interfaces by <SquiggleText color="#FACC15">Domain</SquiggleText>
            </h2>
          </div>
          <p class="max-w-md text-sm text-[#CBD5E1] sm:text-base">
            Every portal is loaded live from MySQL. Pick any card to inspect UI screenshots and copy verbatim build prompts.
          </p>
        </div>

        <div class="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <RouterLink
            v-for="(cat, idx) in categories"
            :key="cat.id"
            :to="`/categories/${cat.slug}`"
            class="group relative flex flex-col justify-between rounded-3xl border-[3px] border-[#F8FAFC] bg-[#1E293B] p-6 shadow-brutal-white transition-transform duration-150 hover:-translate-y-1.5 hover:rotate-0"
            :class="idx % 2 === 0 ? 'sm:-rotate-[0.6deg]' : 'sm:rotate-[0.6deg]'"
          >
            <div>
              <div class="flex items-center justify-between gap-2">
                <span
                  class="inline-flex items-center rounded-full border-2 border-[#0F172A] px-3 py-1 font-mono text-xs font-bold"
                  :class="[getPopSwatch(idx).bgClass, getPopSwatch(idx).textClass, getPopSwatch(idx).tiltClass]"
                >
                  {{ cat.coordinate_code }}
                </span>
                <span
                  class="rounded-full border-2 border-[#F8FAFC]/50 bg-[#0F172A] px-3 py-0.5 font-mono text-xs font-bold tabular-nums text-[#F8FAFC]"
                >
                  {{ cat.inspiration_count }} {{ cat.inspiration_count === 1 ? 'ref' : 'refs' }}
                </span>
              </div>

              <h3
                class="mt-4 font-display text-2xl font-extrabold tracking-tight text-[#F8FAFC] group-hover:text-[#FACC15]"
              >
                {{ cat.name }}
              </h3>

              <p class="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                {{
                  cat.description ||
                  'Curated interface references and ready-to-copy implementation prompts.'
                }}
              </p>
            </div>

            <div
              class="mt-6 flex items-center justify-between border-t-2 border-[#F8FAFC]/25 pt-4 font-display text-xs font-bold text-[#F8FAFC]"
            >
              <span class="rounded-full bg-[#FACC15] px-3.5 py-1.5 text-[#0F172A]">
                Open {{ cat.name }}
              </span>
              <span class="font-mono text-[#CBD5E1]">/{{ cat.slug }}</span>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Bottom Wave Divider back to Soft Ice-Blue / Dark Canvas -->
    <div aria-hidden="true" class="w-full overflow-hidden bg-canvas leading-none">
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        class="block h-9 w-full sm:h-12"
      >
        <path
          d="M0 0 L 1440 0 L 1440 24 C 1180 62, 920 -6, 680 28 C 420 62, 200 4, 0 32 Z"
          fill="#0F172A"
        />
      </svg>
    </div>

    <!-- Guided 4-Step Vault Workflow with Dashed Wavy Line & Overlapping Numbered Stickers -->
    <section aria-labelledby="workflow-heading" class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div class="max-w-2xl">
        <span
          class="sticker-pill inline-flex rotate-1 bg-[#FACC15] px-3.5 py-1 font-mono text-xs font-bold text-[#0F172A]"
        >
          VAULT WORKFLOW
        </span>
        <h2
          id="workflow-heading"
          class="mt-3 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
        >
          From Screenshot to <SquiggleText color="#EC4899">Working UI</SquiggleText>
        </h2>
      </div>

      <div class="relative mt-10">
        <!-- Dashed Wavy Connector Line on Desktop -->
        <svg
          aria-hidden="true"
          viewBox="0 0 1100 70"
          fill="none"
          class="pointer-events-none absolute left-12 right-12 top-1/2 hidden h-16 w-[calc(100%-6rem)] -translate-y-1/2 lg:block"
        >
          <path
            d="M 10 35 Q 190 -10, 370 35 T 730 35 T 1090 35"
            stroke="currentColor"
            class="text-boundary"
            stroke-width="3"
            stroke-dasharray="9 9"
            stroke-linecap="round"
          />
        </svg>

        <div class="relative z-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="step in workflowSteps"
            :key="step.num"
            class="brutal-card relative p-5 transition-transform hover:rotate-0"
            :class="step.tilt"
          >
            <!-- Overlapping Circular Numbered Sticker Badge (Top-Right Corner) -->
            <span
              class="absolute right-3 -top-3 flex h-10 w-10 items-center justify-center rounded-full border-[2.5px] border-boundary font-display text-base font-extrabold shadow-brutal-sm sm:-right-3"
              :class="step.swatchClass"
            >
              {{ step.num }}
            </span>

            <h3 class="pr-6 font-display text-lg font-extrabold text-ink">
              {{ step.title }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-muted">
              {{ step.desc }}
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
