import { useMemo, useState } from 'react'
import { Award, BarChart3, Download, Filter } from 'lucide-react'
import { mockTeacherMarks } from '../../../api/mock/modules'
import { PageHeader, Panel, SearchInput, StatGrid, StatusBadge, TableEmpty, ProgressBar, inputClass } from '../../admin/modules/_shared'

export default function TeacherResults() {
  const [search, setSearch] = useState('')
  const [grade, setGrade] = useState('All Grades')
  const rows = useMemo(() => mockTeacherMarks.filter(r =>
    `${r.student} ${r.roll} ${r.course}`.toLowerCase().includes(search.toLowerCase()) &&
    (grade === 'All Grades' || r.grade === grade)
  ), [search, grade])

  const avg = Math.round(mockTeacherMarks.reduce((s,r)=>s+r.total,0)/Math.max(1,mockTeacherMarks.length))
  const pass = mockTeacherMarks.filter(r => r.total >= 50).length

  return (
    <div className="sc-page">
      <PageHeader title="Exam Results" subtitle="Review class performance and grade distribution" icon={Award}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Download size={15} /> Export</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Students', value: mockTeacherMarks.length, icon: Award, tone: 'navy', note: 'Result entries' },
        { label: 'Class Average', value: `${avg}%`, icon: BarChart3, tone: 'blue', note: 'Overall performance' },
        { label: 'Pass Rate', value: `${Math.round((pass/mockTeacherMarks.length)*100)}%`, icon: Award, tone: 'green', note: `${pass}/${mockTeacherMarks.length} passed` },
        { label: 'Top Score', value: `${Math.max(...mockTeacherMarks.map(r=>r.total))}%`, icon: Award, tone: 'purple', note: 'Highest total' },
      ]} />

      <Panel title="Grade distribution" subtitle="Performance overview" className="mb-6" bodyClass="p-5">
        <div className="space-y-3 max-w-2xl">
          {['A+','A','B+','B','C'].map(g => {
            const count = mockTeacherMarks.filter(r => r.grade === g).length
            return <ProgressBar key={g} value={(count/mockTeacherMarks.length)*100} label={`${g} — ${count} student(s)`} tone={g.startsWith('A') ? 'green' : g.startsWith('B') ? 'blue' : 'amber'} />
          })}
        </div>
      </Panel>

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search student, roll..." className="md:col-span-2" />
          <select value={grade} onChange={e => setGrade(e.target.value)} className={inputClass}><option>All Grades</option>{['A+','A','B+','B','C','F'].map(g => <option key={g}>{g}</option>)}</select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1000px]">
          <thead><tr><th>Student</th><th>Course</th><th>Internal</th><th>Practical</th><th>Exam</th><th>Total</th><th>Grade</th><th>Result</th></tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td><p className="font-semibold text-slate-800">{r.student}</p><p className="mt-1 font-mono text-xs text-slate-400">{r.roll}</p></td>
                <td><p className="text-sm text-slate-700">{r.course}</p><p className="mt-1 text-xs text-slate-400">{r.class}</p></td>
                <td>{r.internal}</td><td>{r.practical}</td><td>{r.exam}</td>
                <td className="font-bold text-slate-800">{r.total}</td>
                <td><StatusBadge status={r.grade} tone={r.total >= 80 ? 'green' : r.total >= 60 ? 'blue' : 'warning'} /></td>
                <td><StatusBadge status={r.total >= 50 ? 'Pass' : 'Fail'} tone={r.total >= 50 ? 'green' : 'danger'} /></td>
              </tr>
            ))}
            {!rows.length && <TableEmpty colSpan={8} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
