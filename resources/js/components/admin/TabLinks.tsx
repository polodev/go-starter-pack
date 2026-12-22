import { Link } from '@inertiajs/react'
import { cn } from '@/lib/utils'

// Underlined tab links between related screens (each tab is its own address).
export function TabLinks({ tabs, active, testid }: { tabs: { key: string; label: string; href: string }[]; active: string; testid?: string }) {
  return (
    <nav className="mb-5 flex flex-wrap gap-1 overflow-x-auto border-b text-sm" data-testid={testid}>
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          className={cn(
            '-mb-px border-b-2 px-3 py-2 whitespace-nowrap transition-colors',
            tab.key === active ? 'border-primary font-semibold text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
