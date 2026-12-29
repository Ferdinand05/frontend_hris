export type { ApiEnvelope, ApiErrorResponse } from '@/api/types'

export interface User {
  id: number
  name: string
  email: string
  role: string
  is_active: boolean
  last_login_at: string | null
  employee?: {
    id: string
    employee_number: string
    full_name: string
  }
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
