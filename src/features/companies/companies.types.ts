export interface CompanySetting {
  id: number
  company_name: string
  npwp: string | null
  address: string | null
  phone: string | null
  email: string | null
  logo_path: string | null
  timezone: string
  currency: string
  payroll_cutoff_day: number
  created_at: string | null
  updated_at: string | null
}

export interface CompanySettingRequest {
  company_name: string
  npwp?: string | null
  address?: string | null
  phone?: string | null
  email?: string | null
  photo?: File | null
  timezone?: string
  currency?: string
  payroll_cutoff_day?: number
}

export interface Branch {
  id: number
  code: string
  name: string
  address: string | null
  latitude: number | null
  longitude: number | null
  geofence_radius_meters: number
  timezone: string
  is_active: boolean
  created_at: string | null
  updated_at: string | null
}

export interface BranchRequest {
  code: string
  name: string
  address?: string | null
  latitude?: number | null
  longitude?: number | null
  geofence_radius_meters?: number
  timezone?: string
  is_active?: boolean
}
