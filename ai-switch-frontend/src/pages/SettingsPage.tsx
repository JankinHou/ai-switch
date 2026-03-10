import { useTranslation } from 'react-i18next'
import { Moon, Sun, Monitor, Globe } from 'lucide-react'
import { cn } from '@/lib/utils'

type Theme = 'dark' | 'light' | 'system'
type Language = 'zh' | 'en'

const THEMES: { value: Theme; icon: typeof Moon; label: string }[] = [
  { value: 'dark', icon: Moon, label: '深色' },
  { value: 'light', icon: Sun, label: '浅色' },
  { value: 'system', icon: Monitor, label: '跟随系统' },
]

export function SettingsPage() {
  const { t, i18n } = useTranslation()
  const currentTheme = (localStorage.getItem('theme') as Theme) ?? 'dark'
  const currentLang = i18n.language as Language

  const setTheme = (theme: Theme) => {
    localStorage.setItem('theme', theme)
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      root.classList.add(prefersDark ? 'dark' : 'light')
    } else {
      root.classList.add(theme)
    }
    // Force re-render
    window.dispatchEvent(new Event('theme-changed'))
  }

  const setLang = (lang: Language) => {
    i18n.changeLanguage(lang)
    localStorage.setItem('language', lang)
  }

  return (
    <div className="p-6 h-full overflow-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-[hsl(var(--foreground))]">{t('settings.title')}</h1>
      </div>

      <div className="max-w-lg space-y-6">
        {/* Theme */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5">
          <div className="text-sm font-medium text-[hsl(var(--foreground))] mb-4">{t('settings.theme')}</div>
          <div className="grid grid-cols-3 gap-2">
            {THEMES.map(({ value, icon: Icon, label }) => (
              <button
                key={value}
                onClick={() => setTheme(value)}
                className={cn(
                  'flex flex-col items-center gap-2 p-3 rounded-md border text-sm transition-colors',
                  currentTheme === value
                    ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]'
                    : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:border-[hsl(var(--foreground)/0.3)]'
                )}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5">
          <div className="text-sm font-medium text-[hsl(var(--foreground))] mb-4">{t('settings.language')}</div>
          <div className="grid grid-cols-2 gap-2">
            {[{ value: 'zh' as Language, label: '中文' }, { value: 'en' as Language, label: 'English' }].map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setLang(value)}
                className={cn(
                  'flex items-center justify-center gap-2 p-3 rounded-md border text-sm transition-colors',
                  currentLang === value
                    ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]'
                    : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
                )}
              >
                <Globe size={14} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* About */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5">
          <div className="text-sm font-medium text-[hsl(var(--foreground))] mb-3">{t('settings.about')}</div>
          <div className="space-y-2 text-sm text-[hsl(var(--muted-foreground))]">
            <div className="flex justify-between">
              <span>ai-switch</span>
              <span>v0.1.0</span>
            </div>
            <div className="flex justify-between">
              <span>框架</span>
              <span>Tauri 2 + React 18</span>
            </div>
            <div className="flex justify-between">
              <span>支持工具</span>
              <span>Claude Code / Qwen Code / Kilo Code / OpenClaw</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
