import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, CalendarDays, FileText, Users } from 'lucide-react'
import { PageHeader, Panel, StatusBadge, ProgressBar, InitialAvatar, TableEmpty } from '../admin/modules/_shared'
import { listMyCourses } from '../../api/courses'
import { listStudents } from '../../api/students'
import { listSessions } from '../../api/attendance'
import { listNotices } from '../../api/notices'
import { client } from '../../api/client'

const tabs = ['Students', 'Sessions', 'Notices']

export default function CourseDetail() {
  const [tab, setTab] = useState('Students')
  const location = useLocation()
  const preset = location.state?.course

  const { data: myCourses = [] } = useQuery({ queryKey: ['my-courses'], queryFn: listMyCourses })
  const course = preset || myCourses[0]
  const courseId = course?.id

  const { data: roster = [] } = useQuery({
    queryKey: ['course-students', courseId],
    queryFn: async () => { const { data } = await client.get(`/courses/${courseId}/students`); return data },
    enabled: !!courseId,
  })
  const { data: allStudents = [] } = useQuery({ queryKey: ['students'], queryFn: () => listStudents() })
  const { data: sessions = [] } = useQuery({ queryKey: ['attendance-sessions'], queryFn: listSessions })
  const { data: notices = [] } = useQuery({ queryKey: ['notices'], queryFn: listNotices })

  const attendanceOf = id => allStudents.find(s => s.id === id)?.attendance || 0
  const emailOf = id => allStudents.find(s => s.id === id)?.email || '—'
  const courseSessions = sessions.filter(s => s.courseId === courseId)
  const courseNotices = notices.filter(n => n.targetType === 'ALL' || (n.targetType === 'COURSE' && n.targetId === courseId))
  const avgAttendance = courseSessions.length ? Math.round(courseSessions.reduce((sum, s) => sum + (s.rate || 0), 0) / courseSessions.length) : 0

  return (
    <div className="sc-page">
      <PageHeader title={course ? `${course.name} (${course.code})` : 'Course Detail'} subtitle={course?.class || course?.section || 'Course overview'} icon={BookOpen}>
        <span className="sc-badge sc-badge-success">Active</span>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4 mb-6">
        {[
          { label: 'Enrolled Students', value: roster.length, icon: Users },
          { label: 'Sessions Held', value: courseSessions.length, icon: CalendarDays },
          { label: 'Avg Attendance', value: `${avgAttendance}%`, icon: Users },
          { label: 'Credit Hours', value: course?.creditHours || 0, icon: BookOpen },
        ].map(item => (
          <div key={item.label} className="sc-stat-card">
            <div className="sc-stat-icon bg-blue-50 text-blue-600"><item.icon size={20} /></div>
            <div><div className="sc-stat-value">{item.value}</div><div className="sc-stat-label">{item.label}</div></div>
          </div>
        ))}
      </div>

      <Panel title="Course overview" subtitle="Course information and class status" className="mb-6" bodyClass="p-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-500">Course Code</span><span className="font-semibold text-slate-800">{course?.code || '—'}</span></div>
            <div className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-500">Class</span><span className="font-semibold text-slate-800">{course?.class || course?.section || '—'}</span></div>
            <div className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-500">Teacher</span><span className="font-semibold text-slate-800">{course?.teacher || '—'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Enrolled</span><span className="font-semibold text-slate-800">{roster.length} students</span></div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Average class attendance</p>
            <ProgressBar value={avgAttendance} label={`${avgAttendance}% across ${courseSessions.length} sessions`} tone={avgAttendance >= 75 ? 'green' : 'amber'} />
            <p className="mt-3 text-xs leading-5 text-slate-500">{courseSessions.length ? 'Session attendance is calculated from QR check-ins recorded against this course.' : 'No attendance sessions have been held for this course yet.'}</p>
          </div>
        </div>
      </Panel>

      <div className="sc-filter-section">
        <div className="flex flex-wrap gap-2">
          {tabs.map(t => <button key={t} onClick={() => setTab(t)} className={`sc-btn sc-btn-sm ${tab === t ? 'sc-btn-primary' : 'sc-btn-outline'}`}>{t}</button>)}
        </div>
      </div>

      <div className="sc-table-wrap">
        {tab === 'Students' && (
          <table className="sc-table min-w-[900px]">
            <thead><tr><th>Student</th><th>Roll</th><th>Email</th><th>Attendance</th><th>Status</th></tr></thead>
            <tbody>
              {roster.map(s => {
                const pct = attendanceOf(s.id)
                return (
                  <tr key={s.id}>
                    <td><div className="flex items-center gap-3"><InitialAvatar name={s.name} /><span className="font-semibold text-slate-800">{s.name}</span></div></td>
                    <td className="font-mono text-xs">{s.rollNo || '—'}</td>
                    <td className="text-xs text-slate-500">{emailOf(s.id)}</td>
                    <td className="font-semibold text-slate-700">{pct}%</td>
                    <td><StatusBadge status={pct >= 75 ? 'Good' : 'At Risk'} tone={pct >= 75 ? 'green' : 'warning'} /></td>
                  </tr>
                )
              })}
              {!roster.length && <TableEmpty colSpan={5} />}
            </tbody>
          </table>
        )}
        {tab === 'Sessions' && (
          <table className="sc-table min-w-[700px]">
            <thead><tr><th>Date</th><th>Period</th><th>Attendance</th><th>Status</th></tr></thead>
            <tbody>
              {courseSessions.map(s => (
                <tr key={s.id}>
                  <td>{s.date || '—'}</td>
                  <td className="font-medium text-slate-800">{s.period || '—'}</td>
                  <td>{s.present}/{s.total}</td>
                  <td><StatusBadge status={s.status === 'ended' ? 'Completed' : 'Scheduled'} /></td>
                </tr>
              ))}
              {!courseSessions.length && <TableEmpty colSpan={4} />}
            </tbody>
          </table>
        )}
        {tab === 'Notices' && (
          <div className="divide-y divide-slate-100">
            {courseNotices.slice(0, 6).map(n => (
              <div key={n.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-slate-800">{n.title}</p>
                  <StatusBadge status={n.targetType === 'ALL' ? 'All Users' : 'Course'} />
                </div>
                <p className="mt-1 text-sm text-slate-500">{n.body}</p>
                <p className="mt-2 text-xs text-slate-400">{n.createdAt} • {n.createdByName}</p>
              </div>
            ))}
            {!courseNotices.length && <div className="p-8 text-center text-slate-500">No notices for this course.</div>}
          </div>
        )}
      </div>
    </div>
  )
}
