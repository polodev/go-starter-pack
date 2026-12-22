import { Eraser, TimerOff } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { FilterBar } from '@/components/admin/FilterBar'
import { FloatingInput, FloatingSelect } from '@/components/admin/FloatingField'
import { ListFooter } from '@/components/admin/ListFooter'
import { ConfirmAction } from '@/components/admin/ConfirmAction'
import { useCan } from '@/hooks/use-can'
import type { Pagination } from '@/types/admin'
import { QueueTabs, RunsTable, base, type RunRow } from './queue-shared'

type Props = { tab: string; runs: RunRow[]; filters: { status: string; q: string }; statuses: string[]; retention_days: number; pagination: Pagination }

export default function QueueHistoryPage({ tab, runs, filters, statuses, retention_days, pagination }: Props) {
  const can = useCan()
  return (
    <>
      <PageHeader
        actions={can('queue.manage') && (
          <>
            <ConfirmAction href={`${base}/jobs/mark-stale`} label="Mark unfinished runs as stale" icon={<TimerOff />} destructive={false}
              variant="outline" size="default" testid="mark-stale-button" title="Mark unfinished runs as stale?"
              description="Runs that started long ago and never finished are marked stale (their worker stopped)." />
            <ConfirmAction href={`${base}/jobs/purge`} label={`Remove runs older than ${retention_days} days`} icon={<Eraser />}
              variant="outline" size="default" testid="purge-button" title="Remove old runs?"
              description={`Runs older than ${retention_days} days are deleted from the history for good.`} />
          </>
        )}
      />
      <QueueTabs tab={tab} />
      <FilterBar initial={filters}>
        {(values, setValue) => (
          <>
            <FloatingSelect label="Status" value={values.status} onChange={(e) => setValue('status', e.target.value)} className="w-full sm:w-40">
              <option value="">All statuses</option>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </FloatingSelect>
            <FloatingInput label="Job name" value={values.q} onChange={(e) => setValue('q', e.target.value)} className="w-full sm:w-64" />
          </>
        )}
      </FilterBar>
      <RunsTable runs={runs} />
      <ListFooter pagination={pagination} noun="run(s)" />
    </>
  )
}
