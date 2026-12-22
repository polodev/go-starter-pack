import { Link } from '@inertiajs/react'
import { PageHeader } from '@/components/admin/PageHeader'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { RolesTabs, type RoleRow } from './RolesTabs'

export default function RolesIndexPage({ tab, roles }: { tab: string; roles: RoleRow[] }) {
  return (
    <>
      <PageHeader description="Five ranked roles; each includes the one below." />
      <RolesTabs tab={tab} />
      <SimpleTable
        rows={roles}
        rowKey={(role) => role.slug}
        rowTestid="role-row"
        empty="No roles. Run role-permission:sync."
        columns={[
          { header: 'Rank', cell: (role) => role.rank, className: 'w-16' },
          {
            header: 'Role',
            cell: (role) => (
              <>
                <Link href={`/admin/role-permissions/roles/${role.slug}`} className="font-medium text-primary hover:underline">{role.name}</Link>{' '}
                <code className="text-xs text-muted-foreground">{role.slug}</code>
              </>
            ),
          },
          { header: 'Description', cell: (role) => role.description, className: 'whitespace-normal' },
          { header: 'Permissions', cell: (role) => role.permissions, className: 'text-right' },
        ]}
      />
    </>
  )
}
