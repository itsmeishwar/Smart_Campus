import { useState } from 'react'
import { Download, Search, AlertTriangle, TrendingDown, Users, UserCheck, BookOpen } from 'lucide-react'
import { mockStudents, mockCourses, mockAttendanceSessions, mockAttendanceRecords, mockSections, mockPrograms, mockTerms, mockEnrollments } from '../../api/mock/data'

export default function AttendanceReports() {
  const [viewMode, setViewMode] = useState('overview')
  const [dateRange, setDateRange] = useState({ from: '2024-11-01', to: '2024-12-09' })
  const [selectedProgram, setSelectedProgram] = useState('')
  const [selectedCourse, setSelectedCourse] = useState('')
  const [selectedSection, setSelectedSection] = useState('')
  const [search, setSearch] = useState('')

  // Calculate attendance for each student
  const studentAttendance = mockStudents.map(student => {
    const enrollments = mockEnrollments.filter(e => e.studentId === student.id)
    const courseIds = enrollments.map(e => e.courseId)
    const sessions = mockAttendanceSessions.filter(s => courseIds.includes(s.courseId) && s.status === 'COMPLETED')
    const sessionIds = sessions.map(s => s.id)
    const records = mockAttendanceRecords.filter(r => sessionIds.includes(r.sessionId) && r.studentId === student.id)
    
    const total = sessions.length
    const present = records.filter(r => r.status === 'PRESENT').length
    const late = records.filter(r => r.status === 'LATE').length
    const absent = records.filter(r => r.status === 'ABSENT').length
    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0
    
    return {
      ...student,
      totalSessions: total,
      present,
      late,
      absent,
      percentage,
      status: percentage >= 75 ? 'GOOD' : percentage >= 60 ? 'WARNING' : 'CRITICAL'
    }
  })

  // Filter students
  let filteredStudents = [...studentAttendance]
  if (selectedProgram) filteredStudents = filteredStudents.filter(s => s.program === selectedProgram)
  if (selectedCourse) filteredStudents = filteredStudents.filter(s => {
    const enrollments = mockEnrollments.filter(e => e.studentId === s.id && e.courseId === parseInt(selectedCourse))
    return enrollments.length > 0
  })
  if (selectedSection) filteredStudents = filteredStudents.filter(s => s.section === selectedSection)
  if (search) filteredStudents = filteredStudents.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.admNo.toLowerCase().includes(search.toLowerCase())
  )

  // Course-wise attendance
  const courseAttendance = mockCourses.map(course => {
    const sessions = mockAttendanceSessions.filter(s => s.courseId === course.id && s.status === 'COMPLETED')
    const sessionIds = sessions.map(s => s.id)
    const records = mockAttendanceRecords.filter(r => sessionIds.includes(r.sessionId))
    
    const totalRecords = records.length
    const present = records.filter(r => r.status === 'PRESENT').length
    const late = records.filter(r => r.status === 'LATE').length
    const absent = records.filter(r => r.status === 'ABSENT').length
    const percentage = totalRecords > 0 ? Math.round(((present + late) / totalRecords) * 100) : 0
    
    return {
      ...course,
      totalSessions: sessions.length,
      totalRecords,
      present,
      late,
      absent,
      percentage
    }
  })

  // Low attendance students (flags)
  const flaggedStudents = studentAttendance.filter(s => s.percentage < 75).sort((a, b) => a.percentage - b.percentage)

  const stats = {
    totalStudents: studentAttendance.length,
    goodAttendance: studentAttendance.filter(s => s.status === 'GOOD').length,
    warning: studentAttendance.filter(s => s.status === 'WARNING').length,
    critical: studentAttendance.filter(s => s.status === 'CRITICAL').length,
    avgAttendance: Math.round(studentAttendance.reduce((sum, s) => sum + s.percentage, 0) / studentAttendance.length),
  }

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Attendance Reports</h1>
          <p className="sc-page-subtitle">Comprehensive attendance analytics, student flags, and exportable reports</p>
        </div>
        <div className="flex gap-2">
          <button className="sc-btn sc-btn-outline sc-btn-sm">
            <Download size={16} /> Export CSV
          </button>
          <button className="sc-btn sc-btn-outline sc-btn-sm">
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="sc-stat-grid mb-6">
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-blue-600 text-white"><Users size={24} /></div>
          <div><div className="sc-stat-label">Total Students</div><div className="sc-stat-value">{stats.totalStudents}</div></div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-green-600 text-white"><UserCheck size={24} /></div>
          <div><div className="sc-stat-label">Good Attendance (≥75%)</div><div className="sc-stat-value text-green-600">{stats.goodAttendance}</div></div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-amber-500 text-white"><AlertTriangle size={24} /></div>
          <div><div className="sc-stat-label">Warning (60-74%)</div><div className="sc-stat-value text-amber-600">{stats.warning}</div></div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-red-600 text-white"><TrendingDown size={24} /></div>
          <div><div className="sc-stat-label">Critical (&lt;60%)</div><div className="sc-stat-value text-red-600">{stats.critical}</div></div>
        </div>
      </div>

      {/* Filters */}
      <div className="sc-filter-section mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <select value={selectedProgram} onChange={e => setSelectedProgram(e.target.value)} className="px-3 py-2 text-sm border rounded-lg bg-white min-w-[180px]">
              <option value="">All Programs</option>
              {mockPrograms.filter(p => p.active).map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
            </select>
            <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} className="px-3 py-2 text-sm border rounded-lg bg-white min-w-[200px]">
              <option value="">All Courses</option>
              {mockCourses.filter(c => c.active).map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
            </select>
            <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className="px-3 py-2 text-sm border rounded-lg bg-white min-w-[150px]">
              <option value="">All Sections</option>
              {mockSections.filter(s => s.active).map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
            <div className="flex items-center gap-2 px-3 py-2 text-sm border rounded-lg bg-white">
              <input type="date" value={dateRange.from} onChange={e => setDateRange({...dateRange, from: e.target.value})} className="border-0 outline-none" />
              <span>to</span>
              <input type="date" value={dateRange.to} onChange={e => setDateRange({...dateRange, to: e.target.value})} className="border-0 outline-none" />
            </div>
          </div>
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex gap-1 mb-4">
        {[
          { id: 'overview', label: 'Overview', icon: Users },
          { id: 'students', label: 'Student Details', icon: UserCheck },
          { id: 'courses', label: 'Course-wise', icon: BookOpen },
          { id: 'flags', label: 'Flags & Alerts', icon: AlertTriangle },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setViewMode(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition
              ${viewMode === tab.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Attendance Trend Chart */}
          <div className="bg-white rounded-xl border p-6 shadow-sm lg:col-span-2">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Daily Attendance Trend</h3>
            <div className="h-80">
              {/* Simple text-based chart for now */}
              <div className="grid grid-cols-7 gap-2 text-center">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                  <div key={day} className="bg-slate-50 rounded-lg p-4">
                    <div className="text-sm font-medium text-slate-500">{day}</div>
                    <div className="text-2xl font-bold text-blue-600 mt-1">{[92, 88, 94, 91, 89, 45, 0][i]}%</div>
                    <div className="h-24 bg-gradient-to-t from-blue-100 to-transparent rounded mt-2" style={{ height: `${[92, 88, 94, 91, 89, 45, 0][i]}%` }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Course Attendance Summary */}
          <div className="bg-white rounded-xl border p-6 shadow-sm lg:col-span-2">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Course-wise Attendance Summary</h3>
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>COURSE</th>
                    <th>SESSIONS</th>
                    <th>TOTAL RECORDS</th>
                    <th>PRESENT</th>
                    <th>LATE</th>
                    <th>ABSENT</th>
                    <th>ATTENDANCE %</th>
                  </tr>
                </thead>
                <tbody>
                  {courseAttendance.map(c => (
                    <tr key={c.id}>
                      <td>
                        <p className="font-semibold text-slate-900">{c.name}</p>
                        <p className="text-xs text-slate-500 font-mono text-blue-600">{c.code}</p>
                      </td>
                      <td className="text-slate-600">{c.totalSessions}</td>
                      <td className="text-slate-600">{c.totalRecords}</td>
                      <td className="text-green-600 font-medium">{c.present}</td>
                      <td className="text-amber-600 font-medium">{c.late}</td>
                      <td className="text-red-600 font-medium">{c.absent}</td>
                      <td>
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          c.percentage >= 75 ? 'bg-green-100 text-green-700' :
                          c.percentage >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {c.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'students' && (
        <div className="bg-white rounded-xl border shadow-sm">
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>STUDENT</th>
                  <th>ADM NO</th>
                  <th>PROGRAM / SECTION</th>
                  <th>SESSIONS</th>
                  <th>PRESENT</th>
                  <th>LATE</th>
                  <th>ABSENT</th>
                  <th>ATTENDANCE %</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(s => (
                  <tr key={s.id} className={s.status === 'CRITICAL' ? 'bg-red-50' : s.status === 'WARNING' ? 'bg-amber-50' : ''}>
                    <td>
                      <p className="font-semibold text-slate-900">{s.name}</p>
                    </td>
                    <td className="font-mono text-xs text-blue-600 font-semibold">{s.admNo}</td>
                    <td>
                      <p className="text-sm text-slate-700">{s.program}</p>
                      <p className="text-xs text-slate-500">Section {s.section}</p>
                    </td>
                    <td className="text-slate-600">{s.totalSessions}</td>
                    <td className="text-green-600 font-medium">{s.present}</td>
                    <td className="text-amber-600 font-medium">{s.late}</td>
                    <td className="text-red-600 font-medium">{s.absent}</td>
                    <td>
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        s.percentage >= 75 ? 'bg-green-100 text-green-700' :
                        s.percentage >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {s.percentage}%
                      </span>
                    </td>
                    <td>
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                        s.status === 'GOOD' ? 'bg-green-100 text-green-700' :
                        s.status === 'WARNING' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredStudents.length === 0 && <div className="p-8 text-center text-slate-500">No students found matching criteria</div>}
          </div>
        </div>
      )}

      {viewMode === 'courses' && (
        <div className="bg-white rounded-xl border shadow-sm">
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>COURSE</th>
                  <th>CODE</th>
                  <th>TERM</th>
                  <th>SESSIONS HELD</th>
                  <th>AVG ATTENDANCE</th>
                  <th>LOW ATTENDANCE COUNT</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {courseAttendance.map(c => {
                  const term = mockTerms.find(t => t.id === c.termId)
                  const program = term ? mockPrograms.find(p => p.id === term.programId) : null
                  const lowCount = mockStudents.filter(s => {
                    const enrollments = mockEnrollments.filter(e => e.studentId === s.id && e.courseId === c.id)
                    if (enrollments.length === 0) return false
                    const sessions = mockAttendanceSessions.filter(ses => ses.courseId === c.id && ses.status === 'COMPLETED')
                    const sessionIds = sessions.map(ses => ses.id)
                    const records = mockAttendanceRecords.filter(r => sessionIds.includes(r.sessionId) && r.studentId === s.id)
                    const total = sessions.length
                    const present = records.filter(r => r.status === 'PRESENT' || r.status === 'LATE').length
                    const pct = total > 0 ? Math.round((present / total) * 100) : 0
                    return pct < 75
                  }).length
                  return (
                    <tr key={c.id}>
                      <td className="font-semibold text-slate-900">{c.name}</td>
                      <td className="font-mono text-xs text-blue-600">{c.code}</td>
                      <td>{term?.name} - {program?.name}</td>
                      <td>{c.totalSessions}</td>
                      <td>
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          c.percentage >= 75 ? 'bg-green-100 text-green-700' :
                          c.percentage >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {c.percentage}%
                        </span>
                      </td>
                      <td className={lowCount > 0 ? 'text-red-600 font-bold' : 'text-green-600'}>
                        {lowCount} student{lowCount !== 1 ? 's' : ''}
                      </td>
                      <td>
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                          c.percentage >= 75 ? 'bg-green-100 text-green-700' :
                          c.percentage >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {c.percentage >= 75 ? 'Good' : c.percentage >= 60 ? 'Warning' : 'Critical'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {viewMode === 'flags' && (
        <div className="space-y-6">
          {/* Critical Alerts */}
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 text-red-600">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-red-900">Critical Attendance Alerts</h3>
                <p className="text-red-700">{flaggedStudents.length} students require immediate attention</p>
              </div>
            </div>
            <div className="space-y-3">
              {flaggedStudents.slice(0, 10).map(s => (
                <div key={s.id} className="bg-white rounded-lg border p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 text-red-600 font-bold">
                      {s.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{s.name}</p>
                      <p className="text-sm text-slate-500">{s.admNo} • {s.program} Section {s.section}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-red-600">{s.percentage}%</p>
                      <p className="text-xs text-slate-500">Attendance</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-900">{s.absent} Absent</p>
                      <p className="text-xs text-slate-500">of {s.totalSessions} sessions</p>
                    </div>
                    <button className="sc-btn sc-btn-outline sc-btn-sm text-red-600 border-red-200 hover:bg-red-50">
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border p-6 shadow-sm text-center">
              <div className="text-4xl font-bold text-red-600 mb-1">{stats.critical}</div>
              <div className="text-sm text-slate-500">Critical (&lt;60%)</div>
              <div className="text-xs text-red-600 mt-1">Immediate intervention needed</div>
            </div>
            <div className="bg-white rounded-xl border p-6 shadow-sm text-center">
              <div className="text-4xl font-bold text-amber-600 mb-1">{stats.warning}</div>
              <div className="text-sm text-slate-500">Warning (60-74%)</div>
              <div className="text-xs text-amber-600 mt-1">Counseling recommended</div>
            </div>
            <div className="bg-white rounded-xl border p-6 shadow-sm text-center">
              <div className="text-4xl font-bold text-green-600 mb-1">{stats.goodAttendance}</div>
              <div className="text-sm text-slate-500">Good (≥75%)</div>
              <div className="text-xs text-green-600 mt-1">On track</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
