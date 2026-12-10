import { useQuery } from '@tanstack/react-query'
import { BookOpen, CalendarDays, CheckCircle2, Clock, GraduationCap, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { PageHeader, Panel, StatGrid, StatusBadge } from '../admin/modules/_shared'
import { listMyCourses } from '../../api/courses'
import { listSessions } from '../../api/attendance'
import { listMyStudents } from '../../api/students'
import { listNotices } from '../../api/notices'

export default function Dashboard() {
  const { user } = useAuth()
  const { data: courses = [] } = useQuery({ queryKey: ['my-courses'], queryFn: listMyCourses })
  const { data: sessions = [] } = useQuery({ queryKey: ['attendance-sessions'], queryFn: listSessions })
  const { data: students = [] } = useQuery({ queryKey: ['my-students'], queryFn: listMyStudents })
  const { data: notices = [] } = useQuery({ queryKey: ['notices'], queryFn: listNotices })

  const recentSessions = sessions.slice(0, 5)
  const activeSessions = sessions.filter(s => s.status === 'active')
  const avgRate = sessions.length ? Math.round(sessions.reduce((sum, s) => sum + (s.rate || 0), 0) / sessions.length) : 0

  return (
    <div className="sc-page">
      <PageHeader title="Teacher Dashboard" subtitle={`Welcome back, ${user?.name || 'Teacher'}. Here is your teaching overview.`} icon={GraduationCap}>
        <span className="sc-badge sc-badge-info"><CalendarDays size={12} /> {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}</span>
      </PageHeader>

      <StatGrid items={[
        { label: 'My Courses', value: courses.length, icon: BookOpen, tone: 'blue', note: 'Assigned this semester' },
        { label: 'My Students', value: students.filter(s => s.active).length, icon: Users, tone: 'green', note: 'Enrolled in your courses' },
        { label: 'Active Sessions', value: activeSessions.length, icon: Clock, tone: 'amber', note: 'Live attendance' },
        { label: 'Avg Attendance', value: `${avgRate}%`, icon: CheckCircle2, tone: 'purple', note: 'Across sessions' },
      ]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="My courses" subtitle={`${courses.length} assigned course${courses.length === 1 ? '' : 's'}`} className="xl:col-span-2" bodyClass="p-4">
          <div className="space-y-3">
            {courses.map(course => (
              <div key={`${course.id}-${course.sectionId}`} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-100 text-blue-700"><BookOpen size={18} /></div>
                  <div>
                    <p className="font-semibold text-slate-800">{course.code} — {course.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{course.class || course.section || '—'} • {course.students || 0} students</p>
                  </div>
                </div>
                <StatusBadge status="Active" tone="green" />
              </div>
            ))}
            {!courses.length && <p className="text-sm text-slate-500">No assigned courses yet.</p>}
          </div>
        </Panel>

        <Panel title="Recent notices" subtitle="Latest campus updates" bodyClass="p-4">
          <div className="space-y-3">
            {notices.slice(0, 4).map(notice => (
              <div key={notice.id} className="rounded-xl border border-slate-200 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800">{notice.title}</p>
                  <StatusBadge status={notice.targetType === 'ALL' ? 'All' : notice.targetType} />
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{notice.body}</p>
                <p className="mt-2 text-[11px] text-slate-400">{notice.createdAt}</p>
              </div>
            ))}
            {!notices.length && <p className="text-sm text-slate-500">No notices yet.</p>}
          </div>
        </Panel>
      </div>

      <div className="mt-6">
        <Panel title="Recent attendance sessions" subtitle="Latest sessions you ran" bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="sc-table">
              <thead><tr><th>Course</th><th>Section</th><th>Date</th><th>Present</th><th>Rate</th><th>Status</th></tr></thead>
              <tbody>
                {recentSessions.map(s => (
                  <tr key={s.id}>
                    <td className="font-medium text-slate-800">{s.course}</td>
                    <td className="text-xs text-slate-500">{s.section || '—'}</td>
                    <td className="text-xs text-slate-600">{s.date || '—'}</td>
                    <td className="font-semibold text-slate-700">{s.present}/{s.total}</td>
                    <td><StatusBadge status={`${s.rate || 0}%`} tone={(s.rate || 0) >= 75 ? 'green' : 'warning'} /></td>
                    <td><StatusBadge status={s.status === 'ended' ? 'Closed' : 'Scheduled'} /></td>
                  </tr>
                ))}
                {!recentSessions.length && <tr><td colSpan={6} className="sc-empty">No attendance sessions yet. Start one from Start Attendance.</td></tr>}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  )
}
