import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bell, Filter, Globe, Megaphone } from 'lucide-react'
import { PageHeader, SearchInput, StatGrid, StatusBadge, inputClass } from '../admin/modules/_shared'
import { listNotices } from '../../api/notices'

export default function Notices() {
  const [search, setSearch] = useState('')
  const [target, setTarget] = useState('All Targets')
  const { data: notices = [], isLoading } = useQuery({ queryKey: ['notices'], queryFn: listNotices })

  const visible = notices.filter(n =>
    `${n.title} ${n.body}`.toLowerCase().includes(search.toLowerCase()) &&
    (target === 'All Targets' || n.targetType === target)
  )
  const latest = notices[0]?.createdAt || '—'

  return (
    <div className="sc-page">
      <PageHeader title="Notices" subtitle="Important announcements and updates for students" icon={Bell} />

      <StatGrid items={[
        { label: 'Total Notices', value: notices.length, icon: Megaphone, tone: 'navy', note: 'Visible to you' },
        { label: 'Institution-wide', value: notices.filter(n => n.targetType === 'ALL').length, icon: Globe, tone: 'blue', note: 'For everyone' },
        { label: 'Targeted', value: notices.filter(n => n.targetType !== 'ALL').length, icon: Bell, tone: 'amber', note: 'Program / course' },
        { label: 'Latest', value: latest, icon: Bell, tone: 'green', note: 'Most recent update' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search notices..." className="md:col-span-2" />
          <select value={target} onChange={e => setTarget(e.target.value)} className={inputClass}><option>All Targets</option><option value="ALL">All Users</option><option value="PROGRAM">Program</option><option value="COURSE">Course</option></select>
        </div>
      </div>

      <div className="space-y-4">
        {visible.map(notice => (
          <article key={notice.id} className="sc-card">
            <div className="sc-card-body">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-600"><Megaphone size={18} /></div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2"><h3 className="text-base font-bold text-slate-800">{notice.title}</h3></div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{notice.body}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span>By {notice.createdByName}</span>
                      <span>{notice.createdAt}</span>
                      {notice.expiresAt && <span>Expires {notice.expiresAt}</span>}
                      <StatusBadge status={notice.targetType === 'ALL' ? 'All Users' : notice.targetName || notice.targetType} tone="info" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
        {isLoading && <div className="sc-card"><div className="sc-empty">Loading notices…</div></div>}
        {!isLoading && !visible.length && <div className="sc-card"><div className="sc-empty">No notices found.</div></div>}
      </div>
    </div>
  )
}
