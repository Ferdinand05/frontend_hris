import { Button } from '@/components/ui/button'

interface ErrorBannerProps {
  message: string
  onRetry?: () => void
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger"
    >
      <span>{message}</span>
      {onRetry && (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Coba lagi
        </Button>
      )}
    </div>
  )
}

export function LoadingState({ label = 'Memuat data...' }: { label?: string }) {
  return (
    <p role="status" className="px-3 py-10 text-center text-sm text-muted-foreground">
      {label}
    </p>
  )
}
