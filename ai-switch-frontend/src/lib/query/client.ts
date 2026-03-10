import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

// Query keys
export const queryKeys = {
  tools: ['tools'] as const,
  toolStatus: (id: string) => ['tools', id] as const,
  providers: ['providers'] as const,
  provider: (id: string) => ['providers', id] as const,
  mcp: ['mcp'] as const,
  skills: ['skills'] as const,
  proxyConfig: ['proxy'] as const,
  envChecks: ['env-checks'] as const,
  settings: ['settings'] as const,
}
