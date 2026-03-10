import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Initialize theme on startup
const savedTheme = localStorage.getItem('theme') ?? 'dark'
const root = document.documentElement
root.classList.remove('light', 'dark')
if (savedTheme === 'system') {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  root.classList.add(prefersDark ? 'dark' : 'light')
} else {
  root.classList.add(savedTheme)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
