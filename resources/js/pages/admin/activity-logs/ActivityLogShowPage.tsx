import { Link } from '@inertiajs/react'
import { Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { DetailList } from '@/components/admin/DetailList'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { ConfirmAction } from '@/components/admin/ConfirmAction'
import { useCan } from '@/hooks/use-can'
import type { EntryRow } from './ActivityLogsIndexPage'

type Change = { field: string; old: string; new: string }

export default function ActivityLogShowPage({ entry, changes, properties }: { entry: EntryRow; changes: Change[]; properties: string }) {
  const can = useCan()
  return (
    <>
      <PageHeader
        actions={can('activity_logs.manage') && (
          <ConfirmAction href={`/admin/activity-logs/${entry.id}/delete`} label="Delete entry" icon={<Trash2 />} size="default"
            testid="delete-button" title="Delete this entry?" description="The entry is removed from the activity log for good." />
        )}
      />
      <DetailList
        rows={[
          { label: 'When', value: entry.created_at },
          { label: 'Description', value: entry.description, testid: 'show-description' },
          { label: 'Log / event', value: `${entry.log_name || '—'} / ${entry.event || '—'}` },
          { label: 'Subject', value: entry.subject_type ? `${entry.subject_type}${entry.subject_id ? ` #${entry.subject_id}` : ''}` : '—' },
          { label: 'Causer', value: entry.causer_id ? <Link href={`/admin/users/${entry.causer_id}`} className="text-primary hover:underline">user #{entry.causer_id}</Link> : '—' },
        ]}
      />
      {changes.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 font-semibold">Changes</h2>
          <SimpleTable
            testid="changes"
            rows={changes}
            rowKey={(change) => change.field}
            empty=""
            columns={[
              { header: 'Field', cell: (change) => <span className="font-medium">{change.field}</span> },
              { header: 'Before', className: 'whitespace-normal', cell: (change) => <span className="text-destructive">{change.old}</span> },
              { header: 'After', className: 'whitespace-normal', cell: (change) => <span className="text-success">{change.new}</span> },
            ]}
          />
        </section>
      )}
      {properties && (
        <section className="mt-6">
          <h2 className="mb-2 font-semibold">Properties</h2>
          <pre className="overflow-x-auto rounded-xl border bg-muted p-4 font-mono text-xs" data-testid="properties">{properties}</pre>
        </section>
      )}
    </>
  )
}
