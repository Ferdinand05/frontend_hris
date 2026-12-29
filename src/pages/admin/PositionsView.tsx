import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Pencil, Search, Trash2 } from 'lucide-react'
import {
  createColumnHelper,
  filterFn_equalsString,
  filterFn_includesString,
  filterFn_weakEquals,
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
import { usePositionsQuery } from '@/features/positions/positions.query'
import { useDeletePositionMutation } from '@/features/positions/positions.mutation'
import { PositionFormModal } from '@/features/positions/components/PositionFormModal'
import type { Position } from '@/features/positions/positions.types'

interface PositionsTableMeta {
  onEdit: (position: Position) => void
  onDelete: (position: Position) => void
  departmentName: (position: Position) => string
}

const PER_PAGE = 10
const EMPTY_POSITIONS: Position[] = []
const positionFeatures = createClientListTableFeatures<PositionsTableMeta>()
const positionHelper = createColumnHelper<typeof positionFeatures, Position>()
const positionColumns = positionHelper.columns([
  positionHelper.accessor('code', {
    header: 'Kode',
    cell: ({ getValue }) => (
      <span className="font-medium text-foreground">{getValue()}</span>
    ),
  }),
  positionHelper.accessor('name', {
    header: 'Nama Jabatan',
    cell: ({ getValue }) => (
      <span className="font-medium text-foreground">{getValue()}</span>
    ),
  }),
  positionHelper.accessor('department_id', {
    id: 'department',
    header: 'Departemen',
    filterFn: filterFn_weakEquals,
    enableGlobalFilter: false,
    cell: ({ row, table }) => table.options.meta?.departmentName(row.original) ?? '-',
  }),
  positionHelper.accessor('level', {
    header: 'Level',
    enableGlobalFilter: false,
  }),
  positionHelper.accessor((row) => (row.is_active ? 'active' : 'inactive'), {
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
  positionHelper.display({
    id: 'actions',
    header: () => <span className="block text-right">Aksi</span>,
    enableGlobalFilter: false,
    cell: ({ row, table }) => (
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          aria-label={`Ubah jabatan ${row.original.name}`}
          onClick={() => table.options.meta?.onEdit(row.original)}
        >
          <Pencil aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          className="text-danger hover:text-danger"
          aria-label={`Hapus jabatan ${row.original.name}`}
          onClick={() => table.options.meta?.onDelete(row.original)}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    ),
  }),
])

export function PositionsView() {
  const navigate = useNavigate()
  const positionsQuery = usePositionsQuery()
  const departmentsQuery = useDepartmentsQuery()
  const deleteMutation = useDeletePositionMutation()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Position | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Position | null>(null)

  const allDepartments = departmentsQuery.data?.data ?? []
  const allPositions = positionsQuery.data?.data ?? EMPTY_POSITIONS

  function departmentName(position: Position): string {
    if (position.department?.name) return position.department.name
    if (position.department_id) {
      return allDepartments.find((item) => item.id === position.department_id)?.name ?? '-'
    }
    return '-'
  }

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(position: Position) {
    setEditing(position)
    setFormOpen(true)
  }

  function openDelete(position: Position) {
    deleteMutation.reset()
    setDeleteTarget(position)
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

  const table = useTable({
    features: positionFeatures,
    columns: positionColumns,
    data: allPositions,
    meta: { onEdit: openEdit, onDelete: openDelete, departmentName },
    globalFilterFn: filterFn_includesString,
    initialState: { pagination: { pageIndex: 0, pageSize: PER_PAGE } },
  })

  const globalFilter = String(table.state.globalFilter ?? '')
  const departmentFilter = String(table.getColumn('department')?.getFilterValue() ?? 'all')
  const statusFilter =
    (table.getColumn('status')?.getFilterValue() as string | undefined) ?? 'all'
  const pagination = table.state.pagination
  const total = table.getRowCount()
  const lastPage = Math.max(1, table.getPageCount())
  const from = total === 0 ? null : pagination.pageIndex * pagination.pageSize + 1
  const to = total === 0 ? null : Math.min((pagination.pageIndex + 1) * pagination.pageSize, total)
  const hasFilter =
    Boolean(globalFilter.trim()) || departmentFilter !== 'all' || statusFilter !== 'all'

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin' },
          { label: 'Departemen & Jabatan' },
        ]}
        title="Jabatan"
        action={
          <Button type="button" onClick={openCreate}>
            + Tambah Jabatan
          </Button>
        }
      />

      <Tabs
        value="positions"
        onValueChange={(value) =>
          navigate(value === 'departments' ? '/admin/departments' : '/admin/positions')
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
              placeholder="Cari kode atau nama jabatan"
              aria-label="Cari jabatan"
              className="pl-9"
            />
          </div>
          <Select
            value={departmentFilter}
            onValueChange={(value) => {
              table
                .getColumn('department')
                ?.setFilterValue(value === 'all' ? undefined : value)
              table.setPageIndex(0)
            }}
          >
            <SelectTrigger aria-label="Filter departemen" className="w-full sm:w-48">
              <SelectValue placeholder="Semua Departemen" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Departemen</SelectItem>
              {allDepartments.map((department) => (
                <SelectItem key={department.id} value={String(department.id)}>
                  {department.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              table.getColumn('status')?.setFilterValue(value === 'all' ? undefined : value)
              table.setPageIndex(0)
            }}
          >
            <SelectTrigger aria-label="Filter status jabatan" className="w-full sm:w-40">
              <SelectValue placeholder="Semua Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="active">Aktif</SelectItem>
              <SelectItem value="inactive">Nonaktif</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {positionsQuery.isLoading ? (
          <LoadingState label="Memuat jabatan..." />
        ) : positionsQuery.isError ? (
          <div className="p-4">
            <ErrorBanner
              message={getApiErrorMessage(positionsQuery.error, 'Gagal memuat data jabatan.')}
              onRetry={() => void positionsQuery.refetch()}
            />
          </div>
        ) : (
          <>
            <DataTable
              table={table}
              empty={
                <EmptyState
                  title={hasFilter ? 'Jabatan tidak ditemukan' : 'Belum ada jabatan'}
                  description={
                    hasFilter
                      ? 'Ubah kata kunci atau filter yang dipakai.'
                      : 'Tambahkan jabatan untuk mulai menempatkan karyawan.'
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
                  itemLabel="jabatan"
                />
              </div>
            )}
          </>
        )}
      </Card>

      {formOpen && (
        <PositionFormModal
          key={editing?.id ?? 'new'}
          position={editing}
          departments={allDepartments}
          onClose={() => setFormOpen(false)}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={closeDelete}
        title="Hapus Jabatan"
        description={
          deleteTarget
            ? `Jabatan "${deleteTarget.name}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        onConfirm={confirmDelete}
        isPending={deleteMutation.isPending}
        error={
          deleteMutation.isError
            ? getApiErrorMessage(deleteMutation.error, 'Gagal menghapus jabatan.')
            : null
        }
      />
    </>
  )
}
