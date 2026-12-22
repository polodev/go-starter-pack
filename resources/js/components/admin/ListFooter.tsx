import { Link } from '@inertiajs/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Pagination } from '@/types/admin'

// Row count plus Previous/Next. Links keep the current filters: only ?page= changes.
function pageHref(page: number) {
  const url = new URL(window.location.href)
  url.searchParams.set('page', String(page))
  return url.pathname + url.search
}

export function ListFooter({ pagination, noun }: { pagination: Pagination; noun: string }) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <span data-testid="list-total">{pagination.total} {noun}</span>
      {(pagination.prev > 0 || pagination.next > 0) && (
        <div className="flex items-center gap-2">
          <span>Page {pagination.page} of {Math.max(pagination.pages, 1)}</span>
          <Button variant="outline" size="sm" disabled={pagination.prev < 1} asChild={pagination.prev > 0}>
            {pagination.prev > 0 ? <Link href={pageHref(pagination.prev)} preserveScroll><ChevronLeft /> Previous</Link> : <span><ChevronLeft /> Previous</span>}
          </Button>
          <Button variant="outline" size="sm" disabled={pagination.next < 1} asChild={pagination.next > 0}>
            {pagination.next > 0 ? <Link href={pageHref(pagination.next)} preserveScroll>Next <ChevronRight /></Link> : <span>Next <ChevronRight /></span>}
          </Button>
        </div>
      )}
    </div>
  )
}
