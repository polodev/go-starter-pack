import { usePage } from '@inertiajs/react'
import type { SharedProps } from '@/types/admin'

// useCan answers whether the signed-in person holds a permission, to show or hide a button. It is a convenience
// only: every admin route checks its permission on the server again.
export function useCan() {
  const { shell } = usePage<SharedProps>().props
  return (key: string) => shell.permissions.includes(key)
}
