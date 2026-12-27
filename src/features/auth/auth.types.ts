export interface User {
  id: number
  name: string
  email: string
  role: string
  is_active: boolean
  last_login_at: string | null
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthTokenResource {
  token: string
  token_type: 'Bearer'
  user: User
}

export interface ApiEnvelope<T> {
  data: T
}

export interface ApiErrorResponse {
  message: string
  errors?: Record<string, string[]>
}
