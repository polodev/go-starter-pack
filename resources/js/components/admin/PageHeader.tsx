import type { ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import type { SharedProps } from '@/types/admin'

// The page title (from the server's shell.title) with optional actions on the right and a line of description.
export function PageHeader({ actions, description }: { actions?: ReactNode; description?: ReactNode }) {
  const { shell } = usePage<SharedProps>().props
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight" data-testid="page-title">{shell.title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
