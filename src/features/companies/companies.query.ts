import { useQuery } from '@tanstack/react-query'
import { getCompanySettings, listBranches } from './companies.api'

export const companyKeys = {
  all: ['companies'] as const,
  settings: () => [...companyKeys.all, 'settings'] as const,
  branches: () => [...companyKeys.all, 'branches'] as const,
}

export function useCompanySettingsQuery() {
  return useQuery({
    queryKey: companyKeys.settings(),
    queryFn: getCompanySettings,
    retry: false,
  })
}

export function useBranchesQuery() {
  return useQuery({
    queryKey: companyKeys.branches(),
    queryFn: () => listBranches({ per_page: 100 }),
  })
}
