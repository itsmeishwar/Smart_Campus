import { useQuery } from '@tanstack/react-query'
import { BookOpen, Bell, CalendarDays, CheckCircle2, Clock, MapPin, TrendingUp } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { PageHeader, Panel, StatGrid, StatusBadge, ProgressBar } from '../admin/modules/_shared'
import { listMyCourses } from '../../api/courses'
import { myRecords } from '../../api/attendance'
import { listNotices } from '../../api/notices'
import { getRoadmapMe } from '../../api/roadmap'

export default function Dashboard() {
  const { user } = useAuth()
  const { data: courses = [] } = useQuery({ queryKey: ['my-courses'], queryFn: listMyCourses })
  const { data: records = [] } = useQuery({ queryKey: ['my-records'], queryFn: myRecords })
  const { data: notices = [] } = useQuery({ queryKey: ['notices'], queryFn: listNotices })
  const { data: roadmap } = useQuery({ queryKey: ['roadmap-me'], queryFn: getRoadmapMe })

  const present = records.filter(r => ['PRESENT', 'LATE'].includes(r.status)).length
  const attendance = records.length ? Math.round(present * 100 / records.length) : 0
  const stages = roadmap?.stages || []
  const progress = roadmap?.progress || 0

  return (
    <div className="sc-page">
      <PageHeader title="Student Dashboard" subtitle={`Welcome back, ${user?.name || 'Student'}. Here is your academic overview.`} icon={BookOpen}>
        <span className="sc-badge sc-badge-info"><CalendarDays size={12} /> {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}</span>
      </PageHeader>

      <StatGrid items={[
        { label: 'Overall Attendance', value: `${attendance}%`, icon: CheckCircle2, tone: attendance >= 75 ? 'green' : 'amber', note: attendance >= 75 ? 'Above minimum (75%)' : 'Below minimum (75%)' },
        { label: 'Courses Enrolled', value: courses.length, icon: BookOpen, tone: 'blue', note: 'Current semester' },
        { label: 'Attendance Records', value: records.length, icon: Clock, tone: 'navy', note: 'Classes marked' },
        { label: 'Roadmap Progress', value: `${progress}%`, icon: TrendingUp, tone: 'purple', note: `${stages.filter(s => s.completed).length}/${stages.length} stages` },
      ]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="My courses" subtitle={`${courses.length} enrolled course${courses.length === 1 ? '' : 's'}`} className="xl:col-span-2" bodyClass="p-4">
          <div className="space-y-3">
            {courses.map(course => (
              <div key={course.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-100 text-blue-700"><BookOpen size={18} /></div>
                  <div>
                    <p className="font-semibold text-slate-800">{course.code} — {course.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{course.teacher || 'Faculty'} • {course.section || '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold ${(course.attendance || 0) >= 75 ? 'text-emerald-600' : 'text-amber-600'}`}>{course.attendance || 0}% attendance</span>
                </div>
              </div>
            ))}
            {!courses.length && <p className="text-sm text-slate-500">No enrolled courses yet.</p>}
          </div>
        </Panel>

        <Panel title="Latest notices" subtitle="Campus updates" bodyClass="p-4">
          <div className="space-y-3">
            {notices.slice(0, 4).map(notice => (
              <div key={notice.id} className="rounded-xl border border-slate-200 p-3">
                <div className="flex items-start justify-between gap-2"><p className="text-sm font-semibold text-slate-800">{notice.title}</p><StatusBadge status={notice.targetType === 'ALL' ? 'All' : notice.targetType} /></div>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{notice.body}</p>
                <p className="mt-2 text-[11px] text-slate-400">{notice.createdAt}</p>
              </div>
            ))}
            {!notices.length && <p className="text-sm text-slate-500">No notices yet.</p>}
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Course attendance" subtitle="Current semester" bodyClass="p-5">
          <div className="space-y-3">
            {courses.map(c => (
              <ProgressBar key={c.id} value={c.attendance || 0} label={`${c.name} — ${c.attendance || 0}%`} tone={(c.attendance || 0) >= 80 ? 'green' : (c.attendance || 0) >= 60 ? 'blue' : 'amber'} />
            ))}
            {!courses.length && <p className="text-sm text-slate-500">No course data yet.</p>}
          </div>
        </Panel>

        <Panel title="Learning roadmap" subtitle="Your skill-building plan" bodyClass="p-5">
          {stages.length ? (
            <div>
              <div className="mb-3 flex items-center justify-between"><span className="text-sm font-semibold text-slate-700">{roadmap?.path || 'Roadmap'}</span><span className="text-xs font-bold text-blue-600">{progress}%</span></div>
              <ProgressBar value={progress} />
              <div className="mt-4 space-y-2">
                {stages.slice(0, 4).map(s => (
                  <div key={s.id} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 size={16} className={s.completed ? 'text-emerald-500' : 'text-slate-300'} />
                    <span className={s.completed ? 'text-slate-400 line-through' : 'text-slate-700'}>{s.skill}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-sm text-slate-500"><MapPin size={22} className="mx-auto mb-2 text-slate-300" />Generate a roadmap from the Roadmap page to get started.</div>
          )}
        </Panel>
      </div>
    </div>
  )
}
