import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Filter, GraduationCap, Mail, Phone, Users } from 'lucide-react'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, InitialAvatar, inputClass } from '../admin/modules/_shared'
import { listMyStudents } from '../../api/students'

export default function Students() {
  const [search, setSearch] = useState('')
  const [program, setProgram] = useState('All Programs')
  const { data: students = [], isLoading } = useQuery({ queryKey: ['my-students'], queryFn: listMyStudents })
  const myStudents = students.filter(s => s.active)

  const rows = useMemo(() => myStudents.filter(s =>
    `${s.name} ${s.email} ${s.admNo} ${s.rollNo}`.toLowerCase().includes(search.toLowerCase()) &&
    (program === 'All Programs' || s.program === program)
  ), [myStudents, search, program])

  const programs = ['All Programs', ...new Set(myStudents.map(s => s.program).filter(Boolean))]

  return (
    <div className="sc-page">
      <PageHeader title="My Students" subtitle="Students enrolled in your courses and sections" icon={Users} />

      <StatGrid items={[
        { label: 'Total Students', value: myStudents.length, icon: Users, tone: 'navy', note: 'Across your courses' },
        { label: 'Active', value: myStudents.filter(s => s.active).length, icon: GraduationCap, tone: 'green', note: 'Currently enrolled' },
        { label: 'At Risk (<75%)', value: myStudents.filter(s => (s.attendance || 0) < 75).length, icon: Users, tone: 'amber', note: 'Attendance below threshold' },
        { label: 'Avg Attendance', value: `${(myStudents.reduce((s, x) => s + (x.attendance || 0), 0) / Math.max(1, myStudents.length)).toFixed(1)}%`, icon: GraduationCap, tone: 'blue', note: 'Overall average' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search name, roll, email..." className="md:col-span-2" />
          <select value={program} onChange={e => setProgram(e.target.value)} className={inputClass}>{programs.map(p => <option key={p}>{p}</option>)}</select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1100px]">
          <thead><tr><th>Student</th><th>Roll / Adm No</th><th>Program / Section</th><th>Contact</th><th>Attendance</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map(s => (
              <tr key={s.id}>
                <td><div className="flex items-center gap-3"><InitialAvatar name={s.name} /><div><p className="font-semibold text-slate-800">{s.name}</p><p className="mt-1 text-xs text-slate-400">{s.email}</p></div></div></td>
                <td><p className="font-mono text-xs text-slate-700">{s.rollNo || '—'}</p><p className="mt-1 text-xs text-slate-400">{s.admNo}</p></td>
                <td><p className="font-medium text-slate-700">{s.program}</p><p className="mt-1 text-xs text-slate-400">{s.section}</p></td>
                <td><p className="flex items-center gap-1 text-xs text-slate-500"><Mail size={12} /> {s.email || '—'}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><Phone size={12} /> {s.phone || '—'}</p></td>
                <td><div className="flex items-center gap-2"><div className="h-2 w-20 rounded-full bg-slate-100"><div className={`h-2 rounded-full ${s.attendance >= 75 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${Math.min(s.attendance || 0, 100)}%` }} /></div><span className="text-xs font-semibold text-slate-700">{s.attendance || 0}%</span></div></td>
                <td><StatusBadge status={s.attendance >= 75 ? 'Good Standing' : 'At Risk'} tone={s.attendance >= 75 ? 'green' : 'warning'} /></td>
              </tr>
            ))}
            {isLoading && <tr><td colSpan={6} className="sc-empty">Loading students…</td></tr>}
            {!isLoading && !rows.length && <TableEmpty colSpan={6} />}
          </tbody>
        </table>
      </div>
    </div>
  )
}
