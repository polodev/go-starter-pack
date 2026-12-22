package contact

import (
	"net/url"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/goravel/framework/contracts/http"

	adminlayout "goravel/app-modules/admin-layout"
	"goravel/app-modules/auth"
	"goravel/app-modules/contact/models"
	"goravel/app/activity"
	"goravel/app/facades"
)

const perPage = 50

// AdminIndex is GET /admin/contacts: newest first, by ?status= and ?q= (name, email or subject).
func AdminIndex(ctx http.Context) http.Response {
	filters := map[string]string{"status": strings.TrimSpace(ctx.Request().Query("status")), "q": strings.TrimSpace(ctx.Request().Query("q"))}
	query := facades.Orm().Query().Model(&models.Contact{}).OrderBy("id", "desc")
	if filters["status"] != "" {
		query = query.Where("status", filters["status"])
	}
	if filters["q"] != "" {
		// LOWER on both sides: LIKE ignores case on MySQL but not on PostgreSQL.
		like := "%" + strings.ToLower(filters["q"]) + "%"
		query = query.Where("(LOWER(name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(subject) LIKE ?)", like, like, like)
	}
	var messages []models.Contact
	var total int64
	page := adminlayout.PageParam(ctx)
	_ = query.Paginate(page, perPage, &messages, &total)
	waiting, _ := facades.Orm().Query().Model(&models.Contact{}).Where("status", models.StatusNew).Count()
	rows := make([]messageRow, 0, len(messages))
	for _, message := range messages {
		rows = append(rows, toRow(message, false))
	}
	return adminlayout.Page(ctx, "admin/contacts/ContactsIndexPage", "Contact messages", []adminlayout.Crumb{{Label: "Contact messages"}},
		map[string]any{"messages": rows, "filters": filters, "statuses": models.Statuses, "waiting": waiting,
			"pagination": adminlayout.Paginate(page, perPage, total)})
}

// messageRow is a contact message for the admin screens; the text and sender address only on the show page.
type messageRow struct {
	ID        uint   `json:"id"`
	CreatedAt string `json:"created_at"`
	Name      string `json:"name"`
	Email     string `json:"email"`
	Subject   string `json:"subject"`
	Locale    string `json:"locale"`
	Status    string `json:"status"`
	RepliedAt string `json:"replied_at"`
	Message   string `json:"message,omitempty"`
	IPAddress string `json:"ip_address,omitempty"`
}

func toRow(message models.Contact, full bool) messageRow {
	row := messageRow{ID: message.ID, Name: message.Name, Email: message.Email, Subject: message.SubjectText(),
		Locale: message.Locale, Status: message.Status}
	if message.CreatedAt != nil {
		row.CreatedAt = message.CreatedAt.ToDateTimeString()
	}
	if message.RepliedAt != nil {
		row.RepliedAt = message.RepliedAt.Format("2006-01-02 15:04")
	}
	if full {
		row.Message = message.Message
		if message.IPAddress != nil {
			row.IPAddress = *message.IPAddress
		}
	}
	return row
}

func find(ctx http.Context) (models.Contact, bool) {
	var message models.Contact
	id := adminlayout.IDParam(ctx)
	if id == 0 || facades.Orm().Query().Where("id", id).First(&message) != nil || message.ID == 0 {
		return message, false
	}
	return message, true
}

// AdminShow is GET /admin/contacts/{id}: the whole message, a reply link and the status form.
func AdminShow(ctx http.Context) http.Response {
	message, ok := find(ctx)
	if !ok {
		return adminlayout.NotFound(ctx)
	}
	id := strconv.Itoa(int(message.ID))
	subject := message.SubjectText()
	if subject == "" {
		subject = facades.Config().GetString("app.name")
	}
	reply := "mailto:" + message.Email + "?subject=" + url.PathEscape("Re: "+subject)
	return adminlayout.Page(ctx, "admin/contacts/ContactShowPage", "Message "+id,
		[]adminlayout.Crumb{{Label: "Contact messages", Href: "/admin/contacts"}, {Label: id}},
		map[string]any{"message": toRow(message, true), "statuses": models.Statuses, "reply_link": reply})
}

// AdminStatus is POST /admin/contacts/{id}/status (contacts.manage): new or replied.
func AdminStatus(ctx http.Context) http.Response {
	message, ok := find(ctx)
	if !ok {
		return adminlayout.NotFound(ctx)
	}
	status := ctx.Request().Input("status")
	back := "/admin/contacts/" + strconv.Itoa(int(message.ID))
	if !slices.Contains(models.Statuses, status) {
		return ctx.Response().Redirect(http.StatusSeeOther, back+"?error=status")
	}
	changes := map[string]any{"status": status, "updated_at": time.Now().UTC(), "replied_at": nil}
	if status == models.StatusReplied {
		changes["replied_at"] = time.Now().UTC()
	}
	if _, err := facades.Orm().Query().Model(&models.Contact{}).Where("id", message.ID).Update(changes); err != nil {
		return ctx.Response().Redirect(http.StatusSeeOther, back+"?error=status")
	}
	if user := auth.CurrentUser(ctx); user != nil {
		activity.In("contacts").CausedBy(user.ID).PerformedOn("contact", message.ID).Event("status_changed").
			Changes(map[string]any{"status": message.Status}, map[string]any{"status": status}).LogQuietly("changed a contact message's status")
	}
	return ctx.Response().Redirect(http.StatusSeeOther, back+"?saved=status")
}

// AdminDelete is POST /admin/contacts/{id}/delete (contacts.manage).
func AdminDelete(ctx http.Context) http.Response {
	message, ok := find(ctx)
	if !ok {
		return adminlayout.NotFound(ctx)
	}
	if _, err := facades.Orm().Query().Where("id", message.ID).Delete(&models.Contact{}); err != nil {
		return ctx.Response().Redirect(http.StatusSeeOther, "/admin/contacts?error=delete")
	}
	if user := auth.CurrentUser(ctx); user != nil {
		// No name or email in the entry: a deletion may be someone asking to be forgotten.
		activity.In("contacts").CausedBy(user.ID).PerformedOn("contact", message.ID).Event("deleted").
			LogQuietly("deleted a contact message")
	}
	return ctx.Response().Redirect(http.StatusSeeOther, "/admin/contacts?saved=deleted")
}
