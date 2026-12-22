import { Link } from '@inertiajs/react'
import { PageHeader } from '@/components/admin/PageHeader'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { RolesTabs } from './RolesTabs'

type Row = { id: number; name: string; email: string; role: string; exceptions: string[] }

export default function RoleAssignmentsPage({ tab, rows }: { tab: string; rows: Row[] }) {
  return (
    <>
      <PageHeader description="Everyone with a role, highest first. Change a role on the person's edit page." />
      <RolesTabs tab={tab} />
      <SimpleTable
        rows={rows}
        rowKey={(row) => row.id}
        rowTestid="assignment-row"
        empty="Nobody has a role yet."
        columns={[
          { header: 'ID', className: 'w-16', cell: (row) => <Link href={`/admin/users/${row.id}/edit`} className="font-medium text-primary hover:underline" data-testid="id-link">{row.id}</Link> },
          { header: 'Person', cell: (row) => <>{row.name} <span className="text-muted-foreground">{row.email}</span></> },
          { header: 'Role', cell: (row) => <StatusBadge text={row.role} tone="info" /> },
          {
            header: 'Direct exceptions',
            className: 'whitespace-normal',
            cell: (row) => row.exceptions.length
              ? <span className="flex flex-wrap gap-1">{row.exceptions.map((key) => <StatusBadge key={key} text={key} tone="muted" />)}</span>
              : <span className="text-muted-foreground">none</span>,
          },
        ]}
      />
    </>
  )
}
