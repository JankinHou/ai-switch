import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { Plus, RefreshCw, Trash2 } from 'lucide-react'
import { queryKeys } from '@/lib/query/client'
import { skillsApi } from '@/lib/api'
import type { Skill, McpApps } from '@/types'

const DEFAULT_APPS: McpApps = { claudeCode: false, qwenCode: false, kilocodeCliCode: false, openclaw: false }

const APP_KEYS: { key: keyof McpApps; label: string }[] = [
  { key: 'claudeCode', label: 'Claude Code' },
  { key: 'qwenCode', label: 'Qwen Code' },
  { key: 'kilocodeCliCode', label: 'Kilo Code' },
  { key: 'openclaw', label: 'OpenClaw' },
]

export function SkillsPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', content: '', apps: { ...DEFAULT_APPS } })

  const { data: skills = [], isLoading } = useQuery({
    queryKey: queryKeys.skills,
    queryFn: skillsApi.getAll,
  })

  const createMut = useMutation({
    mutationFn: skillsApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.skills }); setShowForm(false); resetForm() },
  })

  const deleteMut = useMutation({
    mutationFn: skillsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.skills }),
  })

  const syncMut = useMutation({ mutationFn: skillsApi.syncToTools })

  const resetForm = () => setForm({ name: '', content: '', apps: { ...DEFAULT_APPS } })

  return (
    <div className="p-6 h-full overflow-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[hsl(var(--foreground))]">{t('skills.title')}</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">{t('skills.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => syncMut.mutate()} disabled={syncMut.isPending}
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-md border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors">
            <RefreshCw size={14} className={syncMut.isPending ? 'animate-spin' : ''} />
            {t('skills.syncAll')}
          </button>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm rounded-md bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity">
            <Plus size={14} />{t('skills.add')}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="mb-6 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5">
          <h2 className="text-sm font-medium text-[hsl(var(--foreground))] mb-4">{t('skills.add')}</h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">{t('skills.name')} *</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">{t('skills.content')} *</label>
              <textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                rows={6} placeholder="# Skill Name\n\nSkill content here..."
                className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))] font-mono resize-none" />
            </div>
            <div>
              <label className="text-xs text-[hsl(var(--muted-foreground))] mb-2 block">{t('skills.enabledFor')}</label>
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
              <button
                onClick={() => createMut.mutate({ name: form.name, content: form.content, apps: form.apps, createdAt: Date.now() } as Omit<Skill, 'id'>)}
                disabled={createMut.isPending || !form.name || !form.content}
                className="flex-1 py-2 text-sm rounded-md bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 disabled:opacity-50">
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

      {isLoading ? (
        <div className="flex items-center justify-center h-32 text-[hsl(var(--muted-foreground))]">
          <RefreshCw size={16} className="animate-spin mr-2" />{t('common.loading')}
        </div>
      ) : skills.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 text-[hsl(var(--muted-foreground))]">
          <p className="text-sm">{t('common.noData')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {skills.map(skill => (
            <div key={skill.id} className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[hsl(var(--foreground))] truncate">{skill.name}</div>
                  <div className="text-xs text-[hsl(var(--muted-foreground))] mt-1 line-clamp-2 font-mono">{skill.content.slice(0, 100)}...</div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {APP_KEYS.filter(({ key }) => skill.apps[key]).map(({ label }) => (
                      <span key={label} className="text-xs px-1.5 py-0.5 rounded bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]">{label}</span>
                    ))}
                  </div>
                </div>
                <button onClick={() => deleteMut.mutate(skill.id)}
                  className="p-1.5 rounded-md text-[hsl(var(--muted-foreground))] hover:text-red-400 hover:bg-[hsl(var(--accent))] transition-colors ml-2 shrink-0">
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
