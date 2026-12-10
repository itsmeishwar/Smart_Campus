import { useMemo, useState } from 'react'
import { ClipboardList, FileText, HelpCircle, Plus } from 'lucide-react'
import { mockTeacherAssignments, mockTeacherQuizzes } from '../../../api/mock/modules'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, ProgressBar, inputClass } from '../../admin/modules/_shared'

export default function QuizAssignments() {
  const [tab, setTab] = useState('Assignments')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')

  const assignments = useMemo(() => mockTeacherAssignments.filter(a =>
    `${a.title} ${a.course} ${a.class}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || a.status === status)
  ), [search, status])

  const quizzes = useMemo(() => mockTeacherQuizzes.filter(q =>
    `${q.title} ${q.course} ${q.class}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || q.status === status)
  ), [search, status])

  return (
    <div className="sc-page">
      <PageHeader title="Quiz & Assignments" subtitle="Create assessments, track submissions, and review performance" icon={HelpCircle}>
        <button className="sc-btn sc-btn-primary sc-btn-sm"><Plus size={15} /> Create {tab === 'Assignments' ? 'assignment' : 'quiz'}</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Assignments', value: mockTeacherAssignments.length, icon: FileText, tone: 'navy', note: `${mockTeacherAssignments.filter(a=>a.status==='Active').length} active` },
        { label: 'Quizzes', value: mockTeacherQuizzes.length, icon: HelpCircle, tone: 'blue', note: `${mockTeacherQuizzes.filter(q=>q.status==='Published').length} published` },
        { label: 'Submissions', value: mockTeacherAssignments.reduce((s,a)=>s+a.submissions,0), icon: ClipboardList, tone: 'green', note: 'Total received' },
        { label: 'Avg Quiz Score', value: `${Math.round(mockTeacherQuizzes.filter(q=>q.attempts).reduce((s,q)=>s+q.avgScore,0)/Math.max(1,mockTeacherQuizzes.filter(q=>q.attempts).length))}%`, icon: HelpCircle, tone: 'purple', note: 'Across attempts' },
      ]} />

      <div className="sc-filter-section">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {['Assignments','Quizzes'].map(t => (
              <button key={t} onClick={() => { setTab(t); setStatus('All Statuses') }} className={`sc-btn sc-btn-sm ${tab===t ? 'sc-btn-primary' : 'sc-btn-outline'}`}>{t}</button>
            ))}
          </div>
          <div className="grid flex-1 grid-cols-1 gap-3 md:max-w-2xl md:grid-cols-2">
            <SearchInput value={search} onChange={setSearch} placeholder={`Search ${tab.toLowerCase()}...`} />
            <select value={status} onChange={e => setStatus(e.target.value)} className={inputClass}>
              <option>All Statuses</option>
              {(tab === 'Assignments' ? ['Active','Draft','Graded'] : ['Published','Draft']).map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      {tab === 'Assignments' ? (
        <div className="sc-table-wrap">
          <table className="sc-table min-w-[1000px]">
            <thead><tr><th>Assignment</th><th>Course / Class</th><th>Due Date</th><th>Submissions</th><th>Progress</th><th>Status</th></tr></thead>
            <tbody>
              {assignments.map(a => (
                <tr key={a.id}>
                  <td><p className="font-semibold text-slate-800">{a.title}</p><p className="mt-1 font-mono text-xs text-blue-600">{a.id}</p></td>
                  <td><p className="text-sm text-slate-700">{a.course}</p><p className="mt-1 text-xs text-slate-400">{a.class}</p></td>
                  <td className="text-sm text-slate-700">{a.dueDate}</td>
                  <td className="font-semibold text-slate-700">{a.submissions}/{a.total}</td>
                  <td><div className="w-40"><ProgressBar value={(a.submissions/a.total)*100} label={`${Math.round((a.submissions/a.total)*100)}%`} tone={a.submissions===a.total ? 'green' : 'blue'} /></div></td>
                  <td><StatusBadge status={a.status} /></td>
                </tr>
              ))}
              {!assignments.length && <TableEmpty colSpan={6} />}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="sc-table-wrap">
          <table className="sc-table min-w-[950px]">
            <thead><tr><th>Quiz</th><th>Course / Class</th><th>Questions</th><th>Duration</th><th>Attempts</th><th>Avg Score</th><th>Status</th></tr></thead>
            <tbody>
              {quizzes.map(q => (
                <tr key={q.id}>
                  <td><p className="font-semibold text-slate-800">{q.title}</p><p className="mt-1 font-mono text-xs text-blue-600">{q.id}</p></td>
                  <td><p className="text-sm text-slate-700">{q.course}</p><p className="mt-1 text-xs text-slate-400">{q.class}</p></td>
                  <td>{q.questions}</td><td>{q.duration}</td><td>{q.attempts}</td>
                  <td className="font-semibold text-slate-700">{q.attempts ? `${q.avgScore}%` : '—'}</td>
                  <td><StatusBadge status={q.status} /></td>
                </tr>
              ))}
              {!quizzes.length && <TableEmpty colSpan={7} />}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
