import { useMemo, useState } from 'react'
import { Award, BookOpenCheck, CheckCircle2, Eye, FileText, Filter, GraduationCap, Printer, Send, TrendingUp, X } from 'lucide-react'
import { mockResults } from '../../../api/mock/modules'
import { InitialAvatar, PageHeader, Panel, ProgressBar, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from './_shared'

export default function Results() {
  const [results, setResults] = useState(mockResults)
  const [search, setSearch] = useState('')
  const [program, setProgram] = useState('All Programs')
  const [status, setStatus] = useState('All Statuses')
  const [selected, setSelected] = useState([])
  const [preview, setPreview] = useState(mockResults[0])

  const programs = [...new Set(mockResults.map((result) => result.program))]
  const filteredResults = useMemo(() => results.filter((result) => {
    const matchesSearch = `${result.name} ${result.admNo}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (program === 'All Programs' || result.program === program) && (status === 'All Statuses' || result.status === status)
  }), [results, search, program, status])

  const publishResults = (ids) => {
    if (!ids.length) return
    setResults((current) => current.map((result) => ids.includes(result.id) && result.status !== 'Published' ? { ...result, status: 'Published', publishedOn: '09 Dec 2026' } : result))
    setPreview((current) => current && ids.includes(current.id) ? { ...current, status: 'Published', publishedOn: '09 Dec 2026' } : current)
    setSelected([])
  }

  const selectableResults = filteredResults.filter((result) => result.status !== 'Published')
  const allSelected = selectableResults.length > 0 && selectableResults.every((result) => selected.includes(result.id))
  const averageGpa = results.reduce((sum, result) => sum + result.gpa, 0) / results.length
  const passRate = Math.round((results.filter((result) => result.result === 'Pass').length / results.length) * 100)

  return (
    <div className="sc-page bg-slate-50">
      <PageHeader title="Results & Report Cards" subtitle="Review academic performance and securely publish student results" icon={GraduationCap}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Printer size={15} /> Print reports</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => publishResults(results.filter((result) => result.status === 'Pending Review').map((result) => result.id))}><Send size={15} /> Publish reviewed</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Result Records', value: results.length, icon: FileText, tone: 'navy', note: 'Current semester reports' },
        { label: 'Average GPA', value: averageGpa.toFixed(2), icon: TrendingUp, tone: 'blue', note: 'Out of 4.00 grade points' },
        { label: 'Pass Rate', value: `${passRate}%`, icon: Award, tone: 'green', note: `${results.filter((result) => result.result === 'Pass').length} students passed` },
        { label: 'Awaiting Publication', value: results.filter((result) => result.status !== 'Published').length, icon: BookOpenCheck, tone: 'amber', note: 'Draft and under review' },
      ]} />

      <div className="sc-filter-section">
        <h3 className="flex items-center gap-2"><Filter size={14} /> Result filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Search student or admission no..." className="lg:col-span-2" />
          <select value={program} onChange={(event) => setProgram(event.target.value)} className={inputClass}><option>All Programs</option>{programs.map((item) => <option key={item}>{item}</option>)}</select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className={inputClass}><option>All Statuses</option><option>Published</option><option>Pending Review</option><option>Draft</option></select>
        </div>
      </div>

      {selected.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
          <p className="text-sm font-semibold text-blue-800">{selected.length} result{selected.length > 1 ? 's' : ''} selected for publication</p>
          <div className="flex gap-2"><button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => setSelected([])}>Clear</button><button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => publishResults(selected)}><Send size={14} /> Publish selected</button></div>
        </div>
      )}

      <div className="sc-table-wrap overflow-x-auto">
        <table className="sc-table min-w-[1200px]">
          <thead><tr><th className="w-10"><input type="checkbox" checked={allSelected} onChange={() => setSelected(allSelected ? [] : selectableResults.map((result) => result.id))} className="accent-blue-600" aria-label="Select all unpublished results" /></th><th>Student</th><th>Program / Semester</th><th>GPA</th><th>Percentage</th><th>Grade</th><th>Result</th><th>Attendance</th><th>Publication</th><th>Report</th></tr></thead>
          <tbody>
            {filteredResults.map((result) => (
              <tr key={result.id}>
                <td><input type="checkbox" disabled={result.status === 'Published'} checked={selected.includes(result.id)} onChange={() => setSelected((current) => current.includes(result.id) ? current.filter((id) => id !== result.id) : [...current, result.id])} className="accent-blue-600 disabled:opacity-30" aria-label={`Select ${result.name}`} /></td>
                <td><div className="flex items-center gap-3"><InitialAvatar name={result.name} /><div><p className="font-semibold text-slate-800">{result.name}</p><p className="font-mono text-xs text-blue-600">{result.admNo}</p></div></div></td>
                <td><p className="text-xs font-semibold text-slate-700">{result.program}</p><p className="mt-0.5 text-xs text-slate-400">{result.semester} • Section {result.section}</p></td>
                <td><span className="text-base font-bold text-slate-800">{result.gpa.toFixed(2)}</span><span className="text-xs text-slate-400"> / 4.00</span></td>
                <td><div className="w-28"><div className="mb-1 flex justify-between text-xs"><span className="font-bold text-slate-700">{result.percentage}%</span></div><ProgressBar value={result.percentage} tone={result.percentage >= 80 ? 'green' : result.percentage >= 50 ? 'blue' : 'red'} /></div></td>
                <td><span className={`grid h-8 w-8 place-items-center rounded-lg text-sm font-bold ${result.grade.startsWith('A') ? 'bg-emerald-100 text-emerald-700' : result.result === 'Pass' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>{result.grade}</span></td>
                <td><StatusBadge status={result.result} /></td>
                <td><span className={`text-xs font-semibold ${result.attendance < 75 ? 'text-red-600' : 'text-slate-600'}`}>{result.attendance}%</span></td>
                <td><StatusBadge status={result.status} /><p className="mt-1 text-[11px] text-slate-400">{result.publishedOn || 'Not yet published'}</p></td>
                <td><div className="sc-actions"><button title="Preview report card" onClick={() => setPreview(result)} className="bg-slate-100 text-slate-600 hover:bg-slate-200"><Eye size={14} /></button>{result.status !== 'Published' && <button title="Publish result" onClick={() => publishResults([result.id])} className="bg-blue-50 text-blue-600 hover:bg-blue-100"><Send size={14} /></button>}</div></td>
              </tr>
            ))}
            {filteredResults.length === 0 && <TableEmpty colSpan={10} />}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {preview && (
          <Panel title="Report card preview" subtitle={`${preview.id} • Academic Year 2026/27`} className="lg:col-span-2" bodyClass="p-5" action={<button onClick={() => setPreview(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>}>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3 sm:min-w-56"><InitialAvatar name={preview.name} className="h-14 w-14 text-base" /><div><h3 className="font-bold text-slate-800">{preview.name}</h3><p className="text-xs text-slate-500">{preview.admNo}</p><p className="mt-1 text-xs font-medium text-blue-600">{preview.program} • {preview.semester}</p></div></div>
              <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
                {[['GPA', preview.gpa.toFixed(2)], ['Percentage', `${preview.percentage}%`], ['Grade', preview.grade], ['Credits', preview.credits]].map(([label, value]) => <div key={label} className="rounded-lg bg-slate-50 p-3 text-center"><p className="text-lg font-bold text-slate-800">{value}</p><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</p></div>)}
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"><p className="text-xs text-slate-600"><span className="font-semibold text-slate-800">Faculty remark:</span> {preview.percentage >= 85 ? 'Excellent conceptual understanding and consistent academic performance.' : preview.result === 'Pass' ? 'Satisfactory progress with scope for deeper subject engagement.' : 'Supplementary study plan and faculty advising are recommended.'}</p><StatusBadge status={preview.status} /></div>
          </Panel>
        )}
        <Panel title="Publication readiness" subtitle="Current workflow summary" className={preview ? '' : 'lg:col-span-3'} bodyClass="p-5">
          <div className="space-y-4">
            {['Published', 'Pending Review', 'Draft'].map((item) => { const count = results.filter((result) => result.status === item).length; return <div key={item}><div className="mb-2 flex items-center justify-between"><StatusBadge status={item} /><span className="text-sm font-bold text-slate-700">{count}</span></div><ProgressBar value={(count / results.length) * 100} tone={item === 'Published' ? 'green' : item === 'Draft' ? 'amber' : 'blue'} /></div> })}
            <div className="flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700"><CheckCircle2 size={16} className="mt-0.5 shrink-0" /><p>Publishing makes reports immediately visible to students and guardians.</p></div>
          </div>
        </Panel>
      </div>
    </div>
  )
}
