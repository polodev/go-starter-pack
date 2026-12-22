import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'

// A read-only "label: value" card for show pages.
export function DetailList({ rows }: { rows: { label: string; value: ReactNode; testid?: string }[] }) {
  return (
    <Card className="gap-0 py-0">
      <dl className="divide-y">
        {rows.map((row) => (
          <div key={row.label} className="grid gap-1 px-5 py-3 text-sm sm:grid-cols-3 sm:gap-4">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="break-words sm:col-span-2" data-testid={row.testid}>{row.value ?? '—'}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
