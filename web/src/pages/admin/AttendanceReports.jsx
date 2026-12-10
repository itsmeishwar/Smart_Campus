import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Download, Search, AlertTriangle, TrendingDown, Users, UserCheck, BookOpen } from 'lucide-react'
import { listStudents, getAttendanceSummary } from '../../api/students'
import { listSessions } from '../../api/attendance'
import { courses as coursesApi, programs as programsApi, terms as termsApi, sections as sectionsApi } from '../../api/academic'
import { client } from '../../api/client'

const tone = pct => pct >= 75 ? 'bg-green-100 text-green-700' : pct >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
const statusOf = pct => pct >= 75 ? 'GOOD' : pct >= 60 ? 'WARNING' : 'CRITICAL'

export default function AttendanceReports() {
  const [viewMode, setViewMode] = useState('overview')
  const [search, setSearch] = useState('')
  const [selectedProgram, setSelectedProgram] = useState('')
  const [selectedCourse, setSelectedCourse] = useState('')
  const [selectedSection, setSelectedSection] = useState('')

  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => listStudents() })
  const { data: sessions = [] } = useQuery({ queryKey: ['attendance-sessions'], queryFn: listSessions })
  const { data: courses = [] } = useQuery({ queryKey: ['courses'], queryFn: coursesApi.list })
  const { data: programs = [] } = useQuery({ queryKey: ['programs'], queryFn: programsApi.list })
  const { data: terms = [] } = useQuery({ queryKey: ['terms'], queryFn: termsApi.list })
  const { data: sections = [] } = useQuery({ queryKey: ['sections'], queryFn: sectionsApi.list })

  const { data: summaries = {} } = useQuery({
    queryKey: ['attendance-summaries', students.map(s => s.id).join(',')],
    queryFn: async () => {
      const entries = await Promise.all(students.map(async s => {
        const { data } = await client.get(`/students/${s.id}/attendance-summary`)
        return [s.id, data]
      }))
      return Object.fromEntries(entries)
    },
    enabled: students.length > 0,
  })

  const studentAttendance = useMemo(() => students.map(s => {
    const summary = summaries[s.id]
    const courseIds = (summary?.courses || []).map(c => c.courseId)
    const totalSessions = sessions.filter(ses => courseIds.includes(ses.courseId)).length
    const percentage = Math.round(summary?.overall || 0)
    const present = Math.round(totalSessions * percentage / 100)
    return {
      ...s,
      totalSessions,
      present,
      late: 0,
      absent: Math.max(totalSessions - present, 0),
      percentage,
      status: statusOf(percentage),
    }
  }), [students, summaries, sessions])

  const filteredStudents = studentAttendance.filter(s => {
    const matchesSearch = `${s.name} ${s.admNo}`.toLowerCase().includes(search.toLowerCase())
    const matchesProgram = !selectedProgram || s.program === selectedProgram
    const matchesSection = !selectedSection || s.section === selectedSection
    const matchesCourse = !selectedCourse || (summaries[s.id]?.courses || []).some(c => c.courseId === Number(selectedCourse))
    return matchesSearch && matchesProgram && matchesSection && matchesCourse
  })

  const courseAttendance = courses.map(c => {
    const courseSessions = sessions.filter(s => s.courseId === c.id && s.status === 'ended')
    const totalRecords = courseSessions.reduce((sum, s) => sum + (s.total || 0), 0)
    const present = courseSessions.reduce((sum, s) => sum + (s.present || 0), 0)
    const late = courseSessions.reduce((sum, s) => sum + (s.late || 0), 0)
    const absent = courseSessions.reduce((sum, s) => sum + (s.absent || 0), 0)
    const percentage = totalRecords ? Math.round((present + late) * 100 / totalRecords) : 0
    return { ...c, totalSessions: courseSessions.length, totalRecords, present, late, absent, percentage }
  })

  const flaggedStudents = studentAttendance.filter(s => s.percentage < 75).sort((a, b) => a.percentage - b.percentage)
  const stats = {
    totalStudents: studentAttendance.length,
    goodAttendance: studentAttendance.filter(s => s.status === 'GOOD').length,
    warning: studentAttendance.filter(s => s.status === 'WARNING').length,
    critical: studentAttendance.filter(s => s.status === 'CRITICAL').length,
    avgAttendance: studentAttendance.length ? Math.round(studentAttendance.reduce((sum, s) => sum + s.percentage, 0) / studentAttendance.length) : 0,
  }

  const trend = useMemo(() => {
    const grouped = {}
    sessions.filter(s => s.date).forEach(s => {
      grouped[s.date] = grouped[s.date] || []
      grouped[s.date].push(s.rate || 0)
    })
    return Object.entries(grouped).slice(-7).map(([date, rates]) => ({
      label: new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
      value: Math.round(rates.reduce((a, b) => a + b, 0) / rates.length),
    }))
  }, [sessions])

  const programName = s => s.program || programs.find(p => p.id === s.programId)?.name || '—'
  const sectionName = s => s.section || sections.find(x => x.id === s.sectionId)?.name || '—'

  const exportCsv = () => {
    const rows = [['Name', 'Adm No', 'Program', 'Section', 'Sessions', 'Present', 'Attendance %', 'Status']]
    studentAttendance.forEach(s => rows.push([s.name, s.admNo, programName(s), sectionName(s), s.totalSessions, s.present, s.percentage, s.status]))
    const csv = rows.map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a'); a.href = url; a.download = 'attendance-report.csv'; a.click(); URL.revokeObjectURL(url)
  }

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Attendance Reports</h1>
          <p className="sc-page-subtitle">Comprehensive attendance analytics, student flags, and exportable reports</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="sc-btn sc-btn-outline sc-btn-sm"><Download size={16} /> Export CSV</button>
          <button onClick={() => window.print()} className="sc-btn sc-btn-outline sc-btn-sm"><Download size={16} /> Export PDF</button>
        </div>
      </div>

      <div className="sc-stat-grid mb-6">
        <div className="sc-stat-card"><div className="sc-stat-icon bg-blue-600 text-white"><Users size={24} /></div><div><div className="sc-stat-label">Total Students</div><div className="sc-stat-value">{stats.totalStudents}</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-green-600 text-white"><UserCheck size={24} /></div><div><div className="sc-stat-label">Good Attendance (≥75%)</div><div className="sc-stat-value text-green-600">{stats.goodAttendance}</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-amber-500 text-white"><AlertTriangle size={24} /></div><div><div className="sc-stat-label">Warning (60-74%)</div><div className="sc-stat-value text-amber-600">{stats.warning}</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-red-600 text-white"><TrendingDown size={24} /></div><div><div className="sc-stat-label">Critical (&lt;60%)</div><div className="sc-stat-value text-red-600">{stats.critical}</div></div></div>
      </div>

      <div className="sc-filter-section mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg" />
          </div>
          <div className="flex gap-2 flex-wrap">
            <select value={selectedProgram} onChange={e => setSelectedProgram(e.target.value)} className="px-3 py-2 text-sm border rounded-lg bg-white min-w-[180px]">
              <option value="">All Programs</option>
              {programs.filter(p => p.active).map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
            </select>
            <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} className="px-3 py-2 text-sm border rounded-lg bg-white min-w-[200px]">
              <option value="">All Courses</option>
              {courses.filter(c => c.active).map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
            </select>
            <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className="px-3 py-2 text-sm border rounded-lg bg-white min-w-[150px]">
              <option value="">All Sections</option>
              {sections.filter(s => s.active).map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mb-4">
        {[
          { id: 'overview', label: 'Overview', icon: Users },
          { id: 'students', label: 'Student Details', icon: UserCheck },
          { id: 'courses', label: 'Course-wise', icon: BookOpen },
          { id: 'flags', label: 'Flags & Alerts', icon: AlertTriangle },
        ].map(tab => (
          <button key={tab.id} onClick={() => setViewMode(tab.id)} className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition ${viewMode === tab.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border p-6 shadow-sm lg:col-span-2">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Average attendance by session day</h3>
            {trend.length ? (
              <div className="grid gap-2 text-center" style={{ gridTemplateColumns: `repeat(${Math.min(trend.length, 7)}, minmax(0, 1fr))` }}>
                {trend.map((d, i) => (
                  <div key={i} className="bg-slate-50 rounded-lg p-4">
                    <div className="text-sm font-medium text-slate-500">{d.label}</div>
                    <div className="text-2xl font-bold text-blue-600 mt-1">{d.value}%</div>
                    <div className="h-24 bg-gradient-to-t from-blue-100 to-transparent rounded mt-2" style={{ height: `${Math.max(d.value, 2)}%` }} />
                  </div>
                ))}
              </div>
            ) : <div className="py-16 text-center text-slate-500">No attendance sessions recorded yet.</div>}
          </div>

          <div className="bg-white rounded-xl border p-6 shadow-sm lg:col-span-2">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Course-wise Attendance Summary</h3>
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead><tr><th>COURSE</th><th>SESSIONS</th><th>TOTAL RECORDS</th><th>PRESENT</th><th>LATE</th><th>ABSENT</th><th>ATTENDANCE %</th></tr></thead>
                <tbody>
                  {courseAttendance.map(c => (
                    <tr key={c.id}>
                      <td><p className="font-semibold text-slate-900">{c.name}</p><p className="text-xs text-slate-500 font-mono text-blue-600">{c.code}</p></td>
                      <td className="text-slate-600">{c.totalSessions}</td>
                      <td className="text-slate-600">{c.totalRecords}</td>
                      <td className="text-green-600 font-medium">{c.present}</td>
                      <td className="text-amber-600 font-medium">{c.late}</td>
                      <td className="text-red-600 font-medium">{c.absent}</td>
                      <td><span className={`px-2 py-1 rounded text-xs font-bold ${tone(c.percentage)}`}>{c.percentage}%</span></td>
                    </tr>
                  ))}
                  {!courseAttendance.length && <tr><td colSpan={7} className="sc-empty">No courses found.</td></tr>}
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
              <thead><tr><th>STUDENT</th><th>ADM NO</th><th>PROGRAM / SECTION</th><th>SESSIONS</th><th>PRESENT</th><th>LATE</th><th>ABSENT</th><th>ATTENDANCE %</th><th>STATUS</th></tr></thead>
              <tbody>
                {filteredStudents.map(s => (
                  <tr key={s.id} className={s.status === 'CRITICAL' ? 'bg-red-50' : s.status === 'WARNING' ? 'bg-amber-50' : ''}>
                    <td><p className="font-semibold text-slate-900">{s.name}</p></td>
                    <td className="font-mono text-xs text-blue-600 font-semibold">{s.admNo}</td>
                    <td><p className="text-sm text-slate-700">{programName(s)}</p><p className="text-xs text-slate-500">{sectionName(s)}</p></td>
                    <td className="text-slate-600">{s.totalSessions}</td>
                    <td className="text-green-600 font-medium">{s.present}</td>
                    <td className="text-amber-600 font-medium">{s.late}</td>
                    <td className="text-red-600 font-medium">{s.absent}</td>
                    <td><span className={`px-2 py-1 rounded text-xs font-bold ${tone(s.percentage)}`}>{s.percentage}%</span></td>
                    <td><span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${tone(s.percentage)}`}>{s.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filteredStudents.length && <div className="p-8 text-center text-slate-500">No students found matching criteria</div>}
          </div>
        </div>
      )}

      {viewMode === 'courses' && (
        <div className="bg-white rounded-xl border shadow-sm">
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead><tr><th>COURSE</th><th>CODE</th><th>TERM</th><th>SESSIONS HELD</th><th>AVG ATTENDANCE</th><th>LOW ATTENDANCE COUNT</th><th>STATUS</th></tr></thead>
              <tbody>
                {courseAttendance.map(c => {
                  const term = terms.find(t => t.id === c.termId)
                  const program = term ? programs.find(p => p.id === term.programId) : null
                  const lowCount = studentAttendance.filter(s => (summaries[s.id]?.courses || []).some(x => x.courseId === c.id && x.percent < 75)).length
                  return (
                    <tr key={c.id}>
                      <td className="font-semibold text-slate-900">{c.name}</td>
                      <td className="font-mono text-xs text-blue-600">{c.code}</td>
                      <td>{term?.name || '—'} — {program?.name || '—'}</td>
                      <td>{c.totalSessions}</td>
                      <td><span className={`px-2 py-1 rounded text-xs font-bold ${tone(c.percentage)}`}>{c.percentage}%</span></td>
                      <td className={lowCount > 0 ? 'text-red-600 font-bold' : 'text-green-600'}>{lowCount} student{lowCount !== 1 ? 's' : ''}</td>
                      <td><span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${tone(c.percentage)}`}>{c.percentage >= 75 ? 'Good' : c.percentage >= 60 ? 'Warning' : 'Critical'}</span></td>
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
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 text-red-600"><AlertTriangle size={24} /></div>
              <div><h3 className="text-lg font-bold text-red-900">Critical Attendance Alerts</h3><p className="text-red-700">{flaggedStudents.length} students require attention</p></div>
            </div>
            <div className="space-y-3">
              {flaggedStudents.slice(0, 10).map(s => (
                <div key={s.id} className="bg-white rounded-lg border p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 text-red-600 font-bold">{(s.name || '?').charAt(0)}</div>
                    <div><p className="font-semibold text-slate-900">{s.name}</p><p className="text-sm text-slate-500">{s.admNo} • {programName(s)} {sectionName(s)}</p></div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right"><p className="text-2xl font-bold text-red-600">{s.percentage}%</p><p className="text-xs text-slate-500">Attendance</p></div>
                    <div className="text-right"><p className="text-sm font-medium text-slate-900">{s.absent} Absent</p><p className="text-xs text-slate-500">of {s.totalSessions} sessions</p></div>
                  </div>
                </div>
              ))}
              {!flaggedStudents.length && <p className="text-sm text-slate-600">All students are above the 75% threshold.</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border p-6 shadow-sm text-center"><div className="text-4xl font-bold text-red-600 mb-1">{stats.critical}</div><div className="text-sm text-slate-500">Critical (&lt;60%)</div><div className="text-xs text-red-600 mt-1">Immediate intervention needed</div></div>
            <div className="bg-white rounded-xl border p-6 shadow-sm text-center"><div className="text-4xl font-bold text-amber-600 mb-1">{stats.warning}</div><div className="text-sm text-slate-500">Warning (60-74%)</div><div className="text-xs text-amber-600 mt-1">Counseling recommended</div></div>
            <div className="bg-white rounded-xl border p-6 shadow-sm text-center"><div className="text-4xl font-bold text-green-600 mb-1">{stats.goodAttendance}</div><div className="text-sm text-slate-500">Good (≥75%)</div><div className="text-xs text-green-600 mt-1">On track</div></div>
          </div>
        </div>
      )}
    </div>
  )
}
