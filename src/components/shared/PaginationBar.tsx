import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PaginationBarProps {
  page: number
  lastPage: number
  total: number
  from: number | null
  to: number | null
  onPageChange: (page: number) => void
  itemLabel?: string
}

function getPages(page: number, lastPage: number): Array<number | 'ellipsis'> {
  if (lastPage <= 6) {
    return Array.from({ length: lastPage }, (_, index) => index + 1)
  }
  const pages: Array<number | 'ellipsis'> = [1]
  if (page > 3) pages.push('ellipsis')
  for (let current = Math.max(2, page - 1); current <= Math.min(lastPage - 1, page + 1); current += 1) {
    pages.push(current)
  }
  if (page < lastPage - 2) pages.push('ellipsis')
  pages.push(lastPage)
  return pages
}

export function PaginationBar({
  page,
  lastPage,
  total,
  from,
  to,
  onPageChange,
  itemLabel = 'data',
}: PaginationBarProps) {
  if (total === 0) return null

  const pages = getPages(page, lastPage)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <p className="text-xs text-muted-foreground">
        Menampilkan {from ?? 0}-{to ?? 0} dari {total} {itemLabel}
      </p>
      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          aria-label="Halaman sebelumnya"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        {pages.map((item, index) =>
          item === 'ellipsis' ? (
            <span key={`ellipsis-${index}`} className="px-1 text-xs text-muted-foreground">
              ...
            </span>
          ) : (
            <Button
              key={item}
              type="button"
              variant={item === page ? 'default' : 'secondary'}
              size="icon-sm"
              aria-label={`Halaman ${item}`}
              aria-current={item === page ? 'page' : undefined}
              onClick={() => onPageChange(item)}
            >
              {item}
            </Button>
          ),
        )}
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          aria-label="Halaman berikutnya"
          disabled={page >= lastPage}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
