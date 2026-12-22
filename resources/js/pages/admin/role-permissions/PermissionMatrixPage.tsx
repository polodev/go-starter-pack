import { Check } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { RolesTabs, type PermissionRow, type RoleRow } from './RolesTabs'

export default function PermissionMatrixPage({
  tab, roles, permissions, granted,
}: { tab: string; roles: RoleRow[]; permissions: PermissionRow[]; granted: Record<string, string[]> }) {
  return (
    <>
      <PageHeader description="Which role holds which permission." />
      <RolesTabs tab={tab} />
      <SimpleTable
        testid="matrix"
        rows={permissions}
        rowKey={(permission) => permission.key}
        empty="No permissions."
        columns={[
          { header: 'Permission', cell: (permission) => <code className="font-mono text-xs">{permission.key}</code> },
          ...roles.map((role) => ({
            header: role.name,
            className: 'text-center',
            cell: (permission: PermissionRow) =>
              granted[role.slug]?.includes(permission.key)
                ? <Check className="mx-auto size-4 text-success" data-testid="granted" aria-label="granted" />
                : <span className="text-muted-foreground/40">·</span>,
          })),
        ]}
      />
    </>
  )
}
