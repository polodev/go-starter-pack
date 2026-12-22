// The props every admin page receives (app-modules/admin-layout/page.go: Page and Shell). Keep both in step.
export type Crumb = { label: string; href: string }
export type MenuLink = { label: string; href: string; icon: string; active: boolean }
export type MenuSection = { name: string; links: MenuLink[] }
export type Shell = {
  app_name: string
  title: string
  crumbs: Crumb[]
  menu: MenuSection[]
  user: { name: string; email: string } | null
  permissions: string[]
  status: { kind: 'saved' | 'error'; message: string } | null
}
export type SharedProps = {
  document: { lang: string; title: string; csrf_token: string }
  shell: Shell
  errors: Record<string, string>
  flash: Record<string, string>
}
export type Pagination = { total: number; page: number; pages: number; prev: number; next: number }
