import client from '@/api/client'
import type { ApiEnvelope, PaginatedResponse } from '@/api/types'
import type {
  Employee,
  EmployeeContract,
  EmployeeContractPayload,
  EmployeeDocument,
  EmployeeDocumentPayload,
  EmployeeJobHistory,
  EmployeeJobHistoryPayload,
  EmployeeJobHistoryUpdatePayload,
  EmployeeListParams,
  EmployeePayload,
} from './employees.types'

function toFormData(payload: EmployeePayload): FormData {
  const form = new FormData()
  const entries: Array<[string, string | number | null | undefined]> = [
    ['employee_number', payload.employee_number],
    ['full_name', payload.full_name],
    ['nickname', payload.nickname],
    ['nik', payload.nik],
    ['gender', payload.gender],
    ['birth_place', payload.birth_place],
    ['birth_date', payload.birth_date],
    ['marital_status', payload.marital_status],
    ['ptkp_status', payload.ptkp_status],
    ['phone', payload.phone],
    ['personal_email', payload.personal_email],
    ['address', payload.address],
    ['branch_id', payload.branch_id],
    ['department_id', payload.department_id],
    ['position_id', payload.position_id],
    ['manager_id', payload.manager_id],
    ['employment_status', payload.employment_status],
    ['join_date', payload.join_date],
    ['resign_date', payload.resign_date],
  ]
  for (const [key, value] of entries) {
    if (value !== undefined) {
      form.append(key, value === null ? '' : String(value))
    }
  }
  if (payload.photo) form.append('photo', payload.photo)
  return form
}

export async function listEmployees(
  params?: EmployeeListParams,
): Promise<PaginatedResponse<Employee>> {
  const { data } = await client.get<PaginatedResponse<Employee>>('/admin/employees', {
    params,
  })
  return data
}

export async function getEmployee(id: string): Promise<Employee> {
  const { data } = await client.get<ApiEnvelope<Employee>>(`/admin/employees/${id}`)
  return data.data
}

export async function createEmployee(payload: EmployeePayload): Promise<Employee> {
  const { data } = await client.post<ApiEnvelope<Employee>>(
    '/admin/employees',
    toFormData(payload),
    { headers: { 'Content-Type': 'multipart/form-data' } },
  )
  return data.data
}

export async function updateEmployee(id: string, payload: EmployeePayload): Promise<Employee> {
  const form = toFormData(payload)
  form.append('_method', 'PUT')
  const { data } = await client.post<ApiEnvelope<Employee>>(`/admin/employees/${id}`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data.data
}

export async function listEmployeeContracts(
  employeeId: string,
  params?: { per_page?: number; status?: string },
): Promise<PaginatedResponse<EmployeeContract>> {
  const { data } = await client.get<PaginatedResponse<EmployeeContract>>(
    `/admin/employees/${employeeId}/contracts`,
    { params },
  )
  return data
}

export async function createEmployeeContract(
  employeeId: string,
  payload: EmployeeContractPayload,
): Promise<EmployeeContract> {
  const { data } = await client.post<ApiEnvelope<EmployeeContract>>(
    `/admin/employees/${employeeId}/contracts`,
    payload,
  )
  return data.data
}

export async function updateEmployeeContract(
  employeeId: string,
  contractId: number,
  payload: EmployeeContractPayload,
): Promise<EmployeeContract> {
  const { data } = await client.put<ApiEnvelope<EmployeeContract>>(
    `/admin/employees/${employeeId}/contracts/${contractId}`,
    payload,
  )
  return data.data
}

export async function deleteEmployeeContract(employeeId: string, contractId: number): Promise<void> {
  await client.delete(`/admin/employees/${employeeId}/contracts/${contractId}`)
}

export async function listEmployeeDocuments(
  employeeId: string,
  params?: { per_page?: number },
): Promise<PaginatedResponse<EmployeeDocument>> {
  const { data } = await client.get<PaginatedResponse<EmployeeDocument>>(
    `/admin/employees/${employeeId}/documents`,
    { params },
  )
  return data
}

export async function uploadEmployeeDocument(
  employeeId: string,
  payload: EmployeeDocumentPayload,
): Promise<EmployeeDocument> {
  const form = new FormData()
  form.append('document_type', payload.document_type)
  if (payload.title) form.append('title', payload.title)
  if (payload.document_name) form.append('document_name', payload.document_name)
  if (payload.expiry_date) form.append('expiry_date', payload.expiry_date)
  form.append('file', payload.file)
  const { data } = await client.post<ApiEnvelope<EmployeeDocument>>(
    `/admin/employees/${employeeId}/documents`,
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  )
  return data.data
}

export async function deleteEmployeeDocument(employeeId: string, documentId: number): Promise<void> {
  await client.delete(`/admin/employees/${employeeId}/documents/${documentId}`)
}

export async function listEmployeeJobHistories(
  employeeId: string,
  params?: { per_page?: number },
): Promise<PaginatedResponse<EmployeeJobHistory>> {
  const { data } = await client.get<PaginatedResponse<EmployeeJobHistory>>(
    `/admin/employees/${employeeId}/job-histories`,
    { params },
  )
  return data
}

export async function createEmployeeJobHistory(
  employeeId: string,
  payload: EmployeeJobHistoryPayload,
): Promise<EmployeeJobHistory> {
  const { data } = await client.post<ApiEnvelope<EmployeeJobHistory>>(
    `/admin/employees/${employeeId}/job-histories`,
    payload,
  )
  return data.data
}

export async function updateEmployeeJobHistory(
  employeeId: string,
  historyId: number,
  payload: EmployeeJobHistoryUpdatePayload,
): Promise<EmployeeJobHistory> {
  const { data } = await client.put<ApiEnvelope<EmployeeJobHistory>>(
    `/admin/employees/${employeeId}/job-histories/${historyId}`,
    payload,
  )
  return data.data
}
