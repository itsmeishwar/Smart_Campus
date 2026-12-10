import { useMemo, useState } from 'react'
import { CalendarDays, ClipboardList, Clock, Filter, MapPin } from 'lucide-react'
import { mockTeacherExams } from '../../../api/mock/modules'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../../admin/modules/_shared'

export default function TeacherExams() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')

  const rows = useMemo(() => mockTeacherExams.filter(exam =>
    `${exam.exam} ${exam.course} ${exam.class} ${exam.room}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || exam.status === status)
  ), [search, status])

  return (
    <div className="sc-page">
      <PageHeader title="Exams" subtitle="Upcoming exam schedules for your courses" icon={ClipboardList} />

      <StatGrid items={[
        { label: 'Total Exams', value: mockTeacherExams.length, icon: ClipboardList, tone: 'navy', note: 'This term' },
        { label: 'Scheduled', value: mockTeacherExams.filter(e => e.status === 'Scheduled').length, icon: CalendarDays, tone: 'blue', note: 'Upcoming' },
        { label: 'Completed', value: mockTeacherExams.filter(e => e.status === 'Completed').length, icon: Clock, tone: 'green', note: 'Finished' },
        { label: 'Classes', value: new Set(mockTeacherExams.map(e => e.class)).size, icon: MapPin, tone: 'purple', note: 'Covered' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search exam, course, room..." className="md:col-span-2" />
          <select value={status} onChange={e => setStatus(e.target.value)} className={inputClass}><option>All Statuses</option><option>Scheduled</option><option>Completed</option></select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1000px]">
          <thead><tr><th>Exam</th><th>Course / Class</th><th>Date & Time</th><th>Room</th><th>Marks</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map(exam => (
              <tr key={exam.id}>
                <td><p className="font-semibold text-slate-800">{exam.exam}</p><p className="mt-1 font-mono text-xs text-blue-600">{exam.id}</p></td>
                <td><p className="font-medium text-slate-800">{exam.course}</p><p className="mt-1 text-xs text-slate-400">{exam.class}</p></td>
                <td><p className="text-sm font-semibold text-slate-700">{exam.date}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><Clock size={12} /> {exam.time}</p></td>
                <td className="text-xs">{exam.room}</td>
                <td className="font-semibold text-slate-700">{exam.marks}</td>
                <td><StatusBadge status={exam.status} /></td>
              </tr>
            ))}
            {!rows.length && <TableEmpty colSpan={6} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
