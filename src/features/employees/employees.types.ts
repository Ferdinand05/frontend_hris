export type EmploymentStatus =
  | 'permanent'
  | 'contract'
  | 'probation'
  | 'internship'
  | 'resigned'

export type EmployeeGender = 'male' | 'female'
export type MaritalStatus = 'single' | 'married' | 'divorced' | 'widowed'
export type PtkpStatus = 'TK/0' | 'TK/1' | 'TK/2' | 'TK/3' | 'K/0' | 'K/1' | 'K/2' | 'K/3'

export interface EmployeeOrganizationRef {
  id: string
  code: string
  name: string
}

export interface Employee {
  id: string
  user_id: number | null
  has_account: boolean
  employee_number: string
  full_name: string
  nickname: string | null
  nik: string | null
  npwp: string | null
  bpjs_kesehatan_number: string | null
  bpjs_ketenagakerjaan_number: string | null
  gender: EmployeeGender | null
  birth_place: string | null
  birth_date: string | null
  marital_status: MaritalStatus | null
  ptkp_status: PtkpStatus
  phone: string | null
  personal_email: string | null
  address: string | null
  emergency_contact_name: string | null
  emergency_contact_phone: string | null
  bank_name: string | null
  bank_account_number: string | null
  bank_account_holder: string | null
  branch_id: number | null
  branch?: EmployeeOrganizationRef | null
  department_id: number | null
  department?: EmployeeOrganizationRef | null
  position_id: number | null
  position?: EmployeeOrganizationRef | null
  manager_id: string | null
  manager?: {
    id: string
    employee_number: string
    full_name: string
  } | null
  user?: {
    id: number
    name: string
    email: string
  } | null
  employment_status: EmploymentStatus
  join_date: string
  resign_date: string | null
  photo_path: string | null
  created_at: string | null
  updated_at: string | null
}

export interface EmployeeListParams {
  page?: number
  per_page?: number
  search?: string
  branch_id?: number
  department_id?: number
  employment_status?: EmploymentStatus
  without_account?: 'true' | 'false'
}

export interface EmployeePayload {
  employee_number: string
  full_name: string
  nickname?: string | null
  nik?: string | null
  gender?: EmployeeGender | null
  birth_place?: string | null
  birth_date?: string | null
  marital_status?: MaritalStatus | null
  ptkp_status?: PtkpStatus
  phone?: string | null
  personal_email?: string | null
  address?: string | null
  branch_id?: number | null
  department_id?: number | null
  position_id?: number | null
  manager_id?: string | null
  employment_status?: EmploymentStatus
  join_date: string
  resign_date?: string | null
  photo?: File | null
}

export type ContractType = 'pkwt' | 'pkwtt' | 'probation' | 'internship'
export type ContractStatus = 'active' | 'expired' | 'terminated' | 'renewed'

export interface EmployeeContract {
  id: number
  employee_id: string
  contract_number: string
  contract_type: ContractType
  start_date: string
  end_date: string | null
  status: ContractStatus
  document_path: string | null
  notes: string | null
  created_at: string | null
  updated_at: string | null
}

export interface EmployeeContractPayload {
  contract_number: string
  contract_type: ContractType
  start_date: string
  end_date?: string | null
  status?: ContractStatus
  document_path?: string | null
  notes?: string | null
}

export interface EmployeeDocument {
  id: number
  employee_id: string
  document_type: string
  title: string | null
  file_path: string
  file_url: string
  mime_type: string | null
  file_size: number | null
  expiry_date: string | null
  uploaded_by: number | null
  created_at: string | null
  updated_at: string | null
}

export interface EmployeeDocumentPayload {
  document_type: string
  title?: string | null
  document_name?: string | null
  file: File
  expiry_date?: string | null
}

export type JobChangeType =
  | 'hire'
  | 'promotion'
  | 'demotion'
  | 'transfer'
  | 'mutation'
  | 'resignation'

export interface EmployeeJobHistory {
  id: number
  change_type: JobChangeType
  effective_date: string
  notes: string | null
  branch?: EmployeeOrganizationRef | null
  department?: EmployeeOrganizationRef | null
  position?: EmployeeOrganizationRef | null
  manager?: {
    id: string
    employee_number: string
    full_name: string
  } | null
  created_at: string | null
}

export interface EmployeeJobHistoryPayload {
  change_type: JobChangeType
  branch_id?: number | null
  department_id?: number | null
  position_id?: number | null
  manager_id?: string | null
  effective_date: string
  notes?: string | null
}

export interface EmployeeJobHistoryUpdatePayload {
  effective_date?: string
  notes?: string | null
}
