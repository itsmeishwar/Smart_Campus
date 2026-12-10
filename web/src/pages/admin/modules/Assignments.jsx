import { useMemo, useState } from 'react'
import { BookOpen, CalendarDays, CheckCircle2, ClipboardCheck, Clock, FileCheck2, Filter, GraduationCap, Send, Users } from 'lucide-react'
import { mockAssignments } from '../../../api/mock/modules'
import { PageHeader, Panel, ProgressBar, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from './_shared'

export default function Assignments() {
  const [assignments, setAssignments] = useState(mockAssignments)
  const [search, setSearch] = useState('')
  const [course, setCourse] = useState('All Courses')
  const [status, setStatus] = useState('All Statuses')

  const courses = [...new Set(mockAssignments.map((assignment) => assignment.code))]
  const filteredAssignments = useMemo(() => assignments.filter((assignment) => {
    const matchesSearch = `${assignment.title} ${assignment.course} ${assignment.code} ${assignment.teacher}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (course === 'All Courses' || assignment.code === course) && (status === 'All Statuses' || assignment.status === status)
  }), [assignments, search, course, status])

  const markGraded = (id) => setAssignments((current) => current.map((assignment) => assignment.id === id ? { ...assignment, graded: assignment.submissions, status: 'Graded' } : assignment))
  const totalSubmissions = assignments.reduce((sum, assignment) => sum + assignment.submissions, 0)
  const expectedSubmissions = assignments.reduce((sum, assignment) => sum + assignment.totalStudents, 0)
  const totalGraded = assignments.reduce((sum, assignment) => sum + assignment.graded, 0)
  const needsGrading = assignments.filter((assignment) => assignment.submissions > assignment.graded)

  return (
    <div className="sc-page bg-slate-50">
      <PageHeader title="Assignments & Grading" subtitle="Monitor submissions, due dates, and faculty grading progress" icon={ClipboardCheck}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => setStatus('Submission Open')}><CalendarDays size={15} /> Open submissions</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => setStatus('Grading')}><FileCheck2 size={15} /> Grading queue</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Total Assignments', value: assignments.length, icon: BookOpen, tone: 'navy', note: 'Across active courses' },
        { label: 'Submissions', value: totalSubmissions, icon: Send, tone: 'blue', note: `${Math.round((totalSubmissions / expectedSubmissions) * 100)}% overall response` },
        { label: 'Awaiting Grades', value: totalSubmissions - totalGraded, icon: Clock, tone: 'amber', note: `${needsGrading.length} assignments need attention` },
        { label: 'Fully Graded', value: assignments.filter((assignment) => assignment.status === 'Graded').length, icon: CheckCircle2, tone: 'green', note: 'Results released to students' },
      ]} />

      <Panel title="Grading priority" subtitle="Assignments with submitted work awaiting review" className="mb-6" bodyClass="p-4" action={<StatusBadge status={`${needsGrading.length} Active Queues`} tone="info" />}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {needsGrading.slice(0, 3).map((assignment) => {
            const gradingProgress = Math.round((assignment.graded / assignment.submissions) * 100)
            return <article key={assignment.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-center justify-between gap-2"><span className="font-mono text-xs font-semibold text-blue-600">{assignment.code}</span><span className="text-xs text-slate-500">Due {assignment.dueDate}</span></div><h3 className="mt-2 line-clamp-2 min-h-10 text-sm font-bold text-slate-800">{assignment.title}</h3><div className="mt-4"><div className="mb-2 flex items-center justify-between text-xs"><span className="text-slate-500">Grading progress</span><span className="font-bold text-slate-700">{assignment.graded} / {assignment.submissions}</span></div><ProgressBar value={gradingProgress} tone={gradingProgress >= 75 ? 'green' : 'blue'} /></div></article>
          })}
        </div>
      </Panel>

      <div className="sc-filter-section">
        <h3 className="flex items-center gap-2"><Filter size={14} /> Assignment filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Search title, course, teacher..." className="lg:col-span-2" />
          <select value={course} onChange={(event) => setCourse(event.target.value)} className={inputClass}><option>All Courses</option>{courses.map((code) => <option key={code}>{code}</option>)}</select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className={inputClass}><option>All Statuses</option>{[...new Set(mockAssignments.map((assignment) => assignment.status))].map((item) => <option key={item}>{item}</option>)}</select>
        </div>
      </div>

      <div className="sc-table-wrap overflow-x-auto">
        <table className="sc-table min-w-[1250px]">
          <thead><tr><th>Assignment</th><th>Course / Teacher</th><th>Due Date</th><th>Points</th><th>Submissions</th><th>Grading Progress</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {filteredAssignments.map((assignment) => {
              const submissionRate = Math.round((assignment.submissions / assignment.totalStudents) * 100)
              const gradingRate = assignment.submissions ? Math.round((assignment.graded / assignment.submissions) * 100) : 0
              return <tr key={assignment.id}>
                <td><p className="max-w-64 font-semibold text-slate-800">{assignment.title}</p><p className="mt-1 font-mono text-xs text-blue-600">{assignment.id}</p></td>
                <td><p className="max-w-52 text-xs font-semibold text-slate-700">{assignment.course}</p><p className="mt-1 text-xs text-blue-600">{assignment.code}</p><p className="mt-0.5 text-[11px] text-slate-400">{assignment.teacher}</p></td>
                <td><p className="whitespace-nowrap text-xs font-semibold text-slate-700">{assignment.dueDate}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><Clock size={12} />{assignment.dueTime}</p></td>
                <td><span className="flex items-center gap-1 text-xs font-semibold text-slate-700"><GraduationCap size={14} className="text-slate-400" />{assignment.points}</span></td>
                <td><div className="w-32"><div className="mb-1 flex items-center justify-between text-xs"><span className="flex items-center gap-1 font-semibold text-slate-700"><Users size={12} />{assignment.submissions}/{assignment.totalStudents}</span><span className="text-slate-400">{submissionRate}%</span></div><ProgressBar value={submissionRate} tone={submissionRate === 100 ? 'green' : 'blue'} /></div></td>
                <td><div className="w-32"><div className="mb-1 flex justify-between text-xs"><span className="font-semibold text-slate-700">{assignment.graded} graded</span><span className="text-slate-400">{gradingRate}%</span></div><ProgressBar value={gradingRate} tone={gradingRate === 100 ? 'green' : 'amber'} /></div></td>
                <td><StatusBadge status={assignment.status} /></td>
                <td>{assignment.submissions > assignment.graded ? <button onClick={() => markGraded(assignment.id)} className="sc-btn sc-btn-outline sc-btn-sm whitespace-nowrap text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50"><CheckCircle2 size={14} /> Complete grading</button> : <span className="text-xs text-slate-400">{assignment.status === 'Graded' ? 'All grades released' : 'No submissions yet'}</span>}</td>
              </tr>
            })}
            {filteredAssignments.length === 0 && <TableEmpty colSpan={8} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
