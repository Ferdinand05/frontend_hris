import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/shared/FormField'
import { getApiErrorMessage, getApiFieldErrors, getApiStatus } from '@/api/client'
import { useLoginMutation } from '@/features/auth/auth.mutation'
import { useAuthStore } from '@/features/auth/auth.store'

interface LoginErrors {
  email?: string
  password?: string
  general?: string
}

export function LoginView() {
  const navigate = useNavigate()
  const token = useAuthStore((state) => state.token)
  const loginMutation = useLoginMutation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<LoginErrors>({})

  if (token) {
    return <Navigate to="/admin" replace />
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: LoginErrors = {}
    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      nextErrors.email = 'Email wajib diisi.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Masukkan alamat email yang valid.'
    }
    if (!password) nextErrors.password = 'Kata sandi wajib diisi.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    loginMutation.mutate(
      { email: trimmedEmail, password },
      {
        onSuccess: () => {
          navigate('/admin', { replace: true })
        },
        onError: (error) => {
          const fieldErrors = getApiFieldErrors(error)
          const next: LoginErrors = {
            email: fieldErrors.email?.[0],
            password: fieldErrors.password?.[0],
          }
          if (getApiStatus(error) !== 422) {
            next.general = getApiErrorMessage(error, 'Gagal masuk. Periksa kembali akun Anda.')
          }
          setErrors(next)
        },
      },
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="px-6 pt-6 lg:px-16 lg:pt-11">
        <span className="text-xl font-bold tracking-tight text-primary">HRIS</span>
      </header>
      <main className="flex flex-1 items-center justify-center px-6 py-10">
        <section className="w-full max-w-[400px] rounded-card border border-border bg-card p-6 shadow-[0_1px_2px_rgba(15,23,42,0.05)] sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl leading-tight font-semibold text-foreground">Masuk ke HRIS</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Gunakan akun perusahaan Anda untuk melanjutkan.
            </p>
          </div>
          {errors.general && (
            <div
              role="alert"
              className="mb-4 rounded-md border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger"
            >
              {errors.general}
            </div>
          )}
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <FormField label="Email" htmlFor="email" error={errors.email}>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="nama@perusahaan.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
            </FormField>
            <FormField label="Kata sandi" htmlFor="password" error={errors.password}>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
            </FormField>
            <Button type="submit" className="mt-2 w-full" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? 'Memproses...' : 'Masuk'}
            </Button>
          </form>
        </section>
      </main>
    </div>
  )
}
