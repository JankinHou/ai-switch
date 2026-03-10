import type { ProviderPreset } from '@/types'

export const PROVIDER_PRESETS: Record<string, ProviderPreset> = {
  anthropic: {
    name: 'Anthropic (官方)',
    baseUrl: 'https://api.anthropic.com',
    models: ['claude-opus-4-5', 'claude-sonnet-4-5', 'claude-haiku-4-5'],
    defaultModel: 'claude-sonnet-4-5',
  },
  openai: {
    name: 'OpenAI (官方)',
    baseUrl: 'https://api.openai.com/v1',
    models: ['gpt-4o', 'gpt-4o-mini', 'o1', 'o3-mini'],
    defaultModel: 'gpt-4o',
  },
  deepseek: {
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    defaultModel: 'deepseek-chat',
  },
  qwen: {
    name: '通义千问 (阿里云)',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    models: ['qwen3-235b-a22b', 'qwen3-32b', 'qwen-coder-plus', 'qwen-turbo'],
    defaultModel: 'qwen3-235b-a22b',
  },
  zhipu: {
    name: '智谱 GLM',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    models: ['glm-4-plus', 'glm-4-air', 'glm-4-flash'],
    defaultModel: 'glm-4-plus',
  },
  moonshot: {
    name: 'Moonshot (Kimi)',
    baseUrl: 'https://api.moonshot.cn/v1',
    models: ['moonshot-v1-128k', 'moonshot-v1-32k', 'moonshot-v1-8k'],
    defaultModel: 'moonshot-v1-128k',
  },
  baichuan: {
    name: '百川 AI',
    baseUrl: 'https://api.baichuan-ai.com/v1',
    models: ['Baichuan4-Turbo', 'Baichuan4-Air'],
    defaultModel: 'Baichuan4-Turbo',
  },
  siliconflow: {
    name: 'SiliconFlow (硅基流动)',
    baseUrl: 'https://api.siliconflow.cn/v1',
    models: ['deepseek-ai/DeepSeek-V3', 'Qwen/Qwen3-235B-A22B', 'meta-llama/Llama-3.3-70B-Instruct'],
    defaultModel: 'deepseek-ai/DeepSeek-V3',
  },
  volcengine: {
    name: '火山引擎 (字节)',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    models: ['doubao-pro-32k', 'doubao-lite-32k'],
    defaultModel: 'doubao-pro-32k',
  },
  groq: {
    name: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    models: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768'],
    defaultModel: 'llama-3.3-70b-versatile',
  },
  together: {
    name: 'Together AI',
    baseUrl: 'https://api.together.xyz/v1',
    models: ['meta-llama/Llama-3-70b-chat-hf', 'mistralai/Mixtral-8x7B-Instruct-v0.1'],
    defaultModel: 'meta-llama/Llama-3-70b-chat-hf',
  },
  openrouter: {
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    models: ['anthropic/claude-sonnet-4-5', 'openai/gpt-4o', 'google/gemini-pro-1.5'],
    defaultModel: 'anthropic/claude-sonnet-4-5',
  },
  ollama: {
    name: 'Ollama (本地)',
    baseUrl: 'http://localhost:11434/v1',
    models: ['llama3.2', 'qwen2.5-coder', 'deepseek-r1'],
    defaultModel: 'qwen2.5-coder',
  },
  qdaimetro_openai: {
    name: '青岛智运 (OpenAI格式)',
    baseUrl: 'https://llmapi.qdaimetro.com/v1',
    models: ['qwen3.5-plus', 'qwen3-coder-plus', 'qwen3-235b-a22b'],
    defaultModel: 'qwen3.5-plus',
  },
  qdaimetro_anthropic: {
    name: '青岛智运 (Anthropic格式)',
    baseUrl: 'https://llmapi.qdaimetro.com',
    models: ['qwen3.5-plus', 'qwen3-coder-plus', 'qwen3-235b-a22b'],
    defaultModel: 'qwen3.5-plus',
  },
  lmstudio: {
    name: 'LM Studio (本地)',
    baseUrl: 'http://localhost:1234/v1',
    models: ['local-model'],
    defaultModel: 'local-model',
  },
}

export const PRESET_GROUPS = [
  { label: '国际主流', keys: ['anthropic', 'openai', 'openrouter', 'groq', 'together'] },
  { label: '国内供应商', keys: ['deepseek', 'qwen', 'zhipu', 'moonshot', 'baichuan', 'siliconflow', 'volcengine'] },
  { label: '本地部署', keys: ['ollama', 'lmstudio'] },
  { label: '企业私有', keys: ['qdaimetro_openai', 'qdaimetro_anthropic'] },
]
