import { useState } from 'react'
import { Search, Download, Clock, User, Database, Edit, Trash2, Plus, Shield, Bell, FileText, BookOpen } from 'lucide-react'
import { mockAuditLog, mockUsers } from '../../api/mock/data'

export default function AuditLog() {
  const [search, setSearch] = useState('')
  const [selectedAction, setSelectedAction] = useState('')
  const [selectedEntity, setSelectedEntity] = useState('')
  const [dateRange, setDateRange] = useState({ from: '', to: '' })

  const actions = [...new Set(mockAuditLog.map(log => log.action))]
  const entities = [...new Set(mockAuditLog.map(log => log.entity))]

  const getUserName = (userId) => {
    const user = mockUsers.find(u => u.id === userId)
    return user?.name || 'Unknown User'
  }

  const getActionColor = (action) => {
    switch (action) {
      case 'CREATE': return 'bg-green-100 text-green-700'
      case 'UPDATE': return 'bg-blue-100 text-blue-700'
      case 'DELETE': return 'bg-red-100 text-red-700'
      default: return 'bg-slate-100 text-slate-700'
    }
  }

  const getEntityIcon = (entity) => {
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

  const filteredLogs = mockAuditLog.filter(log => {
    const matchesSearch = log.details.toLowerCase().includes(search.toLowerCase()) ||
      getUserName(log.userId).toLowerCase().includes(search.toLowerCase())
    const matchesAction = selectedAction === '' || log.action === selectedAction
    const matchesEntity = selectedEntity === '' || log.entity === selectedEntity
    const matchesDateFrom = dateRange.from === '' || new Date(log.createdAt) >= new Date(dateRange.from)
    const matchesDateTo = dateRange.to === '' || new Date(log.createdAt) <= new Date(dateRange.to + 'T23:59:59')
    return matchesSearch && matchesAction && matchesEntity && matchesDateFrom && matchesDateTo
  })

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Audit Log</h1>
          <p className="sc-page-subtitle">Track all system changes - who did what and when</p>
        </div>
        <button className="sc-btn sc-btn-outline sc-btn-sm">
          <Download size={16} /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="sc-filter-section mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search audit logs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg"
            />
          </div>
          <select
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
            className="px-4 py-2 text-sm border rounded-lg bg-white min-w-[150px]"
          >
            <option value="">All Actions</option>
            {actions.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <select
            value={selectedEntity}
            onChange={(e) => setSelectedEntity(e.target.value)}
            className="px-4 py-2 text-sm border rounded-lg bg-white min-w-[150px]"
          >
            <option value="">All Entities</option>
            {entities.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
          <div className="flex items-center gap-2 px-3 py-2 text-sm border rounded-lg bg-white">
            <input type="date" value={dateRange.from} onChange={e => setDateRange({...dateRange, from: e.target.value})} className="border-0 outline-none" />
            <span className="text-slate-400">to</span>
            <input type="date" value={dateRange.to} onChange={e => setDateRange({...dateRange, to: e.target.value})} className="border-0 outline-none" />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="sc-stat-grid mb-6">
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-green-600 text-white"><Plus size={24} /></div>
          <div><div className="sc-stat-label">Created</div><div className="sc-stat-value text-green-600">{mockAuditLog.filter(l => l.action === 'CREATE').length}</div></div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-blue-600 text-white"><Edit size={24} /></div>
          <div><div className="sc-stat-label">Updated</div><div className="sc-stat-value text-blue-600">{mockAuditLog.filter(l => l.action === 'UPDATE').length}</div></div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-red-600 text-white"><Trash2 size={24} /></div>
          <div><div className="sc-stat-label">Deleted</div><div className="sc-stat-value text-red-600">{mockAuditLog.filter(l => l.action === 'DELETE').length}</div></div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-indigo-600 text-white"><Shield size={24} /></div>
          <div><div className="sc-stat-label">Total Logs</div><div className="sc-stat-value">{mockAuditLog.length}</div></div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-xl border shadow-sm">
        <div className="sc-table-wrap">
          <table className="sc-table">
            <thead>
              <tr>
                <th>DATE & TIME</th>
                <th>USER</th>
                <th>ACTION</th>
                <th>ENTITY</th>
                <th>ENTITY ID</th>
                <th>DETAILS</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log, index) => {
                const EntityIcon = getEntityIcon(log.entity)
                return (
                  <tr key={index} className="hover:bg-slate-50">
                    <td className="text-sm text-slate-600 whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 font-medium text-sm">
                          {getUserName(log.userId).charAt(0)}
                        </div>
                        <span className="font-medium text-slate-900">{getUserName(log.userId)}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${getActionColor(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <EntityIcon size={16} className="text-slate-400" />
                        <span className="font-medium text-slate-700">{log.entity}</span>
                      </div>
                    </td>
                    <td className="font-mono text-xs text-blue-600">#{log.entityId}</td>
                    <td className="text-slate-600 max-w-[400px] truncate">{log.details}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filteredLogs.length === 0 && (
            <div className="p-8 text-center text-slate-500">No audit logs found matching criteria</div>
          )}
        </div>
      </div>
    </div>
  )
}
