import { useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { X } from 'lucide-react'
import { useConfig } from '../context/ConfigContext'
import { useAuth } from '../context/AuthContext'
import { getIcon } from '../utils/icons'
import { adminSidebar, teacherSidebar, studentSidebar } from '../api/mock/data'
import logo from '../assets/logo.png'

const DRAWER_ID = 'main-navigation'

export default function Sidebar({ isMobileOpen, onMobileClose }) {
  const config = useConfig()
  const { user } = useAuth()
  const location = useLocation()

  const themeColor = config?.institution?.themeColor || '#2563eb'
  const institutionName = config?.institution?.name || 'Smart Campus Institute'
  const fallbackSidebar = user?.role === 'TEACHER' ? teacherSidebar : user?.role === 'STUDENT' ? studentSidebar : adminSidebar
  const sidebarConfig = config?.sidebar?.length ? config.sidebar : fallbackSidebar

  useEffect(() => {
    if (!isMobileOpen) return undefined
    const handleKeyDown = event => {
      if (event.key === 'Escape') onMobileClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isMobileOpen, onMobileClose])

  useEffect(() => {
    onMobileClose()
  }, [location.pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  const isItemActive = path => {
    if (path.endsWith('/dashboard')) {
      return location.pathname === path || location.pathname === path.replace('/dashboard', '')
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  return (
    <>
      <aside
        id={DRAWER_ID}
        className={`app-sidebar ${isMobileOpen ? 'is-open' : ''}`}
        style={{ '--sidebar-theme': themeColor }}
        aria-label="Main navigation"
      >
        <div className="sidebar-brand">
          <img src={logo} alt="Smart Campus Logo" className="h-10 w-auto" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-900">{institutionName}</p>
            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Smart campus</p>
          </div>
          <button type="button" onClick={onMobileClose} className="sidebar-mobile-close" aria-label="Close menu">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav scrollbar-thin" aria-label="Navigation sections">
          {sidebarConfig.map(section => (
            <div key={section.section} className="sidebar-section">
              <div className="sidebar-section-label">{section.section}</div>
              <div className="space-y-1">
                {section.items?.map(item => {
                  const Icon = getIcon(item.icon)
                  const active = isItemActive(item.path)
                  return (
                    <NavLink
                      key={item.key}
                      to={item.path}
                      className={`sidebar-item ${active ? 'active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                      {active && <span className="sidebar-active-dot" aria-hidden="true" />}
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar" style={{ backgroundColor: themeColor }}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{user?.name || 'User'}</p>
              <p className="truncate text-xs capitalize text-slate-500">{user?.role?.toLowerCase() || 'user'} account</p>
            </div>
            <span className="sidebar-online" title="Online" />
          </div>
        </div>
      </aside>

      {isMobileOpen && <button type="button" className="sidebar-overlay" onClick={onMobileClose} aria-label="Close menu overlay" />}
    </>
  )
}
