import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'

type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

interface StatusBadgeProps {
  tone: StatusTone
  children: ReactNode
  dot?: boolean
}

export function StatusBadge({ tone, children, dot = true }: StatusBadgeProps) {
  return (
    <Badge variant={tone}>
      {dot && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
      {children}
    </Badge>
  )
}
