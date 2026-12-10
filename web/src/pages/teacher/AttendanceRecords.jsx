import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CalendarDays, CheckCircle2, Clock, Download, Filter, XCircle } from 'lucide-react'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../admin/modules/_shared'
import { listSessions } from '../../api/attendance'

export default function AttendanceRecords() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')
  const { data: sessions = [], isLoading } = useQuery({ queryKey: ['attendance-sessions'], queryFn: listSessions })

  const rows = useMemo(() => sessions.map(s => ({
    id: `ATT-${String(s.id).padStart(4, '0')}`,
    date: s.date || (s.startTime || '').slice(0, 10),
    course: s.course,
    class: s.section || '—',
    period: s.period || '—',
    present: s.present || 0,
    absent: s.absent || 0,
    late: s.late || 0,
    total: s.total || 0,
    rate: s.rate || 0,
    status: s.status === 'ended' ? 'Closed' : s.status === 'active' ? 'Scheduled' : s.status,
  })), [sessions])

  const filtered = rows.filter(r =>
    `${r.course} ${r.class} ${r.id}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || r.status === status)
  )

  const closed = rows.filter(r => r.status === 'Closed')
  const avg = closed.length ? Math.round(closed.reduce((s, r) => s + r.rate, 0) / closed.length) : 0

  return (
    <div className="sc-page">
      <PageHeader title="Attendance Records" subtitle="Review past attendance sessions and class presence" icon={CalendarDays}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Download size={15} /> Export</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Total Sessions', value: rows.length, icon: CalendarDays, tone: 'navy', note: 'All records' },
        { label: 'Average Attendance', value: `${avg}%`, icon: CheckCircle2, tone: 'green', note: 'Closed sessions' },
        { label: 'Total Absences', value: closed.reduce((s, r) => s + r.absent, 0), icon: XCircle, tone: 'red', note: 'Across sessions' },
        { label: 'Scheduled', value: rows.filter(r => r.status === 'Scheduled').length, icon: Clock, tone: 'blue', note: 'Active sessions' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search course, class, session ID..." className="md:col-span-2" />
          <select value={status} onChange={e => setStatus(e.target.value)} className={inputClass}><option>All Statuses</option><option>Closed</option><option>Scheduled</option></select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1100px]">
          <thead><tr><th>Session</th><th>Course / Class</th><th>Date & Period</th><th>Present</th><th>Absent</th><th>Late</th><th>Rate</th><th>Status</th></tr></thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id}>
                <td className="font-mono text-xs font-semibold text-blue-600">{r.id}</td>
                <td><p className="font-semibold text-slate-800">{r.course}</p><p className="mt-1 text-xs text-slate-400">{r.class}</p></td>
                <td><p className="text-sm text-slate-700">{r.date}</p><p className="mt-1 text-xs text-slate-400">{r.period}</p></td>
                <td className="font-semibold text-emerald-700">{r.present}</td>
                <td className="font-semibold text-red-600">{r.absent}</td>
                <td className="font-semibold text-amber-600">{r.late}</td>
                <td><StatusBadge status={`${r.rate}%`} tone={r.rate >= 85 ? 'green' : r.rate >= 75 ? 'warning' : 'danger'} /></td>
                <td><StatusBadge status={r.status} /></td>
              </tr>
            ))}
            {isLoading && <tr><td colSpan={8} className="sc-empty">Loading sessions…</td></tr>}
            {!isLoading && !filtered.length && <TableEmpty colSpan={8} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
