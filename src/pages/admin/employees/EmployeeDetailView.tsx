import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/shared/PageHeader'
import { ErrorBanner, LoadingState } from '@/components/shared/ErrorBanner'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { getApiErrorMessage } from '@/api/client'
import { employmentStatusMeta } from '@/lib/format'
import { isEmployeeId, useEmployeeQuery } from '@/features/employees/employees.query'
import { EmployeeAvatar } from '@/features/employees/components/EmployeeAvatar'
import { EmployeeProfileTab } from '@/features/employees/components/EmployeeProfileTab'
import { EmployeeContractsTab } from '@/features/employees/components/EmployeeContractsTab'
import { EmployeeDocumentsTab } from '@/features/employees/components/EmployeeDocumentsTab'
import { EmployeeJobHistoriesTab } from '@/features/employees/components/EmployeeJobHistoriesTab'

type DetailTab = 'profile' | 'contracts' | 'documents' | 'histories'

export function EmployeeDetailView() {
  const params = useParams()
  const rawId = params.id ?? ''
  const validId = isEmployeeId(rawId)
  const employeeQuery = useEmployeeQuery(rawId)
  const [activeTab, setActiveTab] = useState<DetailTab>('profile')

  const employee = employeeQuery.data

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin' },
          { label: 'Karyawan', to: '/admin/employees' },
          { label: 'Detail Karyawan' },
        ]}
        title="Detail Karyawan"
      />

      {!validId ? (
        <div className="flex flex-col gap-3">
          <ErrorBanner message="ID karyawan tidak valid." />
          <div>
            <Button asChild variant="secondary">
              <Link to="/admin/employees">Kembali ke daftar karyawan</Link>
            </Button>
          </div>
        </div>
      ) : employeeQuery.isLoading ? (
        <LoadingState label="Memuat data karyawan..." />
      ) : employeeQuery.isError || !employee ? (
        <div className="flex flex-col gap-3">
          <ErrorBanner
            message={getApiErrorMessage(employeeQuery.error, 'Gagal memuat data karyawan.')}
            onRetry={() => void employeeQuery.refetch()}
          />
          <div>
            <Button asChild variant="secondary">
              <Link to="/admin/employees">Kembali ke daftar karyawan</Link>
            </Button>
          </div>
        </div>
      ) : (
        <>
          <Card className="mb-4">
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3.5">
                <EmployeeAvatar
                  name={employee.full_name}
                  photoPath={employee.photo_path}
                  className="size-14 bg-accent text-base font-semibold text-primary"
                />
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-semibold text-foreground">
                    {employee.full_name}
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {employee.employee_number}
                    {' · '}
                    {[employee.position?.name, employee.department?.name, employee.branch?.name]
                      .filter(Boolean)
                      .join(' · ') || 'Belum ditempatkan'}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <StatusBadge
                      tone={employmentStatusMeta[employee.employment_status].tone}
                    >
                      {employmentStatusMeta[employee.employment_status].label}
                    </StatusBadge>
                    <StatusBadge tone={employee.has_account ? 'success' : 'neutral'}>
                      {employee.has_account ? 'Akun Aktif' : 'Belum Ada Akun'}
                    </StatusBadge>
                  </div>
                </div>
              </div>
              <Button asChild variant="secondary" className="self-start sm:self-auto">
                <Link to={`/admin/employees/${employee.id}/edit`}>
                  <Pencil aria-hidden="true" />
                  Ubah Profil
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as DetailTab)}>
            <TabsList variant="line">
              <TabsTrigger value="profile">Profil</TabsTrigger>
              <TabsTrigger value="contracts">Kontrak</TabsTrigger>
              <TabsTrigger value="documents">Dokumen</TabsTrigger>
              <TabsTrigger value="histories">Riwayat Jabatan</TabsTrigger>
            </TabsList>
            <TabsContent value="profile" className="mt-5">
              <EmployeeProfileTab employee={employee} />
            </TabsContent>
            <TabsContent value="contracts" className="mt-5">
              <EmployeeContractsTab employeeId={employee.id} />
            </TabsContent>
            <TabsContent value="documents" className="mt-5">
              <EmployeeDocumentsTab employeeId={employee.id} />
            </TabsContent>
            <TabsContent value="histories" className="mt-5">
              <EmployeeJobHistoriesTab employeeId={employee.id} />
            </TabsContent>
          </Tabs>
        </>
      )}
    </>
  )
}
