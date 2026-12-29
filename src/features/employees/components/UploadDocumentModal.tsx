import { useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/shared/FormField'
import { getApiErrorMessage, getApiFieldErrors } from '@/api/client'
import { useUploadDocumentMutation } from '../employees.mutation'

interface UploadDocumentModalProps {
  employeeId: string
  onClose: () => void
}

interface FieldErrors {
  document_type?: string
  title?: string
  file?: string
  expiry_date?: string
}

const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png']

export function UploadDocumentModal({ employeeId, onClose }: UploadDocumentModalProps) {
  const mutation = useUploadDocumentMutation(employeeId)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [documentType, setDocumentType] = useState('')
  const [title, setTitle] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<FieldErrors>({})

  const apiFieldErrors = getApiFieldErrors(mutation.error)
  const hasApiFieldErrors = Object.keys(apiFieldErrors).length > 0
  const generalError =
    mutation.isError && !hasApiFieldErrors
      ? getApiErrorMessage(mutation.error, 'Gagal mengunggah dokumen.')
      : null

  function errorFor(key: keyof FieldErrors): string | undefined {
    return errors[key] ?? apiFieldErrors[key]?.[0]
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null
    if (!selected) {
      setFile(null)
      return
    }
    if (!allowedTypes.includes(selected.type)) {
      setErrors((previous) => ({ ...previous, file: 'Dokumen harus berupa PDF, JPG, atau PNG.' }))
      event.target.value = ''
      setFile(null)
      return
    }
    if (selected.size > 5 * 1024 * 1024) {
      setErrors((previous) => ({ ...previous, file: 'Ukuran dokumen maksimal 5 MB.' }))
      event.target.value = ''
      setFile(null)
      return
    }
    setErrors((previous) => ({ ...previous, file: undefined }))
    setFile(selected)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    if (!documentType.trim()) nextErrors.document_type = 'Jenis dokumen wajib diisi.'
    else if (documentType.trim().length > 50) {
      nextErrors.document_type = 'Jenis dokumen maksimal 50 karakter.'
    }
    if (title.trim().length > 150) nextErrors.title = 'Judul dokumen maksimal 150 karakter.'
    if (!file) nextErrors.file = 'Pilih file dokumen yang akan diunggah.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    mutation.mutate(
      {
        document_type: documentType.trim(),
        title: title.trim() || null,
        document_name: file?.name ?? null,
        expiry_date: expiryDate || null,
        file: file as File,
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !mutation.isPending && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload Dokumen</DialogTitle>
          <DialogDescription>Unggah dokumen pendukung karyawan.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col">
          <div className="flex flex-col gap-4 p-5">
            {generalError && (
              <div
                role="alert"
                className="rounded-md border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger"
              >
                {generalError}
              </div>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Jenis Dokumen"
                htmlFor="document-type"
                required
                error={errorFor('document_type')}
              >
                <Input
                  id="document-type"
                  value={documentType}
                  onChange={(event) => setDocumentType(event.target.value)}
                  placeholder="Contoh: KTP, Ijazah, Kontrak"
                  maxLength={50}
                  aria-invalid={Boolean(errorFor('document_type'))}
                />
              </FormField>
              <FormField label="Judul Dokumen" htmlFor="document-title" error={errorFor('title')}>
                <Input
                  id="document-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Opsional"
                  maxLength={150}
                  aria-invalid={Boolean(errorFor('title'))}
                />
              </FormField>
            </div>
            <FormField label="Tanggal Kedaluwarsa" htmlFor="document-expiry" error={errorFor('expiry_date')}>
              <Input
                id="document-expiry"
                type="date"
                value={expiryDate}
                onChange={(event) => setExpiryDate(event.target.value)}
                aria-invalid={Boolean(errorFor('expiry_date'))}
              />
            </FormField>
            <FormField label="File Dokumen" htmlFor="document-file" required error={errorFor('file')}>
              <div className="flex flex-col gap-2">
                <input
                  ref={fileInputRef}
                  id="document-file"
                  type="file"
                  accept=".pdf,image/jpeg,image/png"
                  className="sr-only"
                  onChange={handleFileChange}
                />
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Pilih File
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    {file ? file.name : 'Belum ada file dipilih'}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">PDF, JPG, atau PNG, maks. 5 MB</p>
              </div>
            </FormField>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              Batal
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Mengunggah...' : 'Upload Dokumen'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
