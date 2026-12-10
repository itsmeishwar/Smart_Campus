import { BookOpen, Clock, MapPin, User } from 'lucide-react'
import { PageHeader, StatGrid, StatusBadge, ProgressBar } from '../admin/modules/_shared'

const courses = [
  { id: 1, name: 'Data Structures', code: 'CSIT-202', teacher: 'Dr. Prakash Adhikari', schedule: 'Sun, Mon, Thu • 07:00 AM', room: 'Block A - 301', progress: 68, attendance: 89, status: 'Active' },
  { id: 2, name: 'Database Systems', code: 'BCA-204', teacher: 'Nabin Shrestha', schedule: 'Mon • 08:30 AM', room: 'Block B - 204', progress: 55, attendance: 83, status: 'Active' },
  { id: 3, name: 'Web Technologies', code: 'CSIT-204', teacher: 'Ramesh Bhandari', schedule: 'Sun, Wed • 07:45 AM', room: 'Lab 1', progress: 72, attendance: 88, status: 'Active' },
  { id: 4, name: 'Operating Systems', code: 'CSIT-301', teacher: 'Dr. Prakash Adhikari', schedule: 'Tue, Fri • 09:15 AM', room: 'Block A - 305', progress: 61, attendance: 71, status: 'Active' },
  { id: 5, name: 'Mathematics II', code: 'MTH-201', teacher: 'Suman KC', schedule: 'Wed, Fri • 10:15 AM', room: 'Block A - 201', progress: 74, attendance: 89, status: 'Active' },
]

export default function MyCourses() {
  return (
    <div className="sc-page">
      <PageHeader title="My Courses" subtitle="Courses you are enrolled in this semester" icon={BookOpen} />

      <StatGrid items={[
        { label: 'Enrolled Courses', value: courses.length, icon: BookOpen, tone: 'navy', note: 'Current semester' },
        { label: 'Avg Progress', value: `${Math.round(courses.reduce((s,c)=>s+c.progress,0)/courses.length)}%`, icon: BookOpen, tone: 'blue', note: 'Syllabus completion' },
        { label: 'Avg Attendance', value: `${Math.round(courses.reduce((s,c)=>s+c.attendance,0)/courses.length)}%`, icon: Clock, tone: 'green', note: 'Across courses' },
        { label: 'Active', value: courses.filter(c=>c.status==='Active').length, icon: BookOpen, tone: 'purple', note: 'In progress' },
      ]} />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {courses.map(course => (
          <div key={course.id} className="sc-card">
            <div className="sc-card-body">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600">{course.code}</p>
                  <h3 className="mt-1 text-lg font-extrabold text-slate-800">{course.name}</h3>
                </div>
                <StatusBadge status={course.status} tone="green" />
              </div>
              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <p className="flex items-center gap-2"><User size={14} className="text-slate-400" /> {course.teacher}</p>
                <p className="flex items-center gap-2"><Clock size={14} className="text-slate-400" /> {course.schedule}</p>
                <p className="flex items-center gap-2"><MapPin size={14} className="text-slate-400" /> {course.room}</p>
              </div>
              <div className="mt-4 space-y-3">
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs"><span className="text-slate-500">Syllabus progress</span><span className="font-semibold text-slate-700">{course.progress}%</span></div>
                  <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-blue-600" style={{ width: `${course.progress}%` }} /></div>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                  <span className="text-slate-500">Attendance</span>
                  <span className={`font-bold ${course.attendance >= 75 ? 'text-emerald-600' : 'text-amber-600'}`}>{course.attendance}%</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
