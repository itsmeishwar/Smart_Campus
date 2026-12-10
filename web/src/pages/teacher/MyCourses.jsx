import { useState } from 'react'
import { BookOpen, Clock, MapPin, Users, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, SearchInput, StatGrid } from '../admin/modules/_shared'

const myCourses = [
  { id: 1, name: 'Data Structures', code: 'CSIT-202', class: 'BSc CSIT • Sem IV A', students: 45, schedule: 'Sun, Mon, Thu • 07:00 AM', room: 'Block A - 301', progress: 68, status: 'Active', color: '#2563eb' },
  { id: 2, name: 'Database Systems', code: 'BCA-204', class: 'BCA • Sem III A', students: 40, schedule: 'Sun, Tue • 08:30 AM', room: 'Block B - 204', progress: 55, status: 'Active', color: '#0f766e' },
  { id: 3, name: 'Operating Systems', code: 'CSIT-301', class: 'BSc CSIT • Sem VI A', students: 42, schedule: 'Mon, Fri • 10:15 AM', room: 'Block A - 305', progress: 72, status: 'Active', color: '#7c3aed' },
  { id: 4, name: 'Project Mentoring', code: 'CSIT-399', class: 'BSc CSIT • Sem VI A', students: 42, schedule: 'Wed • 07:45 AM', room: 'Lab 1', progress: 40, status: 'Active', color: '#d97706' },
]

export default function MyCourses() {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const rows = myCourses.filter(c => `${c.name} ${c.code} ${c.class}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="sc-page">
      <PageHeader title="My Courses" subtitle="Courses assigned to you this semester" icon={BookOpen} />

      <StatGrid items={[
        { label: 'Total Courses', value: myCourses.length, icon: BookOpen, tone: 'navy', note: 'Current semester' },
        { label: 'Total Students', value: myCourses.reduce((s,c)=>s+c.students,0), icon: Users, tone: 'blue', note: 'Across all courses' },
        { label: 'Classes / Week', value: 8, icon: Clock, tone: 'green', note: 'Scheduled sessions' },
        { label: 'Avg Progress', value: `${Math.round(myCourses.reduce((s,c)=>s+c.progress,0)/myCourses.length)}%`, icon: BookOpen, tone: 'purple', note: 'Syllabus completion' },
      ]} />

      <div className="sc-filter-section">
        <div className="max-w-md"><SearchInput value={search} onChange={setSearch} placeholder="Search courses..." /></div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-2">
        {rows.map(course => (
          <div key={course.id} className="sc-card overflow-hidden">
            <div className="p-5 text-white" style={{ background: `linear-gradient(135deg, ${course.color}, #1e293b)` }}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/70">{course.code}</p>
                  <h3 className="mt-1 text-xl font-extrabold">{course.name}</h3>
                  <p className="mt-1 text-sm text-white/80">{course.class}</p>
                </div>
                <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase">{course.status}</span>
              </div>
            </div>
            <div className="sc-card-body space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs text-slate-600">
                <div className="flex items-center gap-2"><Users size={14} className="text-slate-400" /> {course.students} students</div>
                <div className="flex items-center gap-2"><MapPin size={14} className="text-slate-400" /> {course.room}</div>
                <div className="col-span-2 flex items-center gap-2"><Clock size={14} className="text-slate-400" /> {course.schedule}</div>
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-500">Syllabus progress</span>
                  <span className="font-bold text-slate-700">{course.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-blue-600" style={{ width: `${course.progress}%` }} /></div>
              </div>
              <button onClick={() => navigate('/teacher/course-detail')} className="sc-btn sc-btn-outline sc-btn-sm w-full">
                View course details <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
