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
import { useCreateDepartmentMutation, useUpdateDepartmentMutation } from '../departments.mutation'
import type { Department } from '../departments.types'

interface DepartmentFormModalProps {
  department?: Department | null
  departments: Department[]
  onClose: () => void
}

interface FieldErrors {
  code?: string
  name?: string
  parent_id?: string
}

export function DepartmentFormModal({
  department,
  departments,
  onClose,
}: DepartmentFormModalProps) {
  const isEdit = Boolean(department)
  const createMutation = useCreateDepartmentMutation()
  const updateMutation = useUpdateDepartmentMutation()
  const mutation = isEdit ? updateMutation : createMutation

  const [code, setCode] = useState(department?.code ?? '')
  const [name, setName] = useState(department?.name ?? '')
  const [parentId, setParentId] = useState(
    department?.parent_id ? String(department.parent_id) : 'none',
  )
  const [isActive, setIsActive] = useState(department?.is_active ?? true)
  const [errors, setErrors] = useState<FieldErrors>({})

  const apiFieldErrors = getApiFieldErrors(mutation.error)
  const hasApiFieldErrors = Object.keys(apiFieldErrors).length > 0
  const generalError =
    mutation.isError && !hasApiFieldErrors
      ? getApiErrorMessage(mutation.error, 'Gagal menyimpan departemen.')
      : null

  const parentOptions = departments.filter((item) => item.id !== department?.id)

  function errorFor(key: keyof FieldErrors): string | undefined {
    return errors[key] ?? apiFieldErrors[key]?.[0]
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    if (!code.trim()) nextErrors.code = 'Kode departemen wajib diisi.'
    else if (code.trim().length > 20) nextErrors.code = 'Kode departemen maksimal 20 karakter.'
    if (!name.trim()) nextErrors.name = 'Nama departemen wajib diisi.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      code: code.trim(),
      name: name.trim(),
      parent_id: parentId === 'none' ? null : Number(parentId),
      is_active: isActive,
    }
    if (department) {
      updateMutation.mutate({ id: department.id, payload }, { onSuccess: onClose })
    } else {
      createMutation.mutate(payload, { onSuccess: onClose })
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !mutation.isPending && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Ubah Departemen' : 'Tambah Departemen'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Perbarui data departemen.'
              : 'Tambahkan departemen baru ke struktur organisasi.'}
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
              <FormField
                label="Kode Departemen"
                htmlFor="department-code"
                required
                error={errorFor('code')}
              >
                <Input
                  id="department-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="Contoh: HR"
                  maxLength={20}
                  aria-invalid={Boolean(errorFor('code'))}
                />
              </FormField>
              <FormField
                label="Nama Departemen"
                htmlFor="department-name"
                required
                error={errorFor('name')}
              >
                <Input
                  id="department-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Contoh: Human Resources"
                  aria-invalid={Boolean(errorFor('name'))}
                />
              </FormField>
            </div>
            <FormField
              label="Induk Departemen"
              htmlFor="department-parent"
              error={errorFor('parent_id')}
            >
              <Select value={parentId} onValueChange={setParentId}>
                <SelectTrigger id="department-parent" className="w-full">
                  <SelectValue placeholder="Pilih induk departemen" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tanpa induk</SelectItem>
                  {parentOptions.map((item) => (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <div className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5">
              <div>
                <label htmlFor="department-active" className="text-sm font-medium text-foreground">
                  Departemen aktif
                </label>
                <p className="text-xs text-muted-foreground">
                  Departemen nonaktif tidak dapat dipilih pada jabatan baru.
                </p>
              </div>
              <Switch
                id="department-active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose} disabled={mutation.isPending}>
              Batal
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Menyimpan...' : 'Simpan Departemen'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
