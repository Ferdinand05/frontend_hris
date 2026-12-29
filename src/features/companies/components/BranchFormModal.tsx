import { useState } from 'react'
import type { FormEvent } from 'react'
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { FormField } from '@/components/shared/FormField'
import { getApiErrorMessage, getApiFieldErrors } from '@/api/client'
import {
  useCreateBranchMutation,
  useUpdateBranchMutation,
} from '../companies.mutation'
import type { Branch } from '../companies.types'

interface BranchFormModalProps {
  branch?: Branch | null
  onClose: () => void
}

interface FieldErrors {
  code?: string
  name?: string
  latitude?: string
  longitude?: string
  geofence_radius_meters?: string
}

export function BranchFormModal({ branch, onClose }: BranchFormModalProps) {
  const isEdit = Boolean(branch)
  const createMutation = useCreateBranchMutation()
  const updateMutation = useUpdateBranchMutation()
  const mutation = isEdit ? updateMutation : createMutation

  const [code, setCode] = useState(branch?.code ?? '')
  const [name, setName] = useState(branch?.name ?? '')
  const [address, setAddress] = useState(branch?.address ?? '')
  const [latitude, setLatitude] = useState(branch?.latitude != null ? String(branch.latitude) : '')
  const [longitude, setLongitude] = useState(
    branch?.longitude != null ? String(branch.longitude) : '',
  )
  const [geofence, setGeofence] = useState(
    branch?.geofence_radius_meters != null ? String(branch.geofence_radius_meters) : '100',
  )
  const [timezone, setTimezone] = useState(branch?.timezone ?? 'Asia/Jakarta')
  const [isActive, setIsActive] = useState(branch?.is_active ?? true)
  const [errors, setErrors] = useState<FieldErrors>({})

  const apiFieldErrors = getApiFieldErrors(mutation.error)
  const hasApiFieldErrors = Object.keys(apiFieldErrors).length > 0
  const generalError =
    mutation.isError && !hasApiFieldErrors
      ? getApiErrorMessage(mutation.error, 'Gagal menyimpan cabang.')
      : null

  function errorFor(key: keyof FieldErrors): string | undefined {
    return errors[key] ?? apiFieldErrors[key]?.[0]
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    if (!code.trim()) nextErrors.code = 'Kode cabang wajib diisi.'
    else if (code.trim().length > 20) nextErrors.code = 'Kode cabang maksimal 20 karakter.'
    if (!name.trim()) nextErrors.name = 'Nama cabang wajib diisi.'

    let latitudeValue: number | null = null
    if (latitude.trim()) {
      latitudeValue = Number(latitude)
      if (Number.isNaN(latitudeValue) || latitudeValue < -90 || latitudeValue > 90) {
        nextErrors.latitude = 'Latitude harus antara -90 dan 90.'
      }
    }
    let longitudeValue: number | null = null
    if (longitude.trim()) {
      longitudeValue = Number(longitude)
      if (Number.isNaN(longitudeValue) || longitudeValue < -180 || longitudeValue > 180) {
        nextErrors.longitude = 'Longitude harus antara -180 dan 180.'
      }
    }
    const geofenceValue = Number(geofence)
    if (!geofence.trim() || Number.isNaN(geofenceValue) || geofenceValue < 10) {
      nextErrors.geofence_radius_meters = 'Radius minimal 10 meter.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      code: code.trim(),
      name: name.trim(),
      address: address.trim() || null,
      latitude: latitudeValue,
      longitude: longitudeValue,
      geofence_radius_meters: geofenceValue,
      timezone,
      is_active: isActive,
    }

    if (branch) {
      updateMutation.mutate(
        { id: branch.id, payload },
        { onSuccess: onClose },
      )
    } else {
      createMutation.mutate(payload, { onSuccess: onClose })
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !mutation.isPending && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Ubah Cabang' : 'Tambah Cabang'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Perbarui informasi cabang perusahaan.'
              : 'Lengkapi data cabang baru perusahaan.'}
          </DialogDescription>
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
              <FormField label="Kode Cabang" htmlFor="branch-code" required error={errorFor('code')}>
                <Input
                  id="branch-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="Contoh: JKT-01"
                  maxLength={20}
                  aria-invalid={Boolean(errorFor('code'))}
                />
              </FormField>
              <FormField label="Nama Cabang" htmlFor="branch-name" required error={errorFor('name')}>
                <Input
                  id="branch-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Contoh: Kantor Pusat Jakarta"
                  aria-invalid={Boolean(errorFor('name'))}
                />
              </FormField>
            </div>
            <FormField label="Alamat" htmlFor="branch-address">
              <Input
                id="branch-address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Alamat lengkap cabang"
              />
            </FormField>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Latitude" htmlFor="branch-lat" error={errorFor('latitude')}>
                <Input
                  id="branch-lat"
                  type="number"
                  step="any"
                  value={latitude}
                  onChange={(event) => setLatitude(event.target.value)}
                  placeholder="-6.2088"
                  aria-invalid={Boolean(errorFor('latitude'))}
                />
              </FormField>
              <FormField label="Longitude" htmlFor="branch-lng" error={errorFor('longitude')}>
                <Input
                  id="branch-lng"
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={(event) => setLongitude(event.target.value)}
                  placeholder="106.8456"
                  aria-invalid={Boolean(errorFor('longitude'))}
                />
              </FormField>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Zona Waktu" htmlFor="branch-timezone">
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger id="branch-timezone" className="w-full">
                    <SelectValue placeholder="Pilih zona waktu" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Asia/Jakarta">Asia/Jakarta (WIB)</SelectItem>
                    <SelectItem value="Asia/Makassar">Asia/Makassar (WITA)</SelectItem>
                    <SelectItem value="Asia/Jayapura">Asia/Jayapura (WIT)</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
              <FormField
                label="Radius Geofence (meter)"
                htmlFor="branch-geofence"
                error={errorFor('geofence_radius_meters')}
              >
                <Input
                  id="branch-geofence"
                  type="number"
                  min={10}
                  value={geofence}
                  onChange={(event) => setGeofence(event.target.value)}
                  aria-invalid={Boolean(errorFor('geofence_radius_meters'))}
                />
              </FormField>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5">
              <div>
                <label htmlFor="branch-active" className="text-sm font-medium text-foreground">
                  Cabang aktif
                </label>
                <p className="text-xs text-muted-foreground">
                  Cabang nonaktif tidak dapat dipilih untuk penempatan karyawan.
                </p>
              </div>
              <Switch id="branch-active" checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose} disabled={mutation.isPending}>
              Batal
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Menyimpan...' : 'Simpan Cabang'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
