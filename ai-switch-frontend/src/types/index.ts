// Tool types
export type ToolId = 'claude-code' | 'qwen-code' | 'kilocode-cli' | 'openclaw'

export interface ToolInfo {
  id: ToolId
  name: string
  description: string
  icon: string
  packageName: string
  installMethod: 'npm' | 'binary'
  configDir: string
  command: string
  homepage: string
}

export interface ToolStatus {
  id: ToolId
  installed: boolean
  version?: string
  configExists: boolean
}

// Provider types
export interface Provider {
  id: string
  name: string
  apiKey?: string
  baseUrl: string
  models: string[]
  defaultModel?: string
  isActive: boolean
  targetTools: ToolId[]  // which tools this provider applies to
  createdAt: number
  updatedAt: number
}

export interface ProviderPreset {
  name: string
  baseUrl: string
  models: string[]
  defaultModel: string
}

// MCP types
export interface McpApps {
  claudeCode: boolean
  qwenCode: boolean
  kilocodeCliCode: boolean
  openclaw: boolean
}

export interface McpServer {
  id: string
  name: string
  server: McpServerConfig
  apps: McpApps
  description?: string
  tags?: string[]
  createdAt: number
}

export interface McpServerConfig {
  command?: string
  args?: string[]
  env?: Record<string, string>
  url?: string
  type?: 'stdio' | 'sse' | 'streamable-http'
}

// Skill types
export interface Skill {
  id: string
  name: string
  content: string
  apps: McpApps
  createdAt: number
}

// Proxy types
export interface ProxyConfig {
  npmMirror: 'taobao' | 'official' | 'custom'
  npmCustomUrl?: string
  pipMirror: 'tuna' | 'aliyun' | 'official' | 'custom'
  pipCustomUrl?: string
  githubMirror?: 'official' | 'ghproxy' | 'mirror' | 'custom'
  githubCustomUrl?: string
  httpProxy?: string
  httpsProxy?: string
}

// Env check types
export interface EnvCheckItem {
  id: string
  name: string
  status: 'ok' | 'warn' | 'error' | 'checking'
  message: string
  fixable: boolean
  detail?: string
}

// Settings types
export type Theme = 'dark' | 'light' | 'system'
export type Language = 'zh' | 'en'

export interface AppSettings {
  theme: Theme
  language: Language
  autoStart: boolean
}
