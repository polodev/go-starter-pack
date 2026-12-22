<!-- nav:start -->
**Tutorial 34 of 34** | [Index](00-index.md) | [Previous: 33 Sign in with Google](33-sign-in-with-google.md) | Next: none

<details><summary>Jump to any tutorial</summary>

[00. Index](00-index.md)  
01. [Introduction](01-introduction.md)  
02. [Setup](02-setup.md)  
03. [Go essentials for Laravel developers](03-go-essentials.md)  
04. [Go tooling jargon](04-go-tooling.md)  
05. [Project structure](05-project-structure.md)  
06. [Routes, controllers and views](06-routes-controllers-views.md)  
07. [Database: migrations, models, queries, seeding](07-database.md)  
08. [Validation and JSON responses](08-validation-and-json.md)  
09. [Token API: register, login, me](09-auth-api.md)  
10. [Queues and jobs](10-queues-and-jobs.md)  
11. [Console commands and the scheduler](11-console-commands-and-scheduler.md)  
12. [Files on Cloudflare R2](12-files-on-r2.md)  
13. [Database backups](13-database-backups.md)  
14. [Testing](14-testing.md)  
15. [Deployment with Supervisor](15-deployment.md)  
16. [MySQL or PostgreSQL](16-mysql-or-postgresql.md)  
17. [Conventions](17-conventions.md)  
18. [Cheat sheet and ideas for next](18-cheatsheet-and-next-steps.md)  
19. [Modules (app-modules)](19-modules.md)  
20. [Layouts, pages and translations](20-layouts-and-translations.md)  
21. [Web login, verification and password reset](21-web-login.md)  
22. [Roles and permissions](22-roles-and-permissions.md)  
23. [The admin area](23-admin-area.md)  
24. [Activity log](24-activity-log.md)  
25. [Media library](25-media-library.md)  
26. [Mail](26-mail.md)  
27. [PDF](27-pdf.md)  
28. [AI service](28-ai-service.md)  
29. [Bilingual pages](29-bilingual-pages.md)  
30. [Security headers](30-security-headers.md)  
31. [Queue monitor](31-queue-monitor.md)  
32. [Contact form](32-contact-form.md)  
**33. [Sign in with Google](33-sign-in-with-google.md)**  

</details>
<!-- nav:end -->

# 34. The admin with Inertia, React and shadcn/ui

Laravel developers know this from Breeze and Jetstream: the controller gathers the data and returns
`Inertia::render('Users/Index', [...])`, React draws the page, and there is no separate JSON API. This starter does the
same in Go with [`github.com/goravel/inertia`](https://github.com/goravel/inertia).

## Public pages stay Go templates

Only `/admin/...` is Inertia. The home page, website pages, contact form, login and account pages stay
server-rendered Go templates (`web.View`), so search engines and link previews get complete HTML. Never turn a public
page into an Inertia page.

## The pieces

| Piece | Where |
|---|---|
| Provider | `bootstrap/providers.go`: `&goravelinertia.ServiceProvider{}` |
| Settings | `config/inertia.go`: root view, flash keys, the Vite build in `public/build` |
| Root HTML | `resources/inertia/root.gohtml`: CSRF meta tag, theme script, the built assets, the page object |
| Middleware | `rolepermission.Admin` adds the Inertia middleware: flashed errors become `props.errors`; a changed build makes the browser reload |
| Go helper | `adminlayout.Page`, `adminlayout.BackWithErrors`, `adminlayout.Paginate` |
| React entry | `resources/js/app.tsx`: finds `pages/**/*Page.tsx`, wraps them in `AdminLayout` |
| Shell | `resources/js/layouts/AdminLayout.tsx`: shadcn sidebar, breadcrumb, theme button, user menu, status banner |
| Components | `resources/js/components/ui` (shadcn/ui), `resources/js/components/admin` (page header, tables, filters, floating fields) |
| Styles | `resources/css/admin.css`: Tailwind 4 and the shadcn colour tokens in the starter's colours, light and dark |

## A page of your own

```go
func AdminIndex(ctx http.Context) http.Response {
	return adminlayout.Page(ctx, "admin/products/ProductsIndexPage", "Products",
		[]adminlayout.Crumb{{Label: "Products"}},
		map[string]any{"products": productRows(products)}) // explicit DTOs, never ORM models
}
```

```tsx
// resources/js/pages/admin/products/ProductsIndexPage.tsx
export default function ProductsIndexPage({ products }: { products: ProductRow[] }) {
  const can = useCan()
  return (
    <>
      <PageHeader actions={can('products.manage') && <Button asChild><Link href="/admin/products/create">New product</Link></Button>} />
      <SimpleTable rows={products} rowKey={(row) => row.id} columns={[/* ID first, Actions last */]} />
    </>
  )
}
```

The `shell` prop (menu, breadcrumb, the viewer's permissions) is added by `adminlayout.Page`; you send only the page's
own data. `useCan()` hides buttons; the route's permission still decides.

## Forms: floating labels and server errors

```tsx
const form = useForm({ name: account.name })
<form onSubmit={(event) => { event.preventDefault(); form.post(`/admin/users/${account.id}`) }}>
  <FloatingInput label="Name" value={form.data.name} required
    onChange={(event) => form.setData('name', event.target.value)} error={form.errors.name} />
</form>
```

The label is small (12px) inside the top of the outlined 44px box and always visible; the value is 15px; the error is
red under the box. The handler validates and, on errors, answers
`adminlayout.BackWithErrors(ctx, "/admin/users/7/edit", map[string]string{"name": "Name is required."})`: the
errors are flashed, the browser returns to the form and `form.errors.name` shows. Success redirects with
`?saved=...` as before.

## Building

`public/build` is committed, so the app runs without Node. After changing `resources/js` or `resources/css`, run
`npm run build` (or `npm run dev`, which builds again on every save) and restart the app: the adapter reads the
build manifest at start-up. Air restarts by itself. There is no Vite dev server because the Content-Security-Policy
allows scripts from this site only ([30](30-security-headers.md)).

## Testing

`tests/feature/browser_test.go` has `inertia(t, body)`, which reads the page object from the HTML:

```go
_, body := b.get("/admin/pages")
page := inertia(s.T(), body)
s.Equal("admin/pages/PagesIndexPage", page.Component)
s.NotContains(page.permissions(), "pages.manage")
```

The login helper picks the CSRF token from the meta tag, so form posts keep working.

<!-- foot:start -->
---
[Previous: 33 Sign in with Google](33-sign-in-with-google.md) | [Index](00-index.md) | Next: none
<!-- foot:end -->
