import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createBranch,
  deleteBranch,
  updateBranch,
  updateCompanySettings,
} from './companies.api'
import { companyKeys } from './companies.query'
import type { BranchRequest, CompanySettingRequest } from './companies.types'

export function useUpdateCompanySettingsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CompanySettingRequest) => updateCompanySettings(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(companyKeys.settings(), data)
      void queryClient.invalidateQueries({ queryKey: companyKeys.settings() })
    },
  })
}

export function useCreateBranchMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: BranchRequest) => createBranch(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: companyKeys.branches() })
    },
  })
}

export function useUpdateBranchMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: BranchRequest }) =>
      updateBranch(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: companyKeys.branches() })
    },
  })
}

export function useDeleteBranchMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteBranch(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: companyKeys.branches() })
    },
  })
}
