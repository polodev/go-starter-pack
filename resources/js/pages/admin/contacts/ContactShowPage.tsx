import { useForm } from '@inertiajs/react'
import type { FormEvent } from 'react'
import { Mail, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { PageHeader } from '@/components/admin/PageHeader'
import { DetailList } from '@/components/admin/DetailList'
import { FloatingSelect } from '@/components/admin/FloatingField'
import { ConfirmAction } from '@/components/admin/ConfirmAction'
import { useCan } from '@/hooks/use-can'
import { ContactStatus, type MessageRow } from './ContactsIndexPage'

export default function ContactShowPage({ message, statuses, reply_link }: { message: MessageRow; statuses: string[]; reply_link: string }) {
  const can = useCan()
  const form = useForm({ status: message.status })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    form.post(`/admin/contacts/${message.id}/status`, { preserveScroll: true })
  }
  return (
    <>
      <PageHeader
        actions={
          <>
            <Button variant="outline" asChild><a href={reply_link} data-testid="reply-link"><Mail /> Reply by email</a></Button>
            {can('contacts.manage') && (
              <ConfirmAction href={`/admin/contacts/${message.id}/delete`} label="Delete" icon={<Trash2 />} size="default"
                testid="delete-button" title="Delete this message?" description="The message is removed for good." />
            )}
          </>
        }
      />
      <DetailList
        rows={[
          { label: 'From', value: `${message.name} <${message.email}>`, testid: 'show-from' },
          { label: 'Subject', value: message.subject },
          { label: 'Received', value: message.created_at },
          { label: 'Language', value: message.locale },
          { label: 'Status', value: <><ContactStatus status={message.status} />{message.replied_at && <span className="ml-2 text-muted-foreground">{message.replied_at}</span>}</> },
          { label: 'Sent from', value: <span className="text-xs text-muted-foreground">{message.ip_address || '—'}</span> },
        ]}
      />
      <h2 className="mt-6 mb-2 font-semibold">Message</h2>
      <Card className="py-0"><CardContent className="py-5 text-sm whitespace-pre-wrap" data-testid="contact-message">{message.message}</CardContent></Card>
      {can('contacts.manage') && (
        <form onSubmit={submit} className="mt-6 flex flex-wrap items-start gap-2" data-testid="status-form">
          <FloatingSelect label="Status" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)} className="w-44">
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </FloatingSelect>
          <Button type="submit" disabled={form.processing} className="h-11" data-testid="status-button">Set status</Button>
        </form>
      )}
    </>
  )
}
