import { Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { DetailList } from '@/components/admin/DetailList'
import { ConfirmAction } from '@/components/admin/ConfirmAction'
import { useCan } from '@/hooks/use-can'
import { Code, RunStatus, base, type RunRow } from './queue-shared'

export default function QueueRunShowPage({ run }: { run: RunRow }) {
  const can = useCan()
  return (
    <>
      <PageHeader
        actions={can('queue.manage') && (
          <ConfirmAction href={`${base}/jobs/${run.id}/delete`} label="Delete from history" icon={<Trash2 />} size="default"
            testid="delete-button" title="Delete this run?" description="The run is removed from the job history." />
        )}
      />
      <DetailList
        rows={[
          { label: 'Job', value: run.job_class, testid: 'show-job' },
          { label: 'Status', value: <RunStatus status={run.status} /> },
          { label: 'Connection', value: run.connection },
          { label: 'Started', value: run.started_at },
          { label: 'Finished', value: run.finished_at },
          { label: 'Took', value: run.duration },
          { label: 'Run id', value: <span className="font-mono text-xs">{run.job_id}</span> },
        ]}
      />
      {run.error && (
        <section className="mt-6">
          <h2 className="mb-2 font-semibold">Error</h2>
          <Code text={run.error} testid="run-error" danger />
        </section>
      )}
    </>
  )
}
