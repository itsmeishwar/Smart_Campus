import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  CheckCheck,
  ChevronDown,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MapPin,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  Upload,
  User,
  UserPlus,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useConfig } from '../context/ConfigContext'
import { useTheme } from '../context/ThemeContext'
import { useQuery } from '@tanstack/react-query'
import { listNotices } from '../api/notices'

const quickActions = {
  ADMIN: [
    { label: 'Add student', path: '/admin/students', icon: UserPlus },
    { label: 'Add teacher', path: '/admin/teachers', icon: GraduationCap },
    { label: 'Publish notice', path: '/admin/notices', icon: FileText },
    { label: 'Schedule exam', path: '/admin/exams', icon: Calendar },
  ],
  TEACHER: [
    { label: 'Start attendance', path: '/teacher/start-attendance', icon: Calendar },
    { label: 'Upload resource', path: '/teacher/library', icon: Upload },
    { label: 'Create notice', path: '/teacher/notices', icon: FileText },
    { label: 'View courses', path: '/teacher/my-courses', icon: BookOpen },
  ],
  STUDENT: [
    { label: 'My courses', path: '/student/my-courses', icon: BookOpen },
    { label: 'Open library', path: '/student/library', icon: BookOpen },
    { label: 'View roadmap', path: '/student/roadmap', icon: MapPin },
    { label: 'Check attendance', path: '/student/attendance', icon: Calendar },
  ],
}

export default function Topbar({ onMenuClick, mobileOpen }) {
  const { user, logout } = useAuth()
  const config = useConfig()
  const { mode, toggleMode } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const rootRef = useRef(null)
  const searchRef = useRef(null)
  const [query, setQuery] = useState('')
  const [openMenu, setOpenMenu] = useState(null)
  const [readNotifications, setReadNotifications] = useState([])
  const [isFullscreen, setIsFullscreen] = useState(false)

  const role = user?.role || 'ADMIN'
  const roleBase = role === 'TEACHER' ? '/teacher' : role === 'STUDENT' ? '/student' : '/admin'
  const institutionName = config?.institution?.name || 'Smart Campus Institute'
  const navigationItems = useMemo(
    () => (config?.sidebar || []).flatMap(section => section.items || []),
    [config?.sidebar],
  )
  const currentPage = [...navigationItems]
    .sort((a, b) => b.path.length - a.path.length)
    .find(item => location.pathname === item.path || location.pathname.startsWith(`${item.path}/`))
  const pageTitle = currentPage?.label || (location.pathname === roleBase ? 'Dashboard' : 'Smart Campus')
  const searchResults = query.trim()
    ? navigationItems.filter(item => item.label.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6)
    : []
  const { data: noticeData = [] } = useQuery({ queryKey: ['notices'], queryFn: listNotices })
  const notifications = noticeData.slice(0, 4)
  const unreadCount = notifications.filter(item => !readNotifications.includes(item.id)).length

  useEffect(() => {
    setOpenMenu(null)
    setQuery('')
  }, [location.pathname])

  useEffect(() => {
    const handlePointerDown = event => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpenMenu(null)
    }
    const handleKeyDown = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
        setOpenMenu('search')
      }
      if (event.key === 'Escape') {
        setOpenMenu(null)
        searchRef.current?.blur()
      }
    }
    const handleFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('fullscreenchange', handleFullscreen)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('fullscreenchange', handleFullscreen)
    }
  }, [])

  const toggleMenu = menu => setOpenMenu(current => current === menu ? null : menu)

  const goTo = path => {
    navigate(path)
    setOpenMenu(null)
    setQuery('')
  }

  const handleSearchSubmit = event => {
    event.preventDefault()
    if (searchResults[0]) goTo(searchResults[0].path)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      // Fullscreen can be unavailable in embedded browsers; the rest of the navbar remains usable.
    }
  }

  const settingsPath = role === 'ADMIN' ? '/admin/institution-settings' : role === 'STUDENT' ? '/student/profile' : '/teacher/my-courses'

  return (
    <header ref={rootRef} className="app-topbar">
      <div className="topbar-left">
        <button
          type="button"
          onClick={onMenuClick}
          className="topbar-icon-button topbar-mobile-menu"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="main-navigation"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="topbar-page-info">
          <p className="topbar-institution">{institutionName}</p>
          <p className="topbar-page-title">{pageTitle}</p>
        </div>
      </div>

      <form className="topbar-search" onSubmit={handleSearchSubmit}>
        <Search size={17} className="topbar-search-icon" aria-hidden="true" />
        <input
          ref={searchRef}
          value={query}
          onChange={event => { setQuery(event.target.value); setOpenMenu('search') }}
          onFocus={() => setOpenMenu('search')}
          placeholder="Search modules and pages..."
          aria-label="Search modules and pages"
        />
        {query ? (
          <button type="button" className="topbar-search-clear" onClick={() => setQuery('')} aria-label="Clear search">
            <X size={15} />
          </button>
        ) : <kbd>Ctrl K</kbd>}
        {openMenu === 'search' && query && (
          <div className="topbar-dropdown topbar-search-results">
            <div className="topbar-dropdown-label">Modules & pages</div>
            {searchResults.length ? searchResults.map(item => (
              <button key={item.key} type="button" className="topbar-search-result" onClick={() => goTo(item.path)}>
                <span>{item.label}</span>
                <ArrowRight size={15} />
              </button>
            )) : <div className="topbar-empty">No modules found for “{query}”</div>}
          </div>
        )}
      </form>

      <div className="topbar-actions">
        <div className="topbar-action-wrap hidden sm:block">
          <button className={`topbar-quick-button ${openMenu === 'quick' ? 'is-active' : ''}`} onClick={() => toggleMenu('quick')} aria-expanded={openMenu === 'quick'}>
            <Plus size={16} />
            <span className="hidden xl:inline">Quick action</span>
            <ChevronDown size={14} className="hidden xl:inline" />
          </button>
          {openMenu === 'quick' && (
            <div className="topbar-dropdown topbar-dropdown-right topbar-quick-menu">
              <div className="topbar-dropdown-label">Quick actions</div>
              {(quickActions[role] || quickActions.ADMIN).map(action => (
                <button key={action.path} type="button" className="topbar-menu-item" onClick={() => goTo(action.path)}>
                  <span className="topbar-menu-icon"><action.icon size={16} /></span>
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <button className="topbar-icon-button hidden md:inline-flex" onClick={toggleMode} aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
          {mode === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <button className="topbar-icon-button hidden md:inline-flex" onClick={toggleFullscreen} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
          {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>

        <div className="topbar-action-wrap">
          <button className={`topbar-icon-button ${openMenu === 'notifications' ? 'is-active' : ''}`} onClick={() => toggleMenu('notifications')} aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-expanded={openMenu === 'notifications'}>
            <Bell size={19} />
            {unreadCount > 0 && <span className="topbar-notification-dot">{unreadCount}</span>}
          </button>
          {openMenu === 'notifications' && (
            <div className="topbar-dropdown topbar-dropdown-right topbar-notifications">
              <div className="topbar-notification-header">
                <div>
                  <p className="font-bold text-slate-900">Notifications</p>
                  <p className="text-xs text-slate-500">{unreadCount} unread updates</p>
                </div>
                <button type="button" onClick={() => setReadNotifications(notifications.map(item => item.id))} className="topbar-text-button">
                  <CheckCheck size={14} /> Mark all read
                </button>
              </div>
              <div className="topbar-notification-list">
                {notifications.map(notice => {
                  const isRead = readNotifications.includes(notice.id)
                  return (
                    <button
                      type="button"
                      key={notice.id}
                      className={`topbar-notification-item ${isRead ? 'is-read' : ''}`}
                      onClick={() => {
                        setReadNotifications(current => current.includes(notice.id) ? current : [...current, notice.id])
                        goTo(`${roleBase}/notices`)
                      }}
                    >
                      <span className="topbar-notification-indicator" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-slate-800">{notice.title}</span>
                        <span className="mt-0.5 block truncate text-xs text-slate-500">{notice.body}</span>
                        <span className="mt-1 block text-[11px] text-slate-400">{notice.createdAt}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
              <button type="button" className="topbar-dropdown-footer" onClick={() => goTo(`${roleBase}/notices`)}>View all notices <ArrowRight size={14} /></button>
            </div>
          )}
        </div>

        <div className="topbar-action-wrap">
          <button className={`topbar-profile-button ${openMenu === 'profile' ? 'is-active' : ''}`} onClick={() => toggleMenu('profile')} aria-expanded={openMenu === 'profile'}>
            <span className="topbar-avatar">{user?.name?.charAt(0).toUpperCase() || 'U'}</span>
            <span className="topbar-profile-copy hidden lg:block">
              <span className="topbar-profile-name">{user?.name || 'User'}</span>
              <span className="topbar-profile-role">{role.toLowerCase()}</span>
            </span>
            <ChevronDown size={14} className="hidden text-slate-400 lg:block" />
          </button>
          {openMenu === 'profile' && (
            <div className="topbar-dropdown topbar-dropdown-right topbar-profile-menu">
              <div className="topbar-profile-summary">
                <span className="topbar-avatar topbar-avatar-large">{user?.name?.charAt(0).toUpperCase() || 'U'}</span>
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900">{user?.name || 'User'}</p>
                  <p className="text-xs capitalize text-slate-500">{role.toLowerCase()} • Online</p>
                </div>
              </div>
              <div className="topbar-menu-separator" />
              <button type="button" className="topbar-menu-item" onClick={() => goTo(roleBase)}><span className="topbar-menu-icon"><LayoutDashboard size={16} /></span>Dashboard</button>
              <button type="button" className="topbar-menu-item" onClick={() => goTo(settingsPath)}><span className="topbar-menu-icon">{role === 'ADMIN' ? <Settings size={16} /> : <User size={16} />}</span>{role === 'ADMIN' ? 'Institution settings' : 'My account'}</button>
              <div className="topbar-menu-separator" />
              <button type="button" className="topbar-menu-item topbar-logout" onClick={handleLogout}><span className="topbar-menu-icon"><LogOut size={16} /></span>Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
