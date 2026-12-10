import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../context/AuthContext'
import { getAttendanceSummary } from '../../api/roadmap'
import { listNotices } from '../../api/notices'
import { listCourses } from '../../api/courses'
import { BookOpen, AlertTriangle, Bell, Calendar, TrendingUp, Target } from 'lucide-react'

export default function Dashboard() {
  const { user } = useAuth()
  const { data: attData } = useQuery({ queryKey: ['attSummary'], queryFn: () => getAttendanceSummary(1) })
  const { data: notices = [] } = useQuery({ queryKey: ['notices'], queryFn: listNotices })
  const { data: courses = [] } = useQuery({ queryKey: ['student-courses'], queryFn: listCourses })

  const overall = attData ? Math.round(attData.courses.reduce((a, c) => a + c.percent, 0) / attData.courses.length) : 0
  const min = 75
  const isWarning = overall < min

  // Mock today's schedule
  const todaysClasses = [
    { time: '09:00 - 10:30', course: 'Programming Fundamentals', code: 'CS101', room: 'Lab 1', type: 'Lecture' },
    { time: '10:45 - 12:15', course: 'Database Systems', code: 'CS202', room: 'Room 203', type: 'Lab' },
    { time: '01:30 - 03:00', course: 'Data Structures', code: 'CS201', room: 'Room 101', type: 'Lecture' },
  ]

  // Course attendance breakdown
  const courseAttendance = attData?.courses || [
    { name: 'Programming Fundamentals', code: 'CS101', percent: 88 },
    { name: 'Database Systems', code: 'CS202', percent: 72 },
    { name: 'Data Structures', code: 'CS201', percent: 95 },
    { name: 'Operating Systems', code: 'CS203', percent: 65 },
  ]

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Student Dashboard</h1>
          <p className="sc-page-subtitle">Welcome back, {user?.name || 'Student'}</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border text-sm font-medium text-slate-600">
          <Calendar size={16} />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
      </div>

      {/* Attendance Warning Banner */}
      {isWarning && (
        <div className="sc-alert mb-6">
          <AlertTriangle size={20} />
          <span className="font-semibold">Attendance Alert:</span> Your overall attendance is <strong>{overall}%</strong>, which is below the minimum required <strong>{min}%</strong>. Please attend classes regularly to avoid academic probation.
        </div>
      )}

      {/* Stat Cards */}
      <div className="sc-stat-grid mb-6">
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-blue-600 text-white"><BookOpen size={24} /></div>
          <div>
            <div className="sc-stat-label">Overall Attendance</div>
            <div className="sc-stat-value">{overall}%</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-green-600 text-white"><TrendingUp size={24} /></div>
          <div>
            <div className="sc-stat-label">Courses Enrolled</div>
            <div className="sc-stat-value">{courses.length || 4}</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-purple-600 text-white"><Target size={24} /></div>
          <div>
            <div className="sc-stat-label">Today's Classes</div>
            <div className="sc-stat-value">{todaysClasses.length}</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-amber-500 text-white"><Bell size={24} /></div>
          <div>
            <div className="sc-stat-label">Unread Notices</div>
            <div className="sc-stat-value">{notices.filter(n => !n.read).length || 2}</div>
          </div>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl border p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Calendar size={20} className="text-blue-600" />
            Today's Schedule
          </h2>
          <div className="space-y-3">
            {todaysClasses.map((cls, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-blue-600 font-bold text-lg">
                  {cls.time.split(' ')[0].split(':')[0]}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{cls.course}</p>
                  <p className="text-sm text-slate-500">{cls.code} • {cls.room} • {cls.type}</p>
                </div>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">{cls.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Course Attendance */}
        <div className="bg-white rounded-xl border p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-green-600" />
            Course Attendance
          </h2>
          <div className="space-y-4">
            {courseAttendance.map((course) => (
              <div key={course.code} className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-semibold text-slate-900">{course.name}</p>
                    <p className="text-xs text-slate-500 font-mono text-blue-600">{course.code}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    course.percent >= 75 ? 'bg-green-100 text-green-700' :
                    course.percent >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {course.percent}%
                  </span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all" style={{ width: `${course.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Latest Notices */}
      <div className="bg-white rounded-xl border p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Bell size={20} className="text-amber-600" />
          Latest Notices
        </h2>
        <div className="space-y-3">
          {notices.slice(0, 3).map((notice) => (
            <div key={notice.id} className="border-l-2 border-blue-500 pl-4 p-3 hover:bg-slate-50 rounded-r-lg transition">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{notice.title}</p>
                  <p className="text-sm text-slate-600 mt-1 line-clamp-2">{notice.body}</p>
                  <p className="text-xs text-slate-400 mt-2">{notice.createdAt}</p>
                </div>
              </div>
            </div>
          ))}
          {notices.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              <Bell size={32} className="mx-auto mb-2 opacity-50" />
              <p>No notices available</p>
            </div>
          )}
        </div>
      </div>

      {/* Coming Soon */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {['Quiz & Practice', 'Online Exams', 'Assignments', 'Results'].map((item, i) => (
          <div key={item} className="bg-white rounded-xl border p-6 shadow-sm text-center opacity-60">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 mx-auto mb-3">
              <BookOpen size={24} className="text-slate-400" />
            </div>
            <h3 className="font-semibold text-slate-700">{item}</h3>
            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded mt-2 inline-block">Coming Soon</span>
          </div>
        ))}
      </div>
    </div>
  )
}
