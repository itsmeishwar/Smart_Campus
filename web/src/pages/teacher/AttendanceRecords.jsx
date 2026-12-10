import { useMemo, useState } from 'react'
import { CalendarDays, CheckCircle2, Clock, Download, Filter, XCircle } from 'lucide-react'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../admin/modules/_shared'

const records = [
  { id: 'ATT-1201', date: '2026-12-09', course: 'Data Structures', class: 'BSc CSIT • Sem IV A', period: '07:00-07:45', present: 41, absent: 3, late: 1, total: 45, status: 'Closed' },
  { id: 'ATT-1202', date: '2026-12-09', course: 'Database Systems', class: 'BCA • Sem III A', period: '08:30-09:15', present: 36, absent: 4, late: 0, total: 40, status: 'Closed' },
  { id: 'ATT-1203', date: '2026-12-08', course: 'Operating Systems', class: 'BSc CSIT • Sem VI A', period: '10:15-11:00', present: 38, absent: 2, late: 2, total: 42, status: 'Closed' },
  { id: 'ATT-1204', date: '2026-12-08', course: 'Data Structures', class: 'BSc CSIT • Sem IV A', period: '07:00-07:45', present: 43, absent: 2, late: 0, total: 45, status: 'Closed' },
  { id: 'ATT-1205', date: '2026-12-05', course: 'Database Systems', class: 'BCA • Sem III A', period: '08:30-09:15', present: 35, absent: 3, late: 2, total: 40, status: 'Closed' },
  { id: 'ATT-1206', date: '2026-12-10', course: 'Project Mentoring', class: 'BSc CSIT • Sem VI A', period: '07:45-08:30', present: 0, absent: 0, late: 0, total: 42, status: 'Scheduled' },
]

export default function AttendanceRecords() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')
  const rows = useMemo(() => records.filter(r =>
    `${r.course} ${r.class} ${r.id}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || r.status === status)
  ), [search, status])

  const closed = records.filter(r => r.status === 'Closed')
  const avg = Math.round(closed.reduce((s,r)=>s + (r.present/r.total)*100,0) / Math.max(1, closed.length))

  return (
    <div className="sc-page">
      <PageHeader title="Attendance Records" subtitle="Review past attendance sessions and class presence" icon={CalendarDays}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Download size={15} /> Export</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Total Sessions', value: records.length, icon: CalendarDays, tone: 'navy', note: 'Recent records' },
        { label: 'Average Attendance', value: `${avg}%`, icon: CheckCircle2, tone: 'green', note: 'Closed sessions' },
        { label: 'Total Absences', value: closed.reduce((s,r)=>s+r.absent,0), icon: XCircle, tone: 'red', note: 'Across sessions' },
        { label: 'Scheduled', value: records.filter(r=>r.status==='Scheduled').length, icon: Clock, tone: 'blue', note: 'Upcoming sessions' },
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
            {rows.map(r => {
              const rate = r.total ? Math.round((r.present / r.total) * 100) : 0
              return (
                <tr key={r.id}>
                  <td className="font-mono text-xs font-semibold text-blue-600">{r.id}</td>
                  <td><p className="font-semibold text-slate-800">{r.course}</p><p className="mt-1 text-xs text-slate-400">{r.class}</p></td>
                  <td><p className="text-sm text-slate-700">{r.date}</p><p className="mt-1 text-xs text-slate-400">{r.period}</p></td>
                  <td className="font-semibold text-emerald-700">{r.present}</td>
                  <td className="font-semibold text-red-600">{r.absent}</td>
                  <td className="font-semibold text-amber-600">{r.late}</td>
                  <td><StatusBadge status={`${rate}%`} tone={rate >= 85 ? 'green' : rate >= 75 ? 'warning' : 'danger'} /></td>
                  <td><StatusBadge status={r.status} /></td>
                </tr>
              )
            })}
            {!rows.length && <TableEmpty colSpan={8} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
