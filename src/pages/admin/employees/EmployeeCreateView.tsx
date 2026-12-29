import { PageHeader } from '@/components/shared/PageHeader'
import { EmployeeForm } from '@/features/employees/components/EmployeeForm'

export function EmployeeCreateView() {
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'Karyawan', to: '/admin/employees' },
          { label: 'Tambah Karyawan' },
        ]}
        title="Tambah Karyawan"
      />
      <EmployeeForm mode="create" />
    </>
  )
}
