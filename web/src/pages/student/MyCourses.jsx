import { useQuery } from '@tanstack/react-query'
import { BookOpen, Clock, MapPin, User } from 'lucide-react'
import { PageHeader, StatGrid, StatusBadge } from '../admin/modules/_shared'
import { listMyCourses } from '../../api/courses'

export default function MyCourses() {
  const { data: courses = [], isLoading } = useQuery({ queryKey: ['my-courses'], queryFn: listMyCourses })
  const avgAttendance = courses.length ? Math.round(courses.reduce((s, c) => s + (c.attendance || 0), 0) / courses.length) : 0

  return (
    <div className="sc-page">
      <PageHeader title="My Courses" subtitle="Courses you are enrolled in this semester" icon={BookOpen} />

      <StatGrid items={[
        { label: 'Enrolled Courses', value: courses.length, icon: BookOpen, tone: 'navy', note: 'Current semester' },
        { label: 'Total Credits', value: courses.reduce((s, c) => s + (c.creditHours || 0), 0), icon: BookOpen, tone: 'blue', note: 'Credit hours' },
        { label: 'Avg Attendance', value: `${avgAttendance}%`, icon: Clock, tone: 'green', note: 'Across courses' },
        { label: 'Active', value: courses.length, icon: BookOpen, tone: 'purple', note: 'In progress' },
      ]} />

      {isLoading ? <div className="sc-panel p-10 text-center text-slate-500">Loading courses…</div> : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {courses.map(course => (
            <div key={course.id} className="sc-card">
              <div className="sc-card-body">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">{course.code}</p>
                    <h3 className="mt-1 text-lg font-extrabold text-slate-800">{course.name}</h3>
                  </div>
                  <StatusBadge status="Active" tone="green" />
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <p className="flex items-center gap-2"><User size={14} className="text-slate-400" /> {course.teacher || 'Faculty'}</p>
                  <p className="flex items-center gap-2"><MapPin size={14} className="text-slate-400" /> {course.section || '—'}</p>
                  <p className="flex items-center gap-2"><BookOpen size={14} className="text-slate-400" /> {course.creditHours || 0} credit hours</p>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                  <span className="text-slate-500">Attendance</span>
                  <span className={`font-bold ${(course.attendance || 0) >= 75 ? 'text-emerald-600' : 'text-amber-600'}`}>{course.attendance || 0}%</span>
                </div>
              </div>
            </div>
          ))}
          {!courses.length && <div className="sc-panel p-10 text-center text-slate-500">No enrolled courses yet.</div>}
        </div>
      )}
    </div>
  )
}
