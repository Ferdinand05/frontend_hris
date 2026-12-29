import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPosition, deletePosition, updatePosition } from './positions.api'
import { positionKeys } from './positions.query'
import type { PositionRequest } from './positions.types'

export function useCreatePositionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PositionRequest) => createPosition(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: positionKeys.all })
    },
  })
}

export function useUpdatePositionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: PositionRequest }) =>
      updatePosition(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: positionKeys.all })
    },
  })
}

export function useDeletePositionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deletePosition(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: positionKeys.all })
    },
  })
}
