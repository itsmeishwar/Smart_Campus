import { useMemo, useState } from 'react'
import { Brain, CheckCircle2, Clock, Filter, PlayCircle } from 'lucide-react'
import { mockStudentQuizzes } from '../../../api/mock/modules'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../../admin/modules/_shared'

export default function StudentQuizPractice() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')
  const rows = useMemo(() => mockStudentQuizzes.filter(q =>
    `${q.title} ${q.course}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || q.status === status)
  ), [search, status])

  const completed = mockStudentQuizzes.filter(q => q.status === 'Completed')
  const avg = completed.length ? Math.round(completed.reduce((s,q)=>s+q.score,0)/completed.length) : 0

  return (
    <div className="sc-page">
      <PageHeader title="Quiz & Practice" subtitle="Practice quizzes and track your scores" icon={Brain} />

      <StatGrid items={[
        { label: 'Total Quizzes', value: mockStudentQuizzes.length, icon: Brain, tone: 'navy', note: 'Available to you' },
        { label: 'Available', value: mockStudentQuizzes.filter(q=>q.status==='Available').length, icon: PlayCircle, tone: 'blue', note: 'Ready to attempt' },
        { label: 'Completed', value: completed.length, icon: CheckCircle2, tone: 'green', note: 'Attempted' },
        { label: 'Average Score', value: `${avg}%`, icon: Brain, tone: 'purple', note: 'Completed quizzes' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search quiz, course..." className="md:col-span-2" />
          <select value={status} onChange={e => setStatus(e.target.value)} className={inputClass}><option>All Statuses</option><option>Available</option><option>Completed</option></select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1000px]">
          <thead><tr><th>Quiz</th><th>Course</th><th>Questions</th><th>Duration</th><th>Due Date</th><th>Score</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {rows.map(q => (
              <tr key={q.id}>
                <td><p className="font-semibold text-slate-800">{q.title}</p><p className="mt-1 font-mono text-xs text-blue-600">{q.id}</p></td>
                <td className="text-sm text-slate-700">{q.course}</td>
                <td>{q.questions}</td>
                <td className="text-xs text-slate-500"><span className="inline-flex items-center gap-1"><Clock size={12} /> {q.duration}</span></td>
                <td className="text-sm text-slate-700">{q.dueDate}</td>
                <td className="font-semibold text-slate-700">{q.score == null ? '—' : `${q.score}%`}</td>
                <td><StatusBadge status={q.status} tone={q.status === 'Completed' ? 'green' : 'blue'} /></td>
                <td>{q.status === 'Available' ? <button className="sc-btn sc-btn-primary sc-btn-sm"><PlayCircle size={13} /> Start</button> : <span className="text-xs font-semibold text-emerald-600">Completed</span>}</td>
              </tr>
            ))}
            {!rows.length && <TableEmpty colSpan={8} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
