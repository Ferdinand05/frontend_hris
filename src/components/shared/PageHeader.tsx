import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'

interface Crumb {
  label: string
  to?: string
}

interface PageHeaderProps {
  breadcrumbs: Crumb[]
  title: string
  action?: ReactNode
  hideTitle?: boolean
}

export function PageHeader({
  breadcrumbs,
  title,
  action,
  hideTitle = false,
}: PageHeaderProps) {
  const today = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  return (
    <div className="mb-5">
      <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground">
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5">
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1
            return (
              <span key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                {index > 0 && (
                  <ChevronRight aria-hidden="true" className="size-3.5 text-muted-foreground/70" />
                )}
                {crumb.to && !isLast ? (
                  <Link to={crumb.to} className="hover:text-foreground">
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className={isLast ? 'truncate text-foreground' : undefined}
                    aria-current={isLast ? 'page' : undefined}
                  >
                    {crumb.label}
                  </span>
                )}
              </span>
            )
          })}
        </nav>
        <span className="hidden shrink-0 sm:block">{today}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className={hideTitle ? 'sr-only' : 'text-2xl leading-tight font-semibold text-foreground'}>
          {title}
        </h1>
        {action}
      </div>
    </div>
  )
}
