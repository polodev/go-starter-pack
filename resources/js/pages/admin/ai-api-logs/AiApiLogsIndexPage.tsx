import { Link } from '@inertiajs/react'
import { PageHeader } from '@/components/admin/PageHeader'
import { FilterBar } from '@/components/admin/FilterBar'
import { FloatingInput, FloatingSelect } from '@/components/admin/FloatingField'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { ListFooter } from '@/components/admin/ListFooter'
import { StatusBadge } from '@/components/admin/StatusBadge'
import type { Pagination } from '@/types/admin'

export type LogRow = {
  id: number; created_at: string; kind: string; provider: string; model: string; purpose: string; status: string
  sensitive: boolean; input_tokens: number; output_tokens: number; duration_ms: number; cost: string
}

type Props = { logs: LogRow[]; filters: { provider: string; status: string; q: string }; spent: string; pagination: Pagination }

// GET /admin/ai-api-logs: every AI call (never the pictures), newest first.
export default function AiApiLogsIndexPage({ logs, filters, spent, pagination }: Props) {
  return (
    <>
      <PageHeader description={<span data-testid="spent">Estimated cost, last 30 days: {spent || 'no prices set (AI_PRICES)'}</span>} />
      <FilterBar initial={filters}>
        {(values, setValue) => (
          <>
            <FloatingSelect label="Provider" value={values.provider} onChange={(e) => setValue('provider', e.target.value)} className="w-full sm:w-40">
              <option value="">All providers</option>
              {['anthropic', 'openai', 'gemini'].map((name) => <option key={name} value={name}>{name}</option>)}
            </FloatingSelect>
            <FloatingSelect label="Status" value={values.status} onChange={(e) => setValue('status', e.target.value)} className="w-full sm:w-36">
              <option value="">Any status</option>
              <option value="success">success</option>
              <option value="failed">failed</option>
            </FloatingSelect>
            <FloatingInput label="Purpose or model" value={values.q} onChange={(e) => setValue('q', e.target.value)} className="w-full sm:w-64" />
          </>
        )}
      </FilterBar>
      <SimpleTable
        rows={logs}
        rowKey={(row) => row.id}
        rowTestid="ai-log-row"
        empty="No AI calls yet."
        columns={[
          { header: 'ID', className: 'w-16', cell: (row) => <Link href={`/admin/ai-api-logs/${row.id}`} className="font-medium text-primary hover:underline" data-testid="id-link">{row.id}</Link> },
          { header: 'When', cell: (row) => <span className="text-muted-foreground">{row.created_at}</span> },
          { header: 'Kind', cell: (row) => row.kind },
          { header: 'Provider / model', cell: (row) => <>{row.provider} <span className="text-muted-foreground">{row.model}</span></> },
          { header: 'Purpose', cell: (row) => row.purpose },
          {
            header: 'Status',
            cell: (row) => (
              <span className="flex items-center gap-1">
                <StatusBadge text={row.status} tone={row.status === 'failed' ? 'danger' : 'success'} />
                {row.sensitive && <StatusBadge text="sensitive" tone="muted" />}
              </span>
            ),
          },
          { header: 'Tokens in / out', className: 'text-right tabular-nums', cell: (row) => `${row.input_tokens} / ${row.output_tokens}` },
          { header: 'Time', className: 'text-right tabular-nums', cell: (row) => `${row.duration_ms} ms` },
        ]}
      />
      <ListFooter pagination={pagination} noun="call(s)" />
    </>
  )
}
