import { Link } from '@inertiajs/react'
import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PageHeader } from '@/components/admin/PageHeader'
import { FilterBar } from '@/components/admin/FilterBar'
import { FloatingInput } from '@/components/admin/FloatingField'
import { ListFooter } from '@/components/admin/ListFooter'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { useCan } from '@/hooks/use-can'
import type { Pagination } from '@/types/admin'

export type UserRow = { id: number; name: string; email: string; verified: boolean; role: string; created_at: string }

// GET /admin/users: newest first, searched by name or email, 25 a page.
export default function UsersIndexPage({ users, q, pagination }: { users: UserRow[]; q: string; pagination: Pagination }) {
  const can = useCan()
  return (
    <>
      <PageHeader />
      <FilterBar initial={{ q }}>
        {(values, setValue) => (
          <FloatingInput label="Name or email" name="q" value={values.q} onChange={(e) => setValue('q', e.target.value)} className="w-full sm:w-72" />
        )}
      </FilterBar>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16 pl-4">ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} data-testid="user-row">
                <TableCell className="pl-4"><Link href={`/admin/users/${user.id}`} className="font-medium text-primary hover:underline" data-testid="id-link">{user.id}</Link></TableCell>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>
                  <span className="mr-2">{user.email}</span>
                  {!user.verified && <StatusBadge text="not verified" tone="warning" />}
                </TableCell>
                <TableCell>{user.role ? <StatusBadge text={user.role} tone="info" /> : <span className="text-muted-foreground">—</span>}</TableCell>
                <TableCell className="pr-4 text-right whitespace-nowrap">
                  <Link href={`/admin/users/${user.id}`} className="text-primary hover:underline">Show</Link>
                  {can('users.manage') && <> · <Link href={`/admin/users/${user.id}/edit`} className="text-primary hover:underline" data-testid="edit-link">Edit</Link></>}
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 && (
              <TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">No users found.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
      <ListFooter pagination={pagination} noun="user(s)" />
    </>
  )
}
