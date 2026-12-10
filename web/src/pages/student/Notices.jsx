import { useMemo, useState } from 'react'
import { Bell, Filter, Megaphone, Pin } from 'lucide-react'
import { mockNotices } from '../../api/mock/data'
import { PageHeader, SearchInput, StatGrid, StatusBadge, inputClass } from '../admin/modules/_shared'

export default function Notices() {
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('All Priorities')
  const visible = useMemo(() => mockNotices.filter(n =>
    ['ALL', 'STUDENTS'].includes(n.audience) &&
    `${n.title} ${n.body}`.toLowerCase().includes(search.toLowerCase()) &&
    (priority === 'All Priorities' || n.priority === priority)
  ), [search, priority])

  return (
    <div className="sc-page">
      <PageHeader title="Notices" subtitle="Important announcements and updates for students" icon={Bell} />

      <StatGrid items={[
        { label: 'Total Notices', value: visible.length, icon: Megaphone, tone: 'navy', note: 'Visible to you' },
        { label: 'High Priority', value: mockNotices.filter(n=>n.priority==='HIGH' && ['ALL','STUDENTS'].includes(n.audience)).length, icon: Bell, tone: 'red', note: 'Needs attention' },
        { label: 'Pinned', value: mockNotices.filter(n=>n.pinned && ['ALL','STUDENTS'].includes(n.audience)).length, icon: Pin, tone: 'amber', note: 'Important' },
        { label: 'Latest', value: 'Dec 10', icon: Bell, tone: 'blue', note: 'Most recent update' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search notices..." className="md:col-span-2" />
          <select value={priority} onChange={e => setPriority(e.target.value)} className={inputClass}><option>All Priorities</option><option>HIGH</option><option>NORMAL</option><option>LOW</option></select>
        </div>
      </div>

      <div className="space-y-4">
        {visible.map(notice => (
          <article key={notice.id} className="sc-card">
            <div className="sc-card-body">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 grid h-10 w-10 place-items-center rounded-lg ${notice.priority === 'HIGH' ? 'bg-red-50 text-red-600' : notice.priority === 'NORMAL' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'}`}>
                    <Megaphone size={18} />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {notice.pinned && <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700"><Pin size={10} /> PINNED</span>}
                      <h3 className="text-base font-bold text-slate-800">{notice.title}</h3>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{notice.body}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span>By {notice.author}</span><span>{notice.date}</span>
                    </div>
                  </div>
                </div>
                <StatusBadge status={notice.priority} />
              </div>
            </div>
          </article>
        ))}
        {!visible.length && <div className="sc-card"><div className="sc-empty">No notices found.</div></div>}
      </div>
    </div>
  )
}
