import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  getEmployee,
  listEmployeeContracts,
  listEmployeeDocuments,
  listEmployeeJobHistories,
  listEmployees,
} from './employees.api'
import type { EmployeeListParams } from './employees.types'

const EMPLOYEE_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isEmployeeId(id: string | undefined): id is string {
  return Boolean(id && EMPLOYEE_ID_PATTERN.test(id))
}

export const employeeKeys = {
  all: ['employees'] as const,
  list: (params: EmployeeListParams) => [...employeeKeys.all, 'list', params] as const,
  detail: (id: string) => [...employeeKeys.all, 'detail', id] as const,
  contracts: (id: string) => [...employeeKeys.detail(id), 'contracts'] as const,
  documents: (id: string) => [...employeeKeys.detail(id), 'documents'] as const,
  histories: (id: string) => [...employeeKeys.detail(id), 'job-histories'] as const,
}

export function useEmployeesQuery(params: EmployeeListParams) {
  return useQuery({
    queryKey: employeeKeys.list(params),
    queryFn: () => listEmployees(params),
    placeholderData: keepPreviousData,
  })
}

export function useEmployeeQuery(id: string | undefined) {
  return useQuery({
    queryKey: employeeKeys.detail(id ?? ''),
    queryFn: () => getEmployee(id ?? ''),
    enabled: isEmployeeId(id),
  })
}

export function useEmployeeContractsQuery(id: string) {
  return useQuery({
    queryKey: employeeKeys.contracts(id),
    queryFn: () => listEmployeeContracts(id, { per_page: 100 }),
    enabled: isEmployeeId(id),
  })
}

export function useEmployeeDocumentsQuery(id: string) {
  return useQuery({
    queryKey: employeeKeys.documents(id),
    queryFn: () => listEmployeeDocuments(id, { per_page: 100 }),
    enabled: isEmployeeId(id),
  })
}

export function useEmployeeJobHistoriesQuery(id: string) {
  return useQuery({
    queryKey: employeeKeys.histories(id),
    queryFn: () => listEmployeeJobHistories(id, { per_page: 100 }),
    enabled: isEmployeeId(id),
  })
}
