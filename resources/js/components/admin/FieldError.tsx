// A field's validation message from the server (props.errors, flashed by adminlayout.BackWithErrors).
export function FieldError({ message, testid }: { message?: string; testid?: string }) {
  if (!message) return null
  return <p className="mt-1 text-sm text-destructive" data-testid={testid}>{message}</p>
}
