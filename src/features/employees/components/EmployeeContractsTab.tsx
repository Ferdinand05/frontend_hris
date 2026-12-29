import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { createColumnHelper, useTable } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DataTable } from '@/components/shared/DataTable'
import { createServerListTableFeatures } from '@/lib/table'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorBanner, LoadingState } from '@/components/shared/ErrorBanner'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { getApiErrorMessage } from '@/api/client'
import { contractStatusMeta, contractTypeLabels, formatDate } from '@/lib/format'
import { useEmployeeContractsQuery } from '../employees.query'
import { useDeleteContractMutation } from '../employees.mutation'
import { ContractFormModal } from './ContractFormModal'
import type { EmployeeContract } from '../employees.types'

interface EmployeeContractsTabProps {
  employeeId: string
}

interface ContractsTableMeta {
  onEdit: (contract: EmployeeContract) => void
  onDelete: (contract: EmployeeContract) => void
}

const EMPTY_CONTRACTS: EmployeeContract[] = []
const contractFeatures = createServerListTableFeatures<ContractsTableMeta>()
const contractHelper = createColumnHelper<typeof contractFeatures, EmployeeContract>()
const contractColumns = contractHelper.columns([
  contractHelper.accessor('contract_number', {
    header: 'Nomor Kontrak',
    cell: ({ getValue }) => (
      <span className="font-medium text-foreground">{getValue()}</span>
    ),
  }),
  contractHelper.accessor('contract_type', {
    header: 'Tipe',
    cell: ({ row }) => contractTypeLabels[row.original.contract_type],
  }),
  contractHelper.display({
    id: 'period',
    header: 'Periode',
    cell: ({ row }) => (
      <>
        {formatDate(row.original.start_date)} -{' '}
        {row.original.end_date ? formatDate(row.original.end_date) : 'Tanpa batas'}
      </>
    ),
  }),
  contractHelper.accessor('status', {
    header: 'Status',
    cell: ({ row }) => {
      const statusMeta = contractStatusMeta[row.original.status]
      return <StatusBadge tone={statusMeta.tone}>{statusMeta.label}</StatusBadge>
    },
  }),
  contractHelper.accessor('notes', {
    header: 'Catatan',
    cell: ({ row }) => (
      <span
        className="block max-w-[220px] truncate"
        title={row.original.notes ?? undefined}
      >
        {row.original.notes || '-'}
      </span>
    ),
  }),
  contractHelper.display({
    id: 'actions',
    header: () => <span className="block text-right">Aksi</span>,
    cell: ({ row, table }) => (
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          aria-label={`Ubah kontrak ${row.original.contract_number}`}
          onClick={() => table.options.meta?.onEdit(row.original)}
        >
          <Pencil aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          className="text-danger hover:text-danger"
          aria-label={`Hapus kontrak ${row.original.contract_number}`}
          title={
            row.original.status === 'active'
              ? 'Kontrak aktif tidak dapat dihapus.'
              : undefined
          }
          disabled={row.original.status === 'active'}
          onClick={() => table.options.meta?.onDelete(row.original)}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    ),
  }),
])

export function EmployeeContractsTab({ employeeId }: EmployeeContractsTabProps) {
  const contractsQuery = useEmployeeContractsQuery(employeeId)
  const deleteMutation = useDeleteContractMutation(employeeId)
  const [formState, setFormState] = useState<{ contract: EmployeeContract | null } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<EmployeeContract | null>(null)

  const contracts = contractsQuery.data?.data ?? EMPTY_CONTRACTS

  function openDelete(contract: EmployeeContract) {
    deleteMutation.reset()
    setDeleteTarget(contract)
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
    features: contractFeatures,
    columns: contractColumns,
    data: contracts,
    meta: {
      onEdit: (contract) => setFormState({ contract }),
      onDelete: openDelete,
    },
  })

  return (
    <>
      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border py-4">
          <div>
            <CardTitle>Kontrak Kerja</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Riwayat kontrak dan masa kerja karyawan.
            </p>
          </div>
          <Button type="button" size="sm" onClick={() => setFormState({ contract: null })}>
            + Tambah Kontrak
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {contractsQuery.isLoading ? (
            <LoadingState label="Memuat kontrak..." />
          ) : contractsQuery.isError ? (
            <div className="p-4">
              <ErrorBanner
                message={getApiErrorMessage(contractsQuery.error, 'Gagal memuat data kontrak.')}
                onRetry={() => void contractsQuery.refetch()}
              />
            </div>
          ) : (
            <DataTable
              table={table}
              empty={
                <EmptyState
                  title="Belum ada kontrak"
                  description="Tambahkan kontrak kerja pertama untuk karyawan ini."
                />
              }
            />
          )}
        </CardContent>
      </Card>

      {formState && (
        <ContractFormModal
          key={formState.contract?.id ?? 'new'}
          employeeId={employeeId}
          contract={formState.contract}
          onClose={() => setFormState(null)}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={closeDelete}
        title="Hapus Kontrak"
        description={
          deleteTarget
            ? `Kontrak "${deleteTarget.contract_number}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        onConfirm={confirmDelete}
        isPending={deleteMutation.isPending}
        error={
          deleteMutation.isError
            ? getApiErrorMessage(deleteMutation.error, 'Gagal menghapus kontrak.')
            : null
        }
      />
    </>
  )
}
