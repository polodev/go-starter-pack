import { Link } from '@inertiajs/react'
import { Card, CardContent } from '@/components/ui/card'
import { PageHeader } from '@/components/admin/PageHeader'

type Stat = { label: string; value: number; href: string; testid: string }

// GET /admin: counts, each linking to its screen when the viewer may open it (href is empty otherwise).
export default function DashboardPage({ stats }: { stats: Stat[] }) {
  return (
    <>
      <PageHeader description="A quick look at the site." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => {
          const body = (
            <Card className="h-full gap-1 py-5 transition-colors hover:border-ring/50">
              <CardContent>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{stat.label}</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums" data-testid={stat.testid}>{stat.value}</p>
              </CardContent>
            </Card>
          )
          return stat.href ? <Link key={stat.testid} href={stat.href}>{body}</Link> : <div key={stat.testid}>{body}</div>
        })}
      </div>
    </>
  )
}
