import { Link, useForm } from '@inertiajs/react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { PageHeader } from '@/components/admin/PageHeader'
import { FloatingInput, FloatingSelect } from '@/components/admin/FloatingField'
import { FieldError } from '@/components/admin/FieldError'
import { useCan } from '@/hooks/use-can'
import type { UserRow } from './UsersIndexPage'

type Choice = { value: string; label: string }

// GET /admin/users/{id}/edit, saved by POST /admin/users/{id}. Role and extra permissions show only to people
// who hold roles.assign (the server checks that again).
export default function UserEditPage({
  account, roles, permissions_list, exceptions,
}: { account: UserRow; roles: Choice[]; permissions_list: Choice[]; exceptions: string[] }) {
  const can = useCan()
  const form = useForm({ name: account.name, email: account.email, role: account.role, exceptions })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    form.post(`/admin/users/${account.id}`)
  }
  const toggle = (key: string, on: boolean) =>
    form.setData('exceptions', on ? [...form.data.exceptions, key] : form.data.exceptions.filter((item) => item !== key))
  return (
    <>
      <PageHeader />
      <form onSubmit={submit} className="max-w-3xl space-y-6" data-testid="user-form">
        <Card>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <FloatingInput label="Name" required value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} error={form.errors.name} errorTestid="error-name" />
            <FloatingInput label="Email" type="email" required value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} error={form.errors.email} errorTestid="error-email" />
          </CardContent>
        </Card>
        {can('roles.assign') && (
          <Card>
            <CardHeader>
              <CardTitle>Access</CardTitle>
              <CardDescription>One role, plus extra permissions for exceptions. No role means not staff.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FloatingSelect label="Role" value={form.data.role} onChange={(e) => form.setData('role', e.target.value)} error={form.errors.role} errorTestid="error-role" className="sm:w-72">
                <option value="">No role (not staff)</option>
                {roles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
              </FloatingSelect>
              <div>
                <p className="mb-2 text-sm font-medium">Extra permissions</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {permissions_list.map((permission) => (
                    <label key={permission.value} className="flex items-start gap-2 rounded-md border p-2 text-sm hover:bg-muted/50">
                      <Checkbox checked={form.data.exceptions.includes(permission.value)} onCheckedChange={(on) => toggle(permission.value, on === true)} className="mt-0.5" />
                      <span><span className="font-mono text-xs">{permission.value}</span><br /><span className="text-muted-foreground">{permission.label}</span></span>
                    </label>
                  ))}
                </div>
                <FieldError message={form.errors.exceptions} />
              </div>
            </CardContent>
          </Card>
        )}
        <div className="flex items-center gap-2">
          <Button type="submit" disabled={form.processing} className="h-11 px-6" data-testid="save-user">Save</Button>
          <Button variant="ghost" asChild className="h-11"><Link href={`/admin/users/${account.id}`}>Cancel</Link></Button>
        </div>
      </form>
    </>
  )
}
