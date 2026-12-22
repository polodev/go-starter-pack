import { RefreshCw, TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardContent } from '@/components/ui/card'
import { PageHeader } from '@/components/admin/PageHeader'
import { ConfirmAction } from '@/components/admin/ConfirmAction'
import { useCan } from '@/hooks/use-can'
import { RolesTabs } from './RolesTabs'

type Props = { tab: string; role_count: number; permission_count: number; assigned: number; exceptions: number; unmapped: string[] }

export default function RolesOverviewPage({ tab, role_count, permission_count, assigned, exceptions, unmapped }: Props) {
  const can = useCan()
  const stats = [
    { label: 'Roles', value: role_count, testid: 'role-count' },
    { label: 'Permissions', value: permission_count, testid: 'permission-count' },
    { label: 'People with a role', value: assigned, testid: 'assigned-count' },
    { label: 'Direct exceptions', value: exceptions, testid: 'exception-count' },
  ]
  return (
    <>
      <PageHeader
        actions={can('roles.sync') && (
          <ConfirmAction
            href="/admin/role-permissions/sync" label="Sync roles and permissions" icon={<RefreshCw />} destructive={false}
            size="default" variant="outline" testid="sync-button" title="Sync roles and permissions?"
            description="Copies the roles and permissions defined in code into the database. Keys no longer in code are switched off."
          />
        )}
      />
      <RolesTabs tab={tab} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="gap-1 py-5">
            <CardContent>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums" data-testid={stat.testid}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="mt-5 text-sm text-muted-foreground">
        Roles and permissions are defined in code (<code className="font-mono text-xs">app-modules/role-permission/definitions.go</code>).
        After a change, sync them. People get their role on Users › Edit.
      </p>
      {unmapped.length > 0 && (
        <Alert variant="destructive" className="mt-4" data-testid="unmapped-warning">
          <TriangleAlert />
          <AlertDescription>{unmapped.length} admin route(s) have no permission and answer 403 to everyone. See Backend links.</AlertDescription>
        </Alert>
      )}
    </>
  )
}
