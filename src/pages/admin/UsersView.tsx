import { useState } from 'react'
import { KeyRound, Pencil, Search } from 'lucide-react'
import { createColumnHelper, useTable } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PageHeader } from '@/components/shared/PageHeader'
import { DataTable } from '@/components/shared/DataTable'
import { createServerListTableFeatures } from '@/lib/table'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorBanner, LoadingState } from '@/components/shared/ErrorBanner'
import { PaginationBar } from '@/components/shared/PaginationBar'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { getApiErrorMessage } from '@/api/client'
import { initials, userRoleMeta } from '@/lib/format'
import { useUsersQuery } from '@/features/users/users.query'
import { UserFormModal } from '@/features/users/components/UserFormModal'
import { ResetPasswordModal } from '@/features/users/components/ResetPasswordModal'
import type { AppUser, UserListParams, UserRole } from '@/features/users/users.types'

interface UsersTableMeta {
  onEdit: (user: AppUser) => void
  onResetPassword: (user: AppUser) => void
}

const EMPTY_USERS: AppUser[] = []
const userFeatures = createServerListTableFeatures<UsersTableMeta>()
const userHelper = createColumnHelper<typeof userFeatures, AppUser>()
const userColumns = userHelper.columns([
  userHelper.accessor('name', {
    header: 'Pengguna',
    cell: ({ row }) => (
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-primary"
        >
          {initials(row.original.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{row.original.name}</p>
          <p className="truncate text-xs text-muted-foreground">{row.original.email}</p>
        </div>
      </div>
    ),
  }),
  userHelper.accessor('role', {
    header: 'Role',
    cell: ({ row }) => {
      const roleMeta = userRoleMeta[row.original.role]
      return (
        <StatusBadge tone={roleMeta.tone} dot={false}>
          {roleMeta.label}
        </StatusBadge>
      )
    },
  }),
  userHelper.display({
    id: 'employee',
    header: 'Karyawan Terhubung',
    cell: ({ row }) =>
      row.original.employee ? (
        <div>
          <p className="font-medium text-foreground">{row.original.employee.full_name}</p>
          <p className="text-xs text-muted-foreground">
            {row.original.employee.employee_number}
          </p>
        </div>
      ) : (
        <span className="text-muted-foreground">Akun sistem</span>
      ),
  }),
  userHelper.accessor('is_active', {
    header: 'Status',
    cell: ({ row }) => (
      <StatusBadge tone={row.original.is_active ? 'success' : 'neutral'}>
        {row.original.is_active ? 'Aktif' : 'Nonaktif'}
      </StatusBadge>
    ),
  }),
  userHelper.display({
    id: 'actions',
    header: () => <span className="block text-right">Aksi</span>,
    cell: ({ row, table }) => (
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          aria-label={`Ubah pengguna ${row.original.name}`}
          onClick={() => table.options.meta?.onEdit(row.original)}
        >
          <Pencil aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          aria-label={`Reset kata sandi ${row.original.name}`}
          onClick={() => table.options.meta?.onResetPassword(row.original)}
        >
          <KeyRound aria-hidden="true" />
        </Button>
      </div>
    ),
  }),
])

export function UsersView() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'true' | 'false'>('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AppUser | null>(null)
  const [resetTarget, setResetTarget] = useState<AppUser | null>(null)

  const params: UserListParams = {
    page,
    per_page: 10,
    search: search.trim() || undefined,
    role: roleFilter === 'all' ? undefined : roleFilter,
    is_active: statusFilter === 'all' ? undefined : statusFilter,
  }
  const usersQuery = useUsersQuery(params)

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(user: AppUser) {
    setEditing(user)
    setFormOpen(true)
  }

  const users = usersQuery.data?.data ?? EMPTY_USERS
  const meta = usersQuery.data?.meta
  const hasFilter =
    Boolean(search.trim()) || roleFilter !== 'all' || statusFilter !== 'all'

  const table = useTable({
    features: userFeatures,
    columns: userColumns,
    data: users,
    meta: {
      onEdit: openEdit,
      onResetPassword: (user) => {
        setResetTarget(user)
      },
    },
  })

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin' },
          { label: 'Sistem' },
          { label: 'Pengguna' },
        ]}
        title="Pengguna"
        action={
          <Button type="button" onClick={openCreate}>
            + Tambah Pengguna
          </Button>
        }
      />

      <Card className="gap-0 overflow-hidden py-0">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Cari nama atau email"
              aria-label="Cari pengguna"
              className="pl-9"
            />
          </div>
          <Select
            value={roleFilter}
            onValueChange={(value) => {
              setRoleFilter(value as 'all' | UserRole)
              setPage(1)
            }}
          >
            <SelectTrigger aria-label="Filter role" className="w-full sm:w-44">
              <SelectValue placeholder="Semua Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Role</SelectItem>
              <SelectItem value="super_admin">Super Admin</SelectItem>
              <SelectItem value="hr_admin">HR Admin</SelectItem>
              <SelectItem value="employee">Employee</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value as 'all' | 'true' | 'false')
              setPage(1)
            }}
          >
            <SelectTrigger aria-label="Filter status pengguna" className="w-full sm:w-40">
              <SelectValue placeholder="Semua Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="true">Aktif</SelectItem>
              <SelectItem value="false">Nonaktif</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {usersQuery.isLoading ? (
          <LoadingState label="Memuat pengguna..." />
        ) : usersQuery.isError ? (
          <div className="p-4">
            <ErrorBanner
              message={getApiErrorMessage(usersQuery.error, 'Gagal memuat data pengguna.')}
              onRetry={() => void usersQuery.refetch()}
            />
          </div>
        ) : (
          <>
            <DataTable
              table={table}
              empty={
                <EmptyState
                  title={hasFilter ? 'Pengguna tidak ditemukan' : 'Belum ada pengguna'}
                  description={
                    hasFilter
                      ? 'Ubah kata kunci atau filter untuk melihat pengguna lain.'
                      : 'Tambahkan pengguna pertama untuk mulai mengelola akses aplikasi.'
                  }
                />
              }
            />
            {meta && (
              <div className="border-t border-border">
                <PaginationBar
                  page={meta.current_page}
                  lastPage={meta.last_page}
                  total={meta.total}
                  from={meta.from}
                  to={meta.to}
                  onPageChange={setPage}
                  itemLabel="pengguna"
                />
              </div>
            )}
          </>
        )}
      </Card>

      {formOpen && (
        <UserFormModal
          key={editing?.id ?? 'new'}
          user={editing}
          onClose={() => setFormOpen(false)}
        />
      )}

      {resetTarget && (
        <ResetPasswordModal
          key={resetTarget.id}
          user={resetTarget}
          onClose={() => setResetTarget(null)}
        />
      )}
    </>
  )
}
