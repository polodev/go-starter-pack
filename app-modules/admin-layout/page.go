package adminlayout

import (
	"strconv"
	"strings"

	"github.com/goravel/framework/contracts/http"
	inertiafacades "github.com/goravel/inertia/facades"

	"goravel/app-modules/auth"
	rolepermission "goravel/app-modules/role-permission"
	"goravel/app/facades"
	"goravel/app/modular"
	"goravel/app/web"
)

// Crumb is one breadcrumb step; the last one has no link.
type Crumb struct {
	Label string `json:"label"`
	Href  string `json:"href"`
}

type menuLink struct {
	Label  string `json:"label"`
	Href   string `json:"href"`
	Icon   string `json:"icon"`
	Active bool   `json:"active"`
}

type menuSection struct {
	Name  string     `json:"name"`
	Links []menuLink `json:"links"`
}

type shellUser struct {
	Name  string `json:"name"`
	Email string `json:"email"`
}

type status struct {
	Kind    string `json:"kind"`
	Message string `json:"message"`
}

// Shell is what every admin page receives as the "shell" prop: the sidebar (built from every module's
// AdminMenu and shown by permission), the breadcrumb, the signed-in person, their permission keys (so React can
// hide buttons; every route still checks its own permission) and the ?saved= / ?error= banner.
type Shell struct {
	AppName     string        `json:"app_name"`
	Title       string        `json:"title"`
	Crumbs      []Crumb       `json:"crumbs"`
	Menu        []menuSection `json:"menu"`
	User        *shellUser    `json:"user"`
	Permissions []string      `json:"permissions"`
	Status      *status       `json:"status"`
}

func shell(ctx http.Context, title string, crumbs []Crumb) Shell {
	can := rolepermission.Can(ctx)
	path := ctx.Request().Path()
	sections := []menuSection{}
	for _, item := range modular.Menu(modular.Registered()) {
		if !can(item.Permission) {
			continue
		}
		active := path == item.Href || (item.Href != "/admin" && strings.HasPrefix(path, item.Href+"/"))
		if len(sections) == 0 || sections[len(sections)-1].Name != item.Section {
			sections = append(sections, menuSection{Name: item.Section})
		}
		last := &sections[len(sections)-1]
		last.Links = append(last.Links, menuLink{Label: item.Label, Href: item.Href, Icon: item.Icon, Active: active})
	}
	result := Shell{
		AppName:     facades.Config().GetString("app.name"),
		Title:       title,
		Crumbs:      append([]Crumb{{Label: "Dashboard", Href: "/admin"}}, crumbs...),
		Menu:        sections,
		Permissions: []string{},
	}
	if user := auth.CurrentUser(ctx); user != nil {
		result.User = &shellUser{Name: user.Name, Email: user.Email}
		// The same check every route runs, for every defined key (a developer's "*" and super users included).
		for _, key := range rolepermission.AllPermissionKeys() {
			if can(key) {
				result.Permissions = append(result.Permissions, key)
			}
		}
	}
	if saved := ctx.Request().Query("saved"); saved != "" {
		result.Status = &status{Kind: "saved", Message: "Saved."}
	} else if code := ctx.Request().Query("error"); code != "" {
		result.Status = &status{Kind: "error", Message: "That did not work (" + code + "). Please try again."}
	}
	return result
}

// Page renders an admin screen with Inertia: component is the React page under resources/js/pages without .tsx
// ("admin/users/UsersIndexPage"), props are the page's own explicit values (snake_case JSON, never an ORM model
// with private columns). Every page also gets "document" (for the root HTML) and "shell".
func Page(ctx http.Context, component, title string, crumbs []Crumb, props map[string]any) http.Response {
	all := map[string]any{
		"document": map[string]any{
			"lang":       "en",
			"title":      title + " · Admin · " + facades.Config().GetString("app.name"),
			"csrf_token": ctx.Request().Session().Token(),
		},
		"shell": shell(ctx, title, crumbs),
	}
	for key, value := range props {
		all[key] = value
	}
	return inertiafacades.Inertia().Render(ctx, component, all)
}

// BackWithErrors answers a form that did not validate, the way Laravel answers an Inertia form: the field errors
// go into the session and the browser returns to the form (303), which shows them under the fields and keeps
// what was typed. errors maps a field name to its message.
func BackWithErrors(ctx http.Context, formURL string, errors map[string]string) http.Response {
	ctx.Request().Session().Flash("errors", errors)
	return ctx.Response().Redirect(http.StatusSeeOther, formURL)
}

// NotFound is the admin 404.
func NotFound(ctx http.Context) http.Response {
	return web.ViewStatus(ctx, http.StatusNotFound, "site::error", map[string]any{
		"code": http.StatusNotFound, "message": web.T(ctx, "site-layout.not-found"), "title": web.T(ctx, "site-layout.not-found"),
	})
}

// IDParam reads a numeric {id}; 0 when it is not a number.
func IDParam(ctx http.Context) uint {
	id, _ := strconv.ParseUint(ctx.Request().Route("id"), 10, 64)
	return uint(id)
}

// PageParam reads ?page= (1 when missing or invalid).
func PageParam(ctx http.Context) int {
	page, _ := strconv.Atoi(ctx.Request().Query("page", "1"))
	if page < 1 {
		return 1
	}
	return page
}

// Pagination is the shared list footer: total rows and the previous/next page numbers (0 = none).
type Pagination struct {
	Total int64 `json:"total"`
	Page  int   `json:"page"`
	Pages int   `json:"pages"`
	Prev  int   `json:"prev"`
	Next  int   `json:"next"`
}

// Paginate builds the footer for a list of total rows shown perPage at a time.
func Paginate(page int, perPage int, total int64) Pagination {
	pages := int((total + int64(perPage) - 1) / int64(perPage))
	next := 0
	if page < pages {
		next = page + 1
	}
	return Pagination{Total: total, Page: page, Pages: pages, Prev: page - 1, Next: next}
}
