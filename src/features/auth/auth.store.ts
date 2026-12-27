import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthTokenResource, User } from './auth.types'

interface AuthState {
  token: string | null
  user: User | null
  setSession: (payload: AuthTokenResource) => void
  setUser: (user: User) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: (payload) => set({ token: payload.token, user: payload.user }),
      setUser: (user) => set({ user }),
      clearSession: () => set({ token: null, user: null }),
    }),
    { name: 'hris-auth' },
  ),
)
