import { useMemo, useState } from 'react'
import { BookOpen, CheckCircle2, Clock, FileText, Filter } from 'lucide-react'
import { mockTeacherLogBook } from '../../../api/mock/modules'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../../admin/modules/_shared'

export default function TeacherLogBook() {
  const [logs, setLogs] = useState(mockTeacherLogBook)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')

  const rows = useMemo(() => logs.filter(l =>
    `${l.course} ${l.class} ${l.topic}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || l.status === status)
  ), [logs, search, status])

  const submit = (id) => setLogs(current => current.map(l => l.id === id ? { ...l, status: 'Submitted' } : l))

  return (
    <div className="sc-page">
      <PageHeader title="Teacher Log Book" subtitle="Record daily class delivery, attendance, and homework" icon={BookOpen}>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => setStatus('Draft')}><FileText size={15} /> Draft entries</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Total Entries', value: logs.length, icon: BookOpen, tone: 'navy', note: 'Recent records' },
        { label: 'Submitted', value: logs.filter(l => l.status === 'Submitted').length, icon: CheckCircle2, tone: 'green', note: 'Saved to log book' },
        { label: 'Drafts', value: logs.filter(l => l.status === 'Draft').length, icon: Clock, tone: 'amber', note: 'Need submission' },
        { label: 'Avg Attendance', value: `${Math.round(logs.filter(l=>l.total).reduce((s,l)=>s + (l.present/l.total)*100,0) / Math.max(1, logs.filter(l=>l.total).length))}%`, icon: CheckCircle2, tone: 'blue', note: 'Across logged classes' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search course, class, topic..." className="md:col-span-2" />
          <select value={status} onChange={e => setStatus(e.target.value)} className={inputClass}><option>All Statuses</option><option>Submitted</option><option>Draft</option></select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1250px]">
          <thead><tr><th>Date / Period</th><th>Course / Class</th><th>Topic</th><th>Method</th><th>Attendance</th><th>Homework</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {rows.map(log => (
              <tr key={log.id}>
                <td><p className="font-semibold text-slate-800">{log.date}</p><p className="mt-1 text-xs text-slate-400">{log.period}</p></td>
                <td><p className="font-semibold text-slate-800">{log.course}</p><p className="mt-1 text-xs text-slate-400">{log.class}</p></td>
                <td><p className="font-medium text-slate-700">{log.topic}</p><p className="mt-1 text-xs text-slate-400">{log.remarks || '—'}</p></td>
                <td><StatusBadge status={log.method} tone="info" /></td>
                <td className="font-semibold text-slate-700">{log.present}/{log.total}</td>
                <td className="max-w-[220px] text-xs text-slate-600">{log.homework}</td>
                <td><StatusBadge status={log.status} /></td>
                <td>{log.status === 'Draft' ? <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => submit(log.id)}>Submit</button> : <span className="text-xs font-semibold text-emerald-600">Saved</span>}</td>
              </tr>
            ))}
            {!rows.length && <TableEmpty colSpan={8} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
