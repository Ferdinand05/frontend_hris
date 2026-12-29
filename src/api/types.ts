export interface ApiEnvelope<T> {
  data: T
}

export interface ApiErrorResponse {
  message: string
  errors?: Record<string, string[]>
}

export interface PaginationMeta {
  current_page: number
  from: number | null
  last_page: number
  per_page: number
  to: number | null
  total: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
  links?: {
    first: string | null
    last: string | null
    prev: string | null
    next: string | null
  }
}
