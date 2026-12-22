// shadcn class name joiner: merges Tailwind classes so later ones win. Every shadcn component imports it.
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
