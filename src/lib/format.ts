import type {
  ContractStatus,
  ContractType,
  EmployeeGender,
  EmploymentStatus,
  JobChangeType,
  MaritalStatus,
} from '@/features/employees/employees.types'
import type { UserRole } from '@/features/users/users.types'

export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

interface Meta {
  label: string
  tone: Tone
}

export const employmentStatusMeta: Record<EmploymentStatus, Meta> = {
  permanent: { label: 'Tetap', tone: 'success' },
  contract: { label: 'Kontrak', tone: 'info' },
  probation: { label: 'Probasi', tone: 'warning' },
  internship: { label: 'Magang', tone: 'info' },
  resigned: { label: 'Resign', tone: 'danger' },
}

export const contractStatusMeta: Record<ContractStatus, Meta> = {
  active: { label: 'Aktif', tone: 'success' },
  expired: { label: 'Kedaluwarsa', tone: 'warning' },
  terminated: { label: 'Dihentikan', tone: 'danger' },
  renewed: { label: 'Diperbarui', tone: 'info' },
}

export const contractTypeLabels: Record<ContractType, string> = {
  pkwt: 'PKWT',
  pkwtt: 'PKWTT',
  probation: 'Probasi',
  internship: 'Magang',
}

export const jobChangeMeta: Record<JobChangeType, Meta> = {
  hire: { label: 'Bergabung', tone: 'info' },
  promotion: { label: 'Promosi', tone: 'success' },
  demotion: { label: 'Demosi', tone: 'warning' },
  transfer: { label: 'Transfer', tone: 'info' },
  mutation: { label: 'Mutasi', tone: 'info' },
  resignation: { label: 'Resign', tone: 'danger' },
}

export const userRoleMeta: Record<UserRole, Meta> = {
  super_admin: { label: 'Super Admin', tone: 'neutral' },
  hr_admin: { label: 'HR Admin', tone: 'info' },
  employee: { label: 'Employee', tone: 'neutral' },
}

export const genderLabels: Record<EmployeeGender, string> = {
  male: 'Laki-laki',
  female: 'Perempuan',
}

export const maritalStatusLabels: Record<MaritalStatus, string> = {
  single: 'Belum menikah',
  married: 'Menikah',
  divorced: 'Cerai',
  widowed: 'Duda/Janda',
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '-'
  const datePart = value.slice(0, 10)
  const date = new Date(`${datePart}T00:00:00`)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatLongDate(value: string | null | undefined): string {
  if (!value) return '-'
  const datePart = value.slice(0, 10)
  const date = new Date(`${datePart}T00:00:00`)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function toDateInputValue(value: string | null | undefined): string {
  if (!value) return ''
  return value.slice(0, 10)
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function fileNameFromPath(path: string | null | undefined): string {
  if (!path) return '-'
  const parts = path.split('/')
  return parts[parts.length - 1] || path
}

export function resolveStorageUrl(path: string | null | undefined): string | null {
  if (!path) return null
  if (/^https?:\/\//i.test(path)) return path
  const base = import.meta.env.VITE_R2_PUBLIC_URL
  if (!base) return null
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}
