import client from '@/api/client'
import type { ApiEnvelope, PaginatedResponse } from '@/api/types'
import type { Department, DepartmentRequest } from './departments.types'

export async function listDepartments(params?: {
  page?: number
  per_page?: number
}): Promise<PaginatedResponse<Department>> {
  const { data } = await client.get<PaginatedResponse<Department>>('/admin/departments', {
    params,
  })
  return data
}

export async function createDepartment(payload: DepartmentRequest): Promise<Department> {
  const { data } = await client.post<ApiEnvelope<Department>>('/admin/departments', payload)
  return data.data
}

export async function updateDepartment(
  id: number,
  payload: DepartmentRequest,
): Promise<Department> {
  const { data } = await client.put<ApiEnvelope<Department>>(
    `/admin/departments/${id}`,
    payload,
  )
  return data.data
}

export async function deleteDepartment(id: number): Promise<void> {
  await client.delete(`/admin/departments/${id}`)
}
