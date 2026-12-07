import { useState, useEffect, useRef, useCallback } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useConfig } from '../context/ConfigContext'
import { useAuth } from '../context/AuthContext'
import { getIcon } from '../utils/icons'

export default function Sidebar({ isMobileOpen, onMobileClose }) {
  const config = useConfig()
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [comingSoonOpen, setComingSoonOpen] = useState(false)
  const [openGroups, setOpenGroups] = useState({})
  const sidebarRef = useRef(null)
  const comingSoonRef = useRef(null)

  const themeColor = config?.institution?.themeColor || '#2563eb'
  const institutionName = config?.institution?.name || 'Smart Campus'
  const sidebarConfig = config?.sidebar || []
  const comingSoonConfig = config?.comingSoon || []

  useEffect(() => {
    const saved = localStorage.getItem('sidebarCollapsed')
    if (saved !== null) setCollapsed(saved === 'true')
  }, [])

  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', collapsed)
  }, [collapsed])

  useEffect(() => {
    const isComingSoonPage = location.pathname.startsWith('/coming-soon')
    if (isComingSoonPage) {
      setComingSoonOpen(true)
      comingSoonConfig.forEach(group => {
        const hasMatch = group.items.some(item => location.pathname === `/coming-soon/${item.key}`)
        if (hasMatch) setOpenGroups(prev => ({ ...prev, [group.group]: true }))
      })
    }
  }, [location.pathname, comingSoonConfig])

  const toggleGroup = (groupName) => {
    setOpenGroups(prev => ({ ...prev, [groupName]: !prev[groupName] }))
  }

  const handleComingSoonClick = (moduleKey, description) => {
    navigate(`/coming-soon/${moduleKey}`)
    if (isMobileOpen) onMobileClose()
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isItemActive = (path) => {
    if (path === '/admin/dashboard' || path === '/teacher/dashboard' || path === '/student/dashboard') {
      return location.pathname === path || location.pathname === path.replace('/dashboard', '')
    }
    return location.pathname === path
  }

  const getComingSoonCount = () => {
    return comingSoonConfig.reduce((acc, group) => acc + group.items.length, 0)
  }

  const sidebarWidth = collapsed ? 'w-16' : 'w-64'
  const textClasses = collapsed ? 'hidden' : 'block'
  const tooltipContent = collapsed ? 'block' : 'hidden'

  return (
    <>
      <aside
        ref={sidebarRef}
        className={`fixed lg:static inset-y-0 left-0 z-40 bg-white border-r transition-all duration-300 ease-in-out flex flex-col ${collapsed ? 'w-16' : 'w-64'} lg:${collapsed ? 'w-16' : 'w-64'} ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        style={{ borderColor: themeColor }}
        aria-label="Main navigation"
        role="navigation"
      >
        <div className="flex items-center justify-between h-14 px-3 border-b" style={{ borderColor: themeColor }}>
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: themeColor }}>
              <span className="text-white font-bold text-lg">SC</span>
            </div>
            <span className={`font-bold text-base truncate ${textClasses}`} style={{ color: themeColor }}>
              {institutionName}
            </span>
          </div>
          {!collapsed && (
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded hover:bg-gray-100 transition-colors flex-shrink-0"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
            >
              <ChevronLeft className="w-5 h-5 text-gray-500" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-4" role="list" aria-label="Navigation sections">
          {sidebarConfig.map((section, sectionIndex) => (
            <div key={section.section} className="section-group">
              <div className="px-3 py-1">
                <span className={`text-xs font-semibold uppercase tracking-wider transition-opacity duration-200 ${textClasses}`} style={{ color: themeColor, opacity: collapsed ? 0 : 1 }}>
                  {section.section}
                </span>
              </div>
              <div className="space-y-1" role="list">
                {section.items.map((item) => {
                  const Icon = getIcon(item.icon)
                  const active = isItemActive(item.path)
                  return (
                    <NavLink
                      key={item.key}
                      to={item.path}
                      className={({ isActive }) => `
                        flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                        ${isActive
                          ? 'bg-primary-50 text-primary-600 font-medium shadow-sm'
                          : 'text-gray-700 hover:bg-gray-100'
                        }
                        ${collapsed ? 'justify-center' : ''}
                      `}
                      style={{
                        ...(isActive ? { borderLeft: `3px solid ${themeColor}` } : {}),
                        ...(collapsed ? { paddingLeft: '0.75rem', paddingRight: '0.75rem' } : {}),
                      }}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => isMobileOpen && onMobileClose()}
                      title={collapsed && !active ? item.label : undefined}
                    >
                      <Icon size={20} className="flex-shrink-0" aria-hidden="true" />
                      <span className={textClasses}>{item.label}</span>
                      {collapsed && (
                        <div className="absolute z-50 ml-16 mt-2 px-2 py-1 bg-gray-800 text-white text-sm rounded shadow-lg tooltip whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity">
                          {item.label}
                        </div>
                      )}
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t p-3" style={{ borderColor: themeColor }}>
          <details className="coming-soon-dropdown">
            <summary className="flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer list-none hover:bg-gray-100 transition-colors" aria-expanded={comingSoonOpen}>
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-gray-500 flex-shrink-0" aria-hidden="true" />
                <span className={`font-medium text-gray-700 ${textClasses}`}>Coming Soon</span>
              </div>
              <div className="flex items-center gap-2">
                {getComingSoonCount() > 0 && (
                  <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-primary-100 text-primary-700" style={{ backgroundColor: `${themeColor}20`, color: themeColor }}>
                    {getComingSoonCount()}
                  </span>
                )}
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${comingSoonOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </div>
            </summary>
            {comingSoonOpen && (
              <div className="mt-2 space-y-1 animate-slide-down" role="list">
                {comingSoonConfig.map((group) => {
                  const isGroupOpen = openGroups[group.group] || false
                  return (
                    <details key={group.group} className="coming-soon-group" open={isGroupOpen}>
                      <summary className="flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer list-none hover:bg-gray-50 transition-colors" onClick={(e) => { e.preventDefault(); toggleGroup(group.group) }} aria-expanded={isGroupOpen}>
                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">{group.group}</span>
                        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isGroupOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                      </summary>
                      <div className="pl-3 mt-1 space-y-1 animate-slide-down" role="list">
                        {group.items.map((item) => (
                          <button
                            key={item.key}
                            onClick={() => handleComingSoonClick(item.key, item.description)}
                            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors text-sm"
                            style={{ opacity: 0.8 }}
                          >
                            <Lock className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                            <span className="flex-1 truncate">{item.label}</span>
                            <span className="px-1.5 py-0.5 text-xs font-medium rounded bg-gray-200 text-gray-600">Soon</span>
                          </button>
                        ))}
                      </div>
                    </details>
                  )
                })}
              </div>
            )}
          </details>

          <div className="mt-4 pt-4 border-t" style={{ borderColor: themeColor }}>
            <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-gray-50" style={{ borderColor: themeColor }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: themeColor }}>
                <span className="text-white font-medium text-sm">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
              </div>
              <div className={`flex-1 min-w-0 ${textClasses}`}>
                <p className="text-sm font-medium text-gray-900 truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-gray-500 truncate capitalize">{user?.role?.toLowerCase() || 'user'}</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded hover:bg-gray-200 transition-colors text-gray-500 hover:text-red-600 flex-shrink-0"
                aria-label="Logout"
                title={collapsed ? 'Logout' : undefined}
              >
                <LogOut className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <style jsx>{`
        .coming-soon-dropdown summary::-webkit-details-marker { display: none; }
        .coming-soon-group summary::-webkit-details-marker { display: none; }
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-down { animation: slide-down 0.2s ease-out; }
        .tooltip { position: relative; }
        .tooltip::after { content: ''; position: absolute; left: -6px; top: 50%; transform: translateY(-50%); border: 4px solid transparent; border-right-color: #1f2937; }
      `}</style>
    </>
  )
}

function ChevronLeft({ className, ...props }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
}

function ChevronDown({ className, ...props }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

function Lock({ className, ...props }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}

function LogOut({ className, ...props }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}