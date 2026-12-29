import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { FormField } from '@/components/shared/FormField'
import { getApiErrorMessage, getApiFieldErrors } from '@/api/client'
import { useBranchesQuery } from '@/features/companies/companies.query'
import { useDepartmentsQuery } from '@/features/departments/departments.query'
import { usePositionsQuery } from '@/features/positions/positions.query'
import { initials, resolveStorageUrl, toDateInputValue } from '@/lib/format'
import { useEmployeesQuery } from '../employees.query'
import {
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
} from '../employees.mutation'
import type { Employee, EmployeePayload, EmploymentStatus } from '../employees.types'

interface EmployeeFormProps {
  mode: 'create' | 'edit'
  employee?: Employee
}

interface FieldErrors {
  employee_number?: string
  full_name?: string
  personal_email?: string
  phone?: string
  nik?: string
  birth_date?: string
  address?: string
  join_date?: string
  status?: string
  photo?: string
}

function generateEmployeeNumber(): string {
  const digits = Math.floor(Math.random() * 10_000_000)
    .toString()
    .padStart(7, '0')
  const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26))
  return `EMP${digits}${letter}`
}

const employmentStatusOptions: Array<{ value: EmploymentStatus; label: string }> = [
  { value: 'permanent', label: 'Tetap' },
  { value: 'contract', label: 'Kontrak' },
  { value: 'probation', label: 'Probasi' },
  { value: 'internship', label: 'Magang' },
  { value: 'resigned', label: 'Resign' },
]

export function EmployeeForm({ mode, employee }: EmployeeFormProps) {
  const navigate = useNavigate()
  const isEdit = mode === 'edit' && Boolean(employee)
  const createMutation = useCreateEmployeeMutation()
  const updateMutation = useUpdateEmployeeMutation()
  const mutation = isEdit ? updateMutation : createMutation
  const branchesQuery = useBranchesQuery()
  const departmentsQuery = useDepartmentsQuery()
  const positionsQuery = usePositionsQuery()
  const managersQuery = useEmployeesQuery({ per_page: 100 })
  const photoInputRef = useRef<HTMLInputElement>(null)

  const [fullName, setFullName] = useState(employee?.full_name ?? '')
  const [personalEmail, setPersonalEmail] = useState(employee?.personal_email ?? '')
  const [phone, setPhone] = useState(employee?.phone ?? '')
  const [nik, setNik] = useState(employee?.nik ?? '')
  const [birthDate, setBirthDate] = useState(toDateInputValue(employee?.birth_date))
  const [address, setAddress] = useState(employee?.address ?? '')
  const [employeeNumber, setEmployeeNumber] = useState(
    () => employee?.employee_number ?? generateEmployeeNumber(),
  )
  const [joinDate, setJoinDate] = useState(toDateInputValue(employee?.join_date))
  const [employmentStatus, setEmploymentStatus] = useState<EmploymentStatus>(
    employee?.employment_status ?? 'permanent',
  )
  const [branchId, setBranchId] = useState(
    employee?.branch_id ? String(employee.branch_id) : 'none',
  )
  const [departmentId, setDepartmentId] = useState(
    employee?.department_id ? String(employee.department_id) : 'none',
  )
  const [positionId, setPositionId] = useState(
    employee?.position_id ? String(employee.position_id) : 'none',
  )
  const [managerId, setManagerId] = useState(
    employee?.manager_id ? String(employee.manager_id) : 'none',
  )
  const [photo, setPhoto] = useState<{ file: File; previewUrl: string } | null>(null)
  const [photoErrorPath, setPhotoErrorPath] = useState<string | null>(null)
  const [errors, setErrors] = useState<FieldErrors>({})
  const existingPhotoUrl = resolveStorageUrl(employee?.photo_path)
  const showExistingPhoto =
    !photo &&
    Boolean(existingPhotoUrl) &&
    photoErrorPath !== (employee?.photo_path ?? null)

  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo.previewUrl)
    },
    [photo],
  )

  const branches = branchesQuery.data?.data ?? []
  const departments = departmentsQuery.data?.data ?? []
  const positions = positionsQuery.data?.data ?? []
  const managers = (managersQuery.data?.data ?? []).filter((item) => item.id !== employee?.id)
  const positionOptions = positions.filter(
    (position) =>
      departmentId === 'none' ||
      position.department_id == null ||
      String(position.department_id) === departmentId,
  )

  const apiFieldErrors = getApiFieldErrors(mutation.error)
  const hasApiFieldErrors = Object.keys(apiFieldErrors).length > 0
  const generalError =
    mutation.isError && !hasApiFieldErrors
      ? getApiErrorMessage(mutation.error, 'Gagal menyimpan data karyawan.')
      : null

  function errorFor(key: keyof FieldErrors): string | undefined {
    return errors[key] ?? apiFieldErrors[key]?.[0]
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    if (!file) {
      setPhoto(null)
      return
    }
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setErrors((previous) => ({ ...previous, photo: 'Foto harus berupa JPG atau PNG.' }))
      event.target.value = ''
      setPhoto(null)
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((previous) => ({ ...previous, photo: 'Ukuran foto maksimal 2 MB.' }))
      event.target.value = ''
      setPhoto(null)
      return
    }
    setErrors((previous) => ({ ...previous, photo: undefined }))
    setPhoto({ file, previewUrl: URL.createObjectURL(file) })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    if (!employeeNumber.trim()) nextErrors.employee_number = 'NIP wajib diisi.'
    else if (employeeNumber.trim().length > 30) {
      nextErrors.employee_number = 'NIP maksimal 30 karakter.'
    }
    if (!fullName.trim()) nextErrors.full_name = 'Nama lengkap wajib diisi.'
    if (personalEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalEmail.trim())) {
      nextErrors.personal_email = 'Masukkan alamat email yang valid.'
    }
    if (!joinDate) nextErrors.join_date = 'Tanggal masuk wajib diisi.'
    if (photo) {
      if (photo.file.size > 2 * 1024 * 1024) nextErrors.photo = 'Ukuran foto maksimal 2 MB.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload: EmployeePayload = {
      employee_number: employeeNumber.trim(),
      full_name: fullName.trim(),
      personal_email: personalEmail.trim() || null,
      phone: phone.trim() || null,
      nik: nik.trim() || null,
      birth_date: birthDate || null,
      address: address.trim() || null,
      branch_id: branchId === 'none' ? null : Number(branchId),
      department_id: departmentId === 'none' ? null : Number(departmentId),
      position_id: positionId === 'none' ? null : Number(positionId),
      manager_id: managerId === 'none' ? null : managerId,
      employment_status: employmentStatus,
      join_date: joinDate,
      photo: photo?.file ?? undefined,
    }

    if (isEdit && employee) {
      updateMutation.mutate(
        { id: employee.id, payload },
        {
          onSuccess: (data) => navigate(`/admin/employees/${data.id}`, { replace: true }),
        },
      )
    } else {
      createMutation.mutate(payload, {
        onSuccess: (data) => navigate(`/admin/employees/${data.id}`, { replace: true }),
      })
    }
  }

  const cancelTo = isEdit && employee ? `/admin/employees/${employee.id}` : '/admin/employees'

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {generalError && (
        <div
          role="alert"
          className="rounded-md border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {generalError}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Data Pribadi</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <span
              aria-hidden="true"
              className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-sm font-medium text-muted-foreground"
            >
              {photo ? (
                <img
                  src={photo.previewUrl}
                  alt="Pratinjau foto karyawan"
                  className="size-full object-cover"
                />
              ) : showExistingPhoto && existingPhotoUrl ? (
                <img
                  src={existingPhotoUrl}
                  alt="Foto karyawan"
                  className="size-full object-cover"
                  onError={() => setPhotoErrorPath(employee?.photo_path ?? null)}
                />
              ) : (
                initials(employee?.full_name ?? 'Karyawan')
              )}
            </span>
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={photoInputRef}
                  id="employee-photo"
                  type="file"
                  accept="image/jpeg,image/png"
                  className="sr-only"
                  onChange={handlePhotoChange}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => photoInputRef.current?.click()}
                >
                  {photo || employee?.photo_path ? 'Ganti Foto' : 'Upload Foto'}
                </Button>
                {photo ? (
                  <span className="text-xs text-muted-foreground">{photo.file.name}</span>
                ) : !employee?.photo_path ? (
                  <span className="text-xs text-muted-foreground">Belum ada foto</span>
                ) : null}
              </div>
              <p className="text-xs text-muted-foreground">JPG atau PNG, maks. 2 MB</p>
              {errorFor('photo') && (
                <p role="alert" className="text-xs font-medium text-danger">
                  {errorFor('photo')}
                </p>
              )}
            </div>
          </div>

          <FormField label="Nama Lengkap" htmlFor="employee-name" required error={errorFor('full_name')}>
            <Input
              id="employee-name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Nama lengkap karyawan"
              aria-invalid={Boolean(errorFor('full_name'))}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Email" htmlFor="employee-email" error={errorFor('personal_email')}>
              <Input
                id="employee-email"
                type="email"
                value={personalEmail}
                onChange={(event) => setPersonalEmail(event.target.value)}
                placeholder="nama@perusahaan.co.id"
                aria-invalid={Boolean(errorFor('personal_email'))}
              />
            </FormField>
            <FormField label="No. HP" htmlFor="employee-phone" error={errorFor('phone')}>
              <Input
                id="employee-phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+62 812-0000-0000"
                maxLength={25}
                aria-invalid={Boolean(errorFor('phone'))}
              />
            </FormField>
            <FormField label="NIK" htmlFor="employee-nik" error={errorFor('nik')}>
              <Input
                id="employee-nik"
                value={nik}
                onChange={(event) => setNik(event.target.value)}
                placeholder="16 digit NIK"
                maxLength={20}
                aria-invalid={Boolean(errorFor('nik'))}
              />
            </FormField>
            <FormField label="Tanggal Lahir" htmlFor="employee-birth-date" error={errorFor('birth_date')}>
              <Input
                id="employee-birth-date"
                type="date"
                value={birthDate}
                onChange={(event) => setBirthDate(event.target.value)}
                aria-invalid={Boolean(errorFor('birth_date'))}
              />
            </FormField>
          </div>

          <FormField label="Alamat" htmlFor="employee-address" error={errorFor('address')}>
            <Textarea
              id="employee-address"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Alamat domisili"
              rows={3}
            />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Penempatan Kerja</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="NIP"
              htmlFor="employee-number"
              required
              error={errorFor('employee_number')}
            >
              <Input
                id="employee-number"
                value={employeeNumber}
                onChange={(event) => setEmployeeNumber(event.target.value)}
                placeholder="NIP karyawan"
                maxLength={30}
                aria-invalid={Boolean(errorFor('employee_number'))}
              />
            </FormField>
            <FormField label="Tanggal Masuk" htmlFor="employee-join-date" required error={errorFor('join_date')}>
              <Input
                id="employee-join-date"
                type="date"
                value={joinDate}
                onChange={(event) => setJoinDate(event.target.value)}
                aria-invalid={Boolean(errorFor('join_date'))}
              />
            </FormField>
            <FormField label="Status Kerja" htmlFor="employee-status" required>
              <Select
                value={employmentStatus}
                onValueChange={(value) => setEmploymentStatus(value as EmploymentStatus)}
              >
                <SelectTrigger id="employee-status" className="w-full">
                  <SelectValue placeholder="Pilih status kerja" />
                </SelectTrigger>
                <SelectContent>
                  {employmentStatusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Cabang" htmlFor="employee-branch">
              <Select value={branchId} onValueChange={setBranchId}>
                <SelectTrigger id="employee-branch" className="w-full">
                  <SelectValue
                    placeholder={branchesQuery.isLoading ? 'Memuat cabang...' : 'Pilih cabang'}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Belum ditentukan</SelectItem>
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={String(branch.id)}>
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Departemen" htmlFor="employee-department">
              <Select
                value={departmentId}
                onValueChange={(value) => {
                  setDepartmentId(value)
                  setPositionId('none')
                }}
              >
                <SelectTrigger id="employee-department" className="w-full">
                  <SelectValue
                    placeholder={
                      departmentsQuery.isLoading ? 'Memuat departemen...' : 'Pilih departemen'
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Belum ditentukan</SelectItem>
                  {departments.map((department) => (
                    <SelectItem key={department.id} value={String(department.id)}>
                      {department.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Jabatan" htmlFor="employee-position">
              <Select value={positionId} onValueChange={setPositionId}>
                <SelectTrigger id="employee-position" className="w-full">
                  <SelectValue
                    placeholder={positionsQuery.isLoading ? 'Memuat jabatan...' : 'Pilih jabatan'}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Belum ditentukan</SelectItem>
                  {positionOptions.map((position) => (
                    <SelectItem key={position.id} value={String(position.id)}>
                      {position.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </div>
          <FormField label="Atasan Langsung" htmlFor="employee-manager">
            <Select value={managerId} onValueChange={setManagerId}>
              <SelectTrigger id="employee-manager" className="w-full">
                <SelectValue
                  placeholder={
                    managersQuery.isLoading ? 'Memuat karyawan...' : 'Pilih atasan langsung'
                  }
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Tidak ada atasan langsung</SelectItem>
                {managers.map((manager) => (
                  <SelectItem key={manager.id} value={String(manager.id)}>
                    {manager.employee_number} — {manager.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </CardContent>
      </Card>

      <div className="flex flex-wrap justify-end gap-2">
        <Button asChild variant="secondary">
          <Link to={cancelTo}>Batal</Link>
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Menyimpan...' : 'Simpan Karyawan'}
        </Button>
      </div>
    </form>
  )
}
