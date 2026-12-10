import { useMemo, useState } from 'react'
import { BookOpen, CalendarDays, Clock, Filter, MapPin } from 'lucide-react'
import { mockStudentTimetable } from '../../../api/mock/modules'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../../admin/modules/_shared'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

export default function StudentTimetable() {
  const [search, setSearch] = useState('')
  const [day, setDay] = useState('All Days')
  const rows = useMemo(() => mockStudentTimetable.filter(r =>
    `${r.course} ${r.teacher} ${r.room} ${r.code}`.toLowerCase().includes(search.toLowerCase()) &&
    (day === 'All Days' || r.day === day)
  ), [search, day])
  const today = 'Wednesday'
  const todayClasses = mockStudentTimetable.filter(r => r.day === today)

  return (
    <div className="sc-page">
      <PageHeader title="My Timetable" subtitle="Your weekly class schedule" icon={CalendarDays}>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => setDay(today)}>Today</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Classes / Week', value: mockStudentTimetable.length, icon: CalendarDays, tone: 'navy', note: 'This semester' },
        { label: 'Today', value: todayClasses.length, icon: Clock, tone: 'blue', note: today },
        { label: 'Courses', value: new Set(mockStudentTimetable.map(r => r.course)).size, icon: BookOpen, tone: 'green', note: 'Enrolled' },
        { label: 'Labs / Tutorials', value: mockStudentTimetable.filter(r => r.type !== 'Lecture').length, icon: MapPin, tone: 'purple', note: 'Practical sessions' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search course, teacher, room..." className="md:col-span-2" />
          <select value={day} onChange={e => setDay(e.target.value)} className={inputClass}><option>All Days</option>{DAYS.map(d => <option key={d}>{d}</option>)}</select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1000px]">
          <thead><tr><th>Day</th><th>Time</th><th>Course</th><th>Teacher</th><th>Room</th><th>Type</th></tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td className="font-semibold text-slate-800">{r.day}</td>
                <td className="whitespace-nowrap text-xs font-semibold text-slate-700">{r.start} - {r.end}</td>
                <td><p className="font-medium text-slate-800">{r.course}</p><p className="mt-1 font-mono text-xs text-slate-400">{r.code}</p></td>
                <td className="text-sm text-slate-600">{r.teacher}</td>
                <td className="text-xs text-slate-500">{r.room}</td>
                <td><StatusBadge status={r.type} tone={r.type === 'Lab' ? 'purple' : r.type === 'Tutorial' ? 'warning' : 'info'} /></td>
              </tr>
            ))}
            {!rows.length && <TableEmpty colSpan={6} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
