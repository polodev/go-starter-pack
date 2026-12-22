// Boots the Inertia admin panel. A Go handler names its page by the path under ./pages without .tsx
// (adminlayout.Page(ctx, "admin/users/UsersIndexPage", ...)); only files ending in Page.tsx are pages.
import '../css/admin.css'
import { createInertiaApp, router } from '@inertiajs/react'
import { createRoot } from 'react-dom/client'
import type { ComponentType, ReactNode } from 'react'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AdminLayout } from '@/layouts/AdminLayout'

type PageModule = { default: ComponentType & { layout?: (page: ReactNode) => ReactNode } }
const pages = import.meta.glob<PageModule>('./pages/**/*Page.tsx')

// Goravel's CSRF check reads the X-CSRF-TOKEN header (or a _token field): send the session token, taken from the
// root page's meta tag, with every Inertia request.
router.on('before', (event) => {
  const token = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content
  if (token) event.detail.visit.headers['X-CSRF-TOKEN'] = token
})

createInertiaApp({
  progress: { delay: 250, color: '#e8a020', showSpinner: false },
  title: (title) => title,
  resolve: async (name) => {
    const page = pages[`./pages/${name}.tsx`]
    if (!page) throw new Error(`Inertia page not found: resources/js/pages/${name}.tsx`)
    const component = (await page()).default
    // Every admin page sits in the admin layout unless it chooses its own.
    component.layout ??= (child: ReactNode) => <AdminLayout>{child}</AdminLayout>
    return component
  },
  setup({ el, App, props }) {
    createRoot(el).render(
      <TooltipProvider>
        <App {...props} />
      </TooltipProvider>,
    )
  },
})
