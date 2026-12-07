import { useAuth } from '../context/AuthContext'
import { useConfig } from '../context/ConfigContext'
import { Menu, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Topbar({ onMenuClick, mobileOpen }) {
  const { user, logout } = useAuth()
  const config = useConfig()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-white/95 px-4 backdrop-blur lg:px-8" style={{ borderColor: `${config?.institution?.themeColor || '#2563eb'}20` }}>
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="main-navigation"
        >
          <Menu className="w-6 h-6" aria-hidden="true" />
        </button>
        <div>
          <p className="text-sm font-bold text-slate-900">{config?.institution?.name || 'Smart Campus'}</p>
          <p className="hidden text-[11px] uppercase tracking-[0.16em] text-slate-400 sm:block">Dashboard</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <span className="hidden text-sm font-medium text-slate-600 sm:block">{user?.name}</span>
        <button onClick={handleLogout} className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm text-red-600 transition hover:bg-red-50 hover:text-red-700">
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}
