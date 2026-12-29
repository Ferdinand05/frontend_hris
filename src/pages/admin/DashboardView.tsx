import {
  CalendarCheck,
  CalendarClock,
  ClipboardCheck,
  UsersRound,
  Wallet,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PageHeader } from '@/components/shared/PageHeader'
import { EmptyState } from '@/components/shared/EmptyState'
import { StatusBadge } from '@/components/shared/StatusBadge'

interface KpiCard {
  label: string
  icon: LucideIcon
  iconClass: string
}

const kpiCards: KpiCard[] = [
  {
    label: 'Karyawan Aktif',
    icon: UsersRound,
    iconClass: 'bg-success-soft text-success',
  },
  {
    label: 'Hadir Hari Ini',
    icon: CalendarCheck,
    iconClass: 'bg-success-soft text-success',
  },
  {
    label: 'Menunggu Persetujuan',
    icon: ClipboardCheck,
    iconClass: 'bg-warning-soft text-warning',
  },
  {
    label: 'Periode Payroll',
    icon: Wallet,
    iconClass: 'bg-info-soft text-info',
  },
]

export function DashboardView() {
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'Dashboard' },
          { label: 'Ringkasan' },
        ]}
        title="Dashboard"
        hideTitle
      />

      <section aria-label="Ringkasan utama" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.label} className="gap-3 py-4">
              <CardContent className="px-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-medium text-label">{item.label}</p>
                  <span
                    aria-hidden="true"
                    className={`flex size-8 items-center justify-center rounded-md ${item.iconClass}`}
                  >
                    <Icon className="size-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl leading-none font-semibold text-foreground">—</p>
                <p className="mt-2 text-xs text-muted-foreground">Belum tersedia</p>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan Kehadiran</CardTitle>
            <p className="text-xs text-muted-foreground">
              Data absensi harian belum tersedia di backend.
            </p>
          </CardHeader>
          <CardContent>
            <EmptyState
              title="Belum ada data kehadiran"
              description="Widget ini akan menampilkan status absensi setelah modul Absensi Harian tersedia."
              className="py-8"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ringkasan Pengajuan</CardTitle>
            <p className="text-xs text-muted-foreground">
              Data pengajuan belum tersedia di backend.
            </p>
          </CardHeader>
          <CardContent>
            <EmptyState
              title="Belum ada data pengajuan"
              description="Widget ini akan menampilkan cuti, lembur, koreksi absensi, dan perubahan data setelah modulnya tersedia."
              className="py-8"
            />
          </CardContent>
        </Card>
      </section>

      <Card className="mt-4 gap-0 overflow-hidden py-0">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border py-4">
          <div>
            <CardTitle>Menunggu Persetujuan</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Daftar pengajuan yang menunggu tindakan.
            </p>
          </div>
          <StatusBadge tone="neutral" dot={false}>
            Belum tersedia
          </StatusBadge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Karyawan</TableHead>
                  <TableHead>Detail</TableHead>
                  <TableHead>Diajukan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
            </Table>
          </div>
          <EmptyState
            title="Belum ada pengajuan"
            description="Modul cuti, lembur, koreksi absensi, dan perubahan data karyawan belum tersedia."
          />
        </CardContent>
      </Card>

      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <CalendarClock aria-hidden="true" className="size-3.5" />
        Angka ringkasan ditampilkan setelah endpoint terkait tersedia.
      </p>
    </>
  )
}
