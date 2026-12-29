import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createDepartment, deleteDepartment, updateDepartment } from './departments.api'
import { departmentKeys } from './departments.query'
import type { DepartmentRequest } from './departments.types'

export function useCreateDepartmentMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: DepartmentRequest) => createDepartment(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: departmentKeys.all })
    },
  })
}

export function useUpdateDepartmentMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: DepartmentRequest }) =>
      updateDepartment(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: departmentKeys.all })
    },
  })
}

export function useDeleteDepartmentMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteDepartment(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: departmentKeys.all })
    },
  })
}
