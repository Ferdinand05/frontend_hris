import { Navigate, Outlet, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { useMeQuery } from '@/features/auth/auth.query'
import { useLogoutMutation } from '@/features/auth/auth.mutation'
import { useAuthStore } from '@/features/auth/auth.store'

export function ProtectedRoute() {
  const navigate = useNavigate()
  const token = useAuthStore((state) => state.token)
  const storedUser = useAuthStore((state) => state.user)
  const logoutMutation = useLogoutMutation()
  const meQuery = useMeQuery()

  if (!token) {
    return <Navigate to="/login" replace />
  }

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSettled: () => navigate('/login', { replace: true }),
    })
  }

  if (meQuery.isLoading && !storedUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p role="status" className="text-sm text-muted-foreground">
          Memuat sesi...
        </p>
      </div>
    )
  }

  const currentUser = meQuery.data ?? storedUser

  if (meQuery.isError && !currentUser) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="w-full max-w-md rounded-card border border-border bg-card p-6 text-center">
          <h1 className="text-xl font-semibold text-foreground">Sesi tidak dapat dimuat</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Periksa koneksi ke server, lalu coba lagi atau keluar dari akun.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Button type="button" variant="secondary" onClick={() => void meQuery.refetch()}>
              Coba lagi
            </Button>
            <Button type="button" onClick={handleLogout} disabled={logoutMutation.isPending}>
              Keluar
            </Button>
          </div>
        </div>
      </main>
    )
  }

  if (!currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p role="status" className="text-sm text-muted-foreground">
          Memuat sesi...
        </p>
      </div>
    )
  }

  if (currentUser.role !== 'super_admin' && currentUser.role !== 'hr_admin') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="w-full max-w-md rounded-card border border-border bg-card p-6 text-center">
          <h1 className="text-xl font-semibold text-foreground">Akses belum tersedia</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Akun Anda belum memiliki halaman aktif di aplikasi ini. Hubungi tim HR bila Anda
            memerlukan akses admin.
          </p>
          <Button
            type="button"
            className="mt-5"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
          >
            {logoutMutation.isPending ? 'Keluar...' : 'Keluar'}
          </Button>
        </div>
      </main>
    )
  }

  return <Outlet />
}
