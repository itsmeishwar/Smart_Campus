import { useQuery } from '@tanstack/react-query'
import { getDashboard } from '../../api/dashboard'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from 'recharts'
import { StatCard } from '../../components'
import { Users, BookOpen, GraduationCap, Calendar, TrendingUp, AlertTriangle, Bell, UserCheck, Book } from 'lucide-react'

export default function Dashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })

  if (isLoading) return (
    <div className="sc-page">
      <div className="flex h-64 items-center justify-center">
        <div className="text-slate-500">Loading dashboard data...</div>
      </div>
    </div>
  )

  const attendanceByCourse = [
    { course: 'Programming', present: 85, absent: 15 },
    { course: 'Database', present: 78, absent: 22 },
    { course: 'Data Structures', present: 92, absent: 8 },
    { course: 'Operating Systems', present: 65, absent: 35 },
    { course: 'Networks', present: 88, absent: 12 },
  ]

  const recentActivity = [
    { id: 1, action: 'New student enrolled', entity: 'Aarav Shrestha', time: '2 hours ago', type: 'student' },
    { id: 2, action: 'Attendance session started', entity: 'CS101 - Section A', time: '3 hours ago', type: 'attendance' },
    { id: 3, action: 'Resource uploaded', entity: 'Introduction to Programming', time: '5 hours ago', type: 'library' },
    { id: 4, action: 'Teacher added', entity: 'Dr. Prakash Adhikari', time: '1 day ago', type: 'teacher' },
    { id: 5, action: 'Notice published', entity: 'Final Examination Schedule', time: '1 day ago', type: 'notice' },
    { id: 6, action: 'Course assignment updated', entity: 'CS201 - Data Structures', time: '2 days ago', type: 'enrollment' },
  ]

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Admin Dashboard</h1>
          <p className="sc-page-subtitle">Real-time campus metrics, analytics, and overview</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border text-sm font-medium text-slate-600">
          <Calendar size={16} />
          {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="sc-stat-grid">
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-blue-600 text-white">
            <GraduationCap size={24} />
          </div>
          <div>
            <div className="sc-stat-label">Total Students</div>
            <div className="sc-stat-value">{data.totalStudents.toLocaleString()}</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-indigo-600 text-white">
            <Users size={24} />
          </div>
          <div>
            <div className="sc-stat-label">Total Teachers</div>
            <div className="sc-stat-value">{data.totalTeachers}</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-emerald-600 text-white">
            <BookOpen size={24} />
          </div>
          <div>
            <div className="sc-stat-label">Active Courses</div>
            <div className="sc-stat-value">{data.activeCourses}</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-green-500 text-white">
            <UserCheck size={24} />
          </div>
          <div>
            <div className="sc-stat-label">Today's Attendance</div>
            <div className="sc-stat-value">{data.todayAttendance}%</div>
          </div>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="sc-stat-grid">
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-purple-600 text-white">
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="sc-stat-label">Low Attendance Alerts</div>
            <div className="sc-stat-value text-red-600">{data.lowAttendance.length}</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-amber-500 text-white">
            <Bell size={24} />
          </div>
          <div>
            <div className="sc-stat-label">Active Notices</div>
            <div className="sc-stat-value">{data.recentNotices.length}</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-teal-600 text-white">
            <Book size={24} />
          </div>
          <div>
            <div className="sc-stat-label">Library Resources</div>
            <div className="sc-stat-value">124</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-pink-600 text-white">
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="sc-stat-label">Pending Approvals</div>
            <div className="sc-stat-value">7</div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Attendance Trend */}
        <div className="bg-white rounded-xl border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800">Attendance Trends (7 Days)</h2>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingUp size={14} className="text-green-600" />
              <span>+2.3% vs last week</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#94a3b8', strokeWidth: 1 }}
                  formatter={(value) => [`${value}%`, 'Attendance']}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attendance by Course */}
        <div className="bg-white rounded-xl border p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Attendance by Course (Today)</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceByCourse}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="course" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`${value}%`, 'Present']}
                />
                <Bar dataKey="present" fill="#2563eb" radius={[4, 4, 0, 0]} name="Present" />
                <Bar dataKey="absent" fill="#f1f5f9" radius={[4, 4, 0, 0]} name="Absent" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row - Low Attendance & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Low Attendance Warning */}
        <div className="lg:col-span-2 bg-white rounded-xl border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <AlertTriangle size={20} className="text-red-500" />
              Low Attendance Warning
            </h2>
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded">{data.lowAttendance.length} students below 75%</span>
          </div>
          <div className="space-y-3">
            {data.lowAttendance.map((s) => (
              <div key={s.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600 font-bold text-sm">
                    {s.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate max-w-[200px]">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.admNo} • {s.program} {s.section}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-red-600">{s.attendance}%</span>
                  <p className="text-xs text-slate-500">{s.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity & Notices */}
        <div className="space-y-6">
          {/* Recent Activity */}
          <div className="bg-white rounded-xl border p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Recent Activity</h2>
            <div className="space-y-4">
              {recentActivity.map((a) => (
                <div key={a.id} className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg transition">
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${a.type === 'student' ? 'bg-blue-100 text-blue-600' : a.type === 'attendance' ? 'bg-green-100 text-green-600' : a.type === 'library' ? 'bg-purple-100 text-purple-600' : a.type === 'teacher' ? 'bg-indigo-100 text-indigo-600' : a.type === 'notice' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    {a.type === 'student' && <UserCheck size={16} />}
                    {a.type === 'attendance' && <BookOpen size={16} />}
                    {a.type === 'library' && <Book size={16} />}
                    {a.type === 'teacher' && <Users size={16} />}
                    {a.type === 'notice' && <Bell size={16} />}
                    {a.type === 'enrollment' && <GraduationCap size={16} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900">{a.action}</p>
                    <p className="text-xs text-slate-500 truncate">{a.entity}</p>
                  </div>
                  <span className="text-xs text-slate-400 whitespace-nowrap">{a.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Notices */}
          <div className="bg-white rounded-xl border p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Bell size={20} />
              Recent Notices
            </h2>
            <div className="space-y-4">
              {data.recentNotices.map((n) => (
                <div key={n.id} className="border-l-2 border-blue-500 pl-3 p-2 hover:bg-slate-50 rounded-r-lg transition">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{n.date}</p>
                  <p className="text-sm font-bold text-slate-800">{n.title}</p>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
