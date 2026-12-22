import { Link } from '@inertiajs/react'
import { RotateCcw, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { FilterBar } from '@/components/admin/FilterBar'
import { FloatingInput } from '@/components/admin/FloatingField'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { ListFooter } from '@/components/admin/ListFooter'
import { ConfirmAction } from '@/components/admin/ConfirmAction'
import { useCan } from '@/hooks/use-can'
import type { Pagination } from '@/types/admin'
import { QueueTabs, base, type FailedRow } from './queue-shared'

export default function QueueFailedPage({ tab, rows, queue, pagination }: { tab: string; rows: FailedRow[]; queue: string; pagination: Pagination }) {
  const can = useCan()
  return (
    <>
      <PageHeader
        actions={can('queue.manage') && pagination.total > 0 && (
          <>
            <ConfirmAction href={`${base}/failed/retry-all`} label="Retry all" icon={<RotateCcw />} destructive={false} size="default"
              variant="outline" testid="retry-all-button" title="Retry every failed job?" description="Each failed job goes back on its queue." />
            <ConfirmAction href={`${base}/failed/flush`} label="Delete all failed jobs" icon={<Trash2 />} size="default"
              testid="flush-button" title="Delete every failed job?" description="All failed jobs are removed for good; none of them runs again." />
          </>
        )}
      />
      <QueueTabs tab={tab} />
      <FilterBar initial={{ queue }}>
        {(values, setValue) => <FloatingInput label="Queue" value={values.queue} onChange={(e) => setValue('queue', e.target.value)} className="w-full sm:w-48" />}
      </FilterBar>
      <SimpleTable
        rows={rows}
        rowKey={(row) => row.id}
        rowTestid="failed-row"
        empty="No failed jobs."
        columns={[
          { header: 'ID', className: 'w-16', cell: (row) => <Link href={`${base}/failed/${row.id}`} className="font-medium text-primary hover:underline" data-testid="id-link">{row.id}</Link> },
          { header: 'Job', cell: (row) => row.job },
          { header: 'Queue', cell: (row) => row.queue },
          { header: 'Failed at', cell: (row) => <span className="text-muted-foreground">{row.failed_at}</span> },
          { header: 'Error', className: 'max-w-96 truncate text-destructive', cell: (row) => row.error },
        ]}
      />
      <ListFooter pagination={pagination} noun="failed job(s)" />
    </>
  )
}
