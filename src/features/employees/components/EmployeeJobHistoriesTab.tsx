import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorBanner, LoadingState } from '@/components/shared/ErrorBanner'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { getApiErrorMessage } from '@/api/client'
import { formatLongDate, jobChangeMeta } from '@/lib/format'
import { useEmployeeJobHistoriesQuery } from '../employees.query'
import { JobHistoryFormModal } from './JobHistoryFormModal'
import type { EmployeeJobHistory } from '../employees.types'

interface EmployeeJobHistoriesTabProps {
  employeeId: string
}

export function EmployeeJobHistoriesTab({ employeeId }: EmployeeJobHistoriesTabProps) {
  const historiesQuery = useEmployeeJobHistoriesQuery(employeeId)
  const [formState, setFormState] = useState<{ history: EmployeeJobHistory | null } | null>(null)

  const histories = historiesQuery.data?.data ?? []

  return (
    <>
      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border py-4">
          <div>
            <CardTitle>Riwayat Jabatan</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Perubahan jabatan, penempatan, dan atasan langsung.
            </p>
          </div>
          <Button type="button" size="sm" onClick={() => setFormState({ history: null })}>
            + Catat Perubahan
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {historiesQuery.isLoading ? (
            <LoadingState label="Memuat riwayat jabatan..." />
          ) : historiesQuery.isError ? (
            <div className="p-4">
              <ErrorBanner
                message={getApiErrorMessage(
                  historiesQuery.error,
                  'Gagal memuat riwayat jabatan.',
                )}
                onRetry={() => void historiesQuery.refetch()}
              />
            </div>
          ) : histories.length === 0 ? (
            <EmptyState
              title="Belum ada riwayat jabatan"
              description="Catat perubahan jabatan atau penempatan pertama untuk karyawan ini."
            />
          ) : (
            <ol className="flex flex-col p-5">
              {histories.map((history, index) => {
                const meta = jobChangeMeta[history.change_type]
                const placement = [history.position?.name, history.department?.name, history.branch?.name]
                  .filter(Boolean)
                  .join(' · ')
                return (
                  <li key={history.id} className="relative pb-6 pl-6 last:pb-0">
                    {index < histories.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute top-3 bottom-0 left-[5px] w-px bg-border"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 left-0 size-[11px] rounded-full border-2 border-card bg-primary ring-1 ring-primary/30"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge tone={meta.tone} dot={false}>
                        {meta.label}
                      </StatusBadge>
                      <span className="text-sm font-medium text-foreground">
                        {formatLongDate(history.effective_date)}
                      </span>
                      <Button
                        type="button"
                        variant="secondary"
                        size="xs"
                        aria-label={`Koreksi riwayat ${meta.label} ${formatLongDate(history.effective_date)}`}
                        onClick={() => setFormState({ history })}
                      >
                        <Pencil aria-hidden="true" />
                        Koreksi
                      </Button>
                    </div>
                    <p className="mt-2 text-sm text-foreground">
                      {placement || 'Tidak ada perubahan penempatan.'}
                    </p>
                    {history.manager && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Atasan: {history.manager.full_name} ({history.manager.employee_number})
                      </p>
                    )}
                    {history.notes && (
                      <p className="mt-1 text-sm text-muted-foreground">{history.notes}</p>
                    )}
                  </li>
                )
              })}
            </ol>
          )}
        </CardContent>
      </Card>

      {formState && (
        <JobHistoryFormModal
          key={formState.history?.id ?? 'new'}
          employeeId={employeeId}
          history={formState.history}
          onClose={() => setFormState(null)}
        />
      )}
    </>
  )
}
