import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { CalendarDays, CheckCircle2, Clock, XCircle } from 'lucide-react'
import { PageHeader, Panel, StatGrid, StatusBadge } from '../admin/modules/_shared'
import { getMyProfile, getAttendanceSummary } from '../../api/students'
import { myRecords } from '../../api/attendance'
import { useTheme } from '../../context/ThemeContext'

const label = status => status === 'PRESENT' ? 'Present' : status === 'LATE' ? 'Late' : status === 'ABSENT' ? 'Absent' : status

export default function Attendance() {
  const { colors } = useTheme()
  const { data: profile } = useQuery({ queryKey: ['me'], queryFn: getMyProfile })
  const { data: summary } = useQuery({ queryKey: ['my-attendance-summary', profile?.id], queryFn: () => getAttendanceSummary(profile.id), enabled: !!profile?.id })
  const { data: records = [] } = useQuery({ queryKey: ['my-records'], queryFn: myRecords })

  const counts = records.reduce((acc, r) => {
    const key = r.course
    acc[key] = acc[key] || { present: 0, total: 0 }
    acc[key].total += 1
    if (['PRESENT', 'LATE'].includes(r.status)) acc[key].present += 1
    return acc
  }, {})

  const courseAttendance = (summary?.courses || []).map(c => ({
    name: c.name,
    code: c.code,
    present: counts[c.name]?.present || 0,
    total: counts[c.name]?.total || 0,
    percent: c.percent || 0,
  }))

  const overall = Math.round(summary?.overall || 0)
  const totalPresent = records.filter(r => ['PRESENT', 'LATE'].includes(r.status)).length
  const history = records.slice(0, 12)

  return (
    <div className="sc-page">
      <PageHeader title="My Attendance" subtitle="Track your attendance across all enrolled courses" icon={CalendarDays} />

      <StatGrid items={[
        { label: 'Overall Attendance', value: `${overall}%`, icon: CheckCircle2, tone: overall >= 75 ? 'green' : 'amber', note: overall >= 75 ? 'Above minimum requirement' : 'Below 75% requirement' },
        { label: 'Classes Attended', value: totalPresent, icon: CheckCircle2, tone: 'blue', note: 'Total present' },
        { label: 'Total Records', value: records.length, icon: CalendarDays, tone: 'navy', note: 'This semester' },
        { label: 'At Risk Courses', value: courseAttendance.filter(c => c.percent < 75).length, icon: XCircle, tone: 'red', note: 'Below 75%' },
      ]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Attendance by course" subtitle="Percentage per subject" bodyClass="p-5">
          <div className="h-72">
            {courseAttendance.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={courseAttendance} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.border} />
                  <XAxis dataKey="code" axisLine={false} tickLine={false} tick={{ fill: colors.textMuted, fontSize: 11 }} />
                  <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${colors.border}`, backgroundColor: colors.card, color: colors.text, fontSize: 12 }} />
                  <Bar dataKey="percent" fill={colors.accent} radius={[4, 4, 0, 0]} maxBarSize={48} name="Attendance %" />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="grid h-full place-items-center text-slate-500">No attendance data yet.</div>}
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
            {!courseAttendance.length && <p className="text-sm text-slate-500">No enrolled courses found.</p>}
          </div>
        </Panel>
      </div>

      <Panel title="Recent attendance history" subtitle="Latest class attendance records" className="mt-6" bodyClass="p-0">
        <div className="overflow-x-auto">
          <table className="sc-table">
            <thead><tr><th>Date</th><th>Course</th><th>Check-in Time</th><th>Status</th></tr></thead>
            <tbody>
              {history.map(h => (
                <tr key={h.id}>
                  <td className="text-sm text-slate-700">{h.date}</td>
                  <td className="font-medium text-slate-800">{h.course}</td>
                  <td className="text-xs text-slate-500">{h.markedAt ? new Date(h.markedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                  <td><StatusBadge status={label(h.status)} tone={h.status === 'PRESENT' ? 'green' : h.status === 'LATE' ? 'warning' : 'danger'} /></td>
                </tr>
              ))}
              {!history.length && <tr><td colSpan={4} className="sc-empty">No attendance records yet. Scan a session QR code to check in.</td></tr>}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
