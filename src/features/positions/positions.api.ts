import client from '@/api/client'
import type { ApiEnvelope, PaginatedResponse } from '@/api/types'
import type { Position, PositionRequest } from './positions.types'

export async function listPositions(params?: {
  page?: number
  per_page?: number
}): Promise<PaginatedResponse<Position>> {
  const { data } = await client.get<PaginatedResponse<Position>>('/admin/positions', {
    params,
  })
  return data
}

export async function createPosition(payload: PositionRequest): Promise<Position> {
  const { data } = await client.post<ApiEnvelope<Position>>('/admin/positions', payload)
  return data.data
}

export async function updatePosition(id: number, payload: PositionRequest): Promise<Position> {
  const { data } = await client.put<ApiEnvelope<Position>>(
    `/admin/positions/${id}`,
    payload,
  )
  return data.data
}

export async function deletePosition(id: number): Promise<void> {
  await client.delete(`/admin/positions/${id}`)
}
