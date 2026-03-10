import { useQuery, useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useState, useEffect } from 'react'
import { Globe, CheckCircle2, Loader2 } from 'lucide-react'
import { queryKeys } from '@/lib/query/client'
import { proxyApi } from '@/lib/api'
import type { ProxyConfig } from '@/types'

const NPM_MIRRORS = [
  { value: 'official', label: '官方源 (npmjs.org)' },
  { value: 'taobao', label: '淘宝镜像（推荐国内）' },
  { value: 'custom', label: '自定义' },
] as const

const PIP_MIRRORS = [
  { value: 'official', label: '官方源 (pypi.org)' },
  { value: 'tuna', label: '清华镜像' },
  { value: 'aliyun', label: '阿里云镜像' },
  { value: 'custom', label: '自定义' },
] as const

const GITHUB_MIRRORS = [
  { value: 'official', label: '官方 (github.com)' },
  { value: 'ghproxy', label: 'ghp.ci 镜像（推荐）' },
  { value: 'mirror', label: 'hub.gitmirror.com' },
  { value: 'custom', label: '自定义' },
] as const

const TEST_URLS = [
  { label: 'Anthropic API', url: 'https://api.anthropic.com' },
  { label: 'OpenAI API', url: 'https://api.openai.com' },
  { label: 'DeepSeek API', url: 'https://api.deepseek.com' },
  { label: 'GitHub', url: 'https://github.com' },
  { label: 'npm Registry', url: 'https://registry.npmjs.org' },
]

const DEFAULT_FORM: ProxyConfig = {
  npmMirror: 'official',
  pipMirror: 'official',
  githubMirror: 'official',
}

export function ProxyPage() {
  const { t } = useTranslation()
  const [latencies, setLatencies] = useState<Record<string, number | 'error'>>({})
  const [testing, setTesting] = useState<string | null>(null)
  const [form, setForm] = useState<ProxyConfig>(DEFAULT_FORM)

  const { data: config } = useQuery({
    queryKey: queryKeys.proxyConfig,
    queryFn: proxyApi.getConfig,
  })

  // Sync loaded config into form state once
  useEffect(() => {
    if (config) setForm(config)
  }, [config])

  const setMut = useMutation({
    mutationFn: proxyApi.setConfig,
  })

  const handleTestUrl = async (url: string) => {
    setTesting(url)
    try {
      const ms = await proxyApi.testConnectivity(url)
      setLatencies(prev => ({ ...prev, [url]: ms }))
    } catch {
      setLatencies(prev => ({ ...prev, [url]: 'error' }))
    } finally {
      setTesting(null)
    }
  }

  return (
    <div className="p-6 h-full overflow-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-[hsl(var(--foreground))]">{t('proxy.title')}</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">{t('proxy.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Mirror config */}
        <div className="space-y-5">

          {/* npm Mirror */}
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
            <div className="text-sm font-medium text-[hsl(var(--foreground))] mb-3">{t('proxy.npmMirror')}</div>
            <div className="space-y-2">
              {NPM_MIRRORS.map(m => (
                <label key={m.value} className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="npmMirror"
                    value={m.value}
                    checked={form.npmMirror === m.value}
                    onChange={e => setForm(prev => ({ ...prev, npmMirror: e.target.value as ProxyConfig['npmMirror'] }))}
                    className="accent-[hsl(var(--primary))]"
                  />
                  <span className="text-sm text-[hsl(var(--foreground))]">{m.label}</span>
                </label>
              ))}
              {form.npmMirror === 'custom' && (
                <input
                  value={form.npmCustomUrl ?? ''}
                  onChange={e => setForm(prev => ({ ...prev, npmCustomUrl: e.target.value }))}
                  placeholder="https://"
                  className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]"
                />
              )}
            </div>
          </div>

          {/* pip Mirror */}
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
            <div className="text-sm font-medium text-[hsl(var(--foreground))] mb-3">{t('proxy.pipMirror')}</div>
            <div className="space-y-2">
              {PIP_MIRRORS.map(m => (
                <label key={m.value} className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="pipMirror"
                    value={m.value}
                    checked={form.pipMirror === m.value}
                    onChange={e => setForm(prev => ({ ...prev, pipMirror: e.target.value as ProxyConfig['pipMirror'] }))}
                    className="accent-[hsl(var(--primary))]"
                  />
                  <span className="text-sm text-[hsl(var(--foreground))]">{m.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* GitHub Mirror */}
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
            <div className="text-sm font-medium text-[hsl(var(--foreground))] mb-3">GitHub 镜像</div>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">加速 GitHub Release 下载和 git clone</p>
            <div className="space-y-2">
              {GITHUB_MIRRORS.map(m => (
                <label key={m.value} className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="githubMirror"
                    value={m.value}
                    checked={(form.githubMirror ?? 'official') === m.value}
                    onChange={e => setForm(prev => ({ ...prev, githubMirror: e.target.value as ProxyConfig['githubMirror'] }))}
                    className="accent-[hsl(var(--primary))]"
                  />
                  <span className="text-sm text-[hsl(var(--foreground))]">{m.label}</span>
                </label>
              ))}
              {form.githubMirror === 'custom' && (
                <input
                  value={form.githubCustomUrl ?? ''}
                  onChange={e => setForm(prev => ({ ...prev, githubCustomUrl: e.target.value }))}
                  placeholder="https://"
                  className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]"
                />
              )}
            </div>
          </div>

          {/* HTTP Proxy */}
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
            <div className="text-sm font-medium text-[hsl(var(--foreground))] mb-3">HTTP 代理</div>
            <div className="space-y-2">
              <div>
                <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">HTTP_PROXY</label>
                <input
                  value={form.httpProxy ?? ''}
                  onChange={e => setForm(prev => ({ ...prev, httpProxy: e.target.value }))}
                  placeholder="http://127.0.0.1:7890"
                  className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]"
                />
              </div>
              <div>
                <label className="text-xs text-[hsl(var(--muted-foreground))] mb-1 block">HTTPS_PROXY</label>
                <input
                  value={form.httpsProxy ?? ''}
                  onChange={e => setForm(prev => ({ ...prev, httpsProxy: e.target.value }))}
                  placeholder="http://127.0.0.1:7890"
                  className="w-full px-3 py-1.5 text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:border-[hsl(var(--primary))]"
                />
              </div>
            </div>
          </div>

          <button
            onClick={() => setMut.mutate(form)}
            disabled={setMut.isPending}
            className="w-full py-2 text-sm rounded-md bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {setMut.isPending ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
            {t('proxy.apply')}
          </button>
        </div>

        {/* Right: Connectivity test */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
          <div className="text-sm font-medium text-[hsl(var(--foreground))] mb-3">连通性测试</div>
          <div className="space-y-2">
            {TEST_URLS.map(({ label, url }) => (
              <div key={url} className="flex items-center justify-between py-2 border-b border-[hsl(var(--border))] last:border-0">
                <div>
                  <div className="text-sm text-[hsl(var(--foreground))]">{label}</div>
                  <div className="text-xs text-[hsl(var(--muted-foreground))]">{url}</div>
                </div>
                <div className="flex items-center gap-2">
                  {latencies[url] !== undefined && (
                    <span className={`text-xs ${
                      latencies[url] === 'error' ? 'text-red-400' :
                      (latencies[url] as number) < 500 ? 'text-green-400' : 'text-yellow-400'
                    }`}>
                      {latencies[url] === 'error' ? '超时' : `${latencies[url]}ms`}
                    </span>
                  )}
                  <button
                    onClick={() => handleTestUrl(url)}
                    disabled={testing === url}
                    className="text-xs px-2 py-1 rounded border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
                  >
                    {testing === url ? <Loader2 size={12} className="animate-spin" /> : <Globe size={12} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
