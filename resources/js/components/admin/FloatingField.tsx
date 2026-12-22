// Floating-label fields, the one form style of the admin (the same rule as Dokani's UI standard): the label is
// always visible, small (12px) and inside the outlined control; the value (15px) sits under it; single-line
// controls are 44px high; the error grows below. Use these instead of a separate <Label> above a plain input.
import { useId, type ComponentProps, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FieldError } from '@/components/admin/FieldError'

const box =
  'relative rounded-lg border border-input bg-card transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40 has-[[aria-invalid=true]]:border-destructive'
const labelClass = 'pointer-events-none absolute top-1.5 left-3 text-xs font-medium text-muted-foreground'
const control = 'w-full bg-transparent px-3 text-[15px] text-foreground outline-none placeholder:text-muted-foreground/60 disabled:opacity-50'

type Common = { label: ReactNode; error?: string; errorTestid?: string; className?: string; required?: boolean }

function Label({ id, label, required }: { id: string; label: ReactNode; required?: boolean }) {
  return (
    <label htmlFor={id} className={labelClass}>
      {label}
      {required && <span className="text-destructive"> *</span>}
    </label>
  )
}

export function FloatingInput({ label, error, errorTestid, className, required, id, ...props }: Common & ComponentProps<'input'>) {
  const generated = useId()
  const inputId = id ?? generated
  return (
    <div className={className}>
      <div className={box}>
        <Label id={inputId} label={label} required={required} />
        <input id={inputId} required={required} aria-invalid={error ? true : undefined} className={cn(control, 'h-11 pt-4')} {...props} />
      </div>
      <FieldError message={error} testid={errorTestid} />
    </div>
  )
}

export function FloatingSelect({
  label, error, errorTestid, className, required, id, children, ...props
}: Common & ComponentProps<'select'>) {
  const generated = useId()
  const selectId = id ?? generated
  return (
    <div className={className}>
      <div className={box}>
        <Label id={selectId} label={label} required={required} />
        <select
          id={selectId}
          required={required}
          aria-invalid={error ? true : undefined}
          className={cn(control, 'h-11 appearance-none pt-4 pr-9 [&>option]:bg-card')}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
      <FieldError message={error} testid={errorTestid} />
    </div>
  )
}

export function FloatingTextarea({
  label, error, errorTestid, className, required, id, mono, ...props
}: Common & ComponentProps<'textarea'> & { mono?: boolean }) {
  const generated = useId()
  const textareaId = id ?? generated
  return (
    <div className={className}>
      <div className={box}>
        <Label id={textareaId} label={label} required={required} />
        <textarea
          id={textareaId}
          required={required}
          aria-invalid={error ? true : undefined}
          className={cn(control, 'block min-h-28 resize-y pt-6 pb-2 leading-relaxed', mono && 'font-mono text-sm')}
          {...props}
        />
      </div>
      <FieldError message={error} testid={errorTestid} />
    </div>
  )
}
