import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Wrench,
  Building2,
  Puzzle,
  Zap,
  Globe,
  ShieldCheck,
  Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/tools', icon: Wrench, labelKey: 'nav.tools' },
  { to: '/providers', icon: Building2, labelKey: 'nav.providers' },
  { to: '/mcp', icon: Puzzle, labelKey: 'nav.mcp' },
  { to: '/skills', icon: Zap, labelKey: 'nav.skills' },
  { to: '/proxy', icon: Globe, labelKey: 'nav.proxy' },
  { to: '/env', icon: ShieldCheck, labelKey: 'nav.env' },
]

export function Sidebar() {
  const { t } = useTranslation()

  return (
    <aside className="flex flex-col w-[220px] h-full bg-[hsl(var(--card))] border-r border-[hsl(var(--border))] select-none shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 pt-10 pb-6">
        <div className="w-7 h-7 rounded-lg bg-[hsl(var(--primary))] flex items-center justify-center">
          <span className="text-[hsl(var(--primary-foreground))] text-xs font-bold">AI</span>
        </div>
        <span className="text-sm font-semibold text-[hsl(var(--foreground))] tracking-wide">ai-switch</span>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-0.5 px-3 flex-1">
        {navItems.map(({ to, icon: Icon, labelKey }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                isActive
                  ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] font-medium'
                  : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))]'
              )
            }
          >
            <Icon size={16} />
            <span>{t(labelKey)}</span>
          </NavLink>
        ))}
      </nav>

      {/* Settings at bottom */}
      <div className="px-3 pb-4">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
              isActive
                ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] font-medium'
                : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))]'
            )
          }
        >
          <Settings size={16} />
          <span>{t('nav.settings')}</span>
        </NavLink>
      </div>
    </aside>
  )
}
