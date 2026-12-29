import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || ''

export function resolveMediaUrl(filePath: string): string {
  if (!filePath) return ''
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath
  }
  return `${apiBase}${filePath.startsWith('/') ? '' : '/'}${filePath}`
}

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    return Boolean(gl)
  } catch {
    return false
  }
}

export interface PopSwatch {
  name: 'blue' | 'yellow' | 'pink' | 'green' | 'olive'
  hex: string
  bgClass: string
  textClass: string
  tiltClass: string
}

export const POP_SWATCHES: PopSwatch[] = [
  {
    name: 'blue',
    hex: '#2563EB',
    bgClass: 'bg-[#2563EB]',
    textClass: 'text-white',
    tiltClass: '-rotate-1',
  },
  {
    name: 'yellow',
    hex: '#FACC15',
    bgClass: 'bg-[#FACC15]',
    textClass: 'text-[#0F172A]',
    tiltClass: 'rotate-1',
  },
  {
    name: 'pink',
    hex: '#EC4899',
    bgClass: 'bg-[#EC4899]',
    textClass: 'text-[#0F172A]',
    tiltClass: '-rotate-2',
  },
  {
    name: 'green',
    hex: '#22C55E',
    bgClass: 'bg-[#22C55E]',
    textClass: 'text-[#0F172A]',
    tiltClass: 'rotate-2',
  },
  {
    name: 'olive',
    hex: '#856404',
    bgClass: 'bg-[#856404]',
    textClass: 'text-white',
    tiltClass: '-rotate-1',
  },
]

export function getPopSwatch(index: number): PopSwatch {
  const safeIdx = Math.abs(index) % POP_SWATCHES.length
  return POP_SWATCHES[safeIdx]
}
