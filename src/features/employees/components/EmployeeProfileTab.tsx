import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { employmentStatusMeta, formatDate } from '@/lib/format'
import type { Employee } from '../employees.types'

interface DetailItemProps {
  label: string
  children: ReactNode
  className?: string
}

function DetailItem({ label, children, className }: DetailItemProps) {
  return (
    <div className={className}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium break-words text-foreground">{children}</dd>
    </div>
  )
}

export function EmployeeProfileTab({ employee }: { employee: Employee }) {
  const statusMeta = employmentStatusMeta[employee.employment_status]

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Data Pribadi & Kontak</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <DetailItem label="Nama Lengkap">{employee.full_name}</DetailItem>
            <DetailItem label="Email">{employee.personal_email || '-'}</DetailItem>
            <DetailItem label="No. HP">{employee.phone || '-'}</DetailItem>
            <DetailItem label="NIK">{employee.nik || '-'}</DetailItem>
            <DetailItem label="Tanggal Lahir">{formatDate(employee.birth_date)}</DetailItem>
            <DetailItem label="Alamat" className="sm:col-span-2">
              {employee.address || '-'}
            </DetailItem>
          </dl>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Penempatan Saat Ini</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <DetailItem label="NIP">{employee.employee_number}</DetailItem>
              <DetailItem label="Tanggal Masuk">{formatDate(employee.join_date)}</DetailItem>
              <DetailItem label="Status Kerja">
                <StatusBadge tone={statusMeta.tone}>{statusMeta.label}</StatusBadge>
              </DetailItem>
              <DetailItem label="Cabang">{employee.branch?.name ?? '-'}</DetailItem>
              <DetailItem label="Departemen">{employee.department?.name ?? '-'}</DetailItem>
              <DetailItem label="Jabatan">{employee.position?.name ?? '-'}</DetailItem>
              <DetailItem label="Atasan Langsung">
                {employee.manager ? (
                  `${employee.manager.full_name} (${employee.manager.employee_number})`
                ) : (
                  '-'
                )}
              </DetailItem>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Akun Login</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <DetailItem label="Status Akun">
                <StatusBadge tone={employee.has_account ? 'success' : 'neutral'}>
                  {employee.has_account ? 'Akun Aktif' : 'Belum Ada Akun'}
                </StatusBadge>
              </DetailItem>
              <DetailItem label="Username">
                {employee.user_id && employee.user ? employee.user.name : '-'}
              </DetailItem>
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">
              Pengelolaan akun dan reset kata sandi dilakukan di menu Users.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
