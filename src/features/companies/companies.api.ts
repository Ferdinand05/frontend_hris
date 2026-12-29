import client from '@/api/client'
import type { ApiEnvelope, PaginatedResponse } from '@/api/types'
import type {
  Branch,
  BranchRequest,
  CompanySetting,
  CompanySettingRequest,
} from './companies.types'

export async function getCompanySettings(): Promise<CompanySetting> {
  const { data } = await client.get<ApiEnvelope<CompanySetting>>('/admin/company-settings')
  return data.data
}

export async function updateCompanySettings(
  payload: CompanySettingRequest,
): Promise<CompanySetting> {
  const form = new FormData()
  form.append('_method', 'PUT')
  form.append('company_name', payload.company_name)
  const fields: Array<[string, string | number | null | undefined]> = [
    ['npwp', payload.npwp],
    ['address', payload.address],
    ['phone', payload.phone],
    ['email', payload.email],
    ['timezone', payload.timezone],
    ['currency', payload.currency],
    ['payroll_cutoff_day', payload.payroll_cutoff_day],
  ]
  for (const [key, value] of fields) {
    if (value !== undefined) form.append(key, value === null ? '' : String(value))
  }
  if (payload.photo) form.append('photo', payload.photo)
  const { data } = await client.post<ApiEnvelope<CompanySetting>>(
    '/admin/company-settings',
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  )
  return data.data
}

export async function listBranches(params?: {
  page?: number
  per_page?: number
}): Promise<PaginatedResponse<Branch>> {
  const { data } = await client.get<PaginatedResponse<Branch>>('/admin/branches', {
    params,
  })
  return data
}

export async function createBranch(payload: BranchRequest): Promise<Branch> {
  const { data } = await client.post<ApiEnvelope<Branch>>('/admin/branches', payload)
  return data.data
}

export async function updateBranch(id: number, payload: BranchRequest): Promise<Branch> {
  const { data } = await client.put<ApiEnvelope<Branch>>(`/admin/branches/${id}`, payload)
  return data.data
}

export async function deleteBranch(id: number): Promise<void> {
  await client.delete(`/admin/branches/${id}`)
}
