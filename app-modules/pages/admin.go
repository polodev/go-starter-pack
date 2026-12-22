package pages

import (
	"strconv"
	"strings"

	"github.com/goravel/framework/contracts/http"

	adminlayout "goravel/app-modules/admin-layout"
	"goravel/app-modules/auth"
	"goravel/app-modules/pages/models"
	"goravel/app/activity"
	"goravel/app/facades"
	"goravel/app/web"
)

var pagesCrumb = adminlayout.Crumb{Label: "Pages", Href: "/admin/pages"}

// AdminIndex is GET /admin/pages.
func AdminIndex(ctx http.Context) http.Response {
	var list []models.Page
	_ = facades.Orm().Query().OrderBy("sort_order").OrderBy("id").Find(&list)
	rows := make([]pageRow, 0, len(list))
	for _, page := range list {
		names := []string{}
		for locale := range translations(page.ID) {
			names = append(names, locale)
		}
		row := toRow(page)
		row.Title = Load(page, "en").Title
		row.Languages = strings.Join(sortedLocales(names), ", ")
		rows = append(rows, row)
	}
	return adminlayout.Page(ctx, "admin/pages/PagesIndexPage", "Pages", []adminlayout.Crumb{{Label: "Pages"}},
		map[string]any{"pages": rows})
}

type pageRow struct {
	ID          uint   `json:"id"`
	Slug        string `json:"slug"`
	SortOrder   int    `json:"sort_order"`
	IsPublished bool   `json:"is_published"`
	Title       string `json:"title,omitempty"`
	Languages   string `json:"languages,omitempty"`
}

func toRow(page models.Page) pageRow {
	return pageRow{ID: page.ID, Slug: page.Slug, SortOrder: page.SortOrder, IsPublished: page.IsPublished}
}

type textRow struct {
	Locale      string `json:"locale"`
	Title       string `json:"title"`
	Description string `json:"description"`
	Body        string `json:"body"`
}

// textRows lists every language in web.Locales order (empty texts for languages without a translation).
func textRows(texts map[string]Translation) []textRow {
	rows := []textRow{}
	for _, locale := range web.Locales {
		text := texts[locale]
		rows = append(rows, textRow{Locale: locale, Title: text.Title, Description: text.Description, Body: text.Body})
	}
	return rows
}

func sortedLocales(names []string) []string {
	var ordered []string
	for _, locale := range web.Locales {
		for _, name := range names {
			if name == locale {
				ordered = append(ordered, locale)
			}
		}
	}
	return ordered
}

func findPage(ctx http.Context) (models.Page, bool) {
	var page models.Page
	id := adminlayout.IDParam(ctx)
	if id == 0 || facades.Orm().Query().Find(&page, id) != nil || page.ID == 0 {
		return page, false
	}
	return page, true
}

// AdminShow is GET /admin/pages/{id}: read-only, every language side by side.
func AdminShow(ctx http.Context) http.Response {
	page, ok := findPage(ctx)
	if !ok {
		return adminlayout.NotFound(ctx)
	}
	title := Load(page, "en").Title
	stored := formTexts(page.ID)
	texts := []textRow{}
	for _, row := range textRows(stored) {
		if _, ok := stored[row.Locale]; ok {
			texts = append(texts, row)
		}
	}
	return adminlayout.Page(ctx, "admin/pages/PageShowPage", title, []adminlayout.Crumb{pagesCrumb, {Label: title}},
		map[string]any{"page": toRow(page), "texts": texts})
}

// formTexts are the stored texts per language for the form.
func formTexts(pageID uint) map[string]Translation {
	texts := map[string]Translation{}
	for locale, row := range translations(pageID) {
		texts[locale] = Translation{Title: models.Text(row.Title), Description: models.Text(row.Description), Body: models.Text(row.Body)}
	}
	return texts
}

func formValues(page models.Page, texts map[string]Translation) map[string]any {
	return map[string]any{"page": toRow(page), "texts": textRows(texts)}
}

// AdminCreate is GET /admin/pages/create.
func AdminCreate(ctx http.Context) http.Response {
	return adminlayout.Page(ctx, "admin/pages/PageFormPage", "New page", []adminlayout.Crumb{pagesCrumb, {Label: "New"}},
		formValues(models.Page{}, map[string]Translation{}))
}

// AdminEdit is GET /admin/pages/{id}/edit.
func AdminEdit(ctx http.Context) http.Response {
	page, ok := findPage(ctx)
	if !ok {
		return adminlayout.NotFound(ctx)
	}
	title := Load(page, "en").Title
	return adminlayout.Page(ctx, "admin/pages/PageFormPage", "Edit "+title,
		[]adminlayout.Crumb{pagesCrumb, {Label: title, Href: "/admin/pages/" + strconv.Itoa(int(page.ID))}, {Label: "Edit"}},
		formValues(page, formTexts(page.ID)))
}

// AdminStore is POST /admin/pages (create) and AdminUpdate is POST /admin/pages/{id}.
func AdminStore(ctx http.Context) http.Response { return save(ctx, models.Page{}) }

func AdminUpdate(ctx http.Context) http.Response {
	page, ok := findPage(ctx)
	if !ok {
		return adminlayout.NotFound(ctx)
	}
	return save(ctx, page)
}

func save(ctx http.Context, page models.Page) http.Response {
	isNew := page.ID == 0
	before := map[string]any{"slug": page.Slug, "is_published": page.IsPublished, "sort_order": page.SortOrder}
	page.Slug = strings.TrimSpace(ctx.Request().Input("slug"))
	page.IsPublished = ctx.Request().Input("is_published") == "1"
	page.SortOrder, _ = strconv.Atoi(ctx.Request().Input("sort_order", "0"))
	texts := map[string]Translation{}
	for _, locale := range web.Locales {
		texts[locale] = Translation{
			Title:       ctx.Request().Input("title_" + locale),
			Description: ctx.Request().Input("description_" + locale),
			Body:        ctx.Request().Input("body_" + locale),
		}
	}
	errors := map[string]string{}
	if !ValidSlug(page.Slug) {
		errors["slug"] = "Use lower-case letters, digits and dashes (about-us)."
	} else {
		taken, _ := facades.Orm().Query().Model(&models.Page{}).Where("slug", page.Slug).Where("id <> ?", page.ID).Exists()
		if taken {
			errors["slug"] = "Another page already uses this address."
		}
	}
	if strings.TrimSpace(texts["en"].Title) == "" || CleanHTML(texts["en"].Body) == "" {
		errors["en"] = "English needs a title and text; other languages are optional."
	}
	if len(errors) > 0 {
		formURL := "/admin/pages/create"
		if !isNew {
			formURL = "/admin/pages/" + strconv.Itoa(int(page.ID)) + "/edit"
		}
		return adminlayout.BackWithErrors(ctx, formURL, errors)
	}
	if err := facades.Orm().Query().Save(&page); err != nil {
		return ctx.Response().Redirect(http.StatusSeeOther, "/admin/pages?error=save")
	}
	if err := SaveTranslations(page.ID, texts); err != nil {
		return ctx.Response().Redirect(http.StatusSeeOther, "/admin/pages/"+strconv.Itoa(int(page.ID))+"/edit?error=save")
	}
	if user := auth.CurrentUser(ctx); user != nil {
		event, description := "updated", "updated page"
		if isNew {
			event, description = "created", "created page"
		}
		activity.In("pages").CausedBy(user.ID).PerformedOn("page", page.ID).Event(event).
			Changes(before, map[string]any{"slug": page.Slug, "is_published": page.IsPublished, "sort_order": page.SortOrder}).
			LogQuietly(description)
	}
	return ctx.Response().Redirect(http.StatusSeeOther, "/admin/pages/"+strconv.Itoa(int(page.ID))+"?saved=page")
}
