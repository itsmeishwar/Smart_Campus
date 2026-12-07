import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronLeft, ChevronRight, Lock, LogOut, X } from 'lucide-react'
import { useConfig } from '../context/ConfigContext'
import { useAuth } from '../context/AuthContext'
import { getIcon } from '../utils/icons'

const DRAWER_ID = 'main-navigation'

export default function Sidebar({ isMobileOpen, onMobileClose }) {
  const config = useConfig()
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [comingSoonOpen, setComingSoonOpen] = useState(false)
  const [openGroups, setOpenGroups] = useState({})

  const themeColor = config?.institution?.themeColor || '#2563eb'
  const institutionName = config?.institution?.name || 'Smart Campus'
  const sidebarConfig = config?.sidebar || []
  const comingSoonConfig = config?.comingSoon || []
  const comingSoonCount = comingSoonConfig.reduce((count, group) => count + (group.items?.length || 0), 0)

  useEffect(() => {
    const saved = localStorage.getItem('sidebarCollapsed')
    if (saved !== null) setCollapsed(saved === 'true')
  }, [])

  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', String(collapsed))
  }, [collapsed])

  useEffect(() => {
    const matchingGroup = comingSoonConfig.find(group =>
      group.items?.some(item => location.pathname === `/coming-soon/${item.key}`),
    )
    if (location.pathname.startsWith('/coming-soon')) {
      setComingSoonOpen(true)
      if (matchingGroup) setOpenGroups(prev => ({ ...prev, [matchingGroup.group]: true }))
    }
  }, [location.pathname, comingSoonConfig])

  useEffect(() => {
    if (!isMobileOpen) return undefined
    const handleKeyDown = event => {
      if (event.key === 'Escape') onMobileClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isMobileOpen, onMobileClose])

  const closeMobileDrawer = () => {
    if (isMobileOpen) onMobileClose()
  }

  const handleLogout = () => {
    logout()
    onMobileClose?.()
    navigate('/login')
  }

  const isItemActive = path => {
    if (path.endsWith('/dashboard')) {
      return location.pathname === path || location.pathname === path.replace('/dashboard', '')
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  const toggleGroup = groupName => {
    setOpenGroups(prev => ({ ...prev, [groupName]: !prev[groupName] }))
  }

  const textClasses = collapsed ? 'lg:hidden' : ''
  const railClasses = collapsed ? 'lg:w-20' : 'lg:w-72'

  return (
    <>
      <aside
        id={DRAWER_ID}
        className={`fixed inset-y-0 left-0 z-40 flex w-72 -translate-x-full flex-col border-r bg-white transition-all duration-300 ease-in-out lg:static lg:translate-x-0 ${railClasses} ${isMobileOpen ? 'translate-x-0 shadow-2xl' : ''}`}
        style={{ borderColor: `${themeColor}35` }}
        aria-label="Main navigation"
      >
        <div className="flex h-16 items-center justify-between border-b px-4" style={{ borderColor: `${themeColor}25` }}>
          <div className={`flex min-w-0 items-center gap-3 ${collapsed ? 'lg:mx-auto' : ''}`}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm" style={{ backgroundColor: themeColor }}>
              SC
            </div>
            <div className={`min-w-0 ${textClasses}`}>
              <p className="truncate text-sm font-bold text-slate-900">{institutionName}</p>
              <p className="truncate text-[11px] uppercase tracking-[0.16em] text-slate-400">Smart campus</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed(value => !value)}
            className={`hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 lg:block ${collapsed ? 'lg:mx-auto' : ''}`}
            style={{ '--tw-ring-color': themeColor }}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" aria-hidden="true" /> : <ChevronLeft className="h-4 w-4" aria-hidden="true" />}
          </button>
          <button type="button" onClick={onMobileClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="scrollbar-thin flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Navigation sections">
          {sidebarConfig.map(section => (
            <div key={section.section}>
              <div className={`mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 ${textClasses}`}>
                {section.section}
              </div>
              <div className="space-y-1">
                {section.items?.map(item => {
                  const Icon = getIcon(item.icon)
                  const active = isItemActive(item.path)
                  return (
                    <NavLink
                      key={item.key}
                      to={item.path}
                      onClick={closeMobileDrawer}
                      className={`sidebar-tooltip group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${collapsed ? 'lg:justify-center' : ''} ${active ? 'font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                      style={active ? { backgroundColor: `${themeColor}12`, color: themeColor, '--tw-ring-color': themeColor } : { '--tw-ring-color': themeColor }}
                      data-tooltip={collapsed ? item.label : undefined}
                      aria-current={active ? 'page' : undefined}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      <span className={textClasses}>{item.label}</span>
                      {active && !collapsed && <span className="ml-auto h-1.5 w-1.5 rounded-full" style={{ backgroundColor: themeColor }} aria-hidden="true" />}
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t px-3 py-4" style={{ borderColor: `${themeColor}25` }}>
          <button
            type="button"
            onClick={() => setComingSoonOpen(value => !value)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${collapsed ? 'lg:justify-center' : ''}`}
            style={{ '--tw-ring-color': themeColor }}
            aria-expanded={comingSoonOpen}
            aria-controls="coming-soon-items"
            title={collapsed ? 'Coming Soon' : undefined}
          >
            <Lock className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span className={`flex-1 font-medium ${textClasses}`}>Coming Soon</span>
            {!collapsed && comingSoonCount > 0 && <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ backgroundColor: `${themeColor}18`, color: themeColor }}>{comingSoonCount}</span>}
            {!collapsed && <ChevronDown className={`h-4 w-4 transition-transform ${comingSoonOpen ? 'rotate-180' : ''}`} aria-hidden="true" />}
          </button>

          {comingSoonOpen && !collapsed && (
            <div id="coming-soon-items" className="mt-2 space-y-1 pl-2" role="list">
              {comingSoonConfig.map(group => {
                const isGroupOpen = Boolean(openGroups[group.group])
                return (
                  <div key={group.group} role="listitem">
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.group)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 transition hover:bg-slate-50 hover:text-slate-600"
                      aria-expanded={isGroupOpen}
                    >
                      {group.group}
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isGroupOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                    {isGroupOpen && (
                      <div className="mt-1 space-y-0.5" role="list">
                        {group.items?.map(item => (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => { navigate(`/coming-soon/${item.key}`); closeMobileDrawer() }}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
                            role="listitem"
                          >
                            <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-400">Soon</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          <div className={`mt-4 flex items-center gap-3 rounded-xl border px-3 py-3 ${collapsed ? 'lg:justify-center' : ''}`} style={{ borderColor: `${themeColor}20`, backgroundColor: `${themeColor}08` }}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white" style={{ backgroundColor: themeColor }}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className={`min-w-0 flex-1 ${textClasses}`}>
              <p className="truncate text-sm font-semibold text-slate-900">{user?.name || 'User'}</p>
              <p className="truncate text-xs capitalize text-slate-500">{user?.role?.toLowerCase() || 'user'}</p>
            </div>
            <button type="button" onClick={handleLogout} className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-red-600 focus-visible:outline-none focus-visible:ring-2" style={{ '--tw-ring-color': themeColor }} aria-label="Logout" title="Logout">
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {isMobileOpen && <button type="button" className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" onClick={onMobileClose} aria-label="Close menu overlay" />}
    </>
  )
}
