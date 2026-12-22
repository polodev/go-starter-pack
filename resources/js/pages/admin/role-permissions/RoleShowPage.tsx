import { Link } from '@inertiajs/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/admin/PageHeader'
import { StatusBadge } from '@/components/admin/StatusBadge'
import type { UserRow } from '../users/UsersIndexPage'
import { RolesTabs } from './RolesTabs'

export default function RoleShowPage({ tab, description, permissions, users }: { tab: string; description: string; permissions: string[]; users: UserRow[] }) {
  return (
    <>
      <PageHeader description={description} />
      <RolesTabs tab={tab} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Permissions ({permissions.length})</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-1" data-testid="role-permissions">
            {permissions.map((key) => <StatusBadge key={key} text={key} tone="muted" />)}
            {permissions.length === 0 && <span className="text-sm text-muted-foreground">None.</span>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>People with this role</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm" data-testid="role-users">
              {users.map((user) => (
                <li key={user.id}><Link href={`/admin/users/${user.id}`} className="text-primary hover:underline">{user.name}</Link> <span className="text-muted-foreground">{user.email}</span></li>
              ))}
              {users.length === 0 && <li className="text-muted-foreground">Nobody yet.</li>}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
