import { useMemo, useState } from 'react'
import { CheckCircle2, FileSpreadsheet, Filter, Save } from 'lucide-react'
import { mockTeacherMarks } from '../../../api/mock/modules'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../../admin/modules/_shared'

export default function MarksEntry() {
  const [rows, setRows] = useState(mockTeacherMarks)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')

  const filtered = useMemo(() => rows.filter(r =>
    `${r.student} ${r.roll} ${r.course} ${r.class}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || r.status === status)
  ), [rows, search, status])

  const update = (id, field, value) => setRows(current => current.map(r => {
    if (r.id !== id) return r
    const next = { ...r, [field]: Number(value) }
    const total = (next.internal || 0) + (next.practical || 0) + (next.exam || 0)
    const grade = total >= 90 ? 'A+' : total >= 80 ? 'A' : total >= 70 ? 'B+' : total >= 60 ? 'B' : total >= 50 ? 'C' : 'F'
    return { ...next, total, grade, status: 'Draft' }
  }))

  const submit = (id) => setRows(current => current.map(r => r.id === id ? { ...r, status: 'Submitted' } : r))

  return (
    <div className="sc-page">
      <PageHeader title="Marks Entry" subtitle="Enter and submit internal, practical, and exam marks" icon={FileSpreadsheet}>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => setRows(current => current.map(r => ({ ...r, status: 'Submitted' })))}><Save size={15} /> Submit all</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Students', value: rows.length, icon: FileSpreadsheet, tone: 'navy', note: 'In selected course' },
        { label: 'Submitted', value: rows.filter(r => r.status === 'Submitted').length, icon: CheckCircle2, tone: 'green', note: 'Locked entries' },
        { label: 'Drafts', value: rows.filter(r => r.status === 'Draft').length, icon: Save, tone: 'amber', note: 'Pending submission' },
        { label: 'Class Average', value: `${Math.round(rows.reduce((s,r)=>s+r.total,0)/Math.max(1,rows.length))}%`, icon: CheckCircle2, tone: 'blue', note: 'Overall score' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search student, roll, course..." className="md:col-span-2" />
          <select value={status} onChange={e => setStatus(e.target.value)} className={inputClass}><option>All Statuses</option><option>Submitted</option><option>Draft</option></select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1200px]">
          <thead><tr><th>Student</th><th>Course / Class</th><th>Internal (20)</th><th>Practical (20)</th><th>Exam (60)</th><th>Total</th><th>Grade</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id}>
                <td><p className="font-semibold text-slate-800">{r.student}</p><p className="mt-1 font-mono text-xs text-slate-400">{r.roll}</p></td>
                <td><p className="font-medium text-slate-700">{r.course}</p><p className="mt-1 text-xs text-slate-400">{r.class}</p></td>
                <td><input type="number" min="0" max="20" value={r.internal} onChange={e => update(r.id, 'internal', e.target.value)} className={`${inputClass} w-20`} /></td>
                <td><input type="number" min="0" max="20" value={r.practical} onChange={e => update(r.id, 'practical', e.target.value)} className={`${inputClass} w-20`} /></td>
                <td><input type="number" min="0" max="60" value={r.exam} onChange={e => update(r.id, 'exam', e.target.value)} className={`${inputClass} w-20`} /></td>
                <td className="font-bold text-slate-800">{r.total}</td>
                <td><StatusBadge status={r.grade} tone={r.total >= 80 ? 'green' : r.total >= 60 ? 'blue' : r.total >= 50 ? 'warning' : 'danger'} /></td>
                <td><StatusBadge status={r.status} /></td>
                <td>{r.status !== 'Submitted' ? <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => submit(r.id)}>Submit</button> : <span className="text-xs font-semibold text-emerald-600">Saved</span>}</td>
              </tr>
            ))}
            {!filtered.length && <TableEmpty colSpan={9} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
