// The admin shell: shadcn sidebar (sections and links from every module's AdminMenu, already filtered by
// permission on the server), top bar with breadcrumb, theme switch and the signed-in person, and the
// ?saved= / ?error= banner. Pages render inside <main>.
import { Link, usePage } from '@inertiajs/react'
import { Fragment, type ReactNode } from 'react'
import { ExternalLink, LogOut, Moon, Sun } from 'lucide-react'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
} from '@/components/ui/sidebar'
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { MenuIcon } from '@/components/admin/MenuIcon'
import type { SharedProps } from '@/types/admin'

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || '?'
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const { shell, document: doc } = usePage<SharedProps>().props
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" data-testid="admin-sidebar">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link href="/admin">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
                    {shell.app_name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="grid leading-tight">
                    <span className="truncate font-semibold">{shell.app_name}</span>
                    <span className="truncate text-xs text-muted-foreground">Admin</span>
                  </span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          {shell.menu.map((section) => (
            <SidebarGroup key={section.name}>
              <SidebarGroupLabel>{section.name}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {section.links.map((link) => (
                    <SidebarMenuItem key={link.href}>
                      <SidebarMenuButton asChild isActive={link.active} tooltip={link.label}>
                        <Link href={link.href} data-testid="menu-link">
                          <MenuIcon name={link.icon} />
                          <span>{link.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Open the site">
                <a href="/">
                  <ExternalLink />
                  <span>Open the site</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <Breadcrumb data-testid="breadcrumb" className="min-w-0 flex-1">
            <BreadcrumbList>
              {shell.crumbs.map((crumb, index) => (
                <Fragment key={index}>
                  {index > 0 && <BreadcrumbSeparator />}
                  <BreadcrumbItem>
                    {crumb.href && index < shell.crumbs.length - 1 ? (
                      <BreadcrumbLink asChild>
                        <Link href={crumb.href}>{crumb.label}</Link>
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage className="truncate">{crumb.label}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
          {/* public/js/theme.js handles every [data-theme-toggle] click and remembers the choice. */}
          <Button variant="ghost" size="icon" data-theme-toggle aria-label="Light or dark">
            <Sun className="hidden dark:block" />
            <Moon className="dark:hidden" />
          </Button>
          {shell.user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 px-2" data-testid="user-menu">
                  <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {initials(shell.user.name)}
                  </span>
                  <span className="hidden max-w-40 truncate text-sm sm:inline">{shell.user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="grid">
                  <span className="truncate">{shell.user.name}</span>
                  <span className="truncate text-xs font-normal text-muted-foreground">{shell.user.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <a href="/account/profile">My account</a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  {/* A plain form, so signing out also works while the page is still loading its scripts. */}
                  <form method="post" action="/logout" className="w-full">
                    <input type="hidden" name="_token" value={doc.csrf_token} />
                    <button type="submit" className="flex w-full items-center gap-2" data-testid="logout">
                      <LogOut className="size-4" /> Sign out
                    </button>
                  </form>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </header>
        <main className="flex-1 p-4 md:p-6">
          <div className="mx-auto w-full max-w-6xl">
            {shell.status && (
              <Alert
                variant={shell.status.kind === 'error' ? 'destructive' : 'default'}
                className={shell.status.kind === 'saved' ? 'mb-4 border-success/40 text-success' : 'mb-4'}
                data-testid="status"
              >
                <AlertDescription className={shell.status.kind === 'saved' ? 'text-success' : undefined}>
                  {shell.status.message}
                </AlertDescription>
              </Alert>
            )}
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
