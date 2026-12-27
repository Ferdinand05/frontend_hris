import { useMutation, useQueryClient } from '@tanstack/react-query'
import { login, logout } from './auth.api'
import { authKeys } from './auth.query'
import { useAuthStore } from './auth.store'
import type { LoginRequest } from './auth.types'

export function useLoginMutation() {
  const setSession = useAuthStore((state) => state.setSession)

  return useMutation({
    mutationFn: (payload: LoginRequest) => login(payload),
    onSuccess: (data) => {
      setSession(data)
    },
  })
}

export function useLogoutMutation() {
  const queryClient = useQueryClient()
  const clearSession = useAuthStore((state) => state.clearSession)

  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      clearSession()
      queryClient.removeQueries({ queryKey: authKeys.all })
    },
  })
}
