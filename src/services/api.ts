import axios from 'axios'
import type {
  Category,
  CategoryUpsertPayload,
  Inspiration,
  InspirationUpsertPayload,
  PaginatedInspirations,
  TagItem,
  UploadedFileDTO,
} from '@/types/domain'

const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || ''

export const ADMIN_STORAGE_KEY = 'pix2prompt:admin-key'

export const http = axios.create({
  baseURL: `${apiBase}/api/v1`,
  timeout: 15000,
})

http.interceptors.request.use((config) => {
  const savedKey = window.localStorage.getItem(ADMIN_STORAGE_KEY)
  if (savedKey) {
    config.headers['X-Admin-Key'] = savedKey
  }
  return config
})

export function extractApiError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const apiMsg = err.response?.data?.error?.message
    if (typeof apiMsg === 'string' && apiMsg.trim().length > 0) {
      return apiMsg
    }
    if (err.code === 'ERR_NETWORK') {
      return 'Backend API is unreachable on port 8080. Check that the Go server is running.'
    }
  }
  if (err instanceof Error) {
    return err.message
  }
  return 'Request failed unexpectedly.'
}

export async function fetchCategories(includeInactive = false): Promise<Category[]> {
  const res = await http.get<{ data: Category[] }>('/categories', {
    params: includeInactive ? { include_inactive: 'true' } : undefined,
  })
  return res.data.data
}

export async function fetchCategoryBySlug(slug: string): Promise<Category> {
  const res = await http.get<{ data: Category }>(`/categories/${encodeURIComponent(slug)}`)
  return res.data.data
}

export async function createCategory(payload: CategoryUpsertPayload): Promise<Category> {
  const res = await http.post<{ data: Category }>('/categories', payload)
  return res.data.data
}

export async function updateCategory(id: number, payload: CategoryUpsertPayload): Promise<Category> {
  const res = await http.put<{ data: Category }>(`/categories/${id}`, payload)
  return res.data.data
}

export async function deleteCategory(id: number): Promise<void> {
  await http.delete(`/categories/${id}`)
}

export interface InspirationQueryParams {
  category?: string
  q?: string
  tag?: string
  slugs?: string
  status?: 'published' | 'draft' | 'all'
  page?: number
  limit?: number
}

export async function fetchInspirations(params: InspirationQueryParams = {}): Promise<PaginatedInspirations> {
  const res = await http.get<PaginatedInspirations>('/inspirations', { params })
  return res.data
}

export async function fetchInspirationBySlug(slug: string): Promise<Inspiration> {
  const res = await http.get<{ data: Inspiration }>(`/inspirations/${encodeURIComponent(slug)}`)
  return res.data.data
}

export async function createInspiration(payload: InspirationUpsertPayload): Promise<Inspiration> {
  const res = await http.post<{ data: Inspiration }>('/inspirations', payload)
  return res.data.data
}

export async function updateInspiration(id: number, payload: InspirationUpsertPayload): Promise<Inspiration> {
  const res = await http.put<{ data: Inspiration }>(`/inspirations/${id}`, payload)
  return res.data.data
}

export async function deleteInspiration(id: number): Promise<void> {
  await http.delete(`/inspirations/${id}`)
}

export async function fetchTags(includeDrafts = false): Promise<TagItem[]> {
  const res = await http.get<{ data: TagItem[] }>('/tags', {
    params: includeDrafts ? { include_drafts: 'true' } : undefined,
  })
  return res.data.data
}

export async function uploadScreenshot(file: File): Promise<UploadedFileDTO> {
  const form = new FormData()
  form.append('file', file)
  const res = await http.post<{ data: UploadedFileDTO }>('/uploads', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}

export async function verifyAdminKey(key: string): Promise<boolean> {
  const res = await http.get<{ data: { authenticated: boolean } }>('/admin/verify', {
    headers: { 'X-Admin-Key': key },
  })
  return Boolean(res.data.data?.authenticated)
}
