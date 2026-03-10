import type { ToolInfo } from '@/types'

export const TOOLS: ToolInfo[] = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    description: 'Anthropic 官方 AI 编程助手',
    icon: '🤖',
    packageName: '@anthropic-ai/claude-code',
    installMethod: 'npm',
    configDir: '~/.claude',
    command: 'claude',
    homepage: 'https://claude.ai/code',
  },
  {
    id: 'qwen-code',
    name: 'Qwen Code',
    description: '阿里通义千问 AI 编程助手',
    icon: '🌟',
    packageName: '@qwen-code/qwen-code',
    installMethod: 'npm',
    configDir: '~/.qwen',
    command: 'qwen',
    homepage: 'https://github.com/QwenLM/qwen-code',
  },
  {
    id: 'kilocode-cli',
    name: 'Kilo Code',
    description: 'Kilo AI 全能工程助手',
    icon: '⚡',
    packageName: '@kilocode/cli',
    installMethod: 'npm',
    configDir: '~/.kilo',
    command: 'kilo',
    homepage: 'https://kilo.ai',
  },
  {
    id: 'openclaw',
    name: 'OpenClaw',
    description: '开源 AI 编程助手',
    icon: '🦀',
    packageName: 'openclaw',
    installMethod: 'npm',
    configDir: '~/.openclaw',
    command: 'openclaw',
    homepage: 'https://github.com/openclaw/openclaw',
  },
]

export const TOOL_MAP = Object.fromEntries(TOOLS.map(t => [t.id, t])) as Record<string, ToolInfo>
