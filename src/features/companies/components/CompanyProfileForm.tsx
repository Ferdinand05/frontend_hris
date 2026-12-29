import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FormField } from '@/components/shared/FormField'
import { ErrorBanner, LoadingState } from '@/components/shared/ErrorBanner'
import { getApiErrorMessage, getApiFieldErrors, getApiStatus } from '@/api/client'
import { useUpdateCompanySettingsMutation } from '../companies.mutation'
import { useCompanySettingsQuery } from '../companies.query'
import type { CompanySetting } from '../companies.types'
import { initials, resolveStorageUrl } from '@/lib/format'

interface FieldErrors {
  company_name?: string
  email?: string
  payroll_cutoff_day?: string
  photo?: string
}

const allowedLogoTypes = ['image/jpeg', 'image/png', 'image/webp']

interface CompanyProfileFormFieldsProps {
  settings?: CompanySetting
  isNotFound: boolean
}

function CompanyProfileFormFields({ settings, isNotFound }: CompanyProfileFormFieldsProps) {
  const mutation = useUpdateCompanySettingsMutation()
  const [companyName, setCompanyName] = useState(settings?.company_name ?? '')
  const [npwp, setNpwp] = useState(settings?.npwp ?? '')
  const [email, setEmail] = useState(settings?.email ?? '')
  const [phone, setPhone] = useState(settings?.phone ?? '')
  const [address, setAddress] = useState(settings?.address ?? '')
  const [timezone, setTimezone] = useState(settings?.timezone || 'Asia/Jakarta')
  const [currency, setCurrency] = useState(settings?.currency || 'IDR')
  const [cutoffDay, setCutoffDay] = useState(String(settings?.payroll_cutoff_day ?? 1))
  const [photo, setPhoto] = useState<{ file: File; previewUrl: string } | null>(null)
  const [logoErrorPath, setLogoErrorPath] = useState<string | null>(null)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [saved, setSaved] = useState(false)
  const logoInputRef = useRef<HTMLInputElement>(null)
  const existingLogoUrl = resolveStorageUrl(settings?.logo_path)
  const showExistingLogo =
    !photo &&
    Boolean(existingLogoUrl) &&
    logoErrorPath !== (settings?.logo_path ?? null)

  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo.previewUrl)
    },
    [photo],
  )

  const apiFieldErrors = getApiFieldErrors(mutation.error)
  const hasApiFieldErrors = Object.keys(apiFieldErrors).length > 0
  const generalError =
    mutation.isError && !hasApiFieldErrors
      ? getApiErrorMessage(mutation.error, 'Gagal menyimpan profil perusahaan.')
      : null

  function errorFor(key: keyof FieldErrors): string | undefined {
    return errors[key] ?? apiFieldErrors[key]?.[0]
  }

  function handleLogoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    if (!file) return
    if (!allowedLogoTypes.includes(file.type)) {
      setErrors((previous) => ({ ...previous, photo: 'Logo harus berupa JPG, PNG, atau WebP.' }))
      event.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((previous) => ({ ...previous, photo: 'Ukuran logo maksimal 5 MB.' }))
      event.target.value = ''
      return
    }
    setErrors((previous) => ({ ...previous, photo: undefined }))
    setPhoto({ file, previewUrl: URL.createObjectURL(file) })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    if (!companyName.trim()) nextErrors.company_name = 'Nama perusahaan wajib diisi.'
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Masukkan alamat email yang valid.'
    }
    const cutoff = Number(cutoffDay)
    if (!Number.isInteger(cutoff) || cutoff < 1 || cutoff > 31) {
      nextErrors.payroll_cutoff_day = 'Tanggal cut-off harus antara 1 dan 31.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaved(false)
    mutation.mutate(
      {
        company_name: companyName.trim(),
        npwp: npwp.trim() || null,
        email: email.trim() || null,
        phone: phone.trim() || null,
        address: address.trim() || null,
        timezone,
        currency,
        payroll_cutoff_day: cutoff,
        photo: photo?.file ?? undefined,
      },
      {
        onSuccess: () => {
          setSaved(true)
          setPhoto(null)
          if (logoInputRef.current) logoInputRef.current.value = ''
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {isNotFound && (
        <div className="rounded-md border border-info/20 bg-info-soft px-3 py-2 text-sm text-info">
          Pengaturan perusahaan belum tersimpan. Isi formulir lalu simpan untuk membuatnya.
        </div>
      )}
      {saved && (
        <div
          role="status"
          className="rounded-md border border-success/20 bg-success-soft px-3 py-2 text-sm text-success"
        >
          Profil perusahaan berhasil disimpan.
        </div>
      )}
      {generalError && <ErrorBanner message={generalError} />}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.45fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Identitas Perusahaan</CardTitle>
            <p className="text-xs text-muted-foreground">
              Informasi resmi perusahaan yang digunakan pada dokumen dan tampilan aplikasi.
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted text-sm font-semibold text-label"
              >
                {photo ? (
                  <img
                    src={photo.previewUrl}
                    alt="Pratinjau logo perusahaan"
                    className="size-full object-cover"
                  />
                ) : showExistingLogo && existingLogoUrl ? (
                  <img
                    src={existingLogoUrl}
                    alt="Logo perusahaan"
                    className="size-full object-cover"
                    onError={() => setLogoErrorPath(settings?.logo_path ?? null)}
                  />
                ) : (
                  initials(companyName || 'Perusahaan')
                )}
              </span>
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={logoInputRef}
                    id="company-logo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={handleLogoChange}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => logoInputRef.current?.click()}
                  >
                    {settings?.logo_path ? 'Ganti Logo' : 'Upload Logo'}
                  </Button>
                  {photo ? (
                    <span className="text-xs text-muted-foreground">{photo.file.name}</span>
                  ) : !settings?.logo_path ? (
                    <span className="text-xs text-muted-foreground">Belum ada logo</span>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG, atau WebP, maks. 5 MB
                </p>
                {errorFor('photo') && (
                  <p role="alert" className="text-xs font-medium text-danger">
                    {errorFor('photo')}
                  </p>
                )}
              </div>
            </div>
            <FormField
              label="Nama Perusahaan"
              htmlFor="company-name"
              required
              error={errorFor('company_name')}
            >
              <Input
                id="company-name"
                value={companyName}
                onChange={(event) => {
                  setCompanyName(event.target.value)
                  setSaved(false)
                }}
                aria-invalid={Boolean(errorFor('company_name'))}
              />
            </FormField>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="NPWP" htmlFor="company-npwp">
                <Input
                  id="company-npwp"
                  value={npwp}
                  onChange={(event) => {
                    setNpwp(event.target.value)
                    setSaved(false)
                  }}
                  placeholder="00.000.000.0-000.000"
                />
              </FormField>
              <FormField label="No. Telepon" htmlFor="company-phone">
                <Input
                  id="company-phone"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value)
                    setSaved(false)
                  }}
                  placeholder="021-0000000"
                />
              </FormField>
            </div>
            <FormField label="Email Perusahaan" htmlFor="company-email" error={errorFor('email')}>
              <Input
                id="company-email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setSaved(false)
                }}
                placeholder="hr@perusahaan.com"
                aria-invalid={Boolean(errorFor('email'))}
              />
            </FormField>
            <FormField label="Alamat Perusahaan" htmlFor="company-address">
              <Input
                id="company-address"
                value={address}
                onChange={(event) => {
                  setAddress(event.target.value)
                  setSaved(false)
                }}
                placeholder="Alamat kantor pusat"
              />
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preferensi & Payroll</CardTitle>
            <p className="text-xs text-muted-foreground">
              Pengaturan zona waktu, mata uang, dan periode cut-off payroll.
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <FormField label="Zona Waktu" htmlFor="company-timezone">
              <Select
                value={timezone}
                onValueChange={(value) => {
                  setTimezone(value)
                  setSaved(false)
                }}
              >
                <SelectTrigger id="company-timezone" className="w-full">
                  <SelectValue placeholder="Pilih zona waktu" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Asia/Jakarta">Asia/Jakarta (WIB)</SelectItem>
                  <SelectItem value="Asia/Makassar">Asia/Makassar (WITA)</SelectItem>
                  <SelectItem value="Asia/Jayapura">Asia/Jayapura (WIT)</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Mata Uang" htmlFor="company-currency">
              <Select
                value={currency}
                onValueChange={(value) => {
                  setCurrency(value)
                  setSaved(false)
                }}
              >
                <SelectTrigger id="company-currency" className="w-full">
                  <SelectValue placeholder="Pilih mata uang" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IDR">IDR - Rupiah Indonesia</SelectItem>
                  <SelectItem value="USD">USD - US Dollar</SelectItem>
                  <SelectItem value="SGD">SGD - Singapore Dollar</SelectItem>
                  <SelectItem value="MYR">MYR - Malaysian Ringgit</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField
              label="Tanggal Payroll Cut-off"
              htmlFor="company-cutoff"
              error={errorFor('payroll_cutoff_day')}
              hint="Tanggal cut-off penggajian bulanan (1-31)."
            >
              <Input
                id="company-cutoff"
                type="number"
                min={1}
                max={31}
                value={cutoffDay}
                onChange={(event) => {
                  setCutoffDay(event.target.value)
                  setSaved(false)
                }}
                aria-invalid={Boolean(errorFor('payroll_cutoff_day'))}
              />
            </FormField>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
        </Button>
      </div>
    </form>
  )
}

export function CompanyProfileForm() {
  const settingsQuery = useCompanySettingsQuery()
  const isNotFound = settingsQuery.isError && getApiStatus(settingsQuery.error) === 404

  if (settingsQuery.isLoading) return <LoadingState label="Memuat profil perusahaan..." />

  if (settingsQuery.isError && !isNotFound) {
    return (
      <ErrorBanner
        message={getApiErrorMessage(settingsQuery.error, 'Gagal memuat profil perusahaan.')}
        onRetry={() => void settingsQuery.refetch()}
      />
    )
  }

  return <CompanyProfileFormFields settings={settingsQuery.data} isNotFound={isNotFound} />
}
