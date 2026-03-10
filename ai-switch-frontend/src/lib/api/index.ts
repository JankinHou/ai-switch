// Tauri IPC command wrappers
// These will be replaced with actual tauri invoke calls once Tauri backend is set up

import type {
  ToolStatus,
  Provider,
  McpServer,
  Skill,
  ProxyConfig,
  EnvCheckItem,
  AppSettings,
} from '@/types'

// Check if running in Tauri context
const isTauri = typeof window !== 'undefined' && '__TAURI__' in window

async function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  if (isTauri) {
    const { invoke: tauriInvoke } = await import('@tauri-apps/api/core')
    return tauriInvoke<T>(cmd, args)
  }
  throw new Error(`Tauri not available: ${cmd}`)
}

// Tool commands
export const toolsApi = {
  getAll: () => invoke<ToolStatus[]>('get_all_tool_status'),
  install: (toolId: string) => invoke<void>('install_tool', { toolId }),
  uninstall: (toolId: string) => invoke<void>('uninstall_tool', { toolId }),
  update: (toolId: string) => invoke<void>('update_tool', { toolId }),
}

// Provider commands
export const providersApi = {
  getAll: () => invoke<Provider[]>('get_providers'),
  create: (data: Omit<Provider, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = Date.now()
    const provider: Provider = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }
    return invoke<Provider>('create_provider', { data: provider })
  },
  update: (id: string, data: Provider) =>
    invoke<Provider>('update_provider', { id, data }),
  delete: (id: string) => invoke<void>('delete_provider', { id }),
  activate: (id: string) => invoke<void>('activate_provider', { id }),
}

// MCP commands
export const mcpApi = {
  getAll: () => invoke<McpServer[]>('get_mcp_servers'),
  create: (data: Omit<McpServer, 'id' | 'createdAt'>) =>
    invoke<McpServer>('create_mcp_server', { data }),
  update: (id: string, data: Partial<McpServer>) =>
    invoke<McpServer>('update_mcp_server', { id, data }),
  delete: (id: string) => invoke<void>('delete_mcp_server', { id }),
  syncToTools: () => invoke<void>('sync_mcp_to_tools'),
  importFromTool: (toolId: string) => invoke<McpServer[]>('import_mcp_from_tool', { toolId }),
}

// Skills commands
export const skillsApi = {
  getAll: () => invoke<Skill[]>('get_skills'),
  create: (data: Omit<Skill, 'id' | 'createdAt'>) =>
    invoke<Skill>('create_skill', { data }),
  update: (id: string, data: Partial<Skill>) =>
    invoke<Skill>('update_skill', { id, data }),
  delete: (id: string) => invoke<void>('delete_skill', { id }),
  syncToTools: () => invoke<void>('sync_skills_to_tools'),
}

// Proxy commands
export const proxyApi = {
  getConfig: () => invoke<ProxyConfig>('get_proxy_config'),
  setConfig: (config: ProxyConfig) => invoke<void>('set_proxy_config', { config }),
  testConnectivity: (url: string) => invoke<number>('test_connectivity', { url }),
}

// Env check commands
export const envApi = {
  runChecks: () => invoke<EnvCheckItem[]>('run_env_checks'),
  fixItem: (checkId: string) => invoke<void>('fix_env_item', { checkId }),
}

// Settings commands
export const settingsApi = {
  get: () => invoke<AppSettings>('get_settings'),
  set: (settings: Partial<AppSettings>) => invoke<void>('set_settings', { settings }),
}
