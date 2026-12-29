import { useQuery } from '@tanstack/react-query'
import { listPositions } from './positions.api'

export const positionKeys = {
  all: ['positions'] as const,
  list: () => [...positionKeys.all, 'list'] as const,
}

export function usePositionsQuery() {
  return useQuery({
    queryKey: positionKeys.list(),
    queryFn: () => listPositions({ per_page: 100 }),
  })
}
