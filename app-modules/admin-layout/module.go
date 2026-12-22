// Package adminlayout is the admin area, rendered with Inertia (React + shadcn/ui, resources/js): Page and the
// shell props (sidebar built from every module's menu and shown by permission, breadcrumb, banner), the
// dashboard, the user screens, and the roles and permissions panel. Public pages never use it: they stay Go
// templates so search engines read real HTML.
package adminlayout

import (
	"github.com/goravel/framework/contracts/database/seeder"

	rolepermission "goravel/app-modules/role-permission"
	"goravel/app/modular"
)

// Module registers the admin routes (each declared with its permission) and the sidebar links.
type Module struct{}

func (m *Module) Name() string { return "admin-layout" }

// Seeders: the local-only demo sign-in (DemoUserSeeder).
func (m *Module) Seeders() []seeder.Seeder { return []seeder.Seeder{&DemoUserSeeder{}} }

func (m *Module) AdminMenu() []modular.MenuItem {
	return []modular.MenuItem{
		{Section: "Overview", Label: "Dashboard", Href: "/admin", Permission: "dashboard.view", Icon: "layout-dashboard", Order: 1},
		{Section: "People and access", Label: "Users", Href: "/admin/users", Permission: "users.view", Icon: "users", Order: 1},
		{Section: "People and access", Label: "Roles & permissions", Href: "/admin/role-permissions", Permission: "roles.view", Icon: "shield-check", Order: 2},
	}
}

func (m *Module) Routes() {
	rolepermission.Admin(func(admin *rolepermission.AdminRouter) {
		admin.Get("/", "dashboard.view", Dashboard)
		admin.Get("/users", "users.view", UsersIndex)
		admin.Get("/users/{id}", "users.view", UserShow)
		admin.Get("/users/{id}/edit", "users.manage", UserEdit)
		admin.Post("/users/{id}", "users.manage", UserUpdate)

		admin.Get("/role-permissions", "roles.view", RolesOverview)
		admin.Get("/role-permissions/roles", "roles.view", RolesIndex)
		admin.Get("/role-permissions/roles/{slug}", "roles.view", RoleShow)
		admin.Get("/role-permissions/permissions", "roles.view", PermissionsIndex)
		admin.Get("/role-permissions/matrix", "roles.view", Matrix)
		admin.Get("/role-permissions/users", "roles.view", Assignments)
		admin.Get("/role-permissions/links", "roles.view", BackendLinks)
		admin.Post("/role-permissions/sync", "roles.sync", SyncRoles)
	})
}
