export interface Category {
  id: number
  name: string
  slug: string
  description: string
  portal_geometry: string
  coordinate_code: string
  orbit_index: number
  is_active: boolean
  inspiration_count: number
  created_at: string
  updated_at: string
}

export interface InspirationImage {
  id?: number
  inspiration_id?: number
  file_path: string
  file_name: string
  mime_type: string
  file_size: number
  width: number
  height: number
  sort_order: number
  is_cover: boolean
}

export interface PromptItem {
  id?: number
  inspiration_id?: number
  title: string
  prompt_text: string
  target_tool: string
  is_primary: boolean
  sort_order: number
}

export interface TagItem {
  id: number
  name: string
  slug: string
  usage_count?: number
}

export interface Inspiration {
  id: number
  category_id: number
  category: Category
  title: string
  slug: string
  description: string
  source_url: string
  status: 'draft' | 'published'
  images: InspirationImage[]
  prompts: PromptItem[]
  tags: TagItem[]
  created_at: string
  updated_at: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  total_pages: number
}

export interface PaginatedInspirations {
  data: Inspiration[]
  meta: PaginationMeta
}

export interface UploadedFileDTO {
  file_path: string
  file_name: string
  mime_type: string
  file_size: number
  width: number
  height: number
}

export interface InspirationUpsertPayload {
  category_id: number
  title: string
  slug?: string
  description: string
  source_url: string
  status: 'draft' | 'published'
  tags: string[]
  images: InspirationImage[]
  prompts: PromptItem[]
}

export interface CategoryUpsertPayload {
  name: string
  slug?: string
  description: string
  portal_geometry: string
  coordinate_code: string
  orbit_index?: number
  is_active: boolean
}

export function getPrimaryPrompt(inspiration: Inspiration): PromptItem | null {
  if (!inspiration.prompts || inspiration.prompts.length === 0) {
    return null
  }
  return inspiration.prompts.find((p) => p.is_primary) ?? inspiration.prompts[0]
}

export function getCoverImage(inspiration: Inspiration): InspirationImage | null {
  if (!inspiration.images || inspiration.images.length === 0) {
    return null
  }
  return inspiration.images.find((img) => img.is_cover) ?? inspiration.images[0]
}
