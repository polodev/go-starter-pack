// shadcn Sonner toaster. Changed from the shadcn default only to read the panel theme from the <html class="dark">
// that public/js/theme.js sets (the shadcn version uses next-themes, which these panels do not use).
import type * as React from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const theme = typeof document !== "undefined" && document.documentElement.classList.contains("dark") ? "dark" : "light"
  return (
    <Sonner
      theme={theme}
      className="toaster group"
      style={{ "--normal-bg": "var(--popover)", "--normal-text": "var(--popover-foreground)", "--normal-border": "var(--border)" } as React.CSSProperties}
      {...props}
    />
  )
}

export { Toaster }
