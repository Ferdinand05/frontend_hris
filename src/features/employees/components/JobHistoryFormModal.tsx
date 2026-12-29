import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { FormField } from '@/components/shared/FormField'
import { getApiErrorMessage, getApiFieldErrors } from '@/api/client'
import { useBranchesQuery } from '@/features/companies/companies.query'
import { useDepartmentsQuery } from '@/features/departments/departments.query'
import { usePositionsQuery } from '@/features/positions/positions.query'
import { jobChangeMeta, toDateInputValue } from '@/lib/format'
import { useEmployeesQuery } from '../employees.query'
import {
  useCreateJobHistoryMutation,
  useUpdateJobHistoryMutation,
} from '../employees.mutation'
import type { EmployeeJobHistory, JobChangeType } from '../employees.types'

interface JobHistoryFormModalProps {
  employeeId: string
  history?: EmployeeJobHistory | null
  onClose: () => void
}

interface FieldErrors {
  effective_date?: string
  notes?: string
}

const changeTypes: JobChangeType[] = [
  'hire',
  'promotion',
  'demotion',
  'transfer',
  'mutation',
  'resignation',
]

export function JobHistoryFormModal({ employeeId, history, onClose }: JobHistoryFormModalProps) {
  const isEdit = Boolean(history)
  const createMutation = useCreateJobHistoryMutation(employeeId)
  const updateMutation = useUpdateJobHistoryMutation(employeeId)
  const pending = isEdit ? updateMutation.isPending : createMutation.isPending
  const mutationError = isEdit ? updateMutation.error : createMutation.error
  const branchesQuery = useBranchesQuery()
  const departmentsQuery = useDepartmentsQuery()
  const positionsQuery = usePositionsQuery()
  const managersQuery = useEmployeesQuery({ per_page: 100 })
  const branches = branchesQuery.data?.data ?? []
  const departments = departmentsQuery.data?.data ?? []
  const positions = positionsQuery.data?.data ?? []
  const managers = (managersQuery.data?.data ?? []).filter((item) => item.id !== employeeId)

  const [changeType, setChangeType] = useState<JobChangeType>('promotion')
  const [effectiveDate, setEffectiveDate] = useState(
    history
      ? toDateInputValue(history.effective_date)
      : new Date().toISOString().slice(0, 10),
  )
  const [branchId, setBranchId] = useState('none')
  const [departmentId, setDepartmentId] = useState('none')
  const [positionId, setPositionId] = useState('none')
  const [managerId, setManagerId] = useState('none')
  const [notes, setNotes] = useState(history?.notes ?? '')
  const [errors, setErrors] = useState<FieldErrors>({})

  const apiFieldErrors = getApiFieldErrors(mutationError)
  const hasApiFieldErrors = Object.keys(apiFieldErrors).length > 0
  const generalError =
    mutationError && !hasApiFieldErrors
      ? getApiErrorMessage(mutationError, 'Gagal menyimpan riwayat jabatan.')
      : null

  function errorFor(key: keyof FieldErrors): string | undefined {
    return errors[key] ?? apiFieldErrors[key]?.[0]
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    if (!effectiveDate) nextErrors.effective_date = 'Tanggal efektif wajib diisi.'
    if (notes.trim().length > 1000) nextErrors.notes = 'Catatan maksimal 1000 karakter.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (history) {
      updateMutation.mutate(
        {
          historyId: history.id,
          payload: { effective_date: effectiveDate, notes: notes.trim() || null },
        },
        { onSuccess: onClose },
      )
    } else {
      createMutation.mutate(
        {
          change_type: changeType,
          effective_date: effectiveDate,
          branch_id: branchId === 'none' ? null : Number(branchId),
          department_id: departmentId === 'none' ? null : Number(departmentId),
          position_id: positionId === 'none' ? null : Number(positionId),
          manager_id: managerId === 'none' ? null : managerId,
          notes: notes.trim() || null,
        },
        { onSuccess: onClose },
      )
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Koreksi Riwayat Jabatan' : 'Catat Perubahan Jabatan'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Perbaiki tanggal efektif atau catatan riwayat.'
              : 'Catat perubahan penempatan atau jabatan karyawan.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col">
          <div className="flex flex-col gap-4 p-5">
            {generalError && (
              <div
                role="alert"
                className="rounded-md border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger"
              >
                {generalError}
              </div>
            )}
            {!history && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Jenis Perubahan" htmlFor="history-type" required>
                  <Select
                    value={changeType}
                    onValueChange={(value) => setChangeType(value as JobChangeType)}
                  >
                    <SelectTrigger id="history-type" className="w-full">
                      <SelectValue placeholder="Pilih jenis perubahan" />
                    </SelectTrigger>
                    <SelectContent>
                      {changeTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {jobChangeMeta[type].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField
                  label="Tanggal Efektif"
                  htmlFor="history-effective"
                  required
                  error={errorFor('effective_date')}
                >
                  <Input
                    id="history-effective"
                    type="date"
                    value={effectiveDate}
                    onChange={(event) => setEffectiveDate(event.target.value)}
                    aria-invalid={Boolean(errorFor('effective_date'))}
                  />
                </FormField>
              </div>
            )}
            {history && (
              <FormField
                label="Tanggal Efektif"
                htmlFor="history-effective"
                required
                error={errorFor('effective_date')}
              >
                <Input
                  id="history-effective"
                  type="date"
                  value={effectiveDate}
                  onChange={(event) => setEffectiveDate(event.target.value)}
                  aria-invalid={Boolean(errorFor('effective_date'))}
                />
              </FormField>
            )}
            {!history && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  label="Cabang Baru"
                  htmlFor="history-branch"
                  error={apiFieldErrors.branch_id?.[0]}
                >
                  <Select value={branchId} onValueChange={setBranchId}>
                    <SelectTrigger id="history-branch" className="w-full">
                      <SelectValue placeholder="Pilih cabang" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Tidak berubah</SelectItem>
                      {branches.map((branch) => (
                        <SelectItem key={branch.id} value={String(branch.id)}>
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField
                  label="Departemen Baru"
                  htmlFor="history-department"
                  error={apiFieldErrors.department_id?.[0]}
                >
                  <Select value={departmentId} onValueChange={setDepartmentId}>
                    <SelectTrigger id="history-department" className="w-full">
                      <SelectValue placeholder="Pilih departemen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Tidak berubah</SelectItem>
                      {departments.map((department) => (
                        <SelectItem key={department.id} value={String(department.id)}>
                          {department.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField
                  label="Jabatan Baru"
                  htmlFor="history-position"
                  error={apiFieldErrors.position_id?.[0]}
                >
                  <Select value={positionId} onValueChange={setPositionId}>
                    <SelectTrigger id="history-position" className="w-full">
                      <SelectValue placeholder="Pilih jabatan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Tidak berubah</SelectItem>
                      {positions.map((position) => (
                        <SelectItem key={position.id} value={String(position.id)}>
                          {position.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField
                  label="Atasan Langsung Baru"
                  htmlFor="history-manager"
                  error={apiFieldErrors.manager_id?.[0]}
                >
                  <Select value={managerId} onValueChange={setManagerId}>
                    <SelectTrigger id="history-manager" className="w-full">
                      <SelectValue placeholder="Pilih atasan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Tidak berubah</SelectItem>
                      {managers.map((manager) => (
                        <SelectItem key={manager.id} value={String(manager.id)}>
                          {manager.employee_number} — {manager.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              </div>
            )}
            <FormField label="Catatan" htmlFor="history-notes" error={errorFor('notes')}>
              <Textarea
                id="history-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Catatan perubahan jabatan"
                rows={3}
                maxLength={1000}
              />
            </FormField>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose} disabled={pending}>
              Batal
            </Button>
            <Button type="submit" disabled={pending}>
              {pending
                ? 'Menyimpan...'
                : isEdit
                  ? 'Simpan Koreksi'
                  : 'Simpan Riwayat'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
