import { useMemo, useState } from 'react'
import { Activity, CalendarDays, CheckCircle2, Clock, Cpu, Filter, HeartHandshake, Lightbulb, MapPin, Music, TicketCheck, Trophy, Users } from 'lucide-react'
import { mockActivities } from '../../../api/mock/modules'
import { EmptyState, PageHeader, Panel, ProgressBar, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from './_shared'

const categoryIcons = { Technology: Cpu, Sports: Trophy, Community: HeartHandshake, Workshop: Lightbulb, Cultural: Music }
const categoryColors = { Technology: 'bg-blue-100 text-blue-600', Sports: 'bg-amber-100 text-amber-600', Community: 'bg-emerald-100 text-emerald-600', Workshop: 'bg-violet-100 text-violet-600', Cultural: 'bg-pink-100 text-pink-600' }

export default function StudentActivities() {
  const [activities, setActivities] = useState(mockActivities)
  const [joined, setJoined] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Categories')
  const [status, setStatus] = useState('All Statuses')

  const categories = [...new Set(mockActivities.map((activity) => activity.category))]
  const filteredActivities = useMemo(() => activities.filter((activity) => {
    const matchesSearch = `${activity.title} ${activity.organizer} ${activity.venue}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (category === 'All Categories' || activity.category === category) && (status === 'All Statuses' || activity.status === status)
  }), [activities, search, category, status])

  const register = (id) => {
    if (joined.includes(id)) return
    setActivities((current) => current.map((activity) => activity.id === id && activity.participants < activity.capacity ? { ...activity, participants: activity.participants + 1, status: activity.participants + 1 === activity.capacity ? 'Full' : activity.status } : activity))
    setJoined((current) => [...current, id])
  }

  const completed = activities.filter((activity) => activity.status === 'Completed')
  const attendanceRate = Math.round(completed.reduce((sum, activity) => sum + (activity.attended / activity.participants) * 100, 0) / completed.length)

  return (
    <div className="sc-page bg-slate-50">
      <PageHeader title="Student Activities" subtitle="Discover clubs, campus events, and student participation opportunities" icon={Activity}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => setStatus('Completed')}><Trophy size={15} /> Past events</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => { setStatus('All Statuses'); setCategory('All Categories'); setSearch('') }}><CalendarDays size={15} /> Activity calendar</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Clubs & Organizers', value: new Set(activities.map((activity) => activity.organizer)).size, icon: Users, tone: 'navy', note: 'Active student communities' },
        { label: 'Total Participation', value: activities.reduce((sum, activity) => sum + activity.participants, 0), icon: TicketCheck, tone: 'blue', note: 'Event registrations recorded' },
        { label: 'Upcoming Activities', value: activities.filter((activity) => activity.status !== 'Completed').length, icon: CalendarDays, tone: 'purple', note: 'Scheduled this month' },
        { label: 'Event Attendance', value: `${attendanceRate}%`, icon: CheckCircle2, tone: 'green', note: 'Average at completed events' },
      ]} />

      <div className="sc-filter-section">
        <h3 className="flex items-center gap-2"><Filter size={14} /> Explore activities</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Search activity, club, venue..." className="lg:col-span-2" />
          <select value={category} onChange={(event) => setCategory(event.target.value)} className={inputClass}><option>All Categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className={inputClass}><option>All Statuses</option>{[...new Set(mockActivities.map((activity) => activity.status))].map((item) => <option key={item}>{item}</option>)}</select>
        </div>
      </div>

      {filteredActivities.length > 0 ? <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredActivities.map((activity) => {
          const Icon = categoryIcons[activity.category] || Activity
          const participation = Math.round((activity.participants / activity.capacity) * 100)
          return <article key={activity.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-3"><div className={`grid h-11 w-11 place-items-center rounded-xl ${categoryColors[activity.category] || 'bg-slate-100 text-slate-600'}`}><Icon size={21} /></div><StatusBadge status={activity.status} /></div>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-blue-600">{activity.category} • {activity.organizer}</p>
            <h3 className="mt-1 text-base font-bold text-slate-800">{activity.title}</h3>
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">{activity.description}</p>
            <div className="mt-4 space-y-2 text-xs text-slate-600"><p className="flex items-center gap-2"><CalendarDays size={14} className="text-slate-400" />{activity.date}<span className="text-slate-300">•</span><Clock size={13} className="text-slate-400" />{activity.time}</p><p className="flex items-center gap-2"><MapPin size={14} className="text-slate-400" />{activity.venue}</p></div>
            <div className="mt-4 rounded-lg bg-slate-50 p-3"><div className="mb-2 flex items-center justify-between text-xs"><span className="font-semibold text-slate-600">Participation</span><span className="font-bold text-slate-800">{activity.participants} / {activity.capacity}</span></div><ProgressBar value={participation} tone={participation === 100 ? 'amber' : 'blue'} />{activity.status === 'Completed' && <p className="mt-2 text-[11px] font-medium text-emerald-600">{activity.attended} students attended</p>}</div>
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-4"><span className="font-mono text-[11px] text-slate-400">{activity.id}</span>{activity.status !== 'Completed' ? <button disabled={activity.status === 'Full' || joined.includes(activity.id)} onClick={() => register(activity.id)} className="sc-btn sc-btn-primary sc-btn-sm disabled:cursor-not-allowed disabled:bg-slate-300">{joined.includes(activity.id) ? <><CheckCircle2 size={14} /> Registered</> : activity.status === 'Full' ? 'Event full' : 'Register'}</button> : <StatusBadge status={`${Math.round((activity.attended / activity.participants) * 100)}% Attended`} tone="success" />}</div>
          </article>
        })}
      </div> : <div className="mb-6 rounded-xl border border-slate-200 bg-white"><TableEmpty colSpan={1} /></div>}

      <Panel title="Upcoming activity schedule" subtitle="Registration capacity and event coordination at a glance" bodyClass="overflow-x-auto">
        <table className="sc-table min-w-[1050px]">
          <thead><tr><th>Activity</th><th>Organizer</th><th>Date & Time</th><th>Venue</th><th>Participation</th><th>Status</th><th>Registration</th></tr></thead>
          <tbody>
            {filteredActivities.filter((activity) => activity.status !== 'Completed').map((activity) => <tr key={activity.id}>
              <td><p className="font-semibold text-slate-800">{activity.title}</p><p className="mt-1 text-xs text-blue-600">{activity.category}</p></td>
              <td className="text-xs font-medium text-slate-600">{activity.organizer}</td>
              <td><p className="whitespace-nowrap text-xs font-semibold text-slate-700">{activity.date}</p><p className="mt-1 whitespace-nowrap text-xs text-slate-400">{activity.time}</p></td>
              <td className="text-xs text-slate-600">{activity.venue}</td>
              <td><div className="w-32"><div className="mb-1 flex justify-between text-xs"><span>{activity.participants}/{activity.capacity}</span><span>{Math.round((activity.participants / activity.capacity) * 100)}%</span></div><ProgressBar value={(activity.participants / activity.capacity) * 100} /></div></td>
              <td><StatusBadge status={activity.status} /></td>
              <td><button disabled={activity.status === 'Full' || joined.includes(activity.id)} onClick={() => register(activity.id)} className="sc-btn sc-btn-outline sc-btn-sm disabled:cursor-not-allowed disabled:opacity-50">{joined.includes(activity.id) ? 'Registered' : activity.status === 'Full' ? 'Full' : 'Register'}</button></td>
            </tr>)}
            {filteredActivities.filter((activity) => activity.status !== 'Completed').length === 0 && <TableEmpty colSpan={7} title="No upcoming activities" message="Change the filters or view past events." />}
          </tbody>
        </table>
      </Panel>
    </div>
  )
}
