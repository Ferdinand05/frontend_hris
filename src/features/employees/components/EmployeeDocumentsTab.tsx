import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { createColumnHelper, useTable } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DataTable } from '@/components/shared/DataTable'
import { createServerListTableFeatures } from '@/lib/table'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorBanner, LoadingState } from '@/components/shared/ErrorBanner'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { getApiErrorMessage } from '@/api/client'
import { fileNameFromPath, formatDate, resolveStorageUrl } from '@/lib/format'
import { useEmployeeDocumentsQuery } from '../employees.query'
import { useDeleteDocumentMutation } from '../employees.mutation'
import { UploadDocumentModal } from './UploadDocumentModal'
import type { EmployeeDocument } from '../employees.types'

interface EmployeeDocumentsTabProps {
  employeeId: string
}

interface DocumentsTableMeta {
  onDelete: (document: EmployeeDocument) => void
}

const EMPTY_DOCUMENTS: EmployeeDocument[] = []
const documentFeatures = createServerListTableFeatures<DocumentsTableMeta>()

const documentHelper = createColumnHelper<typeof documentFeatures, EmployeeDocument>()
const documentColumns = documentHelper.columns([
  documentHelper.accessor('title', {
    header: 'Judul',
    cell: ({ row }) => (
      <span className="font-medium text-foreground">{row.original.title || '-'}</span>
    ),
  }),
  documentHelper.accessor('document_type', {
    header: 'Jenis',
  }),
  documentHelper.accessor('file_path', {
    header: 'Nama File',
    cell: ({ row }) => (
      <span
        className="block max-w-[240px] truncate"
        title={row.original.file_path}
      >
        {fileNameFromPath(row.original.file_path)}
      </span>
    ),
  }),
  documentHelper.accessor('expiry_date', {
    header: 'Kedaluwarsa',
    cell: ({ row }) => formatDate(row.original.expiry_date),
  }),
  documentHelper.display({
    id: 'actions',
    header: () => <span className="block text-right">Aksi</span>,
    cell: ({ row, table }) => (
      <div className="flex items-center justify-end gap-2">
        <Button asChild variant="secondary" size="sm">
          <a
            href={resolveStorageUrl(row.original.file_path) ?? row.original.file_url}
            target="_blank"
            rel="noreferrer"
          >
            Lihat
          </a>
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          className="text-danger hover:text-danger"
          aria-label={`Hapus dokumen ${row.original.title || row.original.document_type}`}
          onClick={() => table.options.meta?.onDelete(row.original)}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    ),
  }),
])

export function EmployeeDocumentsTab({ employeeId }: EmployeeDocumentsTabProps) {
  const documentsQuery = useEmployeeDocumentsQuery(employeeId)
  const deleteMutation = useDeleteDocumentMutation(employeeId)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<EmployeeDocument | null>(null)

  const documents = documentsQuery.data?.data ?? EMPTY_DOCUMENTS

  function openDelete(document: EmployeeDocument) {
    deleteMutation.reset()
    setDeleteTarget(document)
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
    features: documentFeatures,
    columns: documentColumns,
    data: documents,
    meta: { onDelete: openDelete },
  })

  return (
    <>
      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border py-4">
          <div>
            <CardTitle>Dokumen Karyawan</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Dokumen pendukung data kepegawaian.
            </p>
          </div>
          <Button type="button" size="sm" onClick={() => setUploadOpen(true)}>
            + Upload Dokumen
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {documentsQuery.isLoading ? (
            <LoadingState label="Memuat dokumen..." />
          ) : documentsQuery.isError ? (
            <div className="p-4">
              <ErrorBanner
                message={getApiErrorMessage(documentsQuery.error, 'Gagal memuat dokumen.')}
                onRetry={() => void documentsQuery.refetch()}
              />
            </div>
          ) : (
            <DataTable
              table={table}
              empty={
                <EmptyState
                  title="Belum ada dokumen"
                  description="Unggah dokumen pertama untuk karyawan ini."
                />
              }
            />
          )}
        </CardContent>
      </Card>

      {uploadOpen && (
        <UploadDocumentModal employeeId={employeeId} onClose={() => setUploadOpen(false)} />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={closeDelete}
        title="Hapus Dokumen"
        description={
          deleteTarget
            ? `Dokumen "${deleteTarget.title || deleteTarget.document_type}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        onConfirm={confirmDelete}
        isPending={deleteMutation.isPending}
        error={
          deleteMutation.isError
            ? getApiErrorMessage(deleteMutation.error, 'Gagal menghapus dokumen.')
            : null
        }
      />
    </>
  )
}
