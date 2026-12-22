import { Link } from '@inertiajs/react'
import { TabLinks } from '@/components/admin/TabLinks'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { StatusBadge, type Tone } from '@/components/admin/StatusBadge'

export const base = '/admin/queue-watcher'

export type RunRow = {
  id: number; job_class: string; status: string; connection: string; started_at: string; finished_at: string
  duration: string; error: string; job_id: string
}
export type PendingRow = {
  id: number; job: string; queue: string; state: string; attempts: number; available_at: string; queued_at: string
  uuid: string; chain_length: number; arguments: string
}
export type FailedRow = {
  id: number; job: string; queue: string; connection: string; failed_at: string; error: string; uuid: string
  exception?: string; arguments?: string
}

export function QueueTabs({ tab }: { tab: string }) {
  return (
    <TabLinks
      testid="queue-tabs"
      active={tab}
      tabs={[
        { key: 'overview', label: 'Overview', href: base },
        { key: 'jobs', label: 'Job history', href: `${base}/jobs` },
        { key: 'pending', label: 'Pending jobs', href: `${base}/pending` },
        { key: 'failed', label: 'Failed jobs', href: `${base}/failed` },
      ]}
    />
  )
}

const tones: Record<string, Tone> = { finished: 'success', failed: 'danger', running: 'info' }

export function RunStatus({ status }: { status: string }) {
  return <StatusBadge text={status} tone={tones[status] ?? 'warning'} testid="run-status" />
}

export function Code({ text, testid, danger }: { text: string; testid: string; danger?: boolean }) {
  return (
    <pre className={`overflow-x-auto rounded-xl border p-4 font-mono text-xs whitespace-pre-wrap ${danger ? 'border-destructive/30 bg-destructive/5 text-destructive' : 'bg-muted'}`} data-testid={testid}>
      {text}
    </pre>
  )
}

export function RunsTable({ runs }: { runs: RunRow[] }) {
  return (
    <SimpleTable
      rows={runs}
      rowKey={(run) => run.id}
      rowTestid="run-row"
      empty="No runs recorded yet."
      columns={[
        { header: 'ID', className: 'w-16', cell: (run) => <Link href={`${base}/jobs/${run.id}`} className="font-medium text-primary hover:underline" data-testid="id-link">{run.id}</Link> },
        { header: 'Job', cell: (run) => run.job_class },
        { header: 'Status', cell: (run) => <RunStatus status={run.status} /> },
        { header: 'Started', cell: (run) => <span className="text-muted-foreground">{run.started_at}</span> },
        { header: 'Took', className: 'tabular-nums', cell: (run) => run.duration },
        { header: 'Error', className: 'max-w-80 truncate text-destructive', cell: (run) => run.error },
      ]}
    />
  )
}
