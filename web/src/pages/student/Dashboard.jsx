import { useAuth } from '../../context/AuthContext'
import { BookOpen, Bell, CalendarDays, CheckCircle2, Clock, CreditCard, TrendingUp } from 'lucide-react'
import { mockStudentTimetable, mockStudentAssignments, mockStudentEvents, mockStudentResults } from '../../api/mock/modules'
import { mockNotices } from '../../api/mock/data'
import { PageHeader, Panel, StatGrid, StatusBadge, ProgressBar } from '../admin/modules/_shared'

export default function Dashboard() {
  const { user } = useAuth()
  const today = 'Wednesday'
  const todaysClasses = mockStudentTimetable.filter(c => c.day === today)
  const pending = mockStudentAssignments.filter(a => a.status === 'Pending')
  const attendance = 88
  const avg = Math.round(mockStudentResults.reduce((s,r)=>s+r.total,0)/mockStudentResults.length)

  return (
    <div className="sc-page">
      <PageHeader title="Student Dashboard" subtitle={`Welcome back, ${user?.name || 'Student'}. Here is your academic overview.`} icon={BookOpen}>
        <span className="sc-badge sc-badge-info"><CalendarDays size={12} /> {today}, 10 Dec 2026</span>
      </PageHeader>

      <StatGrid items={[
        { label: 'Overall Attendance', value: `${attendance}%`, icon: CheckCircle2, tone: 'green', note: 'Above minimum (75%)' },
        { label: 'Courses Enrolled', value: mockStudentResults.length, icon: BookOpen, tone: 'blue', note: 'Current semester' },
        { label: 'Pending Assignments', value: pending.length, icon: Clock, tone: 'amber', note: 'Need submission' },
        { label: 'Average Score', value: `${avg}%`, icon: TrendingUp, tone: 'purple', note: 'Exam results' },
      ]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Today's schedule" subtitle={`${today} classes`} className="xl:col-span-2" bodyClass="p-4">
          <div className="space-y-3">
            {todaysClasses.map(item => (
              <div key={item.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-100 text-blue-700"><BookOpen size={18} /></div>
                  <div>
                    <p className="font-semibold text-slate-800">{item.course}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.teacher} • {item.room}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-600">{item.start} - {item.end}</span>
                  <StatusBadge status={item.type} tone="info" />
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Latest notices" subtitle="Campus updates" bodyClass="p-4">
          <div className="space-y-3">
            {mockNotices.filter(n => n.audience === 'ALL' || n.audience === 'STUDENTS').slice(0, 4).map(notice => (
              <div key={notice.id} className="rounded-xl border border-slate-200 p-3">
                <div className="flex items-start justify-between gap-2"><p className="text-sm font-semibold text-slate-800">{notice.title}</p><StatusBadge status={notice.priority} /></div>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{notice.body}</p>
                <p className="mt-2 text-[11px] text-slate-400">{notice.date}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Course performance" subtitle="Current semester results" bodyClass="p-5">
          <div className="space-y-3">
            {mockStudentResults.map(r => (
              <ProgressBar key={r.id} value={r.total} label={`${r.course} — ${r.total}%`} tone={r.total >= 80 ? 'green' : r.total >= 60 ? 'blue' : 'amber'} />
            ))}
          </div>
        </Panel>

        <Panel title="Upcoming events" subtitle="Important dates" bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="sc-table">
              <thead><tr><th>Event</th><th>Date</th><th>Type</th></tr></thead>
              <tbody>
                {mockStudentEvents.filter(e => e.status === 'Upcoming').slice(0, 5).map(e => (
                  <tr key={e.id}>
                    <td><p className="font-medium text-slate-800">{e.title}</p><p className="mt-1 text-xs text-slate-400">{e.location}</p></td>
                    <td className="text-xs text-slate-600">{e.date}</td>
                    <td><StatusBadge status={e.type} tone="info" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  )
}
