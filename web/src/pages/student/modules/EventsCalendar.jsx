import { useMemo, useState } from 'react'
import { CalendarDays, Clock, Filter, MapPin } from 'lucide-react'
import { mockStudentEvents } from '../../../api/mock/modules'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../../admin/modules/_shared'

export default function EventsCalendar() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All Types')
  const rows = useMemo(() => mockStudentEvents.filter(e =>
    `${e.title} ${e.location} ${e.type}`.toLowerCase().includes(search.toLowerCase()) &&
    (type === 'All Types' || e.type === type)
  ), [search, type])

  return (
    <div className="sc-page">
      <PageHeader title="Events Calendar" subtitle="Campus events, academic dates, and activities" icon={CalendarDays} />

      <StatGrid items={[
        { label: 'Upcoming Events', value: mockStudentEvents.filter(e=>e.status==='Upcoming').length, icon: CalendarDays, tone: 'navy', note: 'Scheduled' },
        { label: 'This Month', value: mockStudentEvents.filter(e=>e.date.startsWith('2026-12')).length, icon: Clock, tone: 'blue', note: 'December 2026' },
        { label: 'Exams', value: mockStudentEvents.filter(e=>e.type==='Exam').length, icon: CalendarDays, tone: 'amber', note: 'Exam-related' },
        { label: 'Completed', value: mockStudentEvents.filter(e=>e.status==='Completed').length, icon: CalendarDays, tone: 'green', note: 'Past events' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search events..." className="md:col-span-2" />
          <select value={type} onChange={e => setType(e.target.value)} className={inputClass}><option>All Types</option>{['Seminar','Exam','Sports','Academic','Holiday','Event'].map(t => <option key={t}>{t}</option>)}</select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(event => (
          <article key={event.id} className="sc-card">
            <div className="sc-card-body">
              <div className="flex items-start justify-between gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <div className="text-center leading-none">
                    <div className="text-[9px] font-bold uppercase">{new Date(event.date).toLocaleString('en-US',{month:'short'})}</div>
                    <div className="text-lg font-extrabold">{event.date.slice(-2)}</div>
                  </div>
                </div>
                <StatusBadge status={event.type} tone={event.type === 'Exam' ? 'warning' : event.type === 'Holiday' ? 'success' : 'info'} />
              </div>
              <h3 className="mt-4 font-bold text-slate-800">{event.title}</h3>
              <div className="mt-3 space-y-2 text-xs text-slate-500">
                <p className="flex items-center gap-2"><Clock size={13} /> {event.date} • {event.time}</p>
                <p className="flex items-center gap-2"><MapPin size={13} /> {event.location}</p>
              </div>
              <div className="mt-4"><StatusBadge status={event.status} tone={event.status === 'Upcoming' ? 'blue' : 'green'} /></div>
            </div>
          </article>
        ))}
        {!rows.length && <div className="sc-card"><div className="sc-empty">No events found.</div></div>}
      </div>
    </div>
  )
}
