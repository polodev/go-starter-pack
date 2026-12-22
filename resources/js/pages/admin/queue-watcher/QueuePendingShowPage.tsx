import { Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { DetailList } from '@/components/admin/DetailList'
import { ConfirmAction } from '@/components/admin/ConfirmAction'
import { useCan } from '@/hooks/use-can'
import { Code, base, type PendingRow } from './queue-shared'

export default function QueuePendingShowPage({ job }: { job: PendingRow }) {
  const can = useCan()
  return (
    <>
      <PageHeader
        actions={can('queue.manage') && job.state !== 'running' && (
          <ConfirmAction href={`${base}/pending/${job.id}/delete`} label="Delete job" icon={<Trash2 />} size="default"
            testid="delete-button" title="Delete this job?" description="The job leaves the queue and never runs." />
        )}
      />
      <DetailList
        rows={[
          { label: 'Job', value: job.job, testid: 'show-job' },
          { label: 'Queue', value: job.queue },
          { label: 'State', value: job.state, testid: 'show-state' },
          { label: 'Attempts', value: job.attempts },
          { label: 'Available at', value: job.available_at },
          { label: 'Queued at', value: job.queued_at },
          { label: 'UUID', value: <span className="font-mono text-xs">{job.uuid}</span> },
          ...(job.chain_length ? [{ label: 'Chained jobs after it', value: job.chain_length }] : []),
        ]}
      />
      <section className="mt-6">
        <h2 className="mb-2 font-semibold">Arguments</h2>
        <Code text={job.arguments} testid="arguments" />
      </section>
    </>
  )
}
