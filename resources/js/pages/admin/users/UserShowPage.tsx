import { Link } from '@inertiajs/react'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/admin/PageHeader'
import { DetailList } from '@/components/admin/DetailList'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { useCan } from '@/hooks/use-can'
import type { UserRow } from './UsersIndexPage'

// GET /admin/users/{id}: read-only; editing is its own page.
export default function UserShowPage({ account, exceptions }: { account: UserRow; exceptions: string[] }) {
  const can = useCan()
  return (
    <>
      <PageHeader
        actions={can('users.manage') && (
          <Button asChild><Link href={`/admin/users/${account.id}/edit`} data-testid="edit-button"><Pencil /> Edit</Link></Button>
        )}
      />
      <DetailList
        rows={[
          { label: 'ID', value: account.id },
          { label: 'Name', value: account.name, testid: 'show-name' },
          { label: 'Email', value: account.email, testid: 'show-email' },
          { label: 'Email verified', value: account.verified ? <StatusBadge text="yes" tone="success" /> : <StatusBadge text="no" tone="warning" /> },
          { label: 'Role', value: account.role || 'none (not staff)', testid: 'show-role' },
          {
            label: 'Extra permissions',
            testid: 'show-exceptions',
            value: exceptions.length ? (
              <span className="flex flex-wrap gap-1">{exceptions.map((key) => <StatusBadge key={key} text={key} tone="muted" />)}</span>
            ) : 'none',
          },
          { label: 'Joined', value: account.created_at },
        ]}
      />
    </>
  )
}
