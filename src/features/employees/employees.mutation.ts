import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createEmployee,
  createEmployeeContract,
  createEmployeeJobHistory,
  deleteEmployeeContract,
  deleteEmployeeDocument,
  updateEmployee,
  updateEmployeeContract,
  updateEmployeeJobHistory,
  uploadEmployeeDocument,
} from './employees.api'
import { employeeKeys } from './employees.query'
import type {
  EmployeeContractPayload,
  EmployeeDocumentPayload,
  EmployeeJobHistoryPayload,
  EmployeeJobHistoryUpdatePayload,
  EmployeePayload,
} from './employees.types'

function useInvalidateEmployees() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: employeeKeys.all })
  }
}

export function useCreateEmployeeMutation() {
  const invalidate = useInvalidateEmployees()
  return useMutation({
    mutationFn: (payload: EmployeePayload) => createEmployee(payload),
    onSuccess: invalidate,
  })
}

export function useUpdateEmployeeMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: EmployeePayload }) =>
      updateEmployee(id, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(employeeKeys.detail(data.id), data)
      void queryClient.invalidateQueries({ queryKey: employeeKeys.all })
    },
  })
}

export function useCreateContractMutation(employeeId: string) {
  const invalidate = useInvalidateEmployees()
  return useMutation({
    mutationFn: (payload: EmployeeContractPayload) =>
      createEmployeeContract(employeeId, payload),
    onSuccess: invalidate,
  })
}

export function useUpdateContractMutation(employeeId: string) {
  const invalidate = useInvalidateEmployees()
  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: number
      payload: EmployeeContractPayload
    }) => updateEmployeeContract(employeeId, contractId, payload),
    onSuccess: invalidate,
  })
}

export function useDeleteContractMutation(employeeId: string) {
  const invalidate = useInvalidateEmployees()
  return useMutation({
    mutationFn: (contractId: number) => deleteEmployeeContract(employeeId, contractId),
    onSuccess: invalidate,
  })
}

export function useUploadDocumentMutation(employeeId: string) {
  const invalidate = useInvalidateEmployees()
  return useMutation({
    mutationFn: (payload: EmployeeDocumentPayload) =>
      uploadEmployeeDocument(employeeId, payload),
    onSuccess: invalidate,
  })
}

export function useDeleteDocumentMutation(employeeId: string) {
  const invalidate = useInvalidateEmployees()
  return useMutation({
    mutationFn: (documentId: number) => deleteEmployeeDocument(employeeId, documentId),
    onSuccess: invalidate,
  })
}

export function useCreateJobHistoryMutation(employeeId: string) {
  const invalidate = useInvalidateEmployees()
  return useMutation({
    mutationFn: (payload: EmployeeJobHistoryPayload) =>
      createEmployeeJobHistory(employeeId, payload),
    onSuccess: invalidate,
  })
}

export function useUpdateJobHistoryMutation(employeeId: string) {
  const invalidate = useInvalidateEmployees()
  return useMutation({
    mutationFn: ({
      historyId,
      payload,
    }: {
      historyId: number
      payload: EmployeeJobHistoryUpdatePayload
    }) => updateEmployeeJobHistory(employeeId, historyId, payload),
    onSuccess: invalidate,
  })
}
