import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { PROVIDER_PRESETS, PRESET_GROUPS } from '@/config/providers'
import type { Provider } from '@/types'

const schema = z.object({
  name: z.string().min(1, '请输入名称'),
  apiKey: z.string().optional(),
  baseUrl: z.string().url('请输入有效的 URL'),
  defaultModel: z.string().optional(),
  models: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  initial?: Provider
  onSubmit: (data: Omit<Provider, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>) => void
  onCancel: () => void
}

export function ProviderForm({ initial, onSubmit, onCancel }: Props) {
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initial?.name ?? '',
      apiKey: initial?.apiKey ?? '',
      baseUrl: initial?.baseUrl ?? '',
      defaultModel: initial?.defaultModel ?? '',
      models: initial?.models.join(',') ?? '',
    },
  })

  const onSelectPreset = (key: string) => {
    const preset = PROVIDER_PRESETS[key]
    if (!preset) return
    setValue('name', preset.name)
    setValue('baseUrl', preset.baseUrl)
    setValue('defaultModel', preset.defaultModel)
    setValue('models', preset.models.join(','))
  }

  const submit = (data: FormData) => {
    onSubmit({
      name: data.name,
      apiKey: data.apiKey || undefined,
      baseUrl: data.baseUrl,
      defaultModel: data.defaultModel || undefined,
      models: data.models ? data.models.split(',').map(s => s.trim()).filter(Boolean) : [],
    })
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      {/* Preset selector */}
      <div>
        <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1.5 block">从预设选择</label>
        <div className="space-y-2">
          {PRESET_GROUPS.map(group => (
            <div key={group.label}>
              <div className="text-xs text-[hsl(var(--muted-foreground))] mb-1">{group.label}</div>
              <div className="flex flex-wrap gap-1.5">
                {group.keys.map(key => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onSelectPreset(key)}
                    className="text-xs px-2 py-1 rounded-md border border-[hsl(var(--border))] hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))] transition-colors"
                  >
                    {PROVIDER_PRESETS[key]?.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-[hsl(var(--border))] pt-4 space-y-3">
        <div>
          <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">名称 *</label>
          <input {...register('name')} className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]" />
          {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">Base URL *</label>
          <input {...register('baseUrl')} className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]" />
          {errors.baseUrl && <p className="text-xs text-red-400 mt-1">{errors.baseUrl.message}</p>}
        </div>
        <div>
          <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">API Key</label>
          <input {...register('apiKey')} type="password" placeholder="sk-..." className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]" />
        </div>
        <div>
          <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">默认模型</label>
          <input {...register('defaultModel')} className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]" />
        </div>
        <div>
          <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">可用模型（逗号分隔）</label>
          <input {...register('models')} className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]" />
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <button type="submit" className="flex-1 py-2 text-sm rounded-md bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity font-medium">
          保存
        </button>
        <button type="button" onClick={onCancel} className="flex-1 py-2 text-sm rounded-md border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors">
          取消
        </button>
      </div>
    </form>
  )
}
