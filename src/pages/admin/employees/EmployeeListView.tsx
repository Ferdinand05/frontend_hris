import { useState } from 'react'
import { Link } from 'react-router'
import { Eye, Pencil, Plus, Search } from 'lucide-react'
import { createColumnHelper, useTable } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PageHeader } from '@/components/shared/PageHeader'
import { DataTable } from '@/components/shared/DataTable'
import { serverListTableFeatures } from '@/lib/table'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorBanner, LoadingState } from '@/components/shared/ErrorBanner'
import { PaginationBar } from '@/components/shared/PaginationBar'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { getApiErrorMessage } from '@/api/client'
import { employmentStatusMeta } from '@/lib/format'
import { useBranchesQuery } from '@/features/companies/companies.query'
import { useDepartmentsQuery } from '@/features/departments/departments.query'
import { useEmployeesQuery } from '@/features/employees/employees.query'
import { EmployeeAvatar } from '@/features/employees/components/EmployeeAvatar'
import type {
  Employee,
  EmployeeListParams,
  EmploymentStatus,
} from '@/features/employees/employees.types'

const EMPTY_EMPLOYEES: Employee[] = []
const employeeHelper = createColumnHelper<typeof serverListTableFeatures, Employee>()
const employeeColumns = employeeHelper.columns([
  employeeHelper.accessor('full_name', {
    header: 'Karyawan',
    cell: ({ row }) => (
      <div className="flex items-center gap-2.5">
        <EmployeeAvatar
          name={row.original.full_name}
          photoPath={row.original.photo_path}
          className="size-8 bg-accent text-xs font-semibold text-primary"
        />
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{row.original.full_name}</p>
          <p className="truncate text-xs text-muted-foreground">{row.original.employee_number}</p>
        </div>
      </div>
    ),
  }),
  employeeHelper.display({
    id: 'placement',
    header: 'Jabatan & Departemen',
    cell: ({ row }) => (
      <>
        <p className="font-medium text-foreground">{row.original.position?.name ?? '-'}</p>
        <p className="text-xs text-muted-foreground">{row.original.department?.name ?? '-'}</p>
      </>
    ),
  }),
  employeeHelper.accessor((row) => row.branch?.name ?? '-', {
    id: 'branch',
    header: 'Cabang',
  }),
  employeeHelper.accessor('employment_status', {
    header: 'Status Kerja',
    cell: ({ row }) => {
      const statusMeta = employmentStatusMeta[row.original.employment_status]
      return <StatusBadge tone={statusMeta.tone}>{statusMeta.label}</StatusBadge>
    },
  }),
  employeeHelper.accessor('has_account', {
    header: 'Akun',
    cell: ({ row }) => (
      <StatusBadge tone={row.original.has_account ? 'success' : 'neutral'}>
        {row.original.has_account ? 'Akun Aktif' : 'Belum Ada Akun'}
      </StatusBadge>
    ),
  }),
  employeeHelper.display({
    id: 'actions',
    header: () => <span className="block text-right">Aksi</span>,
    cell: ({ row }) => (
      <div className="flex justify-end gap-2">
        <Button
          asChild
          variant="secondary"
          size="icon-sm"
          aria-label={`Lihat detail ${row.original.full_name}`}
        >
          <Link to={`/admin/employees/${row.original.id}`}>
            <Eye aria-hidden="true" />
          </Link>
        </Button>
        <Button
          asChild
          variant="secondary"
          size="icon-sm"
          aria-label={`Ubah karyawan ${row.original.full_name}`}
        >
          <Link to={`/admin/employees/${row.original.id}/edit`}>
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
      </div>
    ),
  }),
])

export function EmployeeListView() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [branchFilter, setBranchFilter] = useState('all')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | EmploymentStatus>('all')
  const [accountFilter, setAccountFilter] = useState<'all' | 'linked' | 'unlinked'>('all')

  const branchesQuery = useBranchesQuery()
  const departmentsQuery = useDepartmentsQuery()
  const branches = branchesQuery.data?.data ?? []
  const departments = departmentsQuery.data?.data ?? []

  const params: EmployeeListParams = {
    page,
    per_page: 10,
    search: search.trim() || undefined,
    branch_id: branchFilter === 'all' ? undefined : Number(branchFilter),
    department_id: departmentFilter === 'all' ? undefined : Number(departmentFilter),
    employment_status: statusFilter === 'all' ? undefined : statusFilter,
    without_account:
      accountFilter === 'all' ? undefined : accountFilter === 'unlinked' ? 'true' : 'false',
  }
  const employeesQuery = useEmployeesQuery(params)
  const employees = employeesQuery.data?.data ?? EMPTY_EMPLOYEES
  const meta = employeesQuery.data?.meta
  const hasFilter =
    Boolean(search.trim()) ||
    branchFilter !== 'all' ||
    departmentFilter !== 'all' ||
    statusFilter !== 'all' ||
    accountFilter !== 'all'

  const table = useTable({
    features: serverListTableFeatures,
    columns: employeeColumns,
    data: employees,
  })

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin' },
          { label: 'Karyawan' },
        ]}
        title="Karyawan"
        action={
          <Button asChild>
            <Link to="/admin/employees/new">
              <Plus aria-hidden="true" />
              Tambah Karyawan
            </Link>
          </Button>
        }
      />

      <Card className="gap-0 overflow-hidden py-0">
        <div className="flex flex-col gap-3 border-b border-border p-4">
          <div className="relative w-full sm:max-w-sm">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Cari nama atau NIP karyawan"
              aria-label="Cari karyawan"
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Select
              value={branchFilter}
              onValueChange={(value) => {
                setBranchFilter(value)
                setPage(1)
              }}
            >
              <SelectTrigger aria-label="Filter cabang" className="w-full sm:w-44">
                <SelectValue placeholder="Semua Cabang" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Cabang</SelectItem>
                {branches.map((branch) => (
                  <SelectItem key={branch.id} value={String(branch.id)}>
                    {branch.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={departmentFilter}
              onValueChange={(value) => {
                setDepartmentFilter(value)
                setPage(1)
              }}
            >
              <SelectTrigger aria-label="Filter departemen" className="w-full sm:w-44">
                <SelectValue placeholder="Semua Departemen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Departemen</SelectItem>
                {departments.map((department) => (
                  <SelectItem key={department.id} value={String(department.id)}>
                    {department.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value as 'all' | EmploymentStatus)
                setPage(1)
              }}
            >
              <SelectTrigger aria-label="Filter status kerja" className="w-full sm:w-48">
                <SelectValue placeholder="Semua Status Kerja" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status Kerja</SelectItem>
                <SelectItem value="permanent">Tetap</SelectItem>
                <SelectItem value="contract">Kontrak</SelectItem>
                <SelectItem value="probation">Probasi</SelectItem>
                <SelectItem value="internship">Magang</SelectItem>
                <SelectItem value="resigned">Resign</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={accountFilter}
              onValueChange={(value) => {
                setAccountFilter(value as 'all' | 'linked' | 'unlinked')
                setPage(1)
              }}
            >
              <SelectTrigger aria-label="Filter status akun" className="w-full sm:w-52">
                <SelectValue placeholder="Semua Status Akun" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status Akun</SelectItem>
                <SelectItem value="linked">Sudah punya akun</SelectItem>
                <SelectItem value="unlinked">Belum punya akun</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {employeesQuery.isLoading ? (
          <LoadingState label="Memuat karyawan..." />
        ) : employeesQuery.isError ? (
          <div className="p-4">
            <ErrorBanner
              message={getApiErrorMessage(employeesQuery.error, 'Gagal memuat data karyawan.')}
              onRetry={() => void employeesQuery.refetch()}
            />
          </div>
        ) : (
          <>
            <DataTable
              table={table}
              empty={
                <EmptyState
                  title={hasFilter ? 'Karyawan tidak ditemukan' : 'Belum ada karyawan'}
                  description={
                    hasFilter
                      ? 'Ubah kata kunci atau filter untuk melihat karyawan lain.'
                      : 'Tambahkan karyawan pertama untuk mulai mengelola data kepegawaian.'
                  }
                />
              }
            />
            {meta && (
              <div className="border-t border-border">
                <PaginationBar
                  page={meta.current_page}
                  lastPage={meta.last_page}
                  total={meta.total}
                  from={meta.from}
                  to={meta.to}
                  onPageChange={setPage}
                  itemLabel="karyawan"
                />
              </div>
            )}
          </>
        )}
      </Card>
    </>
  )
}
