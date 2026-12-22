import { Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { DetailList } from '@/components/admin/DetailList'
import { ConfirmAction } from '@/components/admin/ConfirmAction'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { useCan } from '@/hooks/use-can'
import type { LogRow } from './AiApiLogsIndexPage'

function Block({ title, text, testid, danger }: { title: string; text: string; testid: string; danger?: boolean }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 font-semibold">{title}</h2>
      <pre className={`overflow-x-auto rounded-xl border p-4 font-mono text-xs whitespace-pre-wrap ${danger ? 'border-destructive/30 bg-destructive/5 text-destructive' : 'bg-muted'}`} data-testid={testid}>{text}</pre>
    </section>
  )
}

export default function AiApiLogShowPage({ row, prompt, response, error }: { row: LogRow; prompt: string; response: string; error: string }) {
  const can = useCan()
  return (
    <>
      <PageHeader
        actions={can('ai_api_logs.manage') && (
          <ConfirmAction href={`/admin/ai-api-logs/${row.id}/delete`} label="Delete log" icon={<Trash2 />} size="default"
            testid="delete-button" title="Delete this log?" description="The record of this AI call is removed for good." />
        )}
      />
      <DetailList
        rows={[
          { label: 'When', value: row.created_at },
          { label: 'Kind', value: row.kind },
          { label: 'Provider / model', value: `${row.provider} / ${row.model}` },
          { label: 'Purpose', value: row.purpose, testid: 'show-purpose' },
          { label: 'Status', value: <StatusBadge text={row.status} tone={row.status === 'failed' ? 'danger' : 'success'} /> },
          { label: 'Tokens in / out', value: `${row.input_tokens} / ${row.output_tokens}` },
          { label: 'Duration', value: `${row.duration_ms} ms` },
          { label: 'Estimated cost', value: row.cost || 'no price set' },
        ]}
      />
      {row.sensitive && <p className="mt-4 text-sm text-muted-foreground" data-testid="sensitive-note">Sensitive call: the prompt and the reply were not stored.</p>}
      {error && <Block title="Error" text={error} testid="error" danger />}
      {prompt && <Block title="Prompt" text={prompt} testid="prompt" />}
      {response && <Block title="Reply" text={response} testid="response" />}
    </>
  )
}
