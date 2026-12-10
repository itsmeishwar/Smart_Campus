import { useMemo, useState } from 'react'
import { CalendarCheck, CalendarDays, CheckCircle2, Clock, Filter, MapPin, MessageSquareText, Phone, Plus, UserRound, Users, Video, XCircle } from 'lucide-react'
import { mockParentMeetings } from '../../../api/mock/modules'
import { InitialAvatar, PageHeader, Panel, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from './_shared'

export default function ParentMeetings() {
  const [meetings, setMeetings] = useState(mockParentMeetings)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')
  const [mode, setMode] = useState('All Modes')

  const filteredMeetings = useMemo(() => meetings.filter(meeting =>
    `${meeting.student} ${meeting.parent} ${meeting.teacher} ${meeting.program}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || meeting.status === status) &&
    (mode === 'All Modes' || meeting.mode === mode),
  ), [meetings, search, status, mode])
  const upcoming = meetings.filter(meeting => ['Confirmed', 'Scheduled', 'Awaiting Confirmation'].includes(meeting.status))
  const confirmMeeting = id => setMeetings(current => current.map(meeting => meeting.id === id ? { ...meeting, status: 'Confirmed' } : meeting))
  const cancelMeeting = id => setMeetings(current => current.map(meeting => meeting.id === id ? { ...meeting, status: 'Cancelled' } : meeting))

  return (
    <div className="sc-page">
      <PageHeader title="Parent–Teacher Meetings" subtitle="Schedule conferences, coordinate attendees, and track meeting outcomes" icon={Users}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => setStatus('Completed')}><CheckCircle2 size={15} /> Meeting history</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => { setStatus('Awaiting Confirmation'); setMode('All Modes') }}><Plus size={15} /> Schedule meeting</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Total Meetings', value: meetings.length, icon: CalendarDays, tone: 'navy', note: 'Current conference cycle' },
        { label: 'Confirmed', value: meetings.filter(meeting => meeting.status === 'Confirmed').length, icon: CalendarCheck, tone: 'green', note: 'Ready to conduct' },
        { label: 'Awaiting Response', value: meetings.filter(meeting => meeting.status === 'Awaiting Confirmation').length, icon: Clock, tone: 'amber', note: 'Parent confirmation needed' },
        { label: 'Completed', value: meetings.filter(meeting => meeting.status === 'Completed').length, icon: CheckCircle2, tone: 'blue', note: 'Conferences completed' },
      ]} />

      <Panel title="Upcoming conferences" subtitle="Next scheduled parent–teacher interactions" className="mb-6" bodyClass="p-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {upcoming.slice(0, 4).map(meeting => (
            <article key={meeting.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-1 text-xs font-bold text-blue-600"><CalendarDays size={14} />{meeting.date}</span><StatusBadge status={meeting.status} /></div>
              <div className="mt-4 flex items-center gap-3"><InitialAvatar name={meeting.student} /><div className="min-w-0"><h3 className="truncate text-sm font-bold text-slate-800">{meeting.student}</h3><p className="truncate text-xs text-slate-500">Parent: {meeting.parent}</p></div></div>
              <p className="mt-3 line-clamp-2 min-h-8 text-xs leading-4 text-slate-600">{meeting.agenda}</p>
              <div className="mt-3 space-y-1.5 border-t border-slate-200 pt-3 text-xs text-slate-500"><p className="flex items-center gap-1.5"><Clock size={13} />{meeting.time}</p><p className="flex items-center gap-1.5">{meeting.mode === 'Video Call' ? <Video size={13} /> : meeting.mode === 'Phone Call' ? <Phone size={13} /> : <MapPin size={13} />}{meeting.mode} • {meeting.venue}</p></div>
            </article>
          ))}
        </div>
      </Panel>

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Meeting filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search student, parent, teacher..." />
          <select value={status} onChange={event => setStatus(event.target.value)} className={inputClass}><option>All Statuses</option>{['Confirmed', 'Scheduled', 'Awaiting Confirmation', 'Completed', 'Cancelled'].map(item => <option key={item}>{item}</option>)}</select>
          <select value={mode} onChange={event => setMode(event.target.value)} className={inputClass}><option>All Modes</option>{['In Person', 'Video Call', 'Phone Call'].map(item => <option key={item}>{item}</option>)}</select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1300px]">
          <thead><tr><th>Student & Parent</th><th>Program</th><th>Teacher</th><th>Date & Time</th><th>Mode / Venue</th><th>Agenda</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {filteredMeetings.map(meeting => <tr key={meeting.id}>
              <td><div className="flex items-center gap-3"><InitialAvatar name={meeting.student} /><div><p className="font-semibold text-slate-800">{meeting.student}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><UserRound size={12} />{meeting.parent}</p><p className="mt-0.5 font-mono text-[10px] text-blue-600">{meeting.id}</p></div></div></td>
              <td><StatusBadge status={meeting.program} tone="info" /></td><td className="text-xs">{meeting.teacher}</td>
              <td><p className="whitespace-nowrap text-xs font-semibold text-slate-700">{meeting.date}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><Clock size={12} />{meeting.time}</p></td>
              <td><p className="flex items-center gap-1 text-xs font-semibold text-slate-700">{meeting.mode === 'Video Call' ? <Video size={13} /> : meeting.mode === 'Phone Call' ? <Phone size={13} /> : <MapPin size={13} />}{meeting.mode}</p><p className="mt-1 max-w-36 text-xs text-slate-400">{meeting.venue}</p></td>
              <td><p className="max-w-56 text-xs leading-5 text-slate-600">{meeting.agenda}</p></td><td><StatusBadge status={meeting.status} /></td>
              <td><div className="flex flex-wrap gap-2">{meeting.status === 'Awaiting Confirmation' && <button onClick={() => confirmMeeting(meeting.id)} className="sc-btn sc-btn-primary sc-btn-sm"><CheckCircle2 size={13} /> Confirm</button>}{!['Completed', 'Cancelled'].includes(meeting.status) && <button onClick={() => cancelMeeting(meeting.id)} className="sc-btn sc-btn-outline sc-btn-sm text-red-600"><XCircle size={13} /> Cancel</button>}{meeting.status === 'Completed' && <span className="flex items-center gap-1 text-xs text-emerald-600"><MessageSquareText size={14} /> Notes available</span>}</div></td>
            </tr>)}
            {!filteredMeetings.length && <TableEmpty colSpan={8} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
