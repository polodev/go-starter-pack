import { Link } from '@inertiajs/react'
import { Eraser } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { FilterBar } from '@/components/admin/FilterBar'
import { FloatingInput, FloatingSelect } from '@/components/admin/FloatingField'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { ListFooter } from '@/components/admin/ListFooter'
import { ConfirmAction } from '@/components/admin/ConfirmAction'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { useCan } from '@/hooks/use-can'
import type { Pagination } from '@/types/admin'

export type EntryRow = {
  id: number; created_at: string; log_name: string; event: string; description: string
  subject_type: string; subject_id: string; causer_id: string
}

type Props = {
  entries: EntryRow[]
  filters: { log: string; event: string; causer: string; q: string }
  log_names: string[]
  pagination: Pagination
  retention_days: number
}

// GET /admin/activity-logs: who changed what, newest first, 50 a page.
export default function ActivityLogsIndexPage({ entries, filters, log_names, pagination, retention_days }: Props) {
  const can = useCan()
  return (
    <>
      <PageHeader
        description="Every change people make, newest first."
        actions={can('activity_logs.manage') && (
          <ConfirmAction
            href="/admin/activity-logs/clean" label="Remove old entries" icon={<Eraser />} variant="outline" size="default"
            testid="clean-button" title="Remove old entries?"
            description={`Entries older than ${retention_days} days are deleted for good.`}
          />
        )}
      />
      <FilterBar initial={filters}>
        {(values, setValue) => (
          <>
            <FloatingSelect label="Log" value={values.log} onChange={(e) => setValue('log', e.target.value)} className="w-full sm:w-44">
              <option value="">All logs</option>
              {log_names.map((name) => <option key={name} value={name}>{name}</option>)}
            </FloatingSelect>
            <FloatingInput label="Event" value={values.event} onChange={(e) => setValue('event', e.target.value)} className="w-full sm:w-36" />
            <FloatingInput label="Causer ID" inputMode="numeric" value={values.causer} onChange={(e) => setValue('causer', e.target.value)} className="w-full sm:w-28" />
            <FloatingInput label="Description" value={values.q} onChange={(e) => setValue('q', e.target.value)} className="w-full sm:w-64" />
          </>
        )}
      </FilterBar>
      <SimpleTable
        rows={entries}
        rowKey={(entry) => entry.id}
        rowTestid="activity-row"
        empty="No entries."
        columns={[
          { header: 'ID', className: 'w-16', cell: (entry) => <Link href={`/admin/activity-logs/${entry.id}`} className="font-medium text-primary hover:underline" data-testid="id-link">{entry.id}</Link> },
          { header: 'When', cell: (entry) => <span className="text-muted-foreground">{entry.created_at}</span> },
          { header: 'Log', cell: (entry) => entry.log_name && <StatusBadge text={entry.log_name} tone="muted" /> },
          { header: 'Event', cell: (entry) => entry.event },
          { header: 'Description', className: 'whitespace-normal', cell: (entry) => entry.description },
          { header: 'Subject', cell: (entry) => <>{entry.subject_type}{entry.subject_id && ` #${entry.subject_id}`}</> },
          { header: 'Causer', cell: (entry) => entry.causer_id && <Link href={`/admin/users/${entry.causer_id}`} className="text-primary hover:underline">user #{entry.causer_id}</Link> },
        ]}
      />
      <ListFooter pagination={pagination} noun="entr(y/ies)" />
    </>
  )
}
