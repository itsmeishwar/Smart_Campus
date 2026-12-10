import { useMemo, useState } from 'react'
import { CalendarDays, ClipboardList, Clock, Filter, MapPin } from 'lucide-react'
import { mockStudentExams } from '../../../api/mock/modules'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../../admin/modules/_shared'

export default function StudentExams() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')
  const rows = useMemo(() => mockStudentExams.filter(e =>
    `${e.exam} ${e.course} ${e.code} ${e.room}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || e.status === status)
  ), [search, status])

  return (
    <div className="sc-page">
      <PageHeader title="Exams" subtitle="Your upcoming and completed exam schedule" icon={ClipboardList} />

      <StatGrid items={[
        { label: 'Total Exams', value: mockStudentExams.length, icon: ClipboardList, tone: 'navy', note: 'This term' },
        { label: 'Upcoming', value: mockStudentExams.filter(e=>e.status==='Upcoming').length, icon: CalendarDays, tone: 'blue', note: 'Scheduled' },
        { label: 'Completed', value: mockStudentExams.filter(e=>e.status==='Completed').length, icon: Clock, tone: 'green', note: 'Finished' },
        { label: 'Next Exam', value: 'Dec 16', icon: MapPin, tone: 'amber', note: 'Web Technologies practical' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search exam, course..." className="md:col-span-2" />
          <select value={status} onChange={e => setStatus(e.target.value)} className={inputClass}><option>All Statuses</option><option>Upcoming</option><option>Completed</option></select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1000px]">
          <thead><tr><th>Exam</th><th>Course</th><th>Date & Time</th><th>Room / Seat</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map(e => (
              <tr key={e.id}>
                <td><p className="font-semibold text-slate-800">{e.exam}</p><p className="mt-1 font-mono text-xs text-blue-600">{e.id}</p></td>
                <td><p className="font-medium text-slate-800">{e.course}</p><p className="mt-1 text-xs text-slate-400">{e.code}</p></td>
                <td><p className="text-sm font-semibold text-slate-700">{e.date}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><Clock size={12} /> {e.time}</p></td>
                <td><p className="text-sm text-slate-700">{e.room}</p><p className="mt-1 text-xs text-slate-400">Seat: {e.seat}</p></td>
                <td><StatusBadge status={e.status} tone={e.status === 'Upcoming' ? 'blue' : 'green'} /></td>
              </tr>
            ))}
            {!rows.length && <TableEmpty colSpan={5} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
