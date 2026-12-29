import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Pencil, Search, Trash2 } from 'lucide-react'
import {
  createColumnHelper,
  filterFn_equalsString,
  filterFn_includesString,
  useTable,
} from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/shared/PageHeader'
import { DataTable } from '@/components/shared/DataTable'
import { createClientListTableFeatures } from '@/lib/table'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorBanner, LoadingState } from '@/components/shared/ErrorBanner'
import { PaginationBar } from '@/components/shared/PaginationBar'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { getApiErrorMessage } from '@/api/client'
import { useDepartmentsQuery } from '@/features/departments/departments.query'
import { useDeleteDepartmentMutation } from '@/features/departments/departments.mutation'
import { DepartmentFormModal } from '@/features/departments/components/DepartmentFormModal'
import type { Department } from '@/features/departments/departments.types'

interface DepartmentsTableMeta {
  onEdit: (department: Department) => void
  onDelete: (department: Department) => void
  parentName: (department: Department) => string
}

const PER_PAGE = 10
const EMPTY_DEPARTMENTS: Department[] = []
const departmentFeatures = createClientListTableFeatures<DepartmentsTableMeta>()
const departmentHelper = createColumnHelper<typeof departmentFeatures, Department>()
const departmentColumns = departmentHelper.columns([
  departmentHelper.accessor('code', {
    header: 'Kode',
    cell: ({ getValue }) => (
      <span className="font-medium text-foreground">{getValue()}</span>
    ),
  }),
  departmentHelper.accessor('name', {
    header: 'Nama Departemen',
    cell: ({ getValue }) => (
      <span className="font-medium text-foreground">{getValue()}</span>
    ),
  }),
  departmentHelper.display({
    id: 'parent',
    header: 'Induk Departemen',
    enableGlobalFilter: false,
    cell: ({ row, table }) => table.options.meta?.parentName(row.original) ?? '-',
  }),
  departmentHelper.accessor((row) => (row.is_active ? 'active' : 'inactive'), {
    id: 'status',
    header: 'Status',
    filterFn: filterFn_equalsString,
    enableGlobalFilter: false,
    cell: ({ row }) => (
      <StatusBadge tone={row.original.is_active ? 'success' : 'neutral'}>
        {row.original.is_active ? 'Aktif' : 'Nonaktif'}
      </StatusBadge>
    ),
  }),
  departmentHelper.display({
    id: 'actions',
    header: () => <span className="block text-right">Aksi</span>,
    enableGlobalFilter: false,
    cell: ({ row, table }) => (
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          aria-label={`Ubah departemen ${row.original.name}`}
          onClick={() => table.options.meta?.onEdit(row.original)}
        >
          <Pencil aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          className="text-danger hover:text-danger"
          aria-label={`Hapus departemen ${row.original.name}`}
          onClick={() => table.options.meta?.onDelete(row.original)}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    ),
  }),
])

export function DepartmentsView() {
  const navigate = useNavigate()
  const departmentsQuery = useDepartmentsQuery()
  const deleteMutation = useDeleteDepartmentMutation()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Department | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null)

  const allDepartments = departmentsQuery.data?.data ?? EMPTY_DEPARTMENTS

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(department: Department) {
    setEditing(department)
    setFormOpen(true)
  }

  function openDelete(department: Department) {
    deleteMutation.reset()
    setDeleteTarget(department)
  }

  function closeDelete(open: boolean) {
    if (!open && !deleteMutation.isPending) setDeleteTarget(null)
  }

  function confirmDelete() {
    if (!deleteTarget) return
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    })
  }

  function parentName(department: Department): string {
    if (department.parent?.name) return department.parent.name
    if (department.parent_id) {
      return allDepartments.find((item) => item.id === department.parent_id)?.name ?? '-'
    }
    return '-'
  }

  const table = useTable({
    features: departmentFeatures,
    columns: departmentColumns,
    data: allDepartments,
    meta: { onEdit: openEdit, onDelete: openDelete, parentName },
    globalFilterFn: filterFn_includesString,
    initialState: { pagination: { pageIndex: 0, pageSize: PER_PAGE } },
  })

  const globalFilter = String(table.state.globalFilter ?? '')
  const statusFilter =
    (table.getColumn('status')?.getFilterValue() as string | undefined) ?? 'all'
  const pagination = table.state.pagination
  const total = table.getRowCount()
  const lastPage = Math.max(1, table.getPageCount())
  const from = total === 0 ? null : pagination.pageIndex * pagination.pageSize + 1
  const to = total === 0 ? null : Math.min((pagination.pageIndex + 1) * pagination.pageSize, total)
  const hasFilter = Boolean(globalFilter.trim()) || statusFilter !== 'all'

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin' },
          { label: 'Departemen & Jabatan' },
        ]}
        title="Departemen"
        action={
          <Button type="button" onClick={openCreate}>
            + Tambah Departemen
          </Button>
        }
      />

      <Tabs
        value="departments"
        onValueChange={(value) =>
          navigate(value === 'positions' ? '/admin/positions' : '/admin/departments')
        }
        className="mb-4"
      >
        <TabsList variant="line">
          <TabsTrigger value="departments">Departemen</TabsTrigger>
          <TabsTrigger value="positions">Jabatan</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="gap-0 overflow-hidden py-0">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={globalFilter}
              onChange={(event) => {
                table.setGlobalFilter(event.target.value)
                table.setPageIndex(0)
              }}
              placeholder="Cari kode atau nama departemen"
              aria-label="Cari departemen"
              className="pl-9"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              table.getColumn('status')?.setFilterValue(value === 'all' ? undefined : value)
              table.setPageIndex(0)
            }}
          >
            <SelectTrigger aria-label="Filter status departemen" className="w-full sm:w-40">
              <SelectValue placeholder="Semua Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="active">Aktif</SelectItem>
              <SelectItem value="inactive">Nonaktif</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {departmentsQuery.isLoading ? (
          <LoadingState label="Memuat departemen..." />
        ) : departmentsQuery.isError ? (
          <div className="p-4">
            <ErrorBanner
              message={getApiErrorMessage(departmentsQuery.error, 'Gagal memuat departemen.')}
              onRetry={() => void departmentsQuery.refetch()}
            />
          </div>
        ) : (
          <>
            <DataTable
              table={table}
              empty={
                <EmptyState
                  title={hasFilter ? 'Departemen tidak ditemukan' : 'Belum ada departemen'}
                  description={
                    hasFilter
                      ? 'Ubah kata kunci atau filter status.'
                      : 'Tambahkan departemen untuk mulai menyusun struktur organisasi.'
                  }
                />
              }
            />
            {total > 0 && (
              <div className="border-t border-border">
                <PaginationBar
                  page={pagination.pageIndex + 1}
                  lastPage={lastPage}
                  total={total}
                  from={from}
                  to={to}
                  onPageChange={(page) => table.setPageIndex(page - 1)}
                  itemLabel="departemen"
                />
              </div>
            )}
          </>
        )}
      </Card>

      {formOpen && (
        <DepartmentFormModal
          key={editing?.id ?? 'new'}
          department={editing}
          departments={allDepartments}
          onClose={() => setFormOpen(false)}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={closeDelete}
        title="Hapus Departemen"
        description={
          deleteTarget
            ? `Departemen "${deleteTarget.name}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        onConfirm={confirmDelete}
        isPending={deleteMutation.isPending}
        error={
          deleteMutation.isError
            ? getApiErrorMessage(deleteMutation.error, 'Gagal menghapus departemen.')
            : null
        }
      />
    </>
  )
}
