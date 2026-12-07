import { useAuth } from '../context/AuthContext'
import { useConfig } from '../context/ConfigContext'
import { Menu, LogOut } from 'lucide-react'

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const config = useConfig()

  return (
    <header className="h-14 bg-white border-b flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded hover:bg-gray-100 transition-colors text-gray-600"
          aria-label="Open menu"
          aria-expanded="false"
        >
          <Menu className="w-6 h-6" aria-hidden="true" />
        </button>
        <span className="font-medium text-gray-900">{config?.institution?.name}</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="hidden sm:block text-sm text-gray-600">{user?.name}</span>
        <button onClick={logout} className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1">
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}
