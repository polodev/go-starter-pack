import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

// Coloured status words. tone picks the colour; the text is shown as given.
const tones = {
  success: 'border-success/30 bg-success/10 text-success',
  danger: 'border-destructive/30 bg-destructive/10 text-destructive',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  info: 'border-primary/30 bg-primary/10 text-primary',
  muted: 'border-border bg-muted text-muted-foreground',
}

export type Tone = keyof typeof tones

export function StatusBadge({ text, tone, testid }: { text: string; tone: Tone; testid?: string }) {
  return <Badge variant="outline" className={cn('font-medium', tones[tone])} data-testid={testid}>{text}</Badge>
}
