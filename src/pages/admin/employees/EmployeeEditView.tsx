import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/PageHeader'
import { ErrorBanner, LoadingState } from '@/components/shared/ErrorBanner'
import { getApiErrorMessage } from '@/api/client'
import { EmployeeForm } from '@/features/employees/components/EmployeeForm'
import { isEmployeeId, useEmployeeQuery } from '@/features/employees/employees.query'

export function EmployeeEditView() {
  const params = useParams()
  const rawId = params.id ?? ''
  const validId = isEmployeeId(rawId)
  const employeeQuery = useEmployeeQuery(rawId)

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin' },
          { label: 'Karyawan', to: '/admin/employees' },
          { label: 'Detail Karyawan', to: `/admin/employees/${rawId}` },
          { label: 'Ubah Karyawan' },
        ]}
        title="Ubah Karyawan"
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
      ) : employeeQuery.isError ? (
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
      ) : employeeQuery.data ? (
        <EmployeeForm mode="edit" employee={employeeQuery.data} />
      ) : null}
    </>
  )
}
