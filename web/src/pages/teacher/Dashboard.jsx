import { BookOpen, CalendarDays, Clock, FileText, GraduationCap, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { mockTeacherTimetable, mockTeacherAssignments, mockTeacherMeetings, mockTeacherLogBook } from '../../api/mock/modules'
import { mockNotices, mockStudents } from '../../api/mock/data'
import { PageHeader, Panel, StatGrid, StatusBadge } from '../admin/modules/_shared'

export default function Dashboard() {
  const { user } = useAuth()
  const today = 'Wednesday'
  const todayClasses = mockTeacherTimetable.filter(i => i.day === today)
  const pendingAssignments = mockTeacherAssignments.filter(a => a.status === 'Active')
  const upcomingMeetings = mockTeacherMeetings.filter(m => m.status !== 'Completed')
  const recentLogs = mockTeacherLogBook.slice(0, 4)

  return (
    <div className="sc-page">
      <PageHeader title="Teacher Dashboard" subtitle={`Welcome back, ${user?.name || 'Teacher'}. Here is your teaching overview.`} icon={GraduationCap}>
        <span className="sc-badge sc-badge-info"><CalendarDays size={12} /> {today}, 10 Dec 2026</span>
      </PageHeader>

      <StatGrid items={[
        { label: 'My Classes Today', value: todayClasses.length, icon: Clock, tone: 'blue', note: 'Scheduled sessions' },
        { label: 'My Students', value: mockStudents.length, icon: Users, tone: 'green', note: 'Across assigned classes' },
        { label: 'Active Assignments', value: pendingAssignments.length, icon: FileText, tone: 'amber', note: 'Awaiting submissions' },
        { label: 'Pending Meetings', value: upcomingMeetings.length, icon: CalendarDays, tone: 'purple', note: 'Parent-teacher meetings' },
      ]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Today's schedule" subtitle={`${today} classes`} className="xl:col-span-2" bodyClass="p-4">
          <div className="space-y-3">
            {todayClasses.map(item => (
              <div key={item.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-100 text-blue-700"><BookOpen size={18} /></div>
                  <div>
                    <p className="font-semibold text-slate-800">{item.course}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.class} • {item.room}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-600">{item.start} - {item.end}</span>
                  <StatusBadge status={item.type} tone="info" />
                </div>
              </div>
            ))}
            {!todayClasses.length && <p className="text-sm text-slate-500">No classes scheduled today.</p>}
          </div>
        </Panel>

        <Panel title="Recent notices" subtitle="Latest campus updates" bodyClass="p-4">
          <div className="space-y-3">
            {mockNotices.slice(0, 4).map(notice => (
              <div key={notice.id} className="rounded-xl border border-slate-200 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800">{notice.title}</p>
                  <StatusBadge status={notice.priority} />
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{notice.body}</p>
                <p className="mt-2 text-[11px] text-slate-400">{notice.date}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Active assignments" subtitle="Submissions to review" bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="sc-table">
              <thead><tr><th>Assignment</th><th>Class</th><th>Due</th><th>Submissions</th></tr></thead>
              <tbody>
                {pendingAssignments.map(a => (
                  <tr key={a.id}>
                    <td className="font-medium text-slate-800">{a.title}</td>
                    <td className="text-xs text-slate-500">{a.class}</td>
                    <td className="text-xs">{a.dueDate}</td>
                    <td><span className="font-semibold text-slate-700">{a.submissions}/{a.total}</span></td>
                  </tr>
                ))}
                {!pendingAssignments.length && <tr><td colSpan={4} className="sc-empty">No active assignments.</td></tr>}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Recent log book entries" subtitle="Your latest class records" bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="sc-table">
              <thead><tr><th>Date</th><th>Course</th><th>Topic</th><th>Status</th></tr></thead>
              <tbody>
                {recentLogs.map(log => (
                  <tr key={log.id}>
                    <td className="text-xs">{log.date}</td>
                    <td className="font-medium text-slate-800">{log.course}</td>
                    <td className="text-xs text-slate-500">{log.topic}</td>
                    <td><StatusBadge status={log.status} /></td>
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
