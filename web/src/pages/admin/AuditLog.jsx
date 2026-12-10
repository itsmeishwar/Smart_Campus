import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search, Download, Clock, User, Database, Edit, Trash2, Plus, Shield, Bell, FileText, BookOpen } from 'lucide-react'
import { listAudit } from '../../api/dashboard'

export default function AuditLog() {
  const [search, setSearch] = useState('')
  const [selectedAction, setSelectedAction] = useState('')
  const [selectedEntity, setSelectedEntity] = useState('')
  const [dateRange, setDateRange] = useState({ from: '', to: '' })
  const { data: logs = [], isLoading } = useQuery({ queryKey: ['audit-log'], queryFn: listAudit })

  const actions = [...new Set(logs.map(log => log.action))]
  const entities = [...new Set(logs.map(log => log.entity))]

  const getActionColor = action => {
    if (action === 'CREATE') return 'bg-green-100 text-green-700'
    if (action === 'UPDATE') return 'bg-blue-100 text-blue-700'
    if (action === 'DELETE') return 'bg-red-100 text-red-700'
    return 'bg-slate-100 text-slate-700'
  }

  const getEntityIcon = entity => {
    switch (entity) {
      case 'STUDENT': return User
      case 'TEACHER': return User
      case 'COURSE': return BookOpen
      case 'NOTICE': return Bell
      case 'RESOURCE': return FileText
      case 'ATTENDANCE': return Clock
      default: return Database
    }
  }

  const filteredLogs = useMemo(() => logs.filter(log => {
    const matchesSearch = (log.details || '').toLowerCase().includes(search.toLowerCase()) || (log.userName || '').toLowerCase().includes(search.toLowerCase())
    const matchesAction = !selectedAction || log.action === selectedAction
    const matchesEntity = !selectedEntity || log.entity === selectedEntity
    const matchesFrom = !dateRange.from || new Date(log.createdAt) >= new Date(dateRange.from)
    const matchesTo = !dateRange.to || new Date(log.createdAt) <= new Date(dateRange.to + 'T23:59:59')
    return matchesSearch && matchesAction && matchesEntity && matchesFrom && matchesTo
  }), [logs, search, selectedAction, selectedEntity, dateRange])

  const exportCsv = () => {
    const rows = [['Date', 'User', 'Action', 'Entity', 'Entity ID', 'Details']]
    filteredLogs.forEach(l => rows.push([l.createdAt, l.userName, l.action, l.entity, l.entityId, l.details]))
    const csv = rows.map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a'); a.href = url; a.download = 'audit-log.csv'; a.click(); URL.revokeObjectURL(url)
  }

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Audit Log</h1>
          <p className="sc-page-subtitle">Track system changes and attendance corrections across the campus</p>
        </div>
        <button onClick={exportCsv} className="sc-btn sc-btn-outline sc-btn-sm"><Download size={16} /> Export CSV</button>
      </div>

      <div className="sc-filter-section mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Search audit logs..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg" />
          </div>
          <select value={selectedAction} onChange={e => setSelectedAction(e.target.value)} className="px-4 py-2 text-sm border rounded-lg bg-white min-w-[150px]">
            <option value="">All Actions</option>
            {actions.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <select value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)} className="px-4 py-2 text-sm border rounded-lg bg-white min-w-[150px]">
            <option value="">All Entities</option>
            {entities.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
          <div className="flex items-center gap-2 px-3 py-2 text-sm border rounded-lg bg-white">
            <input type="date" value={dateRange.from} onChange={e => setDateRange({ ...dateRange, from: e.target.value })} className="border-0 outline-none" />
            <span className="text-slate-400">to</span>
            <input type="date" value={dateRange.to} onChange={e => setDateRange({ ...dateRange, to: e.target.value })} className="border-0 outline-none" />
          </div>
        </div>
      </div>

      <div className="sc-stat-grid mb-6">
        <div className="sc-stat-card"><div className="sc-stat-icon bg-green-600 text-white"><Plus size={24} /></div><div><div className="sc-stat-label">Created</div><div className="sc-stat-value text-green-600">{logs.filter(l => l.action === 'CREATE').length}</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-blue-600 text-white"><Edit size={24} /></div><div><div className="sc-stat-label">Updated</div><div className="sc-stat-value text-blue-600">{logs.filter(l => l.action === 'UPDATE').length}</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-red-600 text-white"><Trash2 size={24} /></div><div><div className="sc-stat-label">Deleted</div><div className="sc-stat-value text-red-600">{logs.filter(l => l.action === 'DELETE').length}</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-indigo-600 text-white"><Shield size={24} /></div><div><div className="sc-stat-label">Total Logs</div><div className="sc-stat-value">{logs.length}</div></div></div>
      </div>

      <div className="bg-white rounded-xl border shadow-sm">
        <div className="sc-table-wrap">
          <table className="sc-table">
            <thead><tr><th>DATE & TIME</th><th>USER</th><th>ACTION</th><th>ENTITY</th><th>ENTITY ID</th><th>DETAILS</th></tr></thead>
            <tbody>
              {filteredLogs.map((log, index) => {
                const EntityIcon = getEntityIcon(log.entity)
                return (
                  <tr key={`${log.entity}-${log.entityId}-${index}`} className="hover:bg-slate-50">
                    <td className="text-sm text-slate-600 whitespace-nowrap">{log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 font-medium text-sm">{(log.userName || 'S').charAt(0)}</div>
                        <span className="font-medium text-slate-900">{log.userName || 'System'}</span>
                      </div>
                    </td>
                    <td><span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${getActionColor(log.action)}`}>{log.action}</span></td>
                    <td><div className="flex items-center gap-2"><EntityIcon size={16} className="text-slate-400" /><span className="font-medium text-slate-700">{log.entity}</span></div></td>
                    <td className="font-mono text-xs text-blue-600">#{log.entityId}</td>
                    <td className="text-slate-600 max-w-[400px] truncate">{log.details}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {isLoading && <div className="p-8 text-center text-slate-500">Loading audit log…</div>}
          {!isLoading && !filteredLogs.length && <div className="p-8 text-center text-slate-500">No audit logs found matching criteria</div>}
        </div>
      </div>
    </div>
  )
}
