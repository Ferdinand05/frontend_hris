export type UserRole = 'super_admin' | 'hr_admin' | 'employee'

export interface AppUser {
  id: number
  name: string
  email: string
  role: UserRole
  is_active: boolean
  last_login_at: string | null
  employee?: {
    id: string
    employee_number: string
    full_name: string
  }
}

export interface UserListParams {
  page?: number
  per_page?: number
  search?: string
  role?: UserRole
  is_active?: 'true' | 'false'
}

export interface StoreUserRequest {
  name: string
  email: string
  password: string
  role: UserRole
  is_active?: boolean
  employee_id?: string | null
}

export interface UpdateUserRequest {
  name?: string
  email?: string
  password?: string | null
  role?: UserRole
  is_active?: boolean
  employee_id?: string | null
}

export interface ResetPasswordRequest {
  password: string
  password_confirmation: string
}
