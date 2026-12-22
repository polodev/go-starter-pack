import { Link } from '@inertiajs/react'
import { PageHeader } from '@/components/admin/PageHeader'
import { FilterBar } from '@/components/admin/FilterBar'
import { FloatingInput } from '@/components/admin/FloatingField'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { ListFooter } from '@/components/admin/ListFooter'
import { StatusBadge } from '@/components/admin/StatusBadge'
import type { Pagination } from '@/types/admin'
import { QueueTabs, base, type PendingRow } from './queue-shared'

export default function QueuePendingPage({ tab, rows, queue, pagination }: { tab: string; rows: PendingRow[]; queue: string; pagination: Pagination }) {
  return (
    <>
      <PageHeader description="Jobs still in the queue: waiting, delayed or being run now." />
      <QueueTabs tab={tab} />
      <FilterBar initial={{ queue }}>
        {(values, setValue) => <FloatingInput label="Queue" value={values.queue} onChange={(e) => setValue('queue', e.target.value)} className="w-full sm:w-48" />}
      </FilterBar>
      <SimpleTable
        rows={rows}
        rowKey={(row) => row.id}
        rowTestid="pending-row"
        empty="Nothing is waiting."
        columns={[
          { header: 'ID', className: 'w-16', cell: (row) => <Link href={`${base}/pending/${row.id}`} className="font-medium text-primary hover:underline" data-testid="id-link">{row.id}</Link> },
          { header: 'Job', cell: (row) => row.job },
          { header: 'Queue', cell: (row) => row.queue },
          { header: 'State', cell: (row) => <StatusBadge text={row.state} tone={row.state === 'running' ? 'info' : row.state === 'delayed' ? 'warning' : 'muted'} /> },
          { header: 'Attempts', className: 'text-right tabular-nums', cell: (row) => row.attempts },
          { header: 'Available at', cell: (row) => <span className="text-muted-foreground">{row.available_at}</span> },
          { header: 'Queued at', cell: (row) => <span className="text-muted-foreground">{row.queued_at}</span> },
        ]}
      />
      <ListFooter pagination={pagination} noun="job(s)" />
    </>
  )
}
