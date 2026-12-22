# Go starter pack

A Laravel-style starter for Go, built on [Goravel](https://www.goravel.dev) v1.18 (Laravel's structure and names in Go:
artisan, facades, migrations, ORM, queues, scheduler, mail, AI). Features are modules in `app-modules/`, like
internachi/modular. The sister project of the Rust starter pack, for people who come from Laravel.

## What is integrated

- [x] **Modules** (`app-modules/<name>`) that register their own routes, migrations, commands, jobs, schedules,
      seeders, views, translations and admin menu; `make:module` creates and registers one
- [x] **Bilingual site** (English, Bangla): Goravel's translator, each module's `lang/<locale>.json`, a language switch
- [x] **Web login** with Goravel's session guard: register, login, logout, email verification, password reset,
      sign-in links by email, profile; CSRF on every form; login throttling; Laravel's `auth`, `verified` and `guest` middleware
- [x] **Token API** under `/api/v1/auth` (JWT guard) with Laravel's JSON shapes
- [x] **Sign in with Google** for the website (state, PKCE) and the API (ID tokens from mobile apps)
- [x] **Roles and permissions** (the Laravel apps' model): permissions and five ranked roles defined in code and synced,
      one role per person plus direct exceptions, wildcards, admin routes that fail closed, Goravel's Gate wired in
- [x] **Admin area** built with **Inertia + React + shadcn/ui**: sidebar from every module shown by permission,
      dashboard, users, the six-part roles panel, light and dark theme, floating-label forms (see below)
- [x] **Activity log** (Spatie laravel-activitylog compatible) with admin screens
- [x] **Media library** (Spatie laravel-medialibrary compatible): collections, avatars, private files, Cloudflare R2
- [x] **Bilingual pages** with per-part English fallback and cleaned staff HTML
- [x] **Contact form** with a honeypot, a rate limit and server validation, and an admin inbox
- [x] **Mail** through Goravel's mail, queued; Amazon SES through its SMTP interface
- [x] **PDF** from HTML and CSS with headless Chrome
- [x] **AI service** on Goravel's AI SDK (Claude, OpenAI, Gemini) with AI API logs and cost estimates
- [x] **Database queue** (Laravel's `jobs`, `failed_jobs`) and `queue:work`, with a **queue monitor** in the admin
      (every run recorded, pending and failed jobs, retry and delete); **backups** to a private R2 bucket with
      Spatie's retention (`backup:clean`) and freshness checks (`backup:monitor`, mail on failure)
- [x] **Security headers** on every answer: Content-Security-Policy, no framing, `nosniff`, HSTS in production
- [x] Tests on a separate `*_test` database, including real R2 round trips; conventions, tutorials, Supervisor config

## Modules

| Module | Owns |
|---|---|
| `site-layout` | public layout (header, footer, language and theme switch), home page, error page |
| `auth` | web login and registration, email verification, password reset, sign-in links, profile, token API |
| `social-auth` | sign in with Google for the website and the API (Socialite's idea) |
| `role-permission` | roles, permissions, assignments, fail-closed admin routes, `role-permission:sync` |
| `admin-layout` | Inertia admin shell (`adminlayout.Page`), dashboard, user screens, roles and permissions panel, demo user seeder |
| `activity-log` | Spatie `activity_log` screens and cleaning (writer: `app/activity`) |
| `media` | Spatie `media` table, collections, file serving, avatar page, admin media screen |
| `pdf` | HTML to PDF with headless Chrome, example invoice |
| `ai-service` | `aiservice.Chat` / `JSON`, AI API logs |
| `pages` | bilingual website pages |
| `queue-watcher` | queue monitor: history of every job run, pending and failed jobs, retry and delete |
| `contact` | public contact form (honeypot, rate limit, both languages) and the admin inbox |

App-wide pieces outside the modules: `app/modular` (the module system), `app/web` (web middleware group, page data,
templates), `app/activity` (activity writer), `app/storage` (R2 driver), `app/services/backup`, `app/support`.
The admin's React code lives in `resources/js` (pages under `resources/js/pages/admin/...`) and `resources/css/admin.css`.

## Public pages are Go templates, the admin is Inertia

- **Public pages** (home, pages, contact, login, account) stay server-rendered Go templates (`web.View`). Search
  engines and link previews get complete HTML, so a public page is **never** an Inertia page.
- **The admin** (`/admin/...`) is [Inertia](https://inertiajs.com) through `github.com/goravel/inertia`: a Go
  handler gathers the data and calls `adminlayout.Page(ctx, "admin/users/UsersIndexPage", title, crumbs, props)`;
  React renders `resources/js/pages/admin/users/UsersIndexPage.tsx` with [shadcn/ui](https://ui.shadcn.com)
  components (`resources/js/components/ui`). Props are explicit snake_case DTOs, never ORM models.
- A failed form answers `adminlayout.BackWithErrors(ctx, formURL, errors)`: the errors are flashed, the browser goes
  back to the form and the field shows its message.

## Form style: floating labels

Admin forms use **floating labels**, the style of the Dokani apps: the label sits small (12px) inside the top of the
outlined box, always visible, and the value is 15px below it. Boxes are 44px high, so they line up with buttons;
the error shows red under the box. Use the components in `resources/js/components/admin/FloatingField.tsx`:

```tsx
<FloatingInput label="Email" type="email" value={form.data.email}
  onChange={(event) => form.setData('email', event.target.value)} error={form.errors.email} required />
<FloatingSelect label="Role" value={form.data.role} onChange={...}>...</FloatingSelect>
<FloatingTextarea label="Text" rows={8} mono value={...} onChange={...} />
```

Checkboxes, switches and buttons stay shadcn components. Do not put a label above a box or a placeholder in place of
a label.

## Requirements

Go 1.25 or newer, Node.js 20 or newer (only to change the admin's front end), MariaDB/MySQL, `mysqldump` for backups, Chrome for PDFs, and locally a mail catcher such as
Mailpit. R2 keys and AI keys are optional (the tests that need them skip themselves).

## Run it

```sh
cp .env.example .env
go run . artisan key:generate
go run . artisan jwt:secret
mysql -uroot -e "CREATE DATABASE go_starter CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
mysql -uroot -e "CREATE DATABASE go_starter_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
go run . artisan migrate
go run . artisan role-permission:sync
go run . artisan db:seed --force       # About, Privacy policy, Terms in both languages
go run . artisan db:seed --seeder=DemoUserSeeder   # local only: demo@starter.com / secret, developer role
go run .                               # http://127.0.0.1:3200, plus a queue worker and the scheduler
```

The demo user seeder runs only when `APP_ENV=local`; sign in at `/login` and open `/admin`.

The admin's built JavaScript and CSS are committed in `public/build`, so `go run .` works without Node. After
changing anything under `resources/js` or `resources/css`:

```sh
npm install          # once
npm run build        # writes public/build; restart the app (it reads the build manifest at start-up)
npm run dev          # the same build, again on every save (no Vite dev server: the CSP allows this site's scripts only)
npm run typecheck
```

Make yourself the first developer after registering on the site:

```sh
go run . artisan role-permission:assign --email=you@example.com --role=developer
```

Live reload: install [Air](https://github.com/air-verse/air) (`go install github.com/air-verse/air@latest`) and run
`air` (it restarts after `npm run dev` writes a new build too). After adding Tailwind classes to a public template,
rebuild the public CSS:
`./tools/tailwindcss -c tailwind.config.js -i resources/css/input.css -o public/css/app.css --minify`
(Tailwind standalone CLI v3.4 in `tools/`).

## Laravel to Go, at a glance

| Laravel | Here |
|---|---|
| `php artisan ...` | `go run . artisan ...` (or `./artisan ...`) |
| `php artisan make:controller/model/migration/job/command` | `go run . artisan make:...` |
| `php artisan module:make` (internachi/modular) | `go run . artisan make:module <name>` |
| `routes/web.php`, `routes/api.php` | each module's `Routes()`; `web.Group(...)` is the `web` middleware group |
| `auth`, `verified`, `guest` middleware | `&auth.Authenticate{}`, `&auth.Verified{}`, `&auth.Guest{}` |
| `@can('users.view')` | `{{ if call .can "users.view" }}` in templates, `can('users.view')` (`useCan`) in admin React pages |
| `Inertia::render('Users/Index', [...])` | `adminlayout.Page(ctx, "admin/users/UsersIndexPage", title, crumbs, props)` |
| `__('auth.login')` | `{{ t .lang "auth.title-login" }}` in templates, `web.T(ctx, ...)` in Go |
| `Storage::disk('s3')` | `facades.Storage().Disk("r2_public")` |
| `Mail::to(...)->queue(...)` | `facades.Mail().To(...).Content(...).Queue()` |
| `php artisan queue:work --queue=emails` | `go run . artisan queue:work --queue=emails` |
| `php artisan test` | `go test ./...` |

## Tests

```sh
gofmt -l .
go vet ./...
go test ./... -count=1
```

Tests use `DB_TEST_DATABASE` (default `<DB_DATABASE>_test`) and refuse any other database. Web tests drive pages like
a browser (session cookie, CSRF token); admin tests read the Inertia page object (`inertia(t, body)`: component,
props, errors and the viewer's permissions). The R2 tests write to the real buckets and delete what they write. The SES test sends one mail to Amazon's mailbox
simulator (it reaches no person). AI tests
use provider `fake`, so no paid API is called.

## Docs

- `AGENTS.md` and `CLAUDE.md`: how to work in this repository (also for AI assistants)
- `docs/CONVENTIONS.md`: the rules
- `tutorials/`: numbered walkthroughs, start at `tutorials/00-index.md`
