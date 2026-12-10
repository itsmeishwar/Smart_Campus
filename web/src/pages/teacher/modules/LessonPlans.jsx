import { useMemo, useState } from 'react'
import { BookOpen, CheckCircle2, Clock, FileText, Filter, Plus } from 'lucide-react'
import { mockTeacherLessonPlans } from '../../../api/mock/modules'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from '../../admin/modules/_shared'

export default function LessonPlans() {
  const [plans, setPlans] = useState(mockTeacherLessonPlans)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')

  const rows = useMemo(() => plans.filter(p =>
    `${p.course} ${p.topic} ${p.class} ${p.week}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || p.status === status)
  ), [plans, search, status])

  const markDone = (id) => setPlans(current => current.map(p => p.id === id ? { ...p, status: 'Completed' } : p))

  return (
    <div className="sc-page">
      <PageHeader title="Lesson Plans" subtitle="Plan weekly topics, objectives, and teaching resources" icon={BookOpen}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => setStatus('Planned')}><Clock size={15} /> Planned</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => setStatus('All Statuses')}><Plus size={15} /> New plan</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Total Plans', value: plans.length, icon: FileText, tone: 'navy', note: 'This term' },
        { label: 'Completed', value: plans.filter(p => p.status === 'Completed').length, icon: CheckCircle2, tone: 'green', note: 'Delivered in class' },
        { label: 'In Progress', value: plans.filter(p => p.status === 'In Progress').length, icon: Clock, tone: 'blue', note: 'Currently teaching' },
        { label: 'Planned', value: plans.filter(p => p.status === 'Planned').length, icon: BookOpen, tone: 'amber', note: 'Upcoming' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search course, topic, week..." className="md:col-span-2" />
          <select value={status} onChange={e => setStatus(e.target.value)} className={inputClass}><option>All Statuses</option><option>Completed</option><option>In Progress</option><option>Planned</option></select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1100px]">
          <thead><tr><th>Week</th><th>Course / Class</th><th>Topic</th><th>Objective</th><th>Resources</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {rows.map(plan => (
              <tr key={plan.id}>
                <td><span className="font-mono text-xs font-semibold text-blue-600">{plan.week}</span></td>
                <td><p className="font-semibold text-slate-800">{plan.course}</p><p className="mt-1 text-xs text-slate-400">{plan.class}</p></td>
                <td className="font-medium text-slate-700">{plan.topic}</td>
                <td className="max-w-xs text-xs leading-5 text-slate-600">{plan.objective}</td>
                <td className="text-xs text-slate-500">{plan.resources}</td>
                <td><StatusBadge status={plan.status} /></td>
                <td>{plan.status !== 'Completed' ? <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => markDone(plan.id)}><CheckCircle2 size={13} /> Mark done</button> : <span className="text-xs font-semibold text-emerald-600">Delivered</span>}</td>
              </tr>
            ))}
            {!rows.length && <TableEmpty colSpan={7} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
