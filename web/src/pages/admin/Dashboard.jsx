import { useQuery } from '@tanstack/react-query'
import { getDashboard } from '../../api/dashboard'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { StatCard } from '../../components'

export default function Dashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })
  if (isLoading) return <p>Loading...</p>
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Students" value={data.totalStudents} />
        <StatCard title="Total Teachers" value={data.totalTeachers} />
        <StatCard title="Active Courses" value={data.activeCourses} />
        <StatCard title="Today's Attendance %" value={data.todayAttendance} />
      </div>
      <div className="bg-white rounded shadow p-4 mb-6">
        <h2 className="font-bold mb-2">7-day Attendance</h2>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data.trend}><XAxis dataKey="day" /><YAxis /><Tooltip /><Line dataKey="value" stroke="#2563eb" /></LineChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded shadow p-4">
          <h2 className="font-bold mb-2">Low Attendance</h2>
          {data.lowAttendance.map((s) => <div key={s.id} className="text-sm">{s.name} - {s.attendance}%</div>)}
        </div>
        <div className="bg-white rounded shadow p-4">
          <h2 className="font-bold mb-2">Recent Notices</h2>
          {data.recentNotices.map((n) => <div key={n.id} className="text-sm mb-1"><strong>{n.title}</strong>: {n.body}</div>)}
        </div>
      </div>
    </div>
  )
}
