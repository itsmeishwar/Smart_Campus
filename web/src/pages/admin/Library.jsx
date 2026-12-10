import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Book, BookOpen, FileText, Plus, Eye, Edit, Trash2, Video, X } from 'lucide-react'
import { listResources, uploadResource, deleteResource } from '../../api/resources'
import { courses as coursesApi } from '../../api/academic'

const typeIcon = { PDF: FileText, DOCX: FileText, PPT: FileText, VIDEO: Video, Video: Video }

export default function Library() {
  const [viewMode, setViewMode] = useState('grid')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ courseId: '', title: '', type: 'PDF', unitNo: 1 })
  const qc = useQueryClient()

  const { data: resources = [], isLoading } = useQuery({ queryKey: ['resources'], queryFn: () => listResources() })
  const { data: courseData = [] } = useQuery({ queryKey: ['courses'], queryFn: coursesApi.list })

  const save = useMutation({
    mutationFn: uploadResource,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['resources'] }); setModal(false); setForm({ courseId: '', title: '', type: 'PDF', unitNo: 1 }) },
  })
  const remove = useMutation({ mutationFn: deleteResource, onSuccess: () => qc.invalidateQueries({ queryKey: ['resources'] }) })

  const submit = () => save.mutate({ courseId: Number(form.courseId), title: form.title, type: form.type, unitNo: Number(form.unitNo) || 1 })

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title flex items-center gap-2"><Book size={20} className="text-blue-600" /> Library — Resources Catalog</h1>
          <p className="sc-page-subtitle">Manage course learning materials across the institution</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')} className="sc-btn sc-btn-outline sc-btn-sm">{viewMode === 'grid' ? 'Table View' : 'Grid View'}</button>
          <button onClick={() => setModal(true)} className="sc-btn sc-btn-primary sc-btn-sm"><Plus size={16} /> Add Resource</button>
        </div>
      </div>

      <div className="sc-stat-grid">
        <div className="sc-stat-card"><div className="sc-stat-icon bg-slate-900 text-white"><Book size={20} /></div><div><div className="sc-stat-value">{resources.length}</div><div className="sc-stat-label">Resources</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-blue-600 text-white"><BookOpen size={20} /></div><div><div className="sc-stat-value">{new Set(resources.map(r => r.courseId)).size}</div><div className="sc-stat-label">Courses</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-emerald-600 text-white"><FileText size={20} /></div><div><div className="sc-stat-value">{resources.filter(r => r.status === 'Published').length}</div><div className="sc-stat-label">Published</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-amber-500 text-white"><Video size={20} /></div><div><div className="sc-stat-value">{resources.filter(r => ['VIDEO', 'Video'].includes(r.type)).length}</div><div className="sc-stat-label">Videos</div></div></div>
      </div>

      {viewMode === 'grid' ? (
        <div className="sc-card-grid">
          {resources.map(r => {
            const Icon = typeIcon[r.type] || FileText
            return (
              <div key={r.id} className="sc-card">
                <div className="flex h-32 items-center justify-center bg-gradient-to-br from-slate-800 to-slate-700 text-white"><Icon size={44} strokeWidth={1.3} /></div>
                <div className="sc-card-body">
                  <h3 className="font-bold text-slate-800 text-sm leading-snug">{r.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{r.course}</p>
                  <div className="mt-2 text-xs text-slate-400">Unit {r.unitNo ?? '—'} • {r.type}</div>
                  <div className="mt-2"><span className={`px-2 py-0.5 rounded text-xs font-bold ${r.status === 'Published' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{r.status}</span></div>
                </div>
                <div className="sc-card-footer"><button className="sc-btn sc-btn-outline sc-btn-sm flex-1 mr-2"><Eye size={14} /> View</button><button onClick={() => remove.mutate(r.id)} className="p-1 text-slate-400 hover:text-red-600"><Trash2 size={16} /></button></div>
              </div>
            )
          })}
          {!resources.length && !isLoading && <div className="sc-empty">No resources yet.</div>}
        </div>
      ) : (
        <div className="sc-table-wrap">
          <table className="sc-table">
            <thead><tr><th>TAG</th><th>TITLE</th><th>COURSE</th><th>TYPE</th><th>UNIT</th><th>UPLOADED</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {resources.map(r => (
                <tr key={r.id}>
                  <td className="font-mono text-xs text-blue-600">RES-{String(r.id).padStart(3, '0')}</td>
                  <td className="font-semibold text-slate-800">{r.title}</td>
                  <td>{r.course}</td>
                  <td><span className="sc-badge sc-badge-info">{r.type}</span></td>
                  <td>{r.unitNo ?? '—'}</td>
                  <td className="text-xs text-slate-500">{r.uploaded}</td>
                  <td><span className={`sc-badge ${r.status === 'Published' ? 'sc-badge-success' : 'sc-badge-neutral'}`}>{r.status}</span></td>
                  <td><div className="sc-actions"><button className="bg-slate-100 text-slate-600 hover:bg-slate-200"><Eye size={14} /></button><button className="bg-red-50 text-red-600 hover:bg-red-100" onClick={() => remove.mutate(r.id)}><Trash2 size={14} /></button></div></td>
                </tr>
              ))}
              {isLoading && <tr><td colSpan={8} className="sc-empty">Loading resources…</td></tr>}
              {!isLoading && !resources.length && <tr><td colSpan={8} className="sc-empty">No resources yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setModal(false)} />
          <div className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold text-slate-900">Add Resource</h2><button onClick={() => setModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button></div>
            <div className="space-y-4">
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Course</span><select value={form.courseId} onChange={e => setForm({ ...form, courseId: e.target.value })} className="sc-select sc-input"><option value="">Select course</option>{courseData.map(c => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}</select></label>
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Title</span><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="sc-input" placeholder="Resource title" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Type</span><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="sc-select sc-input"><option>PDF</option><option>DOCX</option><option>PPT</option><option>VIDEO</option></select></label>
                <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Unit</span><input type="number" min="1" value={form.unitNo} onChange={e => setForm({ ...form, unitNo: e.target.value })} className="sc-input" /></label>
              </div>
            </div>
            <div className="mt-6 flex gap-3"><button onClick={() => setModal(false)} className="sc-btn sc-btn-outline flex-1">Cancel</button><button onClick={submit} disabled={!form.courseId || !form.title || save.isPending} className="sc-btn sc-btn-primary flex-1">{save.isPending ? 'Saving…' : 'Add Resource'}</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
