import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router'
import {
  Bell,
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  Network,
  UserCog,
  UsersRound,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLogoutMutation } from '@/features/auth/auth.mutation'
import { useAuthStore } from '@/features/auth/auth.store'
import { userRoleMeta, initials } from '@/lib/format'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  isActive: (pathname: string) => boolean
}

interface NavGroup {
  label: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    label: 'Ringkasan',
    items: [
      {
        to: '/admin',
        label: 'Dashboard',
        icon: LayoutDashboard,
        isActive: (pathname) => pathname === '/admin' || pathname === '/admin/',
      },
    ],
  },
  {
    label: 'Organisasi & Karyawan',
    items: [
      {
        to: '/admin/companies',
        label: 'Perusahaan & Cabang',
        icon: Building2,
        isActive: (pathname) => pathname.startsWith('/admin/companies'),
      },
      {
        to: '/admin/departments',
        label: 'Departemen & Jabatan',
        icon: Network,
        isActive: (pathname) =>
          pathname.startsWith('/admin/departments') || pathname.startsWith('/admin/positions'),
      },
      {
        to: '/admin/employees',
        label: 'Karyawan',
        icon: UsersRound,
        isActive: (pathname) => pathname.startsWith('/admin/employees'),
      },
    ],
  },
  {
    label: 'Sistem & Persetujuan',
    items: [
      {
        to: '/admin/users',
        label: 'Users',
        icon: UserCog,
        isActive: (pathname) => pathname.startsWith('/admin/users'),
      },
    ],
  },
]

function getPageTitle(pathname: string): string {
  if (pathname === '/admin' || pathname === '/admin/') return 'Dashboard'
  if (pathname.startsWith('/admin/companies')) return 'Perusahaan & Cabang'
  if (pathname.startsWith('/admin/departments')) return 'Departemen'
  if (pathname.startsWith('/admin/positions')) return 'Jabatan'
  if (pathname.startsWith('/admin/employees')) return 'Karyawan'
  if (pathname.startsWith('/admin/users')) return 'Pengguna'
  return 'Admin'
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation()

  return (
    <nav aria-label="Navigasi utama" className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
      {navGroups.map((group) => (
        <div key={group.label}>
          <p className="px-3 pb-1.5 text-[11px] font-medium text-muted-foreground">{group.label}</p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const Icon = item.icon
              const active = item.isActive(location.pathname)
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={
                      active
                        ? 'relative flex h-9 items-center gap-2.5 rounded-md bg-accent px-3 text-[13px] font-semibold text-primary before:absolute before:top-2 before:bottom-2 before:left-0 before:w-[3px] before:rounded-r-full before:bg-primary'
                        : 'flex h-9 items-center gap-2.5 rounded-md px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
                    }
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      to="/admin"
      onClick={onNavigate}
      className="flex h-14 shrink-0 flex-col justify-center border-b border-border px-5"
    >
      <span className="text-[17px] leading-tight font-bold tracking-tight text-foreground">HRIS</span>
      <span className="text-[11px] leading-tight text-muted-foreground">Admin Console</span>
    </Link>
  )
}

export function DashboardLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore((state) => state.user)
  const logoutMutation = useLogoutMutation()
  const [mobileOpenAt, setMobileOpenAt] = useState<string | null>(null)
  const [notifOpenAt, setNotifOpenAt] = useState<string | null>(null)

  const mobileOpen = mobileOpenAt === location.pathname
  const notifOpen = notifOpenAt === location.pathname

  useEffect(() => {
    if (!mobileOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileOpenAt(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSettled: () => navigate('/login', { replace: true }),
    })
  }

  const roleMeta = user ? userRoleMeta[user.role as keyof typeof userRoleMeta] : null
  const roleLabel = roleMeta?.label ?? user?.role ?? '-'

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-card lg:flex">
        <Brand />
        <SidebarNav onNavigate={() => setNotifOpenAt(null)} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup navigasi"
            className="absolute inset-0 bg-foreground/25"
            onClick={() => setMobileOpenAt(null)}
          />
          <aside
            id="mobile-sidebar"
            aria-label="Navigasi seluler"
            className="relative flex h-full w-60 flex-col border-r border-border bg-card shadow-xl"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
              <Link
                to="/admin"
                onClick={() => setMobileOpenAt(null)}
                className="flex flex-col"
              >
                <span className="text-[17px] leading-tight font-bold tracking-tight">HRIS</span>
                <span className="text-[11px] leading-tight text-muted-foreground">Admin Console</span>
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Tutup navigasi"
                onClick={() => setMobileOpenAt(null)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
            <SidebarNav onNavigate={() => setMobileOpenAt(null)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="fixed top-0 right-0 left-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card px-4 lg:left-60 lg:px-6">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              aria-label="Buka navigasi"
              aria-expanded={mobileOpen}
              aria-controls="mobile-sidebar"
              onClick={() => setMobileOpenAt(location.pathname)}
            >
              <Menu aria-hidden="true" />
            </Button>
            <span className="text-sm font-semibold text-foreground">
              {getPageTitle(location.pathname)}
            </span>
          </div>

          <div className="relative flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Notifikasi"
              aria-expanded={notifOpen}
              onClick={() =>
                setNotifOpenAt((previous) =>
                  previous === location.pathname ? null : location.pathname,
                )
              }
            >
              <Bell aria-hidden="true" />
            </Button>
            {notifOpen && (
              <div className="absolute top-10 right-0 z-40 w-72 rounded-card border border-border bg-card p-4 shadow-[0_10px_25px_rgba(15,23,42,0.12)]">
                <p className="text-sm font-semibold text-foreground">Notifikasi</p>
                <p className="mt-2 text-sm text-muted-foreground">Belum ada notifikasi.</p>
              </div>
            )}
            <div className="hidden h-8 w-px bg-border sm:block" aria-hidden="true" />
            <div className="hidden items-center gap-2.5 sm:flex">
              <span
                aria-hidden="true"
                className="flex size-8 items-center justify-center rounded-full bg-accent text-xs font-semibold text-primary"
              >
                {initials(user?.name ?? '')}
              </span>
              <div className="leading-tight">
                <p className="max-w-36 truncate text-[13px] font-semibold text-foreground">
                  {user?.name ?? '-'}
                </p>
                <p className="text-[11px] text-muted-foreground">{roleLabel}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Keluar"
              title="Keluar"
              disabled={logoutMutation.isPending}
              onClick={handleLogout}
            >
              <LogOut aria-hidden="true" />
            </Button>
          </div>
        </header>

        <main className="pt-14">
          <div className="mx-auto w-full max-w-[1440px] p-5 lg:p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
