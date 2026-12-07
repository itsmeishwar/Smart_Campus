import { useQuery } from '@tanstack/react-query'
import { getDashboard } from '../../api/dashboard'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { StatCard } from '../../components'
import { Users, BookOpen, GraduationCap, Calendar } from 'lucide-react'

export default function Dashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })

  if (isLoading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="text-slate-500">Loading dashboard data...</div>
    </div>
  )

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Admin Overview</h1>
          <p className="text-sm text-slate-500">Real-time campus metrics and analytics</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border text-sm font-medium text-slate-600">
          <Calendar size={16} />
          {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Students" value={data.totalStudents.toLocaleString()} icon={<GraduationCap className="text-blue-600" />} />
        <StatCard title="Total Teachers" value={data.totalTeachers} icon={<Users className="text-indigo-600" />} />
        <StatCard title="Active Courses" value={data.activeCourses} icon={<BookOpen className="text-emerald-600" />} />
        <StatCard title="Today's Attendance" value={`${data.todayAttendance}%`} icon={<div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Attendance Trends</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#94a3b8', strokeWidth: 1 }}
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

        <div className="space-y-6">
          <div className="bg-white rounded-xl border p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-800 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              Low Attendance Warning
            </h2>
            <div className="space-y-3">
              {data.lowAttendance.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg transition">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.rollNo}</p>
                  </div>
                  <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded">
                    {s.attendance}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-800 mb-3">Recent Notices</h2>
            <div className="space-y-4">
              {data.recentNotices.slice(0, 3).map((n) => (
                <div key={n.id} className="border-l-2 border-blue-500 pl-3">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{n.date}</p>
                  <p className="text-sm font-bold text-slate-800">{n.title}</p>
                  <p className="text-xs text-slate-600 line-clamp-1">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
