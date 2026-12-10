import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, Users, ArrowRight, GraduationCap } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, SearchInput, StatGrid } from '../admin/modules/_shared'
import { listMyCourses } from '../../api/courses'

const tones = ['#2563eb', '#0f766e', '#7c3aed', '#d97706', '#0891b2', '#be123c']

export default function MyCourses() {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const { data: courses = [], isLoading } = useQuery({ queryKey: ['my-courses'], queryFn: listMyCourses })

  const rows = courses.filter(c => `${c.name} ${c.code} ${c.class || ''}`.toLowerCase().includes(search.toLowerCase()))
  const totalStudents = courses.reduce((s, c) => s + (c.students || 0), 0)

  return (
    <div className="sc-page">
      <PageHeader title="My Courses" subtitle="Courses assigned to you this semester" icon={BookOpen} />

      <StatGrid items={[
        { label: 'Total Courses', value: courses.length, icon: BookOpen, tone: 'navy', note: 'Current semester' },
        { label: 'Total Students', value: totalStudents, icon: Users, tone: 'blue', note: 'Across all courses' },
        { label: 'Sections', value: new Set(courses.map(c => c.sectionId).filter(Boolean)).size, icon: GraduationCap, tone: 'green', note: 'Active sections' },
        { label: 'Avg Class Size', value: courses.length ? Math.round(totalStudents / courses.length) : 0, icon: Users, tone: 'purple', note: 'Students per course' },
      ]} />

      <div className="sc-filter-section">
        <div className="max-w-md"><SearchInput value={search} onChange={setSearch} placeholder="Search courses..." /></div>
      </div>

      {isLoading ? <div className="sc-panel p-10 text-center text-slate-500">Loading courses...</div> : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-2">
          {rows.map((course, i) => (
            <div key={`${course.id}-${course.sectionId}`} className="sc-card overflow-hidden">
              <div className="p-5 text-white" style={{ background: `linear-gradient(135deg, ${tones[i % tones.length]}, #1e293b)` }}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-white/70">{course.code}</p>
                    <h3 className="mt-1 text-xl font-extrabold">{course.name}</h3>
                    <p className="mt-1 text-sm text-white/80">{course.class || course.section || 'Assigned class'}</p>
                  </div>
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase">Active</span>
                </div>
              </div>
              <div className="sc-card-body space-y-4">
                <div className="grid grid-cols-2 gap-3 text-xs text-slate-600">
                  <div className="flex items-center gap-2"><Users size={14} className="text-slate-400" /> {course.students || 0} students</div>
                  <div className="flex items-center gap-2"><BookOpen size={14} className="text-slate-400" /> {course.creditHours || 0} credits</div>
                  <div className="col-span-2 flex items-center gap-2"><GraduationCap size={14} className="text-slate-400" /> {course.section || '—'} • Term {course.termId}</div>
                </div>
                <button onClick={() => navigate('/teacher/course-detail', { state: { course } })} className="sc-btn sc-btn-outline sc-btn-sm w-full">View course details <ArrowRight size={14} /></button>
              </div>
            </div>
          ))}
          {!rows.length && <div className="sc-panel p-10 text-center text-slate-500">No assigned courses found.</div>}
        </div>
      )}
    </div>
  )
}
