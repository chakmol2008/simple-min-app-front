// Тонкая обёртка над fetch: JSON, таймаут, измерение времени ответа.

export interface ApiCallResult {
  path: string
  status: number
  durationMs: number
  body: unknown
}

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

// На GitHub Pages относительный /api/ попадёт в github.io, поэтому адрес
// бэкенда задаётся на этапе сборки: VITE_API_BASE=https://api.example.com
const API_BASE = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '')

const TIMEOUT_MS = 10_000

export function apiURL(path: string): string {
  return `${API_BASE}${path}`
}

export async function callApi(path: string): Promise<ApiCallResult> {
  const started = performance.now()
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const response = await fetch(apiURL(path), {
      headers: {
        Accept: 'application/json',
        // localtunnel/ngrok показывают страницу-заглушку для браузерных
        // запросов; заголовки отключают её для API.
        'bypass-tunnel-reminder': 'true',
        'ngrok-skip-browser-warning': 'true',
      },
      signal: controller.signal,
    })
    const durationMs = Math.round(performance.now() - started)

    const text = await response.text()
    let body: unknown = null
    try {
      body = text ? JSON.parse(text) : null
    } catch {
      body = text
    }

    if (!response.ok) {
      throw new ApiError(`HTTP ${response.status}`, response.status, body)
    }

    return { path, status: response.status, durationMs, body }
  } finally {
    clearTimeout(timer)
  }
}
