import { router } from '@inertiajs/react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'

// A GET filter form: submitting visits the same page with the values as the query (page resets to 1).
// children render the fields; values/setValue keep them in this component's state.
export function FilterBar({
  initial, children,
}: {
  initial: Record<string, string>
  children: (values: Record<string, string>, setValue: (key: string, value: string) => void) => ReactNode
}) {
  const [values, setValues] = useState(initial)
  const setValue = (key: string, value: string) => setValues((current) => ({ ...current, [key]: value }))
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const query = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== ''))
    router.get(window.location.pathname, query, { preserveState: true, preserveScroll: true })
  }
  return (
    <form onSubmit={submit} className="mb-4 flex flex-wrap items-end gap-2" data-testid="filters">
      {children(values, setValue)}
      <Button type="submit" variant="secondary" className="h-11"><Search /> Filter</Button>
    </form>
  )
}
