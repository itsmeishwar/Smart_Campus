import { useMemo, useState } from 'react'
import { CalendarDays, CheckCircle2, Clock, FileText, Filter } from 'lucide-react'
import { mockStudentAssignments } from '../../../api/mock/modules'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../../admin/modules/_shared'

export default function StudentAssignments() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')
  const rows = useMemo(() => mockStudentAssignments.filter(a =>
    `${a.title} ${a.course}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || a.status === status)
  ), [search, status])

  return (
    <div className="sc-page">
      <PageHeader title="Assignments" subtitle="Track your assignments, due dates, and submissions" icon={FileText} />

      <StatGrid items={[
        { label: 'Total Assignments', value: mockStudentAssignments.length, icon: FileText, tone: 'navy', note: 'This term' },
        { label: 'Pending', value: mockStudentAssignments.filter(a=>a.status==='Pending').length, icon: Clock, tone: 'amber', note: 'Need submission' },
        { label: 'Submitted', value: mockStudentAssignments.filter(a=>a.status==='Submitted').length, icon: CheckCircle2, tone: 'blue', note: 'Awaiting grading' },
        { label: 'Graded', value: mockStudentAssignments.filter(a=>a.status==='Graded').length, icon: CheckCircle2, tone: 'green', note: 'Results available' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search assignment, course..." className="md:col-span-2" />
          <select value={status} onChange={e => setStatus(e.target.value)} className={inputClass}><option>All Statuses</option><option>Pending</option><option>Submitted</option><option>Graded</option></select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1000px]">
          <thead><tr><th>Assignment</th><th>Course</th><th>Assigned</th><th>Due Date</th><th>Marks</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {rows.map(a => (
              <tr key={a.id}>
                <td><p className="font-semibold text-slate-800">{a.title}</p><p className="mt-1 font-mono text-xs text-blue-600">{a.id}</p></td>
                <td className="text-sm text-slate-700">{a.course}</td>
                <td className="text-xs text-slate-500">{a.assignedDate}</td>
                <td className="text-sm font-medium text-slate-700">{a.dueDate}</td>
                <td className="font-semibold text-slate-700">{a.marks === '-' ? '—' : `${a.marks}/${a.totalMarks}`}</td>
                <td><StatusBadge status={a.status} tone={a.status === 'Graded' ? 'green' : a.status === 'Submitted' ? 'blue' : 'warning'} /></td>
                <td>{a.status === 'Pending' ? <button className="sc-btn sc-btn-primary sc-btn-sm">Submit</button> : <span className="text-xs font-semibold text-slate-500">{a.status === 'Graded' ? 'Reviewed' : 'Uploaded'}</span>}</td>
              </tr>
            ))}
            {!rows.length && <TableEmpty colSpan={7} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
