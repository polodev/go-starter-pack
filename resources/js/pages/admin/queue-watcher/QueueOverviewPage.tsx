import { Link } from '@inertiajs/react'
import { Card, CardContent } from '@/components/ui/card'
import { PageHeader } from '@/components/admin/PageHeader'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { cn } from '@/lib/utils'
import { QueueTabs, RunsTable, base, type RunRow } from './queue-shared'

type Props = {
  tab: string
  counts: { waiting: number; delayed: number; running: number; failed: number }
  history: Record<string, number>
  statuses: string[]
  queues: { queue: string; total: number }[]
  recent: RunRow[]
  connection: string
}

// GET /admin/queue-watcher: what is waiting, running and failing, and the newest runs.
export default function QueueOverviewPage({ tab, counts, history, statuses, queues, recent, connection }: Props) {
  const cards = [
    { label: 'Waiting', value: counts.waiting, href: `${base}/pending`, testid: 'count-waiting' },
    { label: 'Delayed', value: counts.delayed, href: `${base}/pending`, testid: 'count-delayed' },
    { label: 'Running', value: counts.running, href: `${base}/pending`, testid: 'count-running' },
    { label: 'Failed', value: counts.failed, href: `${base}/failed`, testid: 'count-failed', danger: counts.failed > 0 },
  ]
  return (
    <>
      <PageHeader
        description={<>Queue connection: <strong>{connection}</strong>. Workers: <code className="font-mono text-xs">go run . artisan queue:work --queue=default</code> (Supervisor in production).</>}
      />
      <QueueTabs tab={tab} />
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href}>
            <Card className="gap-1 py-5 transition-colors hover:border-ring/50">
              <CardContent>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{card.label}</p>
                <p className={cn('mt-1 text-3xl font-semibold tabular-nums', card.danger && 'text-destructive')} data-testid={card.testid}>{card.value}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      <div className="mb-6 grid gap-6 md:grid-cols-2">
        <section>
          <h2 className="mb-2 font-semibold">Waiting by queue</h2>
          <SimpleTable
            testid="queue-counts"
            rows={queues}
            rowKey={(row) => row.queue}
            empty="Nothing waiting."
            columns={[
              { header: 'Queue', cell: (row) => <Link href={`${base}/pending?queue=${encodeURIComponent(row.queue)}`} className="text-primary hover:underline">{row.queue}</Link> },
              { header: 'Jobs', className: 'text-right tabular-nums', cell: (row) => row.total },
            ]}
          />
        </section>
        <section>
          <h2 className="mb-2 font-semibold">Job history</h2>
          <SimpleTable
            testid="history-counts"
            rows={statuses}
            rowKey={(status) => status}
            empty=""
            columns={[
              { header: 'Status', cell: (status) => <Link href={`${base}/jobs?status=${status}`} className="text-primary hover:underline">{status}</Link> },
              { header: 'Runs', className: 'text-right tabular-nums', cell: (status) => history[status] ?? 0 },
            ]}
          />
        </section>
      </div>
      <h2 className="mb-2 font-semibold">Newest runs</h2>
      <RunsTable runs={recent} />
    </>
  )
}
