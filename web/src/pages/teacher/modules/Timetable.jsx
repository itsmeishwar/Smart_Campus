import { useMemo, useState } from 'react'
import { CalendarDays, Clock, Filter, MapPin, Printer } from 'lucide-react'
import { mockTeacherTimetable } from '../../../api/mock/modules'
import { PageHeader, Panel, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../../admin/modules/_shared'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

export default function TeacherTimetable() {
  const [search, setSearch] = useState('')
  const [day, setDay] = useState('All Days')
  const [type, setType] = useState('All Types')

  const rows = useMemo(() => mockTeacherTimetable.filter(item =>
    `${item.course} ${item.class} ${item.room}`.toLowerCase().includes(search.toLowerCase()) &&
    (day === 'All Days' || item.day === day) &&
    (type === 'All Types' || item.type === type)
  ), [search, day, type])

  const today = 'Wednesday'
  const todayClasses = mockTeacherTimetable.filter(item => item.day === today)

  return (
    <div className="sc-page">
      <PageHeader title="My Timetable" subtitle="Your weekly teaching schedule and class locations" icon={CalendarDays}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Printer size={15} /> Print</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => setDay(today)}>Today&apos;s classes</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Weekly Classes', value: mockTeacherTimetable.length, icon: CalendarDays, tone: 'navy', note: 'Assigned this semester' },
        { label: 'Today', value: todayClasses.length, icon: Clock, tone: 'blue', note: `${today} schedule` },
        { label: 'Labs / Workshops', value: mockTeacherTimetable.filter(i => i.type !== 'Lecture').length, icon: MapPin, tone: 'green', note: 'Practical sessions' },
        { label: 'Courses', value: new Set(mockTeacherTimetable.map(i => i.course)).size, icon: CalendarDays, tone: 'purple', note: 'Active courses' },
      ]} />

      <Panel title="Today's schedule" subtitle={`${today} • ${todayClasses.length} classes`} className="mb-6" bodyClass="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {todayClasses.map(item => (
            <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2"><p className="text-xs font-bold text-blue-600">{item.start} - {item.end}</p><StatusBadge status={item.type} tone="info" /></div>
              <p className="mt-2 text-sm font-bold text-slate-800">{item.course}</p>
              <p className="mt-1 text-xs text-slate-500">{item.class}</p>
              <p className="mt-3 flex items-center gap-1 text-xs text-slate-500"><MapPin size={13} /> {item.room}</p>
            </div>
          ))}
          {!todayClasses.length && <p className="text-sm text-slate-500">No classes scheduled for today.</p>}
        </div>
      </Panel>

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Schedule filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search course, class, room..." />
          <select value={day} onChange={e => setDay(e.target.value)} className={inputClass}><option>All Days</option>{DAYS.map(d => <option key={d}>{d}</option>)}</select>
          <select value={type} onChange={e => setType(e.target.value)} className={inputClass}><option>All Types</option>{['Lecture','Lab','Tutorial','Workshop'].map(t => <option key={t}>{t}</option>)}</select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[900px]">
          <thead><tr><th>Day</th><th>Time</th><th>Course</th><th>Class</th><th>Room</th><th>Type</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map(item => (
              <tr key={item.id}>
                <td className="font-semibold text-slate-800">{item.day}</td>
                <td className="whitespace-nowrap text-xs font-semibold text-slate-700">{item.start} - {item.end}</td>
                <td className="font-medium text-slate-800">{item.course}</td>
                <td><StatusBadge status={item.class} tone="info" /></td>
                <td className="text-xs">{item.room}</td>
                <td><StatusBadge status={item.type} tone={item.type === 'Lab' ? 'purple' : item.type === 'Workshop' ? 'warning' : 'default'} /></td>
                <td><StatusBadge status={item.status} /></td>
              </tr>
            ))}
            {!rows.length && <TableEmpty colSpan={7} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
