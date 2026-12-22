# admin-layout

The admin area: the shell (sidebar from every module's `AdminMenu()`, shown by permission; breadcrumb), the
dashboard, the user screens and the roles and permissions panel.

| Route | Permission |
|---|---|
| `GET /admin` | `dashboard.view` |
| `GET /admin/users`, `/admin/users/{id}` | `users.view` |
| `GET /admin/users/{id}/edit`, `POST /admin/users/{id}` | `users.manage` (role and exceptions need `roles.assign`) |
| `GET /admin/role-permissions[/roles,/roles/{slug},/permissions,/matrix,/users,/links]` | `roles.view` |
| `POST /admin/role-permissions/sync` | `roles.sync` |

Admin screens are Inertia pages (React, shadcn/ui; tutorial 34). Other modules render theirs with
`adminlayout.Page(ctx, "admin/<area>/<Name>Page", title, crumbs, props)`; validation failures answer
`adminlayout.BackWithErrors(ctx, formURL, errors)`. Forms use the floating-label fields in
`resources/js/components/admin/FloatingField.tsx`.

`DemoUserSeeder` (local only): `go run . artisan db:seed --seeder=DemoUserSeeder` creates demo@starter.com with the
password `secret` and the developer role.
