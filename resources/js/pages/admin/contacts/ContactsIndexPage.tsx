import { Link } from '@inertiajs/react'
import { PageHeader } from '@/components/admin/PageHeader'
import { FilterBar } from '@/components/admin/FilterBar'
import { FloatingInput, FloatingSelect } from '@/components/admin/FloatingField'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { ListFooter } from '@/components/admin/ListFooter'
import { StatusBadge } from '@/components/admin/StatusBadge'
import type { Pagination } from '@/types/admin'

export type MessageRow = {
  id: number; created_at: string; name: string; email: string; subject: string; locale: string; status: string
  replied_at: string; message?: string; ip_address?: string
}

export function ContactStatus({ status }: { status: string }) {
  return <StatusBadge text={status} tone={status === 'new' ? 'warning' : 'success'} testid="contact-status" />
}

type Props = { messages: MessageRow[]; filters: { status: string; q: string }; statuses: string[]; waiting: number; pagination: Pagination }

// GET /admin/contacts: messages from the public contact form, newest first.
export default function ContactsIndexPage({ messages, filters, statuses, waiting, pagination }: Props) {
  return (
    <>
      <PageHeader description={<span data-testid="waiting">{waiting} new message(s) waiting for an answer.</span>} />
      <FilterBar initial={filters}>
        {(values, setValue) => (
          <>
            <FloatingSelect label="Status" value={values.status} onChange={(e) => setValue('status', e.target.value)} className="w-full sm:w-36">
              <option value="">All</option>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </FloatingSelect>
            <FloatingInput label="Name, email or subject" value={values.q} onChange={(e) => setValue('q', e.target.value)} className="w-full sm:w-72" />
          </>
        )}
      </FilterBar>
      <SimpleTable
        rows={messages}
        rowKey={(message) => message.id}
        rowTestid="contact-row"
        empty="No messages."
        columns={[
          { header: 'ID', className: 'w-16', cell: (message) => <Link href={`/admin/contacts/${message.id}`} className="font-medium text-primary hover:underline" data-testid="id-link">{message.id}</Link> },
          { header: 'Received', cell: (message) => <span className="text-muted-foreground">{message.created_at}</span> },
          { header: 'From', cell: (message) => <>{message.name} <span className="text-muted-foreground">&lt;{message.email}&gt;</span></> },
          { header: 'Subject', className: 'whitespace-normal', cell: (message) => message.subject },
          { header: 'Language', cell: (message) => message.locale },
          { header: 'Status', cell: (message) => <ContactStatus status={message.status} /> },
        ]}
      />
      <ListFooter pagination={pagination} noun="message(s)" />
    </>
  )
}
