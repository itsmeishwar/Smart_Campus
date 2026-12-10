import { useState } from 'react'
import { BookOpen, CalendarDays, FileText, Users } from 'lucide-react'
import { mockStudents, mockNotices } from '../../api/mock/data'
import { mockTeacherAssignments } from '../../api/mock/modules'
import { PageHeader, Panel, StatusBadge, ProgressBar, InitialAvatar } from '../admin/modules/_shared'

const tabs = ['Students', 'Assignments', 'Sessions', 'Notices']

export default function CourseDetail() {
  const [tab, setTab] = useState('Students')
  const students = mockStudents.filter(s => s.program === 'BCA' && s.status === 'ACTIVE').slice(0, 8)
  const assignments = mockTeacherAssignments.filter(a => a.course === 'Data Structures' || a.course === 'Database Systems')
  const sessions = [
    { date: '2026-12-09', topic: 'BFS implementation', attendance: '41/45', status: 'Completed' },
    { date: '2026-12-08', topic: 'Graph representation', attendance: '43/45', status: 'Completed' },
    { date: '2026-12-05', topic: 'Trees revision', attendance: '44/45', status: 'Completed' },
    { date: '2026-12-10', topic: 'DFS implementation', attendance: '—', status: 'Scheduled' },
  ]

  return (
    <div className="sc-page">
      <PageHeader title="Course Detail" subtitle="Data Structures (CSIT-202) • BSc CSIT Sem IV A" icon={BookOpen}>
        <span className="sc-badge sc-badge-success">Active</span>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4 mb-6">
        {[
          { label: 'Enrolled Students', value: 45, icon: Users },
          { label: 'Classes Completed', value: 34, icon: CalendarDays },
          { label: 'Assignments', value: assignments.length, icon: FileText },
          { label: 'Syllabus Progress', value: '68%', icon: BookOpen },
        ].map(item => (
          <div key={item.label} className="sc-stat-card">
            <div className="sc-stat-icon bg-blue-50 text-blue-600"><item.icon size={20} /></div>
            <div><div className="sc-stat-value">{item.value}</div><div className="sc-stat-label">{item.label}</div></div>
          </div>
        ))}
      </div>

      <Panel title="Course overview" subtitle="Syllabus completion and course information" className="mb-6" bodyClass="p-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-500">Course Code</span><span className="font-semibold text-slate-800">CSIT-202</span></div>
            <div className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-500">Class</span><span className="font-semibold text-slate-800">BSc CSIT • Sem IV A</span></div>
            <div className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-500">Schedule</span><span className="font-semibold text-slate-800">Sun, Mon, Thu • 07:00 AM</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Room</span><span className="font-semibold text-slate-800">Block A - 301</span></div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Syllabus progress</p>
            <ProgressBar value={68} label="68% completed" tone="blue" />
            <p className="mt-3 text-xs leading-5 text-slate-500">Current unit: Graphs (BFS/DFS, shortest paths). Next: Dynamic programming introduction.</p>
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
              {students.map(s => (
                <tr key={s.id}>
                  <td><div className="flex items-center gap-3"><InitialAvatar name={s.name} /><span className="font-semibold text-slate-800">{s.name}</span></div></td>
                  <td className="font-mono text-xs">{s.rollNo}</td>
                  <td className="text-xs text-slate-500">{s.email}</td>
                  <td className="font-semibold text-slate-700">{s.attendance}%</td>
                  <td><StatusBadge status={s.attendance >= 75 ? 'Good' : 'At Risk'} tone={s.attendance >= 75 ? 'green' : 'warning'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === 'Assignments' && (
          <table className="sc-table min-w-[800px]">
            <thead><tr><th>Assignment</th><th>Due Date</th><th>Submissions</th><th>Status</th></tr></thead>
            <tbody>
              {assignments.map(a => (
                <tr key={a.id}>
                  <td className="font-semibold text-slate-800">{a.title}</td>
                  <td>{a.dueDate}</td>
                  <td>{a.submissions}/{a.total}</td>
                  <td><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === 'Sessions' && (
          <table className="sc-table min-w-[700px]">
            <thead><tr><th>Date</th><th>Topic</th><th>Attendance</th><th>Status</th></tr></thead>
            <tbody>
              {sessions.map((s, i) => (
                <tr key={i}>
                  <td>{s.date}</td>
                  <td className="font-medium text-slate-800">{s.topic}</td>
                  <td>{s.attendance}</td>
                  <td><StatusBadge status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === 'Notices' && (
          <div className="divide-y divide-slate-100">
            {mockNotices.slice(0, 4).map(n => (
              <div key={n.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-slate-800">{n.title}</p>
                  <StatusBadge status={n.priority} />
                </div>
                <p className="mt-1 text-sm text-slate-500">{n.body}</p>
                <p className="mt-2 text-xs text-slate-400">{n.date} • {n.author}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
