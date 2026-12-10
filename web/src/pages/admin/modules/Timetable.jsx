import { useMemo, useState } from 'react'
import { BookOpen, CalendarDays, CheckCircle2, Clock, Filter, LayoutGrid, List, MapPin, Printer, Users } from 'lucide-react'
import { mockTimetable } from '../../../api/mock/modules'
import { EmptyState, PageHeader, Panel, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from './_shared'

const days = ['All Days', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

export default function Timetable() {
  const [selectedDay, setSelectedDay] = useState('All Days')
  const [selectedClass, setSelectedClass] = useState('All Classes')
  const [search, setSearch] = useState('')
  const [view, setView] = useState('table')

  const classes = useMemo(() => [...new Set(mockTimetable.map((session) => session.className))], [])
  const filteredSessions = useMemo(() => {
    const query = search.toLowerCase()
    return mockTimetable.filter((session) => {
      const matchesDay = selectedDay === 'All Days' || session.day === selectedDay
      const matchesClass = selectedClass === 'All Classes' || session.className === selectedClass
      const matchesSearch = `${session.course} ${session.code} ${session.teacher} ${session.room}`.toLowerCase().includes(query)
      return matchesDay && matchesClass && matchesSearch
    })
  }, [selectedDay, selectedClass, search])

  const todaysSessions = mockTimetable.filter((session) => session.day === 'Wednesday')
  const weeklyHours = mockTimetable.reduce((total, session) => {
    const [startHour, startMinute] = session.start.split(':').map(Number)
    const [endHour, endMinute] = session.end.split(':').map(Number)
    return total + ((endHour * 60 + endMinute) - (startHour * 60 + startMinute)) / 60
  }, 0)

  return (
    <div className="sc-page bg-slate-50">
      <PageHeader title="Class Timetable" subtitle="Plan the weekly academic schedule and monitor today’s classroom sessions" icon={CalendarDays}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Printer size={15} /> Print schedule</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => { setSelectedDay('All Days'); setView('table') }}><CalendarDays size={15} /> Weekly schedule</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Weekly Sessions', value: mockTimetable.length, icon: CalendarDays, tone: 'blue', note: 'Monday to Friday' },
        { label: 'Teaching Hours', value: `${weeklyHours.toFixed(1)}h`, icon: Clock, tone: 'purple', note: 'Across all programs' },
        { label: 'Today’s Sessions', value: todaysSessions.length, icon: CheckCircle2, tone: 'green', note: '1 session in progress' },
        { label: 'Active Classes', value: new Set(mockTimetable.map((session) => session.className)).size, icon: Users, tone: 'amber', note: 'With scheduled sessions' },
      ]} />

      <Panel title="Today’s sessions" subtitle="Wednesday, 9 December 2026 • live schedule overview" className="mb-6" bodyClass="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {todaysSessions.map((session) => (
            <article key={session.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/40">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700"><Clock size={14} className="text-blue-600" />{session.start}–{session.end}</span>
                <StatusBadge status={session.status} />
              </div>
              <h3 className="text-sm font-bold leading-snug text-slate-800">{session.course}</h3>
              <p className="mt-1 text-xs font-medium text-blue-600">{session.code} • {session.type}</p>
              <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                <p className="flex items-center gap-1.5"><Users size={13} />{session.className}</p>
                <p className="flex items-center gap-1.5"><MapPin size={13} />{session.room}</p>
              </div>
            </article>
          ))}
        </div>
      </Panel>

      <div className="sc-filter-section">
        <h3 className="flex items-center gap-2"><Filter size={14} /> Schedule filters</h3>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <SearchInput value={search} onChange={setSearch} placeholder="Search course, teacher, room..." className="lg:col-span-5" />
          <select value={selectedClass} onChange={(event) => setSelectedClass(event.target.value)} className={`${inputClass} lg:col-span-4`}>
            <option>All Classes</option>
            {classes.map((className) => <option key={className}>{className}</option>)}
          </select>
          <div className="flex gap-2 lg:col-span-3 lg:justify-end">
            <button onClick={() => setView('table')} className={`sc-btn sc-btn-sm flex-1 ${view === 'table' ? 'sc-btn-primary' : 'sc-btn-outline'}`}><List size={15} /> List</button>
            <button onClick={() => setView('grid')} className={`sc-btn sc-btn-sm flex-1 ${view === 'grid' ? 'sc-btn-primary' : 'sc-btn-outline'}`}><LayoutGrid size={15} /> Cards</button>
          </div>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {days.map((day) => (
            <button key={day} onClick={() => setSelectedDay(day)} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${selectedDay === day ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {day}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between">
        <div><h2 className="text-sm font-bold text-slate-800">{selectedDay === 'All Days' ? 'Weekly schedule' : `${selectedDay} schedule`}</h2><p className="text-xs text-slate-500">{filteredSessions.length} sessions found</p></div>
      </div>

      {view === 'table' ? (
        <div className="sc-table-wrap overflow-x-auto">
          <table className="sc-table min-w-[1080px]">
            <thead><tr><th>Day & Date</th><th>Time</th><th>Course</th><th>Class</th><th>Teacher</th><th>Room</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>
              {filteredSessions.map((session) => (
                <tr key={session.id}>
                  <td><p className="font-semibold text-slate-800">{session.day}</p><p className="text-xs text-slate-400">{session.date}</p></td>
                  <td><span className="flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-600"><Clock size={13} />{session.start}–{session.end}</span></td>
                  <td><p className="font-semibold text-slate-800">{session.course}</p><p className="font-mono text-xs text-blue-600">{session.code}</p></td>
                  <td className="text-xs font-medium text-slate-600">{session.className}</td>
                  <td className="text-xs text-slate-600">{session.teacher}</td>
                  <td><span className="flex items-center gap-1 text-xs text-slate-600"><MapPin size={13} className="text-slate-400" />{session.room}</span></td>
                  <td><StatusBadge status={session.type} tone={session.type === 'Lab' ? 'success' : 'info'} /></td>
                  <td><StatusBadge status={session.status} /></td>
                </tr>
              ))}
              {filteredSessions.length === 0 && <TableEmpty colSpan={8} />}
            </tbody>
          </table>
        </div>
      ) : filteredSessions.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredSessions.map((session) => (
            <article key={session.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-blue-600">{session.day} • {session.date}</p><h3 className="mt-2 text-sm font-bold text-slate-800">{session.course}</h3></div><StatusBadge status={session.status} /></div>
              <p className="mt-1 text-xs text-slate-500">{session.className}</p>
              <div className="my-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600"><span className="flex items-center gap-1.5"><Clock size={13} />{session.start}–{session.end}</span><span className="flex items-center gap-1.5"><MapPin size={13} />{session.room}</span></div>
              <div className="flex items-center justify-between"><span className="flex items-center gap-1.5 text-xs font-medium text-slate-600"><BookOpen size={14} className="text-blue-600" />{session.teacher}</span><StatusBadge status={session.type} tone="info" /></div>
            </article>
          ))}
        </div>
      ) : <div className="rounded-xl border border-slate-200 bg-white"><EmptyState /></div>}
    </div>
  )
}
