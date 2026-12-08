import { mockRequest, mockDownload } from './mock'

const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '')
export const USE_MOCK = !BASE

let token: string | null = null
let onUnauthorized: () => void = () => {}
export const setAuthToken = (t: string | null) => { token = t }
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn }

export class ApiError extends Error {
  constructor(message: string, public status = 0, public errors: { field: string; message: string }[] = []) { super(message) }
}

export function qs(params: object): string {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') p.set(k, String(v)) })
  const s = p.toString()
  return s ? `?${s}` : ''
}

async function failFrom(res: Response): Promise<never> {
  const json = await res.json().catch(() => null)
  if (res.status === 401) onUnauthorized()
  throw new ApiError(json?.message ?? 'Something went wrong. Try again.', res.status, json?.errors ?? [])
}

export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  if (USE_MOCK) return mockRequest<T>(method, path, body, token)
  let res: Response
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Can’t reach the server. Check your connection and try again.')
  }
  if (!res.ok) return failFrom(res)
  const json = await res.json().catch(() => null)
  return json?.data as T
}

export async function download(path: string, fallbackName: string): Promise<void> {
  let blob: Blob, filename = fallbackName
  if (USE_MOCK) ({ blob, filename } = await mockDownload(path, token))
  else {
    let res: Response
    try { res = await fetch(BASE + path, { headers: token ? { Authorization: `Bearer ${token}` } : {} }) }
    catch { throw new ApiError('Can’t reach the server. Check your connection and try again.') }
    if (!res.ok) return failFrom(res)
    blob = await res.blob()
    filename = /filename="?([^";]+)"?/.exec(res.headers.get('Content-Disposition') ?? '')?.[1] ?? fallbackName
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = filename; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
