import { useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2 } from 'lucide-react'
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
import { useResetUserPasswordMutation } from '../users.mutation'
import type { AppUser } from '../users.types'

interface ResetPasswordModalProps {
  user: AppUser
  onClose: () => void
}

interface FieldErrors {
  password?: string
  password_confirmation?: string
}

export function ResetPasswordModal({ user, onClose }: ResetPasswordModalProps) {
  const mutation = useResetUserPasswordMutation()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [done, setDone] = useState(false)

  const apiFieldErrors = getApiFieldErrors(mutation.error)
  const hasApiFieldErrors = Object.keys(apiFieldErrors).length > 0
  const generalError =
    mutation.isError && !hasApiFieldErrors
      ? getApiErrorMessage(mutation.error, 'Gagal mereset kata sandi.')
      : null

  function errorFor(key: keyof FieldErrors): string | undefined {
    return errors[key] ?? apiFieldErrors[key]?.[0]
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    if (!password) nextErrors.password = 'Kata sandi baru wajib diisi.'
    else if (password.length < 8) nextErrors.password = 'Kata sandi minimal 8 karakter.'
    if (!confirmation) nextErrors.password_confirmation = 'Konfirmasi kata sandi wajib diisi.'
    else if (confirmation !== password) {
      nextErrors.password_confirmation = 'Konfirmasi kata sandi tidak sama.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    mutation.mutate(
      { id: user.id, payload: { password, password_confirmation: confirmation } },
      { onSuccess: () => setDone(true) },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !mutation.isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reset Kata Sandi</DialogTitle>
          <DialogDescription>
            {done
              ? 'Kata sandi pengguna berhasil diperbarui.'
              : `Buat kata sandi baru untuk ${user.name} (${user.email}).`}
          </DialogDescription>
        </DialogHeader>
        {done ? (
          <div className="p-5">
            <div
              role="status"
              className="flex items-start gap-2 rounded-md border border-success/20 bg-success-soft px-3 py-2.5 text-sm text-success"
            >
              <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>Kata sandi baru sudah aktif. Sampaikan kata sandi kepada pengguna.</span>
            </div>
          </div>
        ) : (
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
              <FormField
                label="Kata Sandi Baru"
                htmlFor="reset-password"
                required
                error={errorFor('password')}
              >
                <Input
                  id="reset-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  aria-invalid={Boolean(errorFor('password'))}
                />
              </FormField>
              <FormField
                label="Konfirmasi Kata Sandi"
                htmlFor="reset-password-confirmation"
                required
                error={errorFor('password_confirmation')}
              >
                <Input
                  id="reset-password-confirmation"
                  type="password"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  autoComplete="new-password"
                  aria-invalid={Boolean(errorFor('password_confirmation'))}
                />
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
                {mutation.isPending ? 'Menyimpan...' : 'Reset Kata Sandi'}
              </Button>
            </DialogFooter>
          </form>
        )}
        {done && (
          <DialogFooter>
            <Button type="button" onClick={onClose}>
              Tutup
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
