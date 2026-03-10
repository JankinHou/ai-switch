import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { Plus, RefreshCw, Trash2 } from 'lucide-react'
import { queryKeys } from '@/lib/query/client'
import { mcpApi } from '@/lib/api'
import type { McpServer, McpApps } from '@/types'

const DEFAULT_APPS: McpApps = { claudeCode: false, qwenCode: false, kilocodeCliCode: false, openclaw: false }

const APP_KEYS: { key: keyof McpApps; label: string }[] = [
  { key: 'claudeCode', label: 'Claude Code' },
  { key: 'qwenCode', label: 'Qwen Code' },
  { key: 'kilocodeCliCode', label: 'Kilo Code' },
  { key: 'openclaw', label: 'OpenClaw' },
]

export function McpPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', command: '', args: '', apps: { ...DEFAULT_APPS } })

  const { data: servers = [], isLoading } = useQuery({
    queryKey: queryKeys.mcp,
    queryFn: mcpApi.getAll,
  })

  const createMut = useMutation({
    mutationFn: mcpApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.mcp }); setShowForm(false); resetForm() },
  })

  const deleteMut = useMutation({
    mutationFn: mcpApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.mcp }),
  })

  const syncMut = useMutation({
    mutationFn: mcpApi.syncToTools,
  })

  const resetForm = () => setForm({ name: '', command: '', args: '', apps: { ...DEFAULT_APPS } })

  const handleCreate = () => {
    createMut.mutate({
      name: form.name,
      server: {
        command: form.command,
        args: form.args.split(' ').filter(Boolean),
      },
      apps: form.apps,
      description: undefined,
      tags: [],
      createdAt: Date.now(),
    } as Omit<McpServer, 'id'>)
  }

  return (
    <div className="p-6 h-full overflow-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[hsl(var(--foreground))]">{t('mcp.title')}</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">{t('mcp.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => syncMut.mutate()}
            disabled={syncMut.isPending}
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-md border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
          >
            <RefreshCw size={14} className={syncMut.isPending ? 'animate-spin' : ''} />
            {t('mcp.syncAll')}
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm rounded-md bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity"
          >
            <Plus size={14} />
            {t('mcp.add')}
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="mb-6 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5">
          <h2 className="text-sm font-medium text-[hsl(var(--foreground))] mb-4">{t('mcp.add')}</h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">{t('mcp.name')} *</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">{t('mcp.command')} *</label>
              <input value={form.command} onChange={e => setForm(p => ({ ...p, command: e.target.value }))}
                placeholder="npx, node, python..."
                className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">{t('mcp.args')}</label>
              <input value={form.args} onChange={e => setForm(p => ({ ...p, args: e.target.value }))}
                placeholder="-y @modelcontextprotocol/server-filesystem /path"
                className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-2 block">{t('mcp.enabledFor')}</label>
              <div className="flex flex-wrap gap-3">
                {APP_KEYS.map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={form.apps[key]}
                      onChange={e => setForm(p => ({ ...p, apps: { ...p.apps, [key]: e.target.checked } }))}
                      className="accent-[hsl(var(--primary))]" />
                    <span className="text-xs text-[hsl(var(--foreground))]">{label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={handleCreate} disabled={createMut.isPending || !form.name || !form.command}
                className="flex-1 py-2 text-sm rounded-md bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity disabled:opacity-50">
                {t('common.save')}
              </button>
              <button onClick={() => { setShowForm(false); resetForm() }}
                className="flex-1 py-2 text-sm rounded-md border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors">
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Server List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-32 text-[hsl(var(--muted-foreground))]">
          <RefreshCw size={16} className="animate-spin mr-2" />{t('common.loading')}
        </div>
      ) : servers.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 text-[hsl(var(--muted-foreground))]">
          <p className="text-sm">{t('common.noData')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {servers.map(server => (
            <div key={server.id} className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-medium text-[hsl(var(--foreground))]">{server.name}</div>
                  <div className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5 font-mono">
                    {(server.server as any).command} {((server.server as any).args ?? []).join(' ')}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {APP_KEYS.filter(({ key }) => server.apps[key]).map(({ label }) => (
                      <span key={label} className="text-xs px-1.5 py-0.5 rounded bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]">{label}</span>
                    ))}
                  </div>
                </div>
                <button onClick={() => deleteMut.mutate(server.id)}
                  className="p-1.5 rounded-md text-[hsl(var(--muted-foreground))] hover:text-red-400 hover:bg-[hsl(var(--accent))] transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
