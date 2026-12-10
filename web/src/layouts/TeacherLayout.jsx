import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'

export default function TeacherLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="app-shell">
      <Sidebar isMobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <div className="app-main">
        <Topbar mobileOpen={mobileOpen} onMenuClick={() => setMobileOpen(true)} />
        <main className="app-content"><Outlet /></main>
      </div>
    </div>
  )
}
