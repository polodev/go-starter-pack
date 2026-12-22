import { TabLinks } from '@/components/admin/TabLinks'

const base = '/admin/role-permissions'

export function RolesTabs({ tab }: { tab: string }) {
  return (
    <TabLinks
      testid="roles-tabs"
      active={tab}
      tabs={[
        { key: 'overview', label: 'Overview', href: base },
        { key: 'roles', label: 'Roles', href: `${base}/roles` },
        { key: 'permissions', label: 'Permissions', href: `${base}/permissions` },
        { key: 'matrix', label: 'Permission matrix', href: `${base}/matrix` },
        { key: 'users', label: 'User assignments', href: `${base}/users` },
        { key: 'links', label: 'Backend links', href: `${base}/links` },
      ]}
    />
  )
}

export type RoleRow = { slug: string; name: string; rank: number; description: string; permissions: number }
export type PermissionRow = { key: string; name: string; group: string }
