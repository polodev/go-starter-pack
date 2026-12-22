import { Link } from '@inertiajs/react'
import { ExternalLink, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/admin/PageHeader'
import { SimpleTable } from '@/components/admin/SimpleTable'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { useCan } from '@/hooks/use-can'

export type PageRow = { id: number; slug: string; sort_order: number; is_published: boolean; title?: string; languages?: string }
export type TextRow = { locale: string; title: string; description: string; body: string }

// GET /admin/pages: the bilingual content pages shown at /pages/{slug} (those stay server-rendered for search engines).
export default function PagesIndexPage({ pages }: { pages: PageRow[] }) {
  const can = useCan()
  return (
    <>
      <PageHeader
        actions={can('pages.manage') && <Button asChild><Link href="/admin/pages/create" data-testid="new-page"><Plus /> New page</Link></Button>}
      />
      <SimpleTable
        rows={pages}
        rowKey={(page) => page.id}
        rowTestid="page-row"
        empty="No pages. Run db:seed or add one."
        columns={[
          { header: 'ID', className: 'w-16', cell: (page) => <Link href={`/admin/pages/${page.id}`} className="font-medium text-primary hover:underline" data-testid="id-link">{page.id}</Link> },
          { header: 'Title', cell: (page) => <span className="font-medium">{page.title}</span> },
          { header: 'Address', cell: (page) => <a href={`/pages/${page.slug}`} target="_blank" rel="noopener" className="text-primary hover:underline">/pages/{page.slug}</a> },
          { header: 'Languages', cell: (page) => page.languages },
          { header: 'Published', cell: (page) => <StatusBadge text={page.is_published ? 'yes' : 'draft'} tone={page.is_published ? 'success' : 'muted'} /> },
          {
            header: 'Actions',
            className: 'text-right',
            cell: (page) => (
              <>
                <Link href={`/admin/pages/${page.id}`} className="text-primary hover:underline">Show</Link>
                {can('pages.manage') && <> · <Link href={`/admin/pages/${page.id}/edit`} className="text-primary hover:underline" data-testid="edit-link">Edit</Link></>}
                {' · '}
                <a href={`/pages/${page.slug}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-primary hover:underline" data-testid="view-on-site">
                  View on site <ExternalLink className="size-3.5" aria-hidden />
                </a>
              </>
            ),
          },
        ]}
      />
    </>
  )
}
