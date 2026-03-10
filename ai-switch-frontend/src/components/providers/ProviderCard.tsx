import { Building2, CheckCircle2, Trash2, Edit2, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { TOOLS } from '@/config/tools'
import type { Provider } from '@/types'

interface Props {
  provider: Provider
  onActivate: (id: string) => void
  onEdit: (provider: Provider) => void
  onDelete: (id: string) => void
}

export function ProviderCard({ provider, onActivate, onEdit, onDelete }: Props) {
  const targetToolInfos = TOOLS.filter(t => provider.targetTools?.includes(t.id))

  return (
    <div
      className={cn(
        'rounded-lg border p-4 transition-colors',
        provider.isActive
          ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.05)]'
          : 'border-[hsl(var(--border))] bg-[hsl(var(--card))]'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-md bg-[hsl(var(--muted))] flex items-center justify-center shrink-0">
            <Building2 size={16} className="text-[hsl(var(--muted-foreground))]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm text-[hsl(var(--foreground))] truncate">{provider.name}</span>
              {provider.isActive && (
                <span className="flex items-center gap-1 text-xs text-[hsl(var(--primary))] shrink-0">
                  <CheckCircle2 size={12} />
                  激活
                </span>
              )}
            </div>
            <div className="text-xs text-[hsl(var(--muted-foreground))] truncate mt-0.5">{provider.baseUrl}</div>
            {provider.defaultModel && (
              <div className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">模型: {provider.defaultModel}</div>
            )}
            {/* Target tools badges */}
            {targetToolInfos.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {targetToolInfos.map(tool => (
                  <span key={tool.id} className="text-xs px-1.5 py-0.5 rounded bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]">
                    {tool.icon} {tool.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {!provider.isActive && (
            <button
              onClick={() => onActivate(provider.id)}
              className="p-1.5 rounded-md text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] hover:bg-[hsl(var(--accent))] transition-colors"
              title="激活并同步到工具"
            >
              <Zap size={14} />
            </button>
          )}
          <button
            onClick={() => onEdit(provider)}
            className="p-1.5 rounded-md text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))] transition-colors"
            title="编辑"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={() => onDelete(provider.id)}
            className="p-1.5 rounded-md text-[hsl(var(--muted-foreground))] hover:text-red-400 hover:bg-[hsl(var(--accent))] transition-colors"
            title="删除"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
