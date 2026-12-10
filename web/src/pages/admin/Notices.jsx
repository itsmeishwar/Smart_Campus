import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listNotices, createNotice, updateNotice, deleteNotice } from '../../api/notices'
import { programs as programsApi, courses as coursesApi } from '../../api/academic'
import { Plus, Edit, Trash2, Search, Globe, BookOpen, Bell, GraduationCap } from 'lucide-react'

export default function Notices() {
  const [search, setSearch] = useState('')
  const [selectedTarget, setSelectedTarget] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingNotice, setEditingNotice] = useState(null)
  const [formData, setFormData] = useState({ title: '', body: '', targetType: 'ALL', targetId: '', expiresAt: '' })
  const [toast, setToast] = useState('')

  const { data: notices, isLoading } = useQuery({ queryKey: ['notices'], queryFn: listNotices })
  const { data: programData = [] } = useQuery({ queryKey: ['programs'], queryFn: programsApi.list })
  const { data: courseData = [] } = useQuery({ queryKey: ['courses'], queryFn: coursesApi.list })

  const qc = useQueryClient()

  const saveNotice = useMutation({
    mutationFn: (data) => editingNotice ? updateNotice(editingNotice.id, data) : createNotice(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notices'] }); setModalOpen(false); setToast('Notice saved successfully') },
  })

  const deleteNoticeMut = useMutation({
    mutationFn: deleteNotice,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notices'] }); setToast('Notice deleted') },
  })

  const handleAdd = () => {
    setEditingNotice(null)
    setFormData({ title: '', body: '', targetType: 'ALL', targetId: '', expiresAt: '' })
    setModalOpen(true)
  }

  const handleEdit = (notice) => {
    setEditingNotice(notice)
    setFormData({ 
      title: notice.title, 
      body: notice.body, 
      targetType: notice.targetType, 
      targetId: notice.targetId || '', 
      expiresAt: notice.expiresAt || '' 
    })
    setModalOpen(true)
  }

  const filteredNotices = notices?.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.body.toLowerCase().includes(search.toLowerCase())
  ) || []

  const getTargetLabel = (notice) => {
    if (notice.targetType === 'ALL') return { label: 'All Users', icon: Globe, color: 'text-blue-600 bg-blue-100' }
    if (notice.targetType === 'PROGRAM') {
      const prog = programData.find(p => p.id === notice.targetId)
      return { label: prog?.name || notice.targetName || 'Program', icon: GraduationCap, color: 'text-indigo-600 bg-indigo-100' }
    }
    if (notice.targetType === 'COURSE') {
      const course = courseData.find(c => c.id === notice.targetId)
      return { label: course?.name || notice.targetName || 'Course', icon: BookOpen, color: 'text-green-600 bg-green-100' }
    }
    return { label: notice.targetType, icon: Bell, color: 'text-slate-600 bg-slate-100' }
  }

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Notices & Announcements</h1>
          <p className="sc-page-subtitle">Create and manage institution-wide and targeted notices</p>
        </div>
        <button onClick={handleAdd} className="sc-btn sc-btn-primary sc-btn-sm">
          <Plus size={16} /> Create Notice
        </button>
      </div>

      {/* Search & Filter */}
      <div className="sc-filter-section mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search notices..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg"
            />
          </div>
          <select
            value={selectedTarget}
            onChange={(e) => setSelectedTarget(e.target.value)}
            className="px-4 py-2 text-sm border rounded-lg bg-white min-w-[180px]"
          >
            <option value="">All Targets</option>
            <option value="ALL">All Users</option>
            <option value="PROGRAM">Program</option>
            <option value="COURSE">Course</option>
          </select>
        </div>
      </div>

      {/* Notices List */}
      <div className="bg-white rounded-xl border shadow-sm">
        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Loading notices...</div>
        ) : filteredNotices.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No notices found</div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredNotices.map(notice => {
              const target = getTargetLabel(notice)
              const TargetIcon = target.icon
              const isExpired = notice.expiresAt && new Date(notice.expiresAt) < new Date()
              return (
                <div key={notice.id} className="p-4 hover:bg-slate-50 transition">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-slate-900">{notice.title}</h3>
                        <span className={`px-2 py-1 rounded text-xs font-bold ${target.color}`}>
                          <TargetIcon size={10} className="inline mr-1" /> {target.label}
                        </span>
                        {isExpired && <span className="px-2 py-1 rounded text-xs font-bold bg-red-100 text-red-700">Expired</span>}
                      </div>
                      <p className="text-slate-600 text-sm mb-2">{notice.body}</p>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span>Created: {notice.createdAt}</span>
                        {notice.expiresAt && <span>Expires: {notice.expiresAt}</span>}
                        <span>By: Admin</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => handleEdit(notice)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded"><Edit size={16} /></button>
                      <button onClick={() => deleteNoticeMut.mutate(notice.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Create/Edit Notice Modal */}
      <div className={`fixed inset-0 z-50 flex items-center justify-center ${modalOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black/40" onClick={() => setModalOpen(false)} />
        <div className="relative bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl animate-slide-down">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-900">{editingNotice ? 'Edit Notice' : 'Create New Notice'}</h2>
            <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">×</button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Enter notice title"
                className="w-full px-3 py-2 text-sm border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Content *</label>
              <textarea
                value={formData.body}
                onChange={(e) => setFormData({...formData, body: e.target.value})}
                placeholder="Enter notice content"
                rows={4}
                className="w-full px-3 py-2 text-sm border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Target Audience *</label>
              <select
                value={formData.targetType}
                onChange={(e) => setFormData({...formData, targetType: e.target.value, targetId: ''})}
                className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
              >
                <option value="ALL">All Users</option>
                <option value="PROGRAM">Specific Program</option>
                <option value="COURSE">Specific Course</option>
              </select>
            </div>
            {formData.targetType === 'PROGRAM' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Program *</label>
                <select
                  value={formData.targetId}
                  onChange={(e) => setFormData({...formData, targetId: e.target.value})}
                  className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
                  required
                >
                  <option value="">Select Program</option>
                  {programData.filter(p => p.active).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            )}
            {formData.targetType === 'COURSE' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Course *</label>
                <select
                  value={formData.targetId}
                  onChange={(e) => setFormData({...formData, targetId: e.target.value})}
                  className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
                  required
                >
                  <option value="">Select Course</option>
                  {courseData.filter(c => c.active).map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Expiry Date (Optional)</label>
              <input
                type="date"
                value={formData.expiresAt}
                onChange={(e) => setFormData({...formData, expiresAt: e.target.value})}
                className="w-full px-3 py-2 text-sm border rounded-lg"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <button onClick={() => setModalOpen(false)} className="sc-btn sc-btn-outline flex-1">Cancel</button>
              <button onClick={() => saveNotice.mutate(formData)} className="sc-btn sc-btn-primary flex-1" disabled={saveNotice.isPending}>
                {saveNotice.isPending ? 'Saving...' : (editingNotice ? 'Update Notice' : 'Create Notice')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg animate-slide-in-right">
          {toast}
        </div>
      )}
    </div>
  )
}
