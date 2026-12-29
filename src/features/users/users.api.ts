import client from '@/api/client'
import type { ApiEnvelope, PaginatedResponse } from '@/api/types'
import type {
  AppUser,
  ResetPasswordRequest,
  StoreUserRequest,
  UpdateUserRequest,
  UserListParams,
} from './users.types'

export async function listUsers(
  params?: UserListParams,
): Promise<PaginatedResponse<AppUser>> {
  const { data } = await client.get<PaginatedResponse<AppUser>>('/admin/users', {
    params,
  })
  return data
}

export async function createUser(payload: StoreUserRequest): Promise<AppUser> {
  const { data } = await client.post<ApiEnvelope<AppUser>>('/admin/users', payload)
  return data.data
}

export async function updateUser(id: number, payload: UpdateUserRequest): Promise<AppUser> {
  const { data } = await client.put<ApiEnvelope<AppUser>>(`/admin/users/${id}`, payload)
  return data.data
}

export async function resetUserPassword(
  id: number,
  payload: ResetPasswordRequest,
): Promise<void> {
  await client.post(`/admin/users/${id}/reset-password`, payload)
}
