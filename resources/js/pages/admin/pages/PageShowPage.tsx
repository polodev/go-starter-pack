import { Link } from '@inertiajs/react'
import { ExternalLink, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/admin/PageHeader'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { useCan } from '@/hooks/use-can'
import type { PageRow, TextRow } from './PagesIndexPage'

// GET /admin/pages/{id}: read-only, every stored language side by side (the HTML is shown as source).
export default function PageShowPage({ page, texts }: { page: PageRow; texts: TextRow[] }) {
  const can = useCan()
  return (
    <>
      <PageHeader
        description={
          <>Address: <a href={`/pages/${page.slug}`} target="_blank" rel="noopener" className="text-primary hover:underline">/pages/{page.slug}</a>{' '}
            <StatusBadge text={page.is_published ? 'published' : 'draft'} tone={page.is_published ? 'success' : 'muted'} /></>
        }
        actions={
          <>
            <Button asChild variant="outline">
              <a href={`/pages/${page.slug}`} target="_blank" rel="noopener" data-testid="view-on-site"><ExternalLink /> View on site</a>
            </Button>
            {can('pages.manage') && <Button asChild><Link href={`/admin/pages/${page.id}/edit`} data-testid="edit-button"><Pencil /> Edit</Link></Button>}
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {texts.map((text) => (
          <Card key={text.locale} data-testid={`text-${text.locale}`}>
            <CardHeader>
              <p className="text-xs font-semibold text-muted-foreground uppercase">{text.locale}</p>
              <CardTitle>{text.title}</CardTitle>
              <CardDescription>{text.description}</CardDescription>
            </CardHeader>
            <CardContent><pre className="font-mono text-xs whitespace-pre-wrap">{text.body}</pre></CardContent>
          </Card>
        ))}
      </div>
    </>
  )
}
