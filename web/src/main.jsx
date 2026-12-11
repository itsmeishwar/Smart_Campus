import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/AuthContext'
import { ConfigProvider } from './context/ConfigContext'
import { ThemeProvider } from './context/ThemeContext'
import AppRoutes from './routes/AppRoutes'
import './index.css'
const qc = new QueryClient()
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={qc}>
      <ThemeProvider>
        <AuthProvider><ConfigProvider><AppRoutes /></ConfigProvider></AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>
)
