import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { CalendarDays, CheckCircle2, Clock, XCircle } from 'lucide-react'
import { PageHeader, Panel, StatGrid, StatusBadge } from '../admin/modules/_shared'

const courseAttendance = [
  { name: 'Data Structures', code: 'CSIT-202', present: 34, total: 38, percent: 89 },
  { name: 'Database Systems', code: 'BCA-204', present: 30, total: 36, percent: 83 },
  { name: 'Web Technologies', code: 'CSIT-204', present: 28, total: 32, percent: 88 },
  { name: 'Operating Systems', code: 'CSIT-301', present: 24, total: 34, percent: 71 },
  { name: 'Mathematics II', code: 'MTH-201', present: 31, total: 35, percent: 89 },
]

const history = [
  { date: '2026-12-09', course: 'Data Structures', status: 'Present', time: '07:05 AM' },
  { date: '2026-12-09', course: 'Database Systems', status: 'Present', time: '08:32 AM' },
  { date: '2026-12-08', course: 'Operating Systems', status: 'Late', time: '10:22 AM' },
  { date: '2026-12-08', course: 'Data Structures', status: 'Present', time: '07:02 AM' },
  { date: '2026-12-05', course: 'Web Technologies', status: 'Absent', time: '—' },
  { date: '2026-12-05', course: 'Mathematics II', status: 'Present', time: '09:10 AM' },
]

export default function Attendance() {
  const overall = Math.round(courseAttendance.reduce((a, c) => a + c.percent, 0) / courseAttendance.length)
  return (
    <div className="sc-page">
      <PageHeader title="My Attendance" subtitle="Track your attendance across all enrolled courses" icon={CalendarDays} />

      <StatGrid items={[
        { label: 'Overall Attendance', value: `${overall}%`, icon: CheckCircle2, tone: overall >= 75 ? 'green' : 'amber', note: overall >= 75 ? 'Above minimum requirement' : 'Below 75% requirement' },
        { label: 'Classes Attended', value: courseAttendance.reduce((s,c)=>s+c.present,0), icon: CheckCircle2, tone: 'blue', note: 'Total present' },
        { label: 'Total Classes', value: courseAttendance.reduce((s,c)=>s+c.total,0), icon: CalendarDays, tone: 'navy', note: 'This semester' },
        { label: 'At Risk Courses', value: courseAttendance.filter(c=>c.percent < 75).length, icon: XCircle, tone: 'red', note: 'Below 75%' },
      ]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Attendance by course" subtitle="Percentage per subject" bodyClass="p-5">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseAttendance} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf2f7" />
                <XAxis dataKey="code" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Bar dataKey="percent" fill="#2563eb" radius={[6,6,0,0]} maxBarSize={48} name="Attendance %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Course breakdown" subtitle="Present vs total classes" bodyClass="p-5">
          <div className="space-y-4">
            {courseAttendance.map(c => (
              <div key={c.code}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <div><span className="font-semibold text-slate-800">{c.name}</span> <span className="text-xs text-slate-400">({c.code})</span></div>
                  <span className={`text-xs font-bold ${c.percent >= 75 ? 'text-emerald-600' : 'text-amber-600'}`}>{c.present}/{c.total} ({c.percent}%)</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full ${c.percent >= 75 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${c.percent}%` }} /></div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Recent attendance history" subtitle="Latest class attendance records" className="mt-6" bodyClass="p-0">
        <div className="overflow-x-auto">
          <table className="sc-table">
            <thead><tr><th>Date</th><th>Course</th><th>Check-in Time</th><th>Status</th></tr></thead>
            <tbody>
              {history.map((h, i) => (
                <tr key={i}>
                  <td className="text-sm text-slate-700">{h.date}</td>
                  <td className="font-medium text-slate-800">{h.course}</td>
                  <td className="text-xs text-slate-500">{h.time}</td>
                  <td><StatusBadge status={h.status} tone={h.status === 'Present' ? 'green' : h.status === 'Late' ? 'warning' : 'danger'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
