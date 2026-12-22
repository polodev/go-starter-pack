import { router } from '@inertiajs/react'
import { useState, type ReactNode } from 'react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

// A button that asks first, then POSTs to href (delete, clean, retry...). The server answers with a 303 back to
// a page, whose ?saved= or ?error= banner tells how it went.
export function ConfirmAction({
  href, label, title, description, confirmLabel, destructive = true, testid, size = 'sm', variant, icon,
}: {
  href: string
  label: ReactNode
  title: string
  description: ReactNode
  confirmLabel?: string
  destructive?: boolean
  testid?: string
  size?: 'sm' | 'default'
  variant?: 'outline' | 'destructive' | 'ghost' | 'link'
  icon?: ReactNode
}) {
  const [busy, setBusy] = useState(false)
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size={size} variant={variant ?? (destructive ? 'destructive' : 'outline')} data-testid={testid}>
          {icon}{label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={busy}
            className={destructive ? 'bg-destructive text-white hover:bg-destructive/90' : undefined}
            onClick={() => router.post(href, {}, { onStart: () => setBusy(true), onFinish: () => setBusy(false) })}
          >
            {confirmLabel ?? 'Yes, continue'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
