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
import { Switch } from '@/components/ui/switch'
import { FormField } from '@/components/shared/FormField'
import { getApiErrorMessage, getApiFieldErrors } from '@/api/client'
import type { Department } from '@/features/departments/departments.types'
import { useCreatePositionMutation, useUpdatePositionMutation } from '../positions.mutation'
import type { Position } from '../positions.types'

interface PositionFormModalProps {
  position?: Position | null
  departments: Department[]
  onClose: () => void
}

interface FieldErrors {
  code?: string
  name?: string
  level?: string
  department_id?: string
}

export function PositionFormModal({ position, departments, onClose }: PositionFormModalProps) {
  const isEdit = Boolean(position)
  const createMutation = useCreatePositionMutation()
  const updateMutation = useUpdatePositionMutation()
  const mutation = isEdit ? updateMutation : createMutation

  const [code, setCode] = useState(position?.code ?? '')
  const [name, setName] = useState(position?.name ?? '')
  const [departmentId, setDepartmentId] = useState(
    position?.department_id ? String(position.department_id) : 'none',
  )
  const [level, setLevel] = useState(String(position?.level ?? 1))
  const [isActive, setIsActive] = useState(position?.is_active ?? true)
  const [errors, setErrors] = useState<FieldErrors>({})

  const apiFieldErrors = getApiFieldErrors(mutation.error)
  const hasApiFieldErrors = Object.keys(apiFieldErrors).length > 0
  const generalError =
    mutation.isError && !hasApiFieldErrors
      ? getApiErrorMessage(mutation.error, 'Gagal menyimpan jabatan.')
      : null

  function errorFor(key: keyof FieldErrors): string | undefined {
    return errors[key] ?? apiFieldErrors[key]?.[0]
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    if (!code.trim()) nextErrors.code = 'Kode jabatan wajib diisi.'
    else if (code.trim().length > 20) nextErrors.code = 'Kode jabatan maksimal 20 karakter.'
    if (!name.trim()) nextErrors.name = 'Nama jabatan wajib diisi.'
    const levelValue = Number(level)
    if (!level.trim() || !Number.isInteger(levelValue) || levelValue < 1 || levelValue > 65535) {
      nextErrors.level = 'Level harus berupa angka 1 sampai 65535.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      code: code.trim(),
      name: name.trim(),
      department_id: departmentId === 'none' ? null : Number(departmentId),
      level: levelValue,
      is_active: isActive,
    }
    if (position) {
      updateMutation.mutate({ id: position.id, payload }, { onSuccess: onClose })
    } else {
      createMutation.mutate(payload, { onSuccess: onClose })
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !mutation.isPending && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Ubah Jabatan' : 'Tambah Jabatan'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Perbarui data jabatan.' : 'Tambahkan jabatan baru ke struktur organisasi.'}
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Kode Jabatan" htmlFor="position-code" required error={errorFor('code')}>
                <Input
                  id="position-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="Contoh: MGR-HR"
                  maxLength={20}
                  aria-invalid={Boolean(errorFor('code'))}
                />
              </FormField>
              <FormField label="Nama Jabatan" htmlFor="position-name" required error={errorFor('name')}>
                <Input
                  id="position-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Contoh: HR Manager"
                  aria-invalid={Boolean(errorFor('name'))}
                />
              </FormField>
            </div>
            <FormField
              label="Departemen"
              htmlFor="position-department"
              error={errorFor('department_id')}
            >
              <Select value={departmentId} onValueChange={setDepartmentId}>
                <SelectTrigger id="position-department" className="w-full">
                  <SelectValue placeholder="Pilih departemen" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tanpa departemen</SelectItem>
                  {departments.map((department) => (
                    <SelectItem key={department.id} value={String(department.id)}>
                      {department.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Level Jabatan" htmlFor="position-level" required error={errorFor('level')}>
              <Input
                id="position-level"
                type="number"
                min={1}
                max={65535}
                value={level}
                onChange={(event) => setLevel(event.target.value)}
                aria-invalid={Boolean(errorFor('level'))}
              />
            </FormField>
            <div className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5">
              <div>
                <label htmlFor="position-active" className="text-sm font-medium text-foreground">
                  Jabatan aktif
                </label>
                <p className="text-xs text-muted-foreground">
                  Jabatan nonaktif tidak dapat dipilih untuk penempatan karyawan.
                </p>
              </div>
              <Switch id="position-active" checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose} disabled={mutation.isPending}>
              Batal
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Menyimpan...' : 'Simpan Jabatan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
