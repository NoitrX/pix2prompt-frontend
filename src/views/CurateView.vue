<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import {
  createCategory,
  createInspiration,
  deleteCategory,
  deleteInspiration,
  extractApiError,
  fetchCategories,
  fetchInspirationBySlug,
  fetchInspirations,
  updateCategory,
  updateInspiration,
  uploadScreenshot,
} from '@/services/api'
import { getPopSwatch, resolveMediaUrl } from '@/lib/utils'
import type { Category, Inspiration, InspirationImage, PromptItem } from '@/types/domain'
import { useAdminStore } from '@/stores/useAdminStore'
import { useToastStore } from '@/stores/useToastStore'
import UiButton from '@/components/ui/UiButton.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import SquiggleText from '@/components/ui/SquiggleText.vue'

const route = useRoute()
const router = useRouter()
const queryClient = useQueryClient()
const admin = useAdminStore()
const toast = useToastStore()

const passcodeField = ref('')
const authError = ref('')
const activeTab = ref<'inspirations' | 'categories'>('inspirations')
const statusFilter = ref<'all' | 'published' | 'draft'>('all')

const uploadingFiles = ref(false)
const savingInspiration = ref(false)
const formError = ref('')
const editingInspirationId = ref<number | null>(null)
const deleteTarget = ref<Inspiration | null>(null)

const insForm = reactive<{
  category_id: number
  title: string
  slug: string
  description: string
  source_url: string
  status: 'published' | 'draft'
  tagsText: string
  images: InspirationImage[]
  prompts: PromptItem[]
}>({
  category_id: 0,
  title: '',
  slug: '',
  description: '',
  source_url: '',
  status: 'published',
  tagsText: '',
  images: [],
  prompts: [
    {
      title: 'Primary Layout & Component Prompt',
      prompt_text: '',
      target_tool: 'Cursor / Claude / Gemini',
      is_primary: true,
      sort_order: 0,
    },
  ],
})

const editingCategoryId = ref<number | null>(null)
const savingCategory = ref(false)
const categoryFormError = ref('')
const deleteCategoryTarget = ref<Category | null>(null)

const catForm = reactive({
  name: '',
  slug: '',
  description: '',
  portal_geometry: 'torus',
  coordinate_code: '',
  orbit_index: 0,
  is_active: true,
})

const geometryChoices = [
  'torus',
  'octahedron',
  'icosahedron',
  'dodecahedron',
  'torusKnot',
  'cylinder',
]

onMounted(async () => {
  if (admin.hasSavedKey && !admin.isVerified) {
    await admin.checkExistingSession()
  }
  window.addEventListener('paste', handleGlobalClipboardPaste)
})

onBeforeUnmount(() => {
  window.removeEventListener('paste', handleGlobalClipboardPaste)
})

async function handlePasscodeSubmit() {
  authError.value = ''
  const ok = await admin.authenticate(passcodeField.value)
  if (!ok) {
    authError.value = 'Passcode rejected. Verify ADMIN_API_KEY in pix2prompt-backend/.env.'
    return
  }
  passcodeField.value = ''
  toast.push('Curate workspace unlocked', 'You can now paste screenshots and manage categories.')
}

const { data: allCategories, isPending: categoriesLoading } = useQuery({
  queryKey: computed(() => ['categories', 'admin', admin.isVerified]),
  queryFn: () => fetchCategories(true),
  enabled: computed(() => admin.isVerified),
})

const activeCategories = computed(() => (allCategories.value ?? []).filter((c) => c.is_active))

watch(
  activeCategories,
  (list) => {
    if (!insForm.category_id && list.length > 0) {
      insForm.category_id = list[0].id
    }
  },
  { immediate: true },
)

const {
  data: adminInspirations,
  isPending: inspirationsLoading,
  isError: inspirationsError,
  error: inspirationsErrObj,
  refetch: refetchInspirations,
} = useQuery({
  queryKey: computed(() => ['inspirations', 'admin', statusFilter.value, admin.isVerified]),
  queryFn: () =>
    fetchInspirations({
      status: statusFilter.value,
      limit: 50,
    }),
  enabled: computed(() => admin.isVerified),
})

watch(
  () => [admin.isVerified, route.query.edit] as const,
  async ([verified, editSlug]) => {
    if (verified && typeof editSlug === 'string' && editSlug.trim()) {
      try {
        const item = await fetchInspirationBySlug(editSlug.trim())
        populateInspirationForm(item)
      } catch (err) {
        toast.push('Could not load edit target', extractApiError(err), 'danger')
      }
    }
  },
  { immediate: true },
)

function populateInspirationForm(item: Inspiration) {
  activeTab.value = 'inspirations'
  editingInspirationId.value = item.id
  insForm.category_id = item.category_id
  insForm.title = item.title
  insForm.slug = item.slug
  insForm.description = item.description || ''
  insForm.source_url = item.source_url || ''
  insForm.status = item.status
  insForm.tagsText = (item.tags ?? []).map((t) => t.name).join(', ')
  insForm.images = (item.images ?? []).map((img, idx) => ({
    ...img,
    sort_order: idx,
  }))
  insForm.prompts =
    item.prompts && item.prompts.length > 0
      ? item.prompts.map((p, idx) => ({
          title: p.title,
          prompt_text: p.prompt_text,
          target_tool: p.target_tool || '',
          is_primary: p.is_primary,
          sort_order: idx,
        }))
      : [
          {
            title: 'Primary Layout & Component Prompt',
            prompt_text: '',
            target_tool: 'Cursor / Claude / Gemini',
            is_primary: true,
            sort_order: 0,
          },
        ]
  formError.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function resetInspirationForm() {
  editingInspirationId.value = null
  insForm.title = ''
  insForm.slug = ''
  insForm.description = ''
  insForm.source_url = ''
  insForm.status = 'published'
  insForm.tagsText = ''
  insForm.images = []
  insForm.prompts = [
    {
      title: 'Primary Layout & Component Prompt',
      prompt_text: '',
      target_tool: 'Cursor / Claude / Gemini',
      is_primary: true,
      sort_order: 0,
    },
  ]
  if (activeCategories.value.length > 0) {
    insForm.category_id = activeCategories.value[0].id
  }
  formError.value = ''
  if (route.query.edit) {
    router.replace({ path: '/curate', query: {} })
  }
}

async function processUploadFiles(files: File[]) {
  if (files.length === 0) return
  uploadingFiles.value = true
  formError.value = ''
  try {
    for (const file of files) {
      const uploaded = await uploadScreenshot(file)
      insForm.images.push({
        file_path: uploaded.file_path,
        file_name: uploaded.file_name,
        mime_type: uploaded.mime_type,
        file_size: uploaded.file_size,
        width: uploaded.width,
        height: uploaded.height,
        sort_order: insForm.images.length,
        is_cover: insForm.images.length === 0,
      })
    }
    toast.push(
      `Uploaded ${files.length} ${files.length === 1 ? 'screenshot' : 'screenshots'}`,
      'Ready to attach metadata and save.',
    )
  } catch (err) {
    formError.value = extractApiError(err)
    toast.push('Upload failed', formError.value, 'danger')
  } finally {
    uploadingFiles.value = false
  }
}

function onFileInputChange(event: Event) {
  const input = event.target as HTMLInputElement
  if (!input.files) return
  const files = Array.from(input.files)
  input.value = ''
  void processUploadFiles(files)
}

function handleGlobalClipboardPaste(event: ClipboardEvent) {
  if (!admin.isVerified || activeTab.value !== 'inspirations') return
  const items = event.clipboardData?.items
  if (!items) return

  const imageFiles: File[] = []
  for (const item of Array.from(items)) {
    if (item.type.startsWith('image/')) {
      const blob = item.getAsFile()
      if (blob) {
        const ext = item.type === 'image/webp' ? 'webp' : item.type === 'image/jpeg' ? 'jpg' : 'png'
        const namedFile = new File([blob], `clipboard-${Date.now()}.${ext}`, { type: item.type })
        imageFiles.push(namedFile)
      }
    }
  }

  if (imageFiles.length > 0) {
    event.preventDefault()
    void processUploadFiles(imageFiles)
  }
}

function setCoverImage(index: number) {
  insForm.images.forEach((img, idx) => {
    img.is_cover = idx === index
  })
}

function removeImageAt(index: number) {
  const wasCover = insForm.images[index]?.is_cover
  insForm.images.splice(index, 1)
  if (wasCover && insForm.images.length > 0) {
    insForm.images[0].is_cover = true
  }
}

function addPromptBlock() {
  insForm.prompts.push({
    title: `Variant Prompt ${insForm.prompts.length + 1}`,
    prompt_text: '',
    target_tool: 'Cursor / Claude',
    is_primary: insForm.prompts.length === 0,
    sort_order: insForm.prompts.length,
  })
}

function markPrimaryPrompt(index: number) {
  insForm.prompts.forEach((p, idx) => {
    p.is_primary = idx === index
  })
}

function removePromptAt(index: number) {
  if (insForm.prompts.length <= 1) return
  const wasPrimary = insForm.prompts[index]?.is_primary
  insForm.prompts.splice(index, 1)
  if (wasPrimary && insForm.prompts.length > 0) {
    insForm.prompts[0].is_primary = true
  }
}

async function submitInspirationForm() {
  formError.value = ''
  const tags = insForm.tagsText
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

  if (tags.length > 10) {
    formError.value = 'An inspiration can carry at most 10 tags (BR-TAG-02).'
    return
  }

  savingInspiration.value = true
  try {
    const payload = {
      category_id: Number(insForm.category_id),
      title: insForm.title,
      slug: insForm.slug.trim() || undefined,
      description: insForm.description,
      source_url: insForm.source_url,
      status: insForm.status,
      tags,
      images: insForm.images,
      prompts: insForm.prompts,
    }

    if (editingInspirationId.value) {
      await updateInspiration(editingInspirationId.value, payload)
      toast.push('Reference updated', insForm.title)
    } else {
      await createInspiration(payload)
      toast.push('Reference saved to vault', insForm.title)
    }

    resetInspirationForm()
    await queryClient.invalidateQueries({ queryKey: ['inspirations'] })
    await queryClient.invalidateQueries({ queryKey: ['categories'] })
    await queryClient.invalidateQueries({ queryKey: ['tags'] })
  } catch (err) {
    formError.value = extractApiError(err)
  } finally {
    savingInspiration.value = false
  }
}

async function confirmDeleteInspiration() {
  if (!deleteTarget.value) return
  try {
    await deleteInspiration(deleteTarget.value.id)
    toast.push('Deleted reference and disk screenshots', deleteTarget.value.title)
    if (editingInspirationId.value === deleteTarget.value.id) {
      resetInspirationForm()
    }
    deleteTarget.value = null
    await queryClient.invalidateQueries({ queryKey: ['inspirations'] })
    await queryClient.invalidateQueries({ queryKey: ['categories'] })
    await queryClient.invalidateQueries({ queryKey: ['tags'] })
  } catch (err) {
    toast.push('Delete failed', extractApiError(err), 'danger')
  }
}

function populateCategoryForm(cat: Category) {
  editingCategoryId.value = cat.id
  catForm.name = cat.name
  catForm.slug = cat.slug
  catForm.description = cat.description || ''
  catForm.portal_geometry = cat.portal_geometry || 'torus'
  catForm.coordinate_code = cat.coordinate_code || ''
  catForm.orbit_index = cat.orbit_index
  catForm.is_active = cat.is_active
  categoryFormError.value = ''
}

function resetCategoryForm() {
  editingCategoryId.value = null
  catForm.name = ''
  catForm.slug = ''
  catForm.description = ''
  catForm.portal_geometry = 'torus'
  catForm.coordinate_code = ''
  catForm.orbit_index = allCategories.value?.length ?? 0
  catForm.is_active = true
  categoryFormError.value = ''
}

async function submitCategoryForm() {
  categoryFormError.value = ''
  savingCategory.value = true
  try {
    const payload = {
      name: catForm.name,
      slug: catForm.slug.trim() || undefined,
      description: catForm.description,
      portal_geometry: catForm.portal_geometry,
      coordinate_code: catForm.coordinate_code,
      orbit_index: Number(catForm.orbit_index),
      is_active: catForm.is_active,
    }
    if (editingCategoryId.value) {
      await updateCategory(editingCategoryId.value, payload)
      toast.push('Category portal updated', catForm.name)
    } else {
      await createCategory(payload)
      toast.push('Category portal created', catForm.name)
    }
    resetCategoryForm()
    await queryClient.invalidateQueries({ queryKey: ['categories'] })
  } catch (err) {
    categoryFormError.value = extractApiError(err)
  } finally {
    savingCategory.value = false
  }
}

async function confirmDeleteCategory() {
  if (!deleteCategoryTarget.value) return
  try {
    await deleteCategory(deleteCategoryTarget.value.id)
    toast.push('Category deleted', deleteCategoryTarget.value.name)
    deleteCategoryTarget.value = null
    await queryClient.invalidateQueries({ queryKey: ['categories'] })
  } catch (err) {
    toast.push('Cannot delete category', extractApiError(err), 'danger')
    deleteCategoryTarget.value = null
  }
}
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
    <section
      v-if="!admin.isVerified"
      class="brutal-card relative mx-auto max-w-md p-6 sm:p-8"
    >
      <span
        aria-hidden="true"
        class="sticker-pill absolute right-3 -top-3 flex h-11 w-11 rotate-6 items-center justify-center bg-[#FACC15] text-[#0F172A] sm:-right-3"
      >
        <svg class="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2">
          <rect x="4" y="9" width="12" height="8" rx="2" />
          <path d="M7 9V6a3 3 0 0 1 6 0v3" />
        </svg>
      </span>

      <h1 class="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
        Unlock <SquiggleText color="#FACC15">Curate Studio</SquiggleText>
      </h1>
      <p class="mt-3 text-sm leading-relaxed text-muted">
        Enter the admin passcode configured in <code class="font-mono font-bold text-ink">ADMIN_API_KEY</code> to upload or paste UI screenshots, author prompts, and edit 3D category portals.
      </p>

      <form class="mt-6 space-y-4" @submit.prevent="handlePasscodeSubmit">
        <div>
          <label for="admin-passcode" class="block font-display text-xs font-bold text-ink">
            Admin Passcode
          </label>
          <input
            id="admin-passcode"
            v-model="passcodeField"
            type="password"
            autocomplete="current-password"
            required
            placeholder="Enter configured X-Admin-Key..."
            class="mt-1.5 min-h-[46px] w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2 text-sm text-ink shadow-brutal-sm placeholder:text-muted"
          />
        </div>

        <p
          v-if="authError"
          role="alert"
          class="rounded-xl border-2 border-boundary bg-[#DC2626] px-3.5 py-2 text-xs font-bold text-white"
        >
          [AUTH FAILED] {{ authError }}
        </p>

        <UiButton type="submit" variant="primary" class="w-full" size="lg" :disabled="admin.checking">
          {{ admin.checking ? 'Verifying Passcode...' : 'Unlock Curate Studio' }}
        </UiButton>
      </form>
    </section>

    <template v-else>
      <header class="brutal-card flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <div>
          <h1 class="font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-extrabold tracking-tight text-ink">
            Curate UI &amp; <SquiggleText color="#22C55E">3D Portals</SquiggleText>
          </h1>
          <p class="mt-2 text-sm text-muted sm:text-base">
            Press
            <kbd class="rounded-full border-2 border-boundary bg-[#FACC15] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0F172A]">
              Ctrl+V
            </kbd>
            anywhere on this screen to paste a screenshot straight from your clipboard.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <div role="tablist" aria-label="Curate sections" class="flex flex-wrap gap-2">
            <button
              type="button"
              role="tab"
              :aria-selected="activeTab === 'inspirations'"
              class="brutal-press min-h-[44px] rounded-full px-4 py-2 font-display text-xs font-bold"
              :class="
                activeTab === 'inspirations'
                  ? 'bg-[#2563EB] text-white dark:bg-[#FACC15] dark:text-[#0F172A]'
                  : 'bg-surface text-ink'
              "
              @click="activeTab = 'inspirations'"
            >
              References &amp; Prompts
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="activeTab === 'categories'"
              class="brutal-press min-h-[44px] rounded-full px-4 py-2 font-display text-xs font-bold"
              :class="
                activeTab === 'categories'
                  ? 'bg-[#2563EB] text-white dark:bg-[#FACC15] dark:text-[#0F172A]'
                  : 'bg-surface text-ink'
              "
              @click="activeTab = 'categories'"
            >
              3D Category Portals
            </button>
          </div>

          <UiButton variant="outline" size="sm" @click="admin.signOut()">
            Lock Session
          </UiButton>
        </div>
      </header>

      <div v-if="activeTab === 'inspirations'" class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section aria-labelledby="composer-heading" class="lg:col-span-7">
          <form
            class="brutal-card space-y-5 p-6 sm:p-7"
            @submit.prevent="submitInspirationForm"
          >
            <div class="flex items-center justify-between gap-2 border-b-2 border-boundary pb-4">
              <h2 id="composer-heading" class="font-display text-2xl font-extrabold tracking-tight text-ink">
                {{ editingInspirationId ? 'Edit UI Reference' : 'Ingest New UI Reference' }}
              </h2>
              <UiButton
                v-if="editingInspirationId"
                variant="outline"
                size="sm"
                @click="resetInspirationForm"
              >
                New Entry
              </UiButton>
            </div>

            <div class="rounded-2xl border-[2.5px] border-dashed border-boundary bg-canvas p-4 sm:p-5">
              <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <label for="screenshot-upload" class="block font-display text-sm font-extrabold text-ink">
                    UI Screenshots (PNG, JPEG, WebP up to 5 MB)
                  </label>
                  <p class="mt-0.5 text-xs text-muted">
                    Press <span class="font-mono font-bold text-ink">Ctrl+V</span> to paste from clipboard, or select image files.
                  </p>
                </div>

                <label
                  for="screenshot-upload"
                  class="brutal-press inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-[#FACC15] px-5 py-2 font-display text-xs font-bold text-[#0F172A]"
                >
                  {{ uploadingFiles ? 'Uploading...' : 'Select Image Files' }}
                </label>
                <input
                  id="screenshot-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  class="sr-only"
                  :disabled="uploadingFiles"
                  @change="onFileInputChange"
                />
              </div>

              <div v-if="insForm.images.length > 0" class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div
                  v-for="(img, idx) in insForm.images"
                  :key="img.file_path + idx"
                  class="overflow-hidden rounded-2xl border-[2.5px] border-boundary bg-surface shadow-brutal-sm"
                >
                  <div class="aspect-[16/10] bg-elevated">
                    <img
                      :src="resolveMediaUrl(img.file_path)"
                      :alt="`Uploaded preview ${idx + 1}`"
                      :width="img.width || 1280"
                      :height="img.height || 800"
                      class="h-full w-full object-cover"
                    />
                  </div>
                  <div class="flex items-center justify-between gap-1.5 p-2">
                    <button
                      type="button"
                      class="min-h-[44px] flex-1 rounded-full border-2 border-boundary px-2 font-mono text-[11px] font-bold"
                      :class="
                        img.is_cover
                          ? 'bg-[#22C55E] text-[#0F172A]'
                          : 'bg-surface text-ink hover:bg-elevated'
                      "
                      @click="setCoverImage(idx)"
                    >
                      {{ img.is_cover ? 'COVER' : 'Set Cover' }}
                    </button>
                    <button
                      type="button"
                      class="min-h-[44px] rounded-full border-2 border-boundary bg-[#DC2626] px-2.5 font-mono text-[11px] font-bold text-white"
                      :aria-label="`Remove uploaded image ${idx + 1}`"
                      @click="removeImageAt(idx)"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label for="ins-title" class="block font-display text-xs font-bold text-ink">
                  Reference Title (3 to 150 characters)
                </label>
                <input
                  id="ins-title"
                  v-model="insForm.title"
                  type="text"
                  required
                  minlength="3"
                  maxlength="150"
                  placeholder="e.g. Split-Rail Multi-Currency Treasury Ledger"
                  class="mt-1.5 min-h-[46px] w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2 text-sm text-ink shadow-brutal-sm placeholder:text-muted"
                />
              </div>

              <div>
                <label for="ins-category" class="block font-display text-xs font-bold text-ink">
                  Active Category Portal
                </label>
                <select
                  id="ins-category"
                  v-model.number="insForm.category_id"
                  required
                  class="mt-1.5 min-h-[46px] w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2 text-sm font-semibold text-ink shadow-brutal-sm"
                >
                  <option v-for="cat in activeCategories" :key="cat.id" :value="cat.id">
                    {{ cat.coordinate_code }} - {{ cat.name }}
                  </option>
                </select>
              </div>

              <div>
                <label for="ins-status" class="block font-display text-xs font-bold text-ink">
                  Visibility Status
                </label>
                <select
                  id="ins-status"
                  v-model="insForm.status"
                  class="mt-1.5 min-h-[46px] w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2 text-sm font-semibold text-ink shadow-brutal-sm"
                >
                  <option value="published">Published (Visible in Gallery)</option>
                  <option value="draft">Draft (Curate Only)</option>
                </select>
              </div>

              <div>
                <label for="ins-source" class="block font-display text-xs font-bold text-ink">
                  Source Reference URL (Optional)
                </label>
                <input
                  id="ins-source"
                  v-model="insForm.source_url"
                  type="url"
                  placeholder="https://dribbble.com/shots/..."
                  class="mt-1.5 min-h-[46px] w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2 text-sm text-ink shadow-brutal-sm placeholder:text-muted"
                />
              </div>

              <div>
                <label for="ins-tags" class="block font-display text-xs font-bold text-ink">
                  Tags (Comma-separated, max 10)
                </label>
                <input
                  id="ins-tags"
                  v-model="insForm.tagsText"
                  type="text"
                  placeholder="neo-brutalism, tailwind, split-rail"
                  class="mt-1.5 min-h-[46px] w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2 text-sm text-ink shadow-brutal-sm placeholder:text-muted"
                />
              </div>

              <div class="sm:col-span-2">
                <label for="ins-desc" class="block font-display text-xs font-bold text-ink">
                  Architectural Summary
                </label>
                <textarea
                  id="ins-desc"
                  v-model="insForm.description"
                  rows="2"
                  placeholder="Describe the layout structure, focal hierarchy, and interaction pattern..."
                  class="mt-1.5 w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2.5 text-sm text-ink shadow-brutal-sm placeholder:text-muted"
                />
              </div>
            </div>

            <div class="space-y-4 border-t-2 border-boundary pt-5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-display text-base font-extrabold text-ink">Implementation Prompts</span>
                <UiButton variant="secondary" size="sm" @click="addPromptBlock">
                  Add Prompt Variant
                </UiButton>
              </div>

              <div
                v-for="(prompt, pIdx) in insForm.prompts"
                :key="pIdx"
                class="space-y-3 rounded-2xl border-[2.5px] border-boundary bg-canvas p-4 shadow-brutal-sm"
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <UiBadge tone="yellow">PROMPT #{{ pIdx + 1 }}</UiBadge>
                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      class="min-h-[44px] rounded-full border-2 border-boundary px-3.5 font-mono text-xs font-bold shadow-brutal-sm"
                      :class="
                        prompt.is_primary
                          ? 'bg-[#22C55E] text-[#0F172A]'
                          : 'bg-surface text-ink hover:bg-elevated'
                      "
                      @click="markPrimaryPrompt(pIdx)"
                    >
                      {{ prompt.is_primary ? 'PRIMARY PROMPT' : 'Set as Primary' }}
                    </button>
                    <button
                      v-if="insForm.prompts.length > 1"
                      type="button"
                      class="min-h-[44px] rounded-full border-2 border-boundary bg-[#DC2626] px-3.5 font-display text-xs font-bold text-white"
                      @click="removePromptAt(pIdx)"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label :for="`prompt-title-${pIdx}`" class="block font-display text-xs font-bold text-ink">
                      Prompt Label
                    </label>
                    <input
                      :id="`prompt-title-${pIdx}`"
                      v-model="prompt.title"
                      type="text"
                      required
                      placeholder="Primary Layout Prompt"
                      class="mt-1 min-h-[44px] w-full rounded-xl border-2 border-boundary bg-surface px-3.5 py-2 text-xs text-ink"
                    />
                  </div>
                  <div>
                    <label :for="`prompt-tool-${pIdx}`" class="block font-display text-xs font-bold text-ink">
                      Target Coding Assistant
                    </label>
                    <input
                      :id="`prompt-tool-${pIdx}`"
                      v-model="prompt.target_tool"
                      type="text"
                      placeholder="Cursor / Claude / Gemini"
                      class="mt-1 min-h-[44px] w-full rounded-xl border-2 border-boundary bg-surface px-3.5 py-2 text-xs text-ink"
                    />
                  </div>
                </div>

                <div>
                  <label :for="`prompt-body-${pIdx}`" class="block font-display text-xs font-bold text-ink">
                    Prompt Text (Stored Verbatim with Indentation)
                  </label>
                  <textarea
                    :id="`prompt-body-${pIdx}`"
                    v-model="prompt.prompt_text"
                    rows="6"
                    placeholder="Write the structured UI implementation prompt here..."
                    class="mt-1 w-full rounded-xl border-2 border-boundary bg-surface p-3.5 font-mono text-xs leading-relaxed text-ink placeholder:text-muted"
                  />
                </div>
              </div>
            </div>

            <p
              v-if="formError"
              role="alert"
              class="rounded-xl border-2 border-boundary bg-[#DC2626] p-3 text-xs font-bold text-white"
            >
              [VALIDATION ERROR] {{ formError }}
            </p>

            <div class="flex flex-wrap items-center justify-end gap-3">
              <UiButton
                v-if="editingInspirationId"
                variant="outline"
                @click="resetInspirationForm"
              >
                Cancel Edit
              </UiButton>
              <UiButton type="submit" variant="primary" size="lg" :disabled="savingInspiration || uploadingFiles">
                {{
                  savingInspiration
                    ? 'Saving...'
                    : editingInspirationId
                      ? 'Update Reference'
                      : 'Save Reference to Vault'
                }}
              </UiButton>
            </div>
          </form>
        </section>

        <section aria-labelledby="inventory-heading" class="lg:col-span-5">
          <div class="brutal-card p-6">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-boundary pb-4">
              <h2 id="inventory-heading" class="font-display text-2xl font-extrabold tracking-tight text-ink">
                Vault Inventory
              </h2>
              <label for="inventory-status-filter" class="sr-only">Filter by status</label>
              <select
                id="inventory-status-filter"
                v-model="statusFilter"
                class="min-h-[44px] rounded-xl border-2 border-boundary bg-canvas px-3.5 font-display text-xs font-bold text-ink shadow-brutal-sm"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published Only</option>
                <option value="draft">Drafts Only</option>
              </select>
            </div>

            <div v-if="inspirationsLoading" class="py-8 text-center text-sm font-bold text-muted">
              Loading vault entries...
            </div>
            <div v-else-if="inspirationsError" role="alert" class="py-6 text-center">
              <p class="text-xs font-bold text-danger">{{ extractApiError(inspirationsErrObj) }}</p>
              <UiButton variant="secondary" size="sm" class="mt-3" @click="refetchInspirations()">
                Retry
              </UiButton>
            </div>
            <div
              v-else-if="!adminInspirations || adminInspirations.data.length === 0"
              class="py-8 text-center text-sm text-muted"
            >
              No references match this filter yet. Paste a screenshot on the left to add your first entry!
            </div>

            <ul v-else class="mt-4 divide-y-2 divide-boundary/25">
              <li
                v-for="item in adminInspirations.data"
                :key="item.id"
                class="flex flex-col gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <UiBadge :tone="item.status === 'draft' ? 'yellow' : 'green'">
                      {{ item.status.toUpperCase() }}
                    </UiBadge>
                    <span class="font-mono text-xs font-bold text-muted">
                      {{ item.category?.name }}
                    </span>
                  </div>
                  <p class="mt-1.5 truncate font-display text-base font-extrabold text-ink">
                    {{ item.title }}
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                  <UiButton variant="secondary" size="sm" @click="populateInspirationForm(item)">
                    Edit
                  </UiButton>
                  <RouterLink
                    v-if="item.status === 'published'"
                    :to="`/inspirations/${item.slug}`"
                    class="brutal-press inline-flex min-h-[44px] items-center rounded-full bg-surface px-4 font-display text-xs font-bold text-ink"
                  >
                    View
                  </RouterLink>
                  <UiButton variant="danger" size="sm" @click="deleteTarget = item">
                    Delete
                  </UiButton>
                </div>
              </li>
            </ul>
          </div>
        </section>
      </div>

      <div v-else class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section aria-labelledby="cat-form-heading" class="lg:col-span-5">
          <form
            class="brutal-card space-y-4 p-6"
            @submit.prevent="submitCategoryForm"
          >
            <div class="flex items-center justify-between border-b-2 border-boundary pb-4">
              <h2 id="cat-form-heading" class="font-display text-2xl font-extrabold tracking-tight text-ink">
                {{ editingCategoryId ? 'Edit Category Portal' : 'Create Category Portal' }}
              </h2>
              <UiButton
                v-if="editingCategoryId"
                variant="outline"
                size="sm"
                @click="resetCategoryForm"
              >
                Reset
              </UiButton>
            </div>

            <div>
              <label for="cat-name" class="block font-display text-xs font-bold text-ink">Category Name</label>
              <input
                id="cat-name"
                v-model="catForm.name"
                type="text"
                required
                minlength="2"
                maxlength="100"
                placeholder="e.g. Developer Tools"
                class="mt-1.5 min-h-[46px] w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2 text-sm text-ink shadow-brutal-sm placeholder:text-muted"
              />
            </div>

            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label for="cat-coord" class="block font-display text-xs font-bold text-ink">
                  Coordinate Stamp
                </label>
                <input
                  id="cat-coord"
                  v-model="catForm.coordinate_code"
                  type="text"
                  placeholder="ORB-11"
                  class="mt-1.5 min-h-[46px] w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2 font-mono text-sm text-ink shadow-brutal-sm placeholder:text-muted"
                />
              </div>

              <div>
                <label for="cat-geom" class="block font-display text-xs font-bold text-ink">
                  3D Portal Geometry
                </label>
                <select
                  id="cat-geom"
                  v-model="catForm.portal_geometry"
                  class="mt-1.5 min-h-[46px] w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2 text-sm font-semibold text-ink shadow-brutal-sm"
                >
                  <option v-for="g in geometryChoices" :key="g" :value="g">{{ g }}</option>
                </select>
              </div>
            </div>

            <div>
              <label for="cat-desc" class="block font-display text-xs font-bold text-ink">
                Portal Description
              </label>
              <textarea
                id="cat-desc"
                v-model="catForm.description"
                rows="3"
                placeholder="Describe the UI references curated inside this category..."
                class="mt-1.5 w-full rounded-xl border-[2.5px] border-boundary bg-canvas px-4 py-2.5 text-sm text-ink shadow-brutal-sm placeholder:text-muted"
              />
            </div>

            <label for="cat-active" class="flex min-h-[44px] items-center gap-2.5 text-sm font-semibold text-ink">
              <input
                id="cat-active"
                v-model="catForm.is_active"
                type="checkbox"
                class="h-5 w-5 accent-[#2563EB]"
              />
              <span>Render portal actively in the 3D Universe (BR-CAT-03)</span>
            </label>

            <p
              v-if="categoryFormError"
              role="alert"
              class="rounded-xl border-2 border-boundary bg-[#DC2626] p-3 text-xs font-bold text-white"
            >
              [ERROR] {{ categoryFormError }}
            </p>

            <UiButton type="submit" variant="primary" size="lg" class="w-full" :disabled="savingCategory">
              {{
                savingCategory
                  ? 'Saving...'
                  : editingCategoryId
                    ? 'Update Category Portal'
                    : 'Create Category Portal'
              }}
            </UiButton>
          </form>
        </section>

        <section aria-labelledby="cat-list-heading" class="lg:col-span-7">
          <div class="brutal-card p-6">
            <h2 id="cat-list-heading" class="border-b-2 border-boundary pb-4 font-display text-2xl font-extrabold tracking-tight text-ink">
              Configured Category Portals ({{ allCategories?.length || 0 }})
            </h2>

            <div v-if="categoriesLoading" class="py-8 text-center text-sm font-bold text-muted">
              Loading categories from MySQL...
            </div>

            <ul v-else class="mt-4 divide-y-2 divide-boundary/25">
              <li
                v-for="(cat, idx) in allCategories"
                :key="cat.id"
                class="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span
                      class="inline-flex items-center rounded-full border-2 border-boundary px-3 py-0.5 font-mono text-xs font-bold shadow-brutal-sm"
                      :class="[getPopSwatch(idx).bgClass, getPopSwatch(idx).textClass]"
                    >
                      {{ cat.coordinate_code }}
                    </span>
                    <span class="font-display text-lg font-extrabold text-ink">{{ cat.name }}</span>
                    <UiBadge v-if="!cat.is_active" tone="danger">INACTIVE</UiBadge>
                  </div>
                  <p class="mt-1 text-xs text-muted">
                    Geometry: <span class="font-mono font-bold text-ink">{{ cat.portal_geometry }}</span> |
                    Assigned references: <span class="font-mono font-bold tabular-nums text-ink">{{ cat.inspiration_count }}</span>
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                  <UiButton variant="secondary" size="sm" @click="populateCategoryForm(cat)">
                    Edit
                  </UiButton>
                  <UiButton variant="danger" size="sm" @click="deleteCategoryTarget = cat">
                    Delete
                  </UiButton>
                </div>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </template>

    <UiDialog
      :open="Boolean(deleteTarget)"
      title="Permanently delete UI reference?"
      :description="
        deleteTarget
          ? `Deleting '${deleteTarget.title}' removes its prompts, tag links, and uploaded screenshot files from disk (BR-INS-03).`
          : ''
      "
      max-width-class="max-w-md"
      @update:open="(val) => { if (!val) deleteTarget = null }"
    >
      <div class="flex justify-end gap-2.5">
        <UiButton variant="outline" @click="deleteTarget = null">Cancel</UiButton>
        <UiButton variant="danger" @click="confirmDeleteInspiration">Delete Permanently</UiButton>
      </div>
    </UiDialog>

    <UiDialog
      :open="Boolean(deleteCategoryTarget)"
      title="Delete category portal?"
      :description="
        deleteCategoryTarget
          ? `Categories with assigned inspirations cannot be deleted (BR-CAT-04). Proceed with deleting '${deleteCategoryTarget.name}'?`
          : ''
      "
      max-width-class="max-w-md"
      @update:open="(val) => { if (!val) deleteCategoryTarget = null }"
    >
      <div class="flex justify-end gap-2.5">
        <UiButton variant="outline" @click="deleteCategoryTarget = null">Cancel</UiButton>
        <UiButton variant="danger" @click="confirmDeleteCategory">Delete Category</UiButton>
      </div>
    </UiDialog>
  </div>
</template>
