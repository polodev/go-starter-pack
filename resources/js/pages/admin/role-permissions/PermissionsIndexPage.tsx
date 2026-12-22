import { PageHeader } from '@/components/admin/PageHeader'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { RolesTabs, type PermissionRow } from './RolesTabs'

export default function PermissionsIndexPage({ tab, permissions }: { tab: string; permissions: PermissionRow[] }) {
  return (
    <>
      <PageHeader />
      <RolesTabs tab={tab} />
      <SimpleTable
        rows={permissions}
        rowKey={(permission) => permission.key}
        rowTestid="permission-row"
        empty="No permissions. Run role-permission:sync."
        columns={[
          { header: 'Area', cell: (permission) => permission.group },
          { header: 'Key', cell: (permission) => <code className="font-mono text-xs">{permission.key}</code> },
          { header: 'Description', cell: (permission) => permission.name, className: 'whitespace-normal' },
        ]}
      />
    </>
  )
}
