export interface Department {
  id: number
  code: string
  name: string
  parent_id: number | null
  is_active: boolean
  parent?: {
    id: string
    code: string
    name: string
  }
  created_at: string | null
  updated_at: string | null
}

export interface DepartmentRequest {
  code: string
  name: string
  parent_id?: number | null
  is_active?: boolean
}
