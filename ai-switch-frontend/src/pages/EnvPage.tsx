import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { ShieldCheck, RefreshCw, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'
import { queryKeys } from '@/lib/query/client'
import { envApi } from '@/lib/api'
import type { EnvCheckItem } from '@/types'
import { cn } from '@/lib/utils'

export function EnvPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [checked, setChecked] = useState(false)

  const { data: items = [], isLoading, refetch } = useQuery({
    queryKey: queryKeys.envChecks,
    queryFn: envApi.runChecks,
    enabled: false,
  })

  const fixMut = useMutation({
    mutationFn: (checkId: string) => envApi.fixItem(checkId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.envChecks }),
  })

  const handleCheck = async () => {
    setChecked(true)
    refetch()
  }

  const StatusIcon = ({ status }: { status: EnvCheckItem['status'] }) => {
    if (status === 'ok') return <CheckCircle2 size={16} className="text-green-400" />
    if (status === 'warn') return <AlertTriangle size={16} className="text-yellow-400" />
    if (status === 'error') return <XCircle size={16} className="text-red-400" />
    return <RefreshCw size={16} className="text-[hsl(var(--muted-foreground))] animate-spin" />
  }

  return (
    <div className="p-6 h-full overflow-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[hsl(var(--foreground))]">{t('env.title')}</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">{t('env.subtitle')}</p>
        </div>
        <button
          onClick={handleCheck}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 text-sm rounded-md bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isLoading ? <RefreshCw size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
          {isLoading ? t('env.checking') : t('env.runCheck')}
        </button>
      </div>

      {!checked ? (
        <div className="flex flex-col items-center justify-center h-48 text-[hsl(var(--muted-foreground))]">
          <ShieldCheck size={40} className="mb-3 opacity-30" />
          <p className="text-sm">点击「开始检查」检测运行环境</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(item => (
            <div key={item.id} className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <StatusIcon status={item.status} />
                  <div>
                    <div className="text-sm font-medium text-[hsl(var(--foreground))]">{item.name}</div>
                    <div className={cn(
                      'text-xs mt-0.5',
                      item.status === 'ok' ? 'text-green-400' : item.status === 'warn' ? 'text-yellow-400' : 'text-red-400'
                    )}>
                      {item.message}
                    </div>
                    {item.detail && (
                      <div className="text-xs text-[hsl(var(--muted-foreground))] mt-1">{item.detail}</div>
                    )}
                  </div>
                </div>
                {item.fixable && item.status !== 'ok' && (
                  <button
                    onClick={() => fixMut.mutate(item.id)}
                    disabled={fixMut.isPending}
                    className="text-xs px-3 py-1.5 rounded-md border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
                  >
                    {t('env.fix')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
