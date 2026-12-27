import client from '@/api/client'
import type {
  ApiEnvelope,
  AuthTokenResource,
  LoginRequest,
  User,
} from './auth.types'

export async function login(payload: LoginRequest): Promise<AuthTokenResource> {
  const { data } = await client.post<ApiEnvelope<AuthTokenResource>>(
    '/auth/login',
    payload,
  )
  return data.data
}

export async function getMe(): Promise<User> {
  const { data } = await client.get<ApiEnvelope<User>>('/auth/me')
  return data.data
}

export async function logout(): Promise<void> {
  await client.post('/auth/logout')
}
