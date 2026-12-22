import { TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { PageHeader } from '@/components/admin/PageHeader'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { RolesTabs } from './RolesTabs'

type Route = { route: string; permission: string }

export default function BackendLinksPage({ tab, routes, unmapped }: { tab: string; routes: Route[]; unmapped: string[] }) {
  return (
    <>
      <PageHeader description="Every admin route and the permission it requires." />
      <RolesTabs tab={tab} />
      {unmapped.length > 0 && (
        <Alert variant="destructive" className="mb-4" data-testid="unmapped">
          <TriangleAlert />
          <AlertDescription>No permission (refused to everyone): {unmapped.map((route) => <code key={route} className="mr-2 font-mono text-xs">{route}</code>)}</AlertDescription>
        </Alert>
      )}
      <SimpleTable
        rows={routes}
        rowKey={(route) => route.route}
        rowTestid="link-row"
        empty="No admin routes."
        columns={[
          { header: 'Route', cell: (route) => <code className="font-mono text-xs">{route.route}</code> },
          { header: 'Permission', cell: (route) => <code className="font-mono text-xs">{route.permission}</code> },
        ]}
      />
    </>
  )
}
