import { useMemo, useState } from 'react'
import { CalendarDays, CheckCircle2, Clock, Filter, Phone, UserRound, Users, Video } from 'lucide-react'
import { mockTeacherMeetings } from '../../../api/mock/modules'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../../admin/modules/_shared'

export default function TeacherParentMeetings() {
  const [meetings, setMeetings] = useState(mockTeacherMeetings)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')

  const rows = useMemo(() => meetings.filter(m =>
    `${m.student} ${m.parent} ${m.class} ${m.agenda}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || m.status === status)
  ), [meetings, search, status])

  const markDone = (id) => setMeetings(current => current.map(m => m.id === id ? { ...m, status: 'Completed' } : m))

  return (
    <div className="sc-page">
      <PageHeader title="Parent-Teacher Meetings" subtitle="Manage scheduled meetings with parents and guardians" icon={Users} />

      <StatGrid items={[
        { label: 'Total Meetings', value: meetings.length, icon: CalendarDays, tone: 'navy', note: 'This term' },
        { label: 'Confirmed', value: meetings.filter(m => m.status === 'Confirmed').length, icon: CheckCircle2, tone: 'green', note: 'Ready' },
        { label: 'Scheduled', value: meetings.filter(m => m.status === 'Scheduled').length, icon: Clock, tone: 'blue', note: 'Upcoming' },
        { label: 'Completed', value: meetings.filter(m => m.status === 'Completed').length, icon: CheckCircle2, tone: 'purple', note: 'Done' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search student, parent, agenda..." className="md:col-span-2" />
          <select value={status} onChange={e => setStatus(e.target.value)} className={inputClass}><option>All Statuses</option><option>Confirmed</option><option>Scheduled</option><option>Completed</option></select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1100px]">
          <thead><tr><th>Student / Parent</th><th>Class</th><th>Date & Time</th><th>Mode</th><th>Agenda</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {rows.map(m => (
              <tr key={m.id}>
                <td><p className="font-semibold text-slate-800">{m.student}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><UserRound size={12} /> {m.parent}</p></td>
                <td><StatusBadge status={m.class} tone="info" /></td>
                <td><p className="text-sm font-semibold text-slate-700">{m.date}</p><p className="mt-1 text-xs text-slate-400">{m.time}</p></td>
                <td><span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">{m.mode === 'Video Call' ? <Video size={13} /> : m.mode === 'Phone Call' ? <Phone size={13} /> : <CalendarDays size={13} />} {m.mode}</span></td>
                <td className="max-w-xs text-xs leading-5 text-slate-600">{m.agenda}</td>
                <td><StatusBadge status={m.status} /></td>
                <td>{m.status !== 'Completed' ? <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => markDone(m.id)}>Mark done</button> : <span className="text-xs font-semibold text-emerald-600">Completed</span>}</td>
              </tr>
            ))}
            {!rows.length && <TableEmpty colSpan={7} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
