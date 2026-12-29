import axios from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/features/auth/auth.store'
import type { ApiErrorResponse } from './types'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const url = error.config?.url ?? ''
    if (error.response?.status === 401 && !url.endsWith('/auth/login')) {
      useAuthStore.getState().clearSession()
    }
    return Promise.reject(error)
  },
)

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Terjadi kesalahan. Coba lagi.',
): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const message = error.response?.data?.message
    if (message) return message
    if (error.code === 'ERR_NETWORK') {
      return 'Tidak dapat terhubung ke server.'
    }
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

export function getApiFieldErrors(error: unknown): Record<string, string[]> {
  if (
    axios.isAxiosError<ApiErrorResponse>(error) &&
    error.response?.status === 422
  ) {
    return error.response.data?.errors ?? {}
  }
  return {}
}

export function getApiStatus(error: unknown): number | null {
  if (axios.isAxiosError(error)) return error.response?.status ?? null
  return null
}

export default client
