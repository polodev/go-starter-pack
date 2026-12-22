import { RotateCcw, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { DetailList } from '@/components/admin/DetailList'
import { ConfirmAction } from '@/components/admin/ConfirmAction'
import { useCan } from '@/hooks/use-can'
import { Code, base, type FailedRow } from './queue-shared'

export default function QueueFailedShowPage({ job }: { job: FailedRow }) {
  const can = useCan()
  return (
    <>
      <PageHeader
        actions={can('queue.manage') && (
          <>
            <ConfirmAction href={`${base}/failed/${job.id}/retry`} label="Retry" icon={<RotateCcw />} destructive={false} size="default"
              variant="outline" testid="retry-button" title="Retry this job?" description="The job goes back on its queue." />
            <ConfirmAction href={`${base}/failed/${job.id}/delete`} label="Delete" icon={<Trash2 />} size="default"
              testid="delete-button" title="Delete this failed job?" description="It is removed for good and never runs again." />
          </>
        )}
      />
      <DetailList
        rows={[
          { label: 'Job', value: job.job, testid: 'show-job' },
          { label: 'Queue / connection', value: `${job.queue} / ${job.connection}` },
          { label: 'Failed at', value: job.failed_at },
          { label: 'UUID', value: <span className="font-mono text-xs">{job.uuid}</span> },
        ]}
      />
      <section className="mt-6"><h2 className="mb-2 font-semibold">Error</h2><Code text={job.exception ?? ''} testid="failed-error" danger /></section>
      <section className="mt-6"><h2 className="mb-2 font-semibold">Arguments</h2><Code text={job.arguments ?? ''} testid="arguments" /></section>
    </>
  )
}
