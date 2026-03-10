import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { Layout } from '@/components/layout/Layout'
import { ToolsPage } from '@/pages/ToolsPage'
import { ProvidersPage } from '@/pages/ProvidersPage'
import { McpPage } from '@/pages/McpPage'
import { SkillsPage } from '@/pages/SkillsPage'
import { ProxyPage } from '@/pages/ProxyPage'
import { EnvPage } from '@/pages/EnvPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { queryClient } from '@/lib/query/client'
import '@/lib/i18n'

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/tools" replace />} />
            <Route path="tools" element={<ToolsPage />} />
            <Route path="providers" element={<ProvidersPage />} />
            <Route path="mcp" element={<McpPage />} />
            <Route path="skills" element={<SkillsPage />} />
            <Route path="proxy" element={<ProxyPage />} />
            <Route path="env" element={<EnvPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
