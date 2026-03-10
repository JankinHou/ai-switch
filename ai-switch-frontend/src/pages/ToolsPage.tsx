import { useQuery, useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { Download, Trash2, RefreshCw, ExternalLink } from 'lucide-react'
import { queryKeys } from '@/lib/query/client'
import { toolsApi } from '@/lib/api'
import { TOOLS } from '@/config/tools'
import type { ToolStatus } from '@/types'
import { cn } from '@/lib/utils'

export function ToolsPage() {
  const { t } = useTranslation()
  const [activeOp, setActiveOp] = useState<Record<string, 'install' | 'uninstall' | 'update'>>( {})

  const { data: statuses = [], isLoading, refetch } = useQuery({
    queryKey: queryKeys.tools,
    queryFn: toolsApi.getAll,
    refetchInterval: false,
  })

  const installMut = useMutation({
    mutationFn: (toolId: string) => toolsApi.install(toolId),
    onMutate: (toolId) => setActiveOp(p => ({ ...p, [toolId]: 'install' })),
    onSettled: (_, __, toolId) => { setActiveOp(p => { const n = { ...p }; delete n[toolId]; return n }); refetch() },
  })

  const uninstallMut = useMutation({
    mutationFn: (toolId: string) => toolsApi.uninstall(toolId),
    onMutate: (toolId) => setActiveOp(p => ({ ...p, [toolId]: 'uninstall' })),
    onSettled: (_, __, toolId) => { setActiveOp(p => { const n = { ...p }; delete n[toolId]; return n }); refetch() },
  })

  const updateMut = useMutation({
    mutationFn: (toolId: string) => toolsApi.update(toolId),
    onMutate: (toolId) => setActiveOp(p => ({ ...p, [toolId]: 'update' })),
    onSettled: (_, __, toolId) => { setActiveOp(p => { const n = { ...p }; delete n[toolId]; return n }); refetch() },
  })

  const statusMap = Object.fromEntries(statuses.map(s => [s.id, s]))

  return (
    <div className="p-6 h-full overflow-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[hsl(var(--foreground))]">{t('tools.title')}</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">{t('tools.subtitle')}</p>
        </div>
        <button
          onClick={() => refetch()}
          className="p-2 rounded-md border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
          title="刷新状态"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {TOOLS.map(tool => {
          const status: ToolStatus | undefined = statusMap[tool.id]
          const op = activeOp[tool.id]
          const installed = status?.installed ?? false

          return (
            <div key={tool.id} className={cn(
              'rounded-lg border p-5 transition-colors',
              installed
                ? 'border-[hsl(var(--border))] bg-[hsl(var(--card))]'
                : 'border-[hsl(var(--border))] bg-[hsl(var(--card))] opacity-80'
            )}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{tool.icon}</span>
                  <div>
                    <div className="font-medium text-[hsl(var(--foreground))]">{tool.name}</div>
                    <div className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{tool.description}</div>
                  </div>
                </div>
                <div className={cn(
                  'text-xs px-2 py-0.5 rounded-full font-medium',
                  installed
                    ? 'bg-green-500/10 text-green-400'
                    : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'
                )}>
                  {installed ? t('tools.installed') : t('tools.notInstalled')}
                </div>
              </div>

              {installed && status?.version && (
                <div className="text-xs text-[hsl(var(--muted-foreground))] mb-3 font-mono">
                  {t('tools.version')}: {status.version}
                </div>
              )}

              {/* Log output removed - handled via Tauri events in future */}

              <div className="flex gap-2">
                {!installed ? (
                  <button
                    onClick={() => installMut.mutate(tool.id)}
                    disabled={!!op}
                    className="flex-1 flex items-center justify-center gap-2 py-1.5 text-sm rounded-md bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    {op === 'install' ? <RefreshCw size={13} className="animate-spin" /> : <Download size={13} />}
                    {op === 'install' ? t('tools.installing') : t('tools.install')}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => updateMut.mutate(tool.id)}
                      disabled={!!op}
                      className="flex-1 flex items-center justify-center gap-2 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors disabled:opacity-50"
                    >
                      {op === 'update' ? <RefreshCw size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                      {op === 'update' ? t('tools.updating') : t('tools.update')}
                    </button>
                    <button
                      onClick={() => uninstallMut.mutate(tool.id)}
                      disabled={!!op}
                      className="flex items-center justify-center gap-2 py-1.5 px-3 text-sm rounded-md border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-red-400 transition-colors disabled:opacity-50"
                    >
                      {op === 'uninstall' ? <RefreshCw size={13} className="animate-spin" /> : <Trash2 size={13} />}
                    </button>
                  </>
                )}
                <a
                  href={tool.homepage}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center py-1.5 px-3 text-sm rounded-md border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
                >
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
