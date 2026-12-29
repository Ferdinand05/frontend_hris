export interface Position {
  id: number
  code: string
  name: string
  department_id: number | null
  level: number
  is_active: boolean
  department?: {
    id: string
    code: string
    name: string
  }
  created_at: string | null
  updated_at: string | null
}

export interface PositionRequest {
  code: string
  name: string
  department_id?: number | null
  level?: number
  is_active?: boolean
}
