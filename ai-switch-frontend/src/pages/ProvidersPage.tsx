import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Plus, RefreshCw } from 'lucide-react'
import { queryKeys } from '@/lib/query/client'
import { providersApi } from '@/lib/api'
import { ProviderCard } from '@/components/providers/ProviderCard'
import { ProviderForm } from '@/components/providers/ProviderForm'
import type { Provider } from '@/types'

export function ProvidersPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Provider | null>(null)

  const { data: providers = [], isLoading } = useQuery({
    queryKey: queryKeys.providers,
    queryFn: providersApi.getAll,
  })

  const createMut = useMutation({
    mutationFn: (data: Parameters<typeof providersApi.create>[0]) => providersApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.providers }); setShowForm(false) },
  })

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Provider> }) => providersApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.providers }); setEditing(null) },
  })

  const deleteMut = useMutation({
    mutationFn: providersApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.providers }),
  })

  const activateMut = useMutation({
    mutationFn: providersApi.activate,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.providers }),
  })

  return (
    <div className="p-6 h-full overflow-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[hsl(var(--foreground))]">{t('providers.title')}</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">{t('providers.subtitle')}</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm rounded-md bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity"
        >
          <Plus size={14} />
          {t('providers.add')}
        </button>
      </div>

      {/* Form Panel */}
      {(showForm || editing) && (
        <div className="mb-6 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5">
          <h2 className="text-sm font-medium text-[hsl(var(--foreground))] mb-4">
            {editing ? t('providers.edit') : t('providers.add')}
          </h2>
          <ProviderForm
            initial={editing ?? undefined}
            onSubmit={(data) => {
              if (editing) {
                updateMut.mutate({ id: editing.id, data: { ...data, id: editing.id, isActive: editing.isActive, createdAt: editing.createdAt, updatedAt: Date.now() } })
              } else {
                createMut.mutate({ ...data, isActive: false, models: data.models })
              }
            }}
            onCancel={() => { setShowForm(false); setEditing(null) }}
          />
        </div>
      )}

      {/* Provider List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-32 text-[hsl(var(--muted-foreground))]">
          <RefreshCw size={16} className="animate-spin mr-2" />
          {t('common.loading')}
        </div>
      ) : providers.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 text-[hsl(var(--muted-foreground))]">
          <p className="text-sm">{t('common.noData')}</p>
          <p className="text-xs mt-1">点击「添加供应商」开始配置</p>
        </div>
      ) : (
        <div className="space-y-3">
          {providers.map(p => (
            <ProviderCard
              key={p.id}
              provider={p}
              onActivate={(id) => activateMut.mutate(id)}
              onEdit={(provider) => setEditing(provider)}
              onDelete={(id) => deleteMut.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
