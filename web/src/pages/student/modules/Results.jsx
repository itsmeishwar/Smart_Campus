import { Award, BarChart3, Download } from 'lucide-react'
import { mockStudentResults } from '../../../api/mock/modules'
import { PageHeader, Panel, StatGrid, StatusBadge, ProgressBar } from '../../admin/modules/_shared'

export default function StudentResults() {
  const total = mockStudentResults.reduce((s, r) => s + r.total, 0)
  const avg = Math.round(total / mockStudentResults.length)
  const gpa = (mockStudentResults.reduce((s, r) => s + r.gp, 0) / mockStudentResults.length).toFixed(2)

  return (
    <div className="sc-page">
      <PageHeader title="Exam Results" subtitle="Your academic performance and grades" icon={Award}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Download size={15} /> Download</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'GPA', value: gpa, icon: Award, tone: 'navy', note: 'Current semester' },
        { label: 'Average', value: `${avg}%`, icon: BarChart3, tone: 'blue', note: 'Overall score' },
        { label: 'Courses Passed', value: `${mockStudentResults.filter(r=>r.result==='Pass').length}/${mockStudentResults.length}`, icon: Award, tone: 'green', note: 'All clear' },
        { label: 'Highest Score', value: `${Math.max(...mockStudentResults.map(r=>r.total))}%`, icon: Award, tone: 'purple', note: 'Best performance' },
      ]} />

      <Panel title="Performance overview" subtitle="Score by course" className="mb-6" bodyClass="p-5">
        <div className="space-y-3 max-w-3xl">
          {mockStudentResults.map(r => (
            <ProgressBar key={r.id} value={r.total} label={`${r.course} — ${r.total}% (${r.grade})`} tone={r.total >= 80 ? 'green' : r.total >= 60 ? 'blue' : 'amber'} />
          ))}
        </div>
      </Panel>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1000px]">
          <thead><tr><th>Course</th><th>Internal</th><th>Practical</th><th>Exam</th><th>Total</th><th>Grade</th><th>GP</th><th>Result</th></tr></thead>
          <tbody>
            {mockStudentResults.map(r => (
              <tr key={r.id}>
                <td><p className="font-semibold text-slate-800">{r.course}</p><p className="mt-1 font-mono text-xs text-slate-400">{r.code}</p></td>
                <td>{r.internal}</td>
                <td>{r.practical || '—'}</td>
                <td>{r.exam}</td>
                <td className="font-bold text-slate-800">{r.total}</td>
                <td><StatusBadge status={r.grade} tone={r.total >= 80 ? 'green' : r.total >= 60 ? 'blue' : 'warning'} /></td>
                <td className="font-semibold text-slate-700">{r.gp.toFixed(1)}</td>
                <td><StatusBadge status={r.result} tone="green" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
