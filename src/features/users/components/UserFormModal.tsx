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
import { useEmployeesQuery } from '@/features/employees/employees.query'
import { useCreateUserMutation, useUpdateUserMutation } from '../users.mutation'
import type { AppUser, UserRole } from '../users.types'

interface UserFormModalProps {
  user?: AppUser | null
  onClose: () => void
}

interface FieldErrors {
  employee_id?: string
  name?: string
  email?: string
  role?: string
  password?: string
}

const roleOptions: Array<{ value: UserRole; label: string }> = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'hr_admin', label: 'HR Admin' },
  { value: 'employee', label: 'Employee' },
]

export function UserFormModal({ user, onClose }: UserFormModalProps) {
  const isEdit = Boolean(user)
  const createMutation = useCreateUserMutation()
  const updateMutation = useUpdateUserMutation()
  const mutation = isEdit ? updateMutation : createMutation
  const employeesQuery = useEmployeesQuery({
    per_page: 100,
    ...(user ? {} : { without_account: 'true' as const }),
  })
  const employees = employeesQuery.data?.data ?? []

  const [employeeId, setEmployeeId] = useState(
    user?.employee?.id ? String(user.employee.id) : 'none',
  )
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [role, setRole] = useState<UserRole>(user?.role ?? 'employee')
  const [password, setPassword] = useState('')
  const [isActive, setIsActive] = useState(user?.is_active ?? true)
  const [errors, setErrors] = useState<FieldErrors>({})

  const apiFieldErrors = getApiFieldErrors(mutation.error)
  const hasApiFieldErrors = Object.keys(apiFieldErrors).length > 0
  const generalError =
    mutation.isError && !hasApiFieldErrors
      ? getApiErrorMessage(mutation.error, 'Gagal menyimpan pengguna.')
      : null

  function errorFor(key: keyof FieldErrors): string | undefined {
    return errors[key] ?? apiFieldErrors[key]?.[0]
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    if (!name.trim()) nextErrors.name = 'Nama wajib diisi.'
    if (!email.trim()) nextErrors.email = 'Email wajib diisi.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Masukkan alamat email yang valid.'
    }
    if (!isEdit && !password) nextErrors.password = 'Kata sandi wajib diisi.'
    if ((!isEdit || password) && password.length < 8) {
      nextErrors.password = 'Kata sandi minimal 8 karakter.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const selectedEmployeeId = employeeId === 'none' ? null : employeeId

    if (user) {
      updateMutation.mutate(
        {
          id: user.id,
          payload: {
            name: name.trim(),
            email: email.trim(),
            role,
            is_active: isActive,
            employee_id: selectedEmployeeId,
            ...(password ? { password } : {}),
          },
        },
        { onSuccess: onClose },
      )
    } else {
      createMutation.mutate(
        {
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          is_active: isActive,
          employee_id: selectedEmployeeId,
        },
        { onSuccess: onClose },
      )
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !mutation.isPending && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Ubah Pengguna' : 'Tambah Pengguna'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Perbarui data akun dan hak akses pengguna.'
              : 'Buat akun pengguna baru untuk mengakses HRIS.'}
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
              label="Karyawan (Opsional)"
              htmlFor="user-employee"
              error={errorFor('employee_id')}
            >
              <Select value={employeeId} onValueChange={setEmployeeId}>
                <SelectTrigger id="user-employee" className="w-full">
                  <SelectValue
                    placeholder={employeesQuery.isLoading ? 'Memuat karyawan...' : 'Pilih karyawan'}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tidak dihubungkan</SelectItem>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={String(employee.id)}>
                      {employee.employee_number} — {employee.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Nama Lengkap" htmlFor="user-name" required error={errorFor('name')}>
              <Input
                id="user-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Nama sesuai akun"
                autoComplete="off"
                aria-invalid={Boolean(errorFor('name'))}
              />
            </FormField>
            <FormField label="Email" htmlFor="user-email" required error={errorFor('email')}>
              <Input
                id="user-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nama@perusahaan.com"
                autoComplete="off"
                aria-invalid={Boolean(errorFor('email'))}
              />
            </FormField>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Role" htmlFor="user-role" required error={errorFor('role')}>
                <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
                  <SelectTrigger id="user-role" className="w-full">
                    <SelectValue placeholder="Pilih role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roleOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              <FormField
                label={isEdit ? 'Kata Sandi Baru (Opsional)' : 'Kata Sandi'}
                htmlFor="user-password"
                required={!isEdit}
                error={errorFor('password')}
                hint={isEdit ? 'Kosongkan jika tidak diubah.' : 'Minimal 8 karakter.'}
              >
                <Input
                  id="user-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  aria-invalid={Boolean(errorFor('password'))}
                />
              </FormField>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5">
              <div>
                <label htmlFor="user-active" className="text-sm font-medium text-foreground">
                  Pengguna aktif
                </label>
                <p className="text-xs text-muted-foreground">
                  Pengguna nonaktif tidak dapat masuk ke aplikasi.
                </p>
              </div>
              <Switch id="user-active" checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose} disabled={mutation.isPending}>
              Batal
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Menyimpan...' : 'Simpan Pengguna'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
