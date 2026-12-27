import { useQuery } from '@tanstack/react-query'
import { getMe } from './auth.api'
import { useAuthStore } from './auth.store'

export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
}

export function useMeQuery() {
  const token = useAuthStore((state) => state.token)

  return useQuery({
    queryKey: authKeys.me(),
    queryFn: getMe,
    enabled: Boolean(token),
    retry: false,
  })
}
