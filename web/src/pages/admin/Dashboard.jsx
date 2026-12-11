import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getDashboard } from '../../api/dashboard'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from 'recharts'
import { useTheme } from '../../context/ThemeContext'
import { Users, BookOpen, GraduationCap, Calendar, TrendingUp, AlertTriangle, Bell, UserCheck, Book } from 'lucide-react'

export default function Dashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })
  const { colors } = useTheme()

  if (isLoading) return (
    <div className="sc-page">
      <div className="flex h-64 items-center justify-center">
        <div className="text-slate-500">Loading dashboard data...</div>
      </div>
    </div>
  )

  const attendanceByCourse = data.attendanceByCourse || []
  const recentActivity = data.recentActivity || []
  const notices = data.recentNotices || []
  const lowAttendance = data.lowAttendance || []

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Admin Dashboard</h1>
          <p className="sc-page-subtitle">Real-time campus metrics, analytics, and overview</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-[var(--sc-border)] bg-[var(--sc-card)] px-4 py-2 text-sm font-medium text-[var(--sc-text-muted)]">
          <Calendar size={15} />
          {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
      </div>

      {/* Stat cards — each links to the module it summarises */}
      <div className="sc-stat-grid">
        <DashboardStat to="/admin/students" icon={GraduationCap} label="Total Students" value={data.totalStudents.toLocaleString()} />
        <DashboardStat to="/admin/teachers" icon={Users} label="Total Teachers" value={data.totalTeachers} />
        <DashboardStat to="/admin/academic-structure" icon={BookOpen} label="Active Courses" value={data.activeCourses} />
        <DashboardStat to="/admin/attendance-reports" icon={UserCheck} label="Today's Attendance" value={`${data.todayAttendance}%`} />
      </div>

      <div className="sc-stat-grid">
        <DashboardStat to="/admin/attendance-reports" icon={TrendingUp} label="Low Attendance Alerts" value={lowAttendance.length} valueClass="text-[var(--sc-danger)]" />
        <DashboardStat to="/admin/notices" icon={Bell} label="Active Notices" value={notices.length} />
        <DashboardStat to="/admin/library" icon={Book} label="Library Resources" value={data.libraryResources ?? 0} />
        <DashboardStat to="/admin/id-cards" icon={AlertTriangle} label="Pending Approvals" value={data.pendingApprovals ?? 0} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Attendance Trend */}
        <div className="rounded-[10px] border border-[var(--sc-border)] bg-[var(--sc-card)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[var(--sc-text-strong)]">Attendance Trends (7 Days)</h2>
            <div className="flex items-center gap-2 text-xs text-[var(--sc-text-muted)]">
              <TrendingUp size={14} className="text-[var(--sc-success)]" />
              <span>Live from campus data</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.border} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: colors.textMuted }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: colors.textMuted }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: colors.card, borderRadius: '8px', border: `1px solid ${colors.border}`, fontSize: 12, color: colors.text }}
                  cursor={{ stroke: colors.borderStrong, strokeWidth: 1 }}
                  formatter={(value) => [`${value}%`, 'Attendance']}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={colors.accent}
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: colors.accent, strokeWidth: 0 }}
                  activeDot={{ r: 5, strokeWidth: 0, fill: colors.accent }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attendance by Course */}
        <div className="rounded-[10px] border border-[var(--sc-border)] bg-[var(--sc-card)] p-6">
          <h2 className="mb-4 text-base font-bold text-[var(--sc-text-strong)]">Attendance by Course (Today)</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceByCourse}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.border} />
                <XAxis dataKey="course" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: colors.textMuted }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: colors.textMuted }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: colors.card, borderRadius: '8px', border: `1px solid ${colors.border}`, fontSize: 12, color: colors.text }}
                  formatter={(value) => [`${value}%`, 'Present']}
                />
                <Bar dataKey="present" fill={colors.accent} radius={[3, 3, 0, 0]} maxBarSize={28} name="Present" />
                <Bar dataKey="absent" fill={colors.borderStrong} radius={[3, 3, 0, 0]} maxBarSize={28} name="Absent" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row - Low Attendance & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Low Attendance Warning */}
        <div className="lg:col-span-2 rounded-[10px] border border-[var(--sc-border)] bg-[var(--sc-card)] p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[var(--sc-text-strong)]">
              <AlertTriangle size={18} className="text-[var(--sc-danger)]" />
              Low Attendance Warning
            </h2>
            <Link to="/admin/attendance-reports" className="rounded border border-[var(--sc-danger-border)] bg-[var(--sc-danger-bg)] px-2.5 py-1 text-xs font-bold text-[var(--sc-danger)]">{lowAttendance.length} students below 75%</Link>
          </div>
          <div className="space-y-2">
            {lowAttendance.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-lg border border-[var(--sc-border)] p-3 transition hover:bg-[var(--sc-card-subtle)]">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--sc-danger-bg)] text-sm font-bold text-[var(--sc-danger)]">
                    {s.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="max-w-[200px] truncate text-sm font-semibold text-[var(--sc-text-strong)]">{s.name}</p>
                    <p className="text-xs text-[var(--sc-text-muted)]">{s.admNo} • {s.program} {s.section}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-bold text-[var(--sc-danger)]">{s.attendance}%</span>
                  <p className="text-xs text-[var(--sc-text-muted)]">{s.status}</p>
                </div>
              </div>
            ))}
            {!lowAttendance.length && <p className="py-8 text-center text-sm text-[var(--sc-text-muted)]">All students are above the 75% attendance threshold.</p>}
          </div>
        </div>

        {/* Recent Activity & Notices */}
        <div className="space-y-6">
          {/* Recent Activity */}
          <div className="rounded-[10px] border border-[var(--sc-border)] bg-[var(--sc-card)] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--sc-text-strong)]">Recent Activity</h2>
              <Link to="/admin/audit-log" className="text-xs font-bold text-[var(--sc-accent)]">View audit log</Link>
            </div>
            <div className="space-y-2">
              {recentActivity.map((a) => (
                <div key={a.id} className="flex items-start gap-3 rounded-lg p-2.5 transition hover:bg-[var(--sc-card-subtle)]">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--sc-accent-soft)] text-[var(--sc-accent)]">
                    {a.type === 'student' && <UserCheck size={15} />}
                    {a.type === 'attendance' && <BookOpen size={15} />}
                    {a.type === 'library' && <Book size={15} />}
                    {a.type === 'teacher' && <Users size={15} />}
                    {a.type === 'notice' && <Bell size={15} />}
                    {a.type === 'enrollment' && <GraduationCap size={15} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[var(--sc-text-strong)]">{a.action}</p>
                    <p className="truncate text-xs text-[var(--sc-text-muted)]">{a.entity}</p>
                  </div>
                  <span className="whitespace-nowrap text-xs text-[var(--sc-text-faint)]">{a.time}</span>
                </div>
              ))}
              {!recentActivity.length && <p className="py-4 text-center text-sm text-[var(--sc-text-muted)]">No recent activity.</p>}
            </div>
          </div>

          {/* Recent Notices */}
          <div className="rounded-[10px] border border-[var(--sc-border)] bg-[var(--sc-card)] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-[var(--sc-text-strong)]">
                <Bell size={18} />
                Recent Notices
              </h2>
              <Link to="/admin/notices" className="text-xs font-bold text-[var(--sc-accent)]">Manage</Link>
            </div>
            <div className="space-y-3">
              {notices.map((n) => (
                <div key={n.id} className="border-l-2 border-[var(--sc-accent)] pl-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--sc-text-faint)]">{n.date}</p>
                  <p className="text-sm font-bold text-[var(--sc-text-strong)]">{n.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--sc-text-muted)]">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function DashboardStat({ to, icon: Icon, label, value, valueClass = '' }) {
  return (
    <Link to={to} className="sc-stat-card transition hover:border-[var(--sc-border-strong)]">
      <div className="sc-stat-icon"><Icon size={20} /></div>
      <div>
        <div className="sc-stat-label">{label}</div>
        <div className={`sc-stat-value ${valueClass}`}>{value}</div>
      </div>
    </Link>
  )
}
