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
import { contractStatusMeta, contractTypeLabels, toDateInputValue } from '@/lib/format'
import {
  useCreateContractMutation,
  useUpdateContractMutation,
} from '../employees.mutation'
import type {
  ContractStatus,
  ContractType,
  EmployeeContract,
} from '../employees.types'

interface ContractFormModalProps {
  employeeId: string
  contract?: EmployeeContract | null
  onClose: () => void
}

interface FieldErrors {
  contract_number?: string
  contract_type?: string
  start_date?: string
  end_date?: string
  status?: string
  notes?: string
}

const contractTypes: ContractType[] = ['pkwt', 'pkwtt', 'probation', 'internship']
const contractStatuses: ContractStatus[] = ['active', 'expired', 'terminated', 'renewed']

export function ContractFormModal({ employeeId, contract, onClose }: ContractFormModalProps) {
  const isEdit = Boolean(contract)
  const createMutation = useCreateContractMutation(employeeId)
  const updateMutation = useUpdateContractMutation(employeeId)
  const pending = isEdit ? updateMutation.isPending : createMutation.isPending
  const mutationError = isEdit ? updateMutation.error : createMutation.error

  const [contractNumber, setContractNumber] = useState(contract?.contract_number ?? '')
  const [contractType, setContractType] = useState<ContractType>(contract?.contract_type ?? 'pkwt')
  const [startDate, setStartDate] = useState(toDateInputValue(contract?.start_date))
  const [endDate, setEndDate] = useState(toDateInputValue(contract?.end_date))
  const [status, setStatus] = useState<ContractStatus>(contract?.status ?? 'active')
  const [notes, setNotes] = useState(contract?.notes ?? '')
  const [errors, setErrors] = useState<FieldErrors>({})

  const apiFieldErrors = getApiFieldErrors(mutationError)
  const hasApiFieldErrors = Object.keys(apiFieldErrors).length > 0
  const generalError =
    mutationError && !hasApiFieldErrors
      ? getApiErrorMessage(mutationError, 'Gagal menyimpan kontrak.')
      : null

  function errorFor(key: keyof FieldErrors): string | undefined {
    return errors[key] ?? apiFieldErrors[key]?.[0]
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    if (!contractNumber.trim()) nextErrors.contract_number = 'Nomor kontrak wajib diisi.'
    else if (contractNumber.trim().length > 50) {
      nextErrors.contract_number = 'Nomor kontrak maksimal 50 karakter.'
    }
    if (!startDate) nextErrors.start_date = 'Tanggal mulai wajib diisi.'
    if (contractType === 'pkwt' && !endDate) {
      nextErrors.end_date = 'Wajib diisi untuk tipe PKWT.'
    }
    if (startDate && endDate && endDate < startDate) {
      nextErrors.end_date = 'Tanggal selesai tidak boleh sebelum tanggal mulai.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      contract_number: contractNumber.trim(),
      contract_type: contractType,
      start_date: startDate,
      end_date: endDate || null,
      status,
      notes: notes.trim() || null,
    }

    if (contract) {
      updateMutation.mutate(
        { contractId: contract.id, payload },
        { onSuccess: onClose },
      )
    } else {
      createMutation.mutate(payload, { onSuccess: onClose })
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Ubah Kontrak' : 'Tambah Kontrak'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Perbarui informasi kontrak kerja.' : 'Catat kontrak kerja karyawan.'}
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
            <FormField
              label="Nomor Kontrak"
              htmlFor="contract-number"
              required
              error={errorFor('contract_number')}
            >
              <Input
                id="contract-number"
                value={contractNumber}
                onChange={(event) => setContractNumber(event.target.value)}
                placeholder="Contoh: PKWT/2026/001"
                maxLength={50}
                aria-invalid={Boolean(errorFor('contract_number'))}
              />
            </FormField>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Tipe Kontrak"
                htmlFor="contract-type"
                required
                error={errorFor('contract_type')}
              >
                <Select
                  value={contractType}
                  onValueChange={(value) => setContractType(value as ContractType)}
                >
                  <SelectTrigger id="contract-type" className="w-full">
                    <SelectValue placeholder="Pilih tipe kontrak" />
                  </SelectTrigger>
                  <SelectContent>
                    {contractTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {contractTypeLabels[type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              <FormField label="Status" htmlFor="contract-status" required error={errorFor('status')}>
                <Select
                  value={status}
                  onValueChange={(value) => setStatus(value as ContractStatus)}
                >
                  <SelectTrigger id="contract-status" className="w-full">
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent>
                    {contractStatuses.map((item) => (
                      <SelectItem key={item} value={item}>
                        {contractStatusMeta[item].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Tanggal Mulai"
                htmlFor="contract-start"
                required
                error={errorFor('start_date')}
              >
                <Input
                  id="contract-start"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  aria-invalid={Boolean(errorFor('start_date'))}
                />
              </FormField>
              <FormField
                label="Tanggal Selesai"
                htmlFor="contract-end"
                error={errorFor('end_date')}
                hint="Wajib untuk tipe PKWT."
              >
                <Input
                  id="contract-end"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  aria-invalid={Boolean(errorFor('end_date'))}
                />
              </FormField>
            </div>
            <FormField label="Catatan" htmlFor="contract-notes" error={errorFor('notes')}>
              <Textarea
                id="contract-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Catatan tambahan kontrak"
                rows={3}
              />
            </FormField>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose} disabled={pending}>
              Batal
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Menyimpan...' : 'Simpan Kontrak'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
