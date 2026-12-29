import { useState } from 'react'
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
import { DataTable } from '@/components/shared/DataTable'
import { createClientListTableFeatures } from '@/lib/table'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorBanner, LoadingState } from '@/components/shared/ErrorBanner'
import { PaginationBar } from '@/components/shared/PaginationBar'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { getApiErrorMessage } from '@/api/client'
import { useBranchesQuery } from '../companies.query'
import { useDeleteBranchMutation } from '../companies.mutation'
import type { Branch } from '../companies.types'

interface BranchesTabProps {
  onEdit: (branch: Branch) => void
}

interface BranchesTableMeta {
  onEdit: (branch: Branch) => void
  onDelete: (branch: Branch) => void
}

const PER_PAGE = 10
const EMPTY_BRANCHES: Branch[] = []
const branchFeatures = createClientListTableFeatures<BranchesTableMeta>()
const branchHelper = createColumnHelper<typeof branchFeatures, Branch>()
const branchColumns = branchHelper.columns([
  branchHelper.accessor('code', {
    header: 'Kode Cabang',
    cell: ({ getValue }) => (
      <span className="font-medium text-foreground">{getValue()}</span>
    ),
  }),
  branchHelper.accessor('name', {
    header: 'Nama Cabang',
    cell: ({ getValue }) => (
      <span className="font-medium text-foreground">{getValue()}</span>
    ),
  }),
  branchHelper.accessor('address', {
    header: 'Alamat',
    enableGlobalFilter: false,
    cell: ({ getValue }) => {
      const address = getValue()
      return (
        <span className="block max-w-[280px] truncate" title={address ?? undefined}>
          {address || '-'}
        </span>
      )
    },
  }),
  branchHelper.accessor('timezone', {
    header: 'Zona Waktu',
    enableGlobalFilter: false,
  }),
  branchHelper.accessor((row) => (row.is_active ? 'active' : 'inactive'), {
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
  branchHelper.display({
    id: 'actions',
    header: () => <span className="block text-right">Aksi</span>,
    enableGlobalFilter: false,
    cell: ({ row, table }) => (
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          aria-label={`Ubah cabang ${row.original.name}`}
          onClick={() => table.options.meta?.onEdit(row.original)}
        >
          <Pencil aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          className="text-danger hover:text-danger"
          aria-label={`Hapus cabang ${row.original.name}`}
          onClick={() => table.options.meta?.onDelete(row.original)}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    ),
  }),
])

export function BranchesTab({ onEdit }: BranchesTabProps) {
  const branchesQuery = useBranchesQuery()
  const deleteMutation = useDeleteBranchMutation()
  const [deleteTarget, setDeleteTarget] = useState<Branch | null>(null)

  const allBranches = branchesQuery.data?.data ?? EMPTY_BRANCHES

  function openDelete(branch: Branch) {
    deleteMutation.reset()
    setDeleteTarget(branch)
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
    features: branchFeatures,
    columns: branchColumns,
    data: allBranches,
    meta: { onEdit, onDelete: openDelete },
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
              placeholder="Cari kode atau nama cabang"
              aria-label="Cari cabang"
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
            <SelectTrigger aria-label="Filter status cabang" className="w-full sm:w-40">
              <SelectValue placeholder="Semua Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="active">Aktif</SelectItem>
              <SelectItem value="inactive">Nonaktif</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {branchesQuery.isLoading ? (
          <LoadingState label="Memuat cabang..." />
        ) : branchesQuery.isError ? (
          <div className="p-4">
            <ErrorBanner
              message={getApiErrorMessage(branchesQuery.error, 'Gagal memuat data cabang.')}
              onRetry={() => void branchesQuery.refetch()}
            />
          </div>
        ) : (
          <>
            <DataTable
              table={table}
              empty={
                <EmptyState
                  title={hasFilter ? 'Cabang tidak ditemukan' : 'Belum ada cabang'}
                  description={
                    hasFilter
                      ? 'Ubah kata kunci atau filter status.'
                      : 'Tambahkan cabang pertama untuk mulai menempatkan karyawan.'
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
                  itemLabel="cabang"
                />
              </div>
            )}
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={closeDelete}
        title="Hapus Cabang"
        description={
          deleteTarget
            ? `Cabang "${deleteTarget.name}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        onConfirm={confirmDelete}
        isPending={deleteMutation.isPending}
        error={
          deleteMutation.isError
            ? getApiErrorMessage(deleteMutation.error, 'Gagal menghapus cabang.')
            : null
        }
      />
    </>
  )
}
