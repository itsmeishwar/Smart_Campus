import { useMemo, useState } from 'react'
import { BookOpen, CheckCircle2, ClipboardCheck, Clock, Eye, FileText, Filter, Printer, UserCheck, Users, X } from 'lucide-react'
import { mockTeacherLogs } from '../../../api/mock/modules'
import { InitialAvatar, PageHeader, Panel, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from './_shared'

export default function TeacherLogBook() {
  const [logs, setLogs] = useState(mockTeacherLogs)
  const [search, setSearch] = useState('')
  const [teacher, setTeacher] = useState('All Teachers')
  const [status, setStatus] = useState('All Statuses')
  const [selectedLog, setSelectedLog] = useState(null)

  const teachers = [...new Set(mockTeacherLogs.map((log) => log.teacher))]
  const filteredLogs = useMemo(() => logs.filter((log) => {
    const matchesSearch = `${log.teacher} ${log.course} ${log.code} ${log.topic}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (teacher === 'All Teachers' || log.teacher === teacher) && (status === 'All Statuses' || log.status === status)
  }), [logs, search, teacher, status])

  const verifyLog = (id) => {
    setLogs((current) => current.map((log) => log.id === id ? { ...log, status: 'Verified' } : log))
    setSelectedLog((current) => current?.id === id ? { ...current, status: 'Verified' } : current)
  }

  const totalHours = logs.reduce((sum, log) => sum + log.hours, 0)
  const verifiedHours = logs.filter((log) => log.status === 'Verified').reduce((sum, log) => sum + log.hours, 0)

  return (
    <div className="sc-page bg-slate-50">
      <PageHeader title="Teacher Log Book" subtitle="Track delivered lessons, teaching hours, and academic verification" icon={BookOpen}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Printer size={15} /> Export log</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => setStatus('Submitted')}><ClipboardCheck size={15} /> Review submissions</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Log Entries', value: logs.length, icon: FileText, tone: 'navy', note: 'This academic week' },
        { label: 'Teaching Hours', value: `${totalHours.toFixed(1)}h`, icon: Clock, tone: 'blue', note: 'Recorded contact time' },
        { label: 'Verified Hours', value: `${verifiedHours.toFixed(1)}h`, icon: CheckCircle2, tone: 'green', note: `${Math.round((verifiedHours / totalHours) * 100)}% of logged hours` },
        { label: 'Pending Review', value: logs.filter((log) => log.status === 'Submitted').length, icon: UserCheck, tone: 'amber', note: 'Submitted by faculty' },
      ]} />

      <div className="sc-filter-section">
        <h3 className="flex items-center gap-2"><Filter size={14} /> Log book filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Search topic, course, teacher..." className="lg:col-span-2" />
          <select value={teacher} onChange={(event) => setTeacher(event.target.value)} className={inputClass}><option>All Teachers</option>{teachers.map((name) => <option key={name}>{name}</option>)}</select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className={inputClass}><option>All Statuses</option><option>Verified</option><option>Submitted</option><option>Draft</option></select>
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-bold text-slate-800">Teaching activity</h2><p className="text-xs text-slate-500">{filteredLogs.length} entries • {filteredLogs.reduce((sum, log) => sum + log.hours, 0).toFixed(1)} hours shown</p></div><span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">Week 15 • December 2026</span></div>

      <div className="sc-table-wrap overflow-x-auto">
        <table className="sc-table min-w-[1200px]">
          <thead><tr><th>Entry</th><th>Teacher</th><th>Course</th><th>Topic Covered</th><th>Date</th><th>Hours</th><th>Attendance</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {filteredLogs.map((log) => (
              <tr key={log.id}>
                <td><span className="font-mono text-xs font-semibold text-blue-600">{log.id}</span><p className="mt-1 text-xs text-slate-400">{log.method}</p></td>
                <td><div className="flex items-center gap-2"><InitialAvatar name={log.teacher} className="h-8 w-8 text-[10px]" /><div><p className="text-xs font-semibold text-slate-800">{log.teacher}</p><p className="text-[11px] text-slate-400">{log.department}</p></div></div></td>
                <td><p className="max-w-48 text-xs font-semibold text-slate-700">{log.course}</p><p className="font-mono text-xs text-blue-600">{log.code}</p></td>
                <td><p className="max-w-64 text-xs leading-relaxed text-slate-600">{log.topic}</p></td>
                <td className="whitespace-nowrap text-xs text-slate-600">{log.date}</td>
                <td><span className="flex items-center gap-1 text-xs font-bold text-slate-700"><Clock size={13} className="text-blue-600" />{log.hours}h</span></td>
                <td><span className="flex items-center gap-1 text-xs text-slate-600"><Users size={13} className="text-slate-400" />{log.students} present</span></td>
                <td><StatusBadge status={log.status} /></td>
                <td><div className="sc-actions"><button title="View log entry" onClick={() => setSelectedLog(log)} className="bg-slate-100 text-slate-600 hover:bg-slate-200"><Eye size={14} /></button>{log.status !== 'Verified' && <button title="Verify entry" onClick={() => verifyLog(log.id)} className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100"><CheckCircle2 size={14} /></button>}</div></td>
              </tr>
            ))}
            {filteredLogs.length === 0 && <TableEmpty colSpan={9} />}
          </tbody>
        </table>
      </div>

      {selectedLog && (
        <Panel title="Teaching log details" subtitle={`${selectedLog.id} • Recorded classroom activity`} className="mt-5" bodyClass="p-5" action={<button onClick={() => setSelectedLog(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>}>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="md:col-span-2"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Learning outcome</p><h3 className="mt-2 text-base font-bold text-slate-800">{selectedLog.topic}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">The session combined concept explanation with guided practice. Students completed an in-class check for understanding and received follow-up reading through the course resource page.</p></div>
            <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase text-slate-400">Session summary</p><div className="mt-3 space-y-2 text-xs text-slate-600"><p><span className="font-semibold text-slate-800">Teacher:</span> {selectedLog.teacher}</p><p><span className="font-semibold text-slate-800">Method:</span> {selectedLog.method}</p><p><span className="font-semibold text-slate-800">Duration:</span> {selectedLog.hours} hours</p><p><span className="font-semibold text-slate-800">Attendance:</span> {selectedLog.students} students</p></div></div>
          </div>
        </Panel>
      )}
    </div>
  )
}
