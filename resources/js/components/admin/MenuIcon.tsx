// Sidebar icons. A module names its icon in AdminMenu (Icon: "users"); add the lucide icon here when a new module
// uses a new name. Unknown names show a dot, so a missing icon never breaks the sidebar.
import {
  CircleDot, FileText, History, Image, LayoutDashboard, ListChecks, Mail, ShieldCheck, Sparkles, Users,
  type LucideIcon,
} from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  'layout-dashboard': LayoutDashboard,
  users: Users,
  'shield-check': ShieldCheck,
  history: History,
  sparkles: Sparkles,
  'file-text': FileText,
  mail: Mail,
  image: Image,
  'list-checks': ListChecks,
}

export function MenuIcon({ name }: { name: string }) {
  const Icon = icons[name] ?? CircleDot
  return <Icon />
}
