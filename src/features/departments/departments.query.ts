import { useQuery } from '@tanstack/react-query'
import { listDepartments } from './departments.api'

export const departmentKeys = {
  all: ['departments'] as const,
  list: () => [...departmentKeys.all, 'list'] as const,
}

export function useDepartmentsQuery() {
  return useQuery({
    queryKey: departmentKeys.list(),
    queryFn: () => listDepartments({ per_page: 100 }),
  })
}
