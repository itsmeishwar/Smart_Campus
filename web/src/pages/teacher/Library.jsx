import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { BookOpen, Download, Eye, FileText, Filter, Plus, Search, Trash2, Video, X } from 'lucide-react'
import { PageHeader, StatGrid, StatusBadge } from '../admin/modules/_shared'
import { listResources, uploadResource, deleteResource } from '../../api/resources'
import { courses as coursesApi } from '../../api/academic'

const typeIcon = { PDF: FileText, DOCX: FileText, PPT: FileText, VIDEO: Video, Video: Video }

export default function Library() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All Types')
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

  const rows = resources.filter(r =>
    `${r.title} ${r.course}`.toLowerCase().includes(search.toLowerCase()) &&
    (type === 'All Types' || r.type === type)
  )

  const submit = () => save.mutate({ courseId: Number(form.courseId), title: form.title, type: form.type, unitNo: Number(form.unitNo) || 1 })

  return (
    <div className="sc-page">
      <PageHeader title="Library & Resources" subtitle="Upload and manage course learning materials" icon={BookOpen}>
        <button onClick={() => setModal(true)} className="sc-btn sc-btn-primary sc-btn-sm"><Plus size={15} /> Upload resource</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Total Resources', value: resources.length, icon: BookOpen, tone: 'navy', note: 'Your uploads' },
        { label: 'Published', value: resources.filter(r => r.status === 'Published').length, icon: FileText, tone: 'green', note: 'Visible to students' },
        { label: 'Total Downloads', value: resources.reduce((s, r) => s + (r.downloads || 0), 0), icon: Download, tone: 'blue', note: 'By students' },
        { label: 'Drafts', value: resources.filter(r => r.status === 'Draft').length, icon: FileText, tone: 'amber', note: 'Not published' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search resources..." className="sc-input pl-9" /></div>
          <select value={type} onChange={e => setType(e.target.value)} className="sc-select sc-input"><option>All Types</option><option>PDF</option><option>DOCX</option><option>PPT</option><option>VIDEO</option></select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1000px]">
          <thead><tr><th>Resource</th><th>Course</th><th>Type</th><th>Size</th><th>Uploaded</th><th>Downloads</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {rows.map(r => {
              const Icon = typeIcon[r.type] || FileText
              return (
                <tr key={r.id}>
                  <td><div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600"><Icon size={16} /></div><div><p className="font-semibold text-slate-800">{r.title}</p><p className="mt-1 font-mono text-xs text-slate-400">RES-{String(r.id).padStart(3, '0')}</p></div></div></td>
                  <td className="text-sm text-slate-700">{r.course}</td>
                  <td><StatusBadge status={r.type} tone="info" /></td>
                  <td className="text-xs text-slate-500">{r.size}</td>
                  <td className="text-xs text-slate-500">{r.uploaded}</td>
                  <td className="font-semibold text-slate-700">{r.downloads}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td><div className="flex gap-2"><button className="sc-btn sc-btn-outline sc-btn-sm"><Eye size={13} /> View</button><button onClick={() => remove.mutate(r.id)} className="sc-btn sc-btn-sm bg-red-50 text-red-600 hover:bg-red-100"><Trash2 size={13} /></button></div></td>
                </tr>
              )
            })}
            {isLoading && <tr><td colSpan={8} className="sc-empty">Loading resources…</td></tr>}
            {!isLoading && !rows.length && <tr><td colSpan={8} className="sc-empty">No resources found.</td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setModal(false)} />
          <div className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold text-slate-900">Upload resource</h2><button onClick={() => setModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button></div>
            <div className="space-y-4">
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Course</span><select value={form.courseId} onChange={e => setForm({ ...form, courseId: e.target.value })} className="sc-select sc-input"><option value="">Select course</option>{courseData.map(c => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}</select></label>
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Title</span><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="sc-input" placeholder="Resource title" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Type</span><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="sc-select sc-input"><option>PDF</option><option>DOCX</option><option>PPT</option><option>VIDEO</option></select></label>
                <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Unit</span><input type="number" min="1" value={form.unitNo} onChange={e => setForm({ ...form, unitNo: e.target.value })} className="sc-input" /></label>
              </div>
            </div>
            <div className="mt-6 flex gap-3"><button onClick={() => setModal(false)} className="sc-btn sc-btn-outline flex-1">Cancel</button><button onClick={submit} disabled={!form.courseId || !form.title || save.isPending} className="sc-btn sc-btn-primary flex-1">{save.isPending ? 'Uploading…' : 'Upload'}</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
