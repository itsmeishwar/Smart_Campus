import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Book, BookOpen, FileText, Plus, Eye, Trash2, Video } from 'lucide-react'
import { listResources, uploadResource, deleteResource } from '../../api/resources'
import { courses as coursesApi } from '../../api/academic'
import { ConfirmDialog, FormField, Modal, Toast, useToast } from '../../components'
import { PageHeader, RowActions, StatGrid, TableEmpty } from './modules/_shared'

const typeIcon = { PDF: FileText, DOCX: FileText, PPT: FileText, VIDEO: Video, Video: Video }
const blankForm = { courseId: '', title: '', type: 'PDF', unitNo: 1 }

export default function Library() {
  const [viewMode, setViewMode] = useState('grid')
  const [modal, setModal] = useState(false)
  const [preview, setPreview] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState(blankForm)
  const { message: toast, notify } = useToast()
  const qc = useQueryClient()

  const { data: resources = [], isLoading } = useQuery({ queryKey: ['resources'], queryFn: () => listResources() })
  const { data: courseData = [] } = useQuery({ queryKey: ['courses'], queryFn: coursesApi.list })

  const save = useMutation({
    mutationFn: uploadResource,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['resources'] }); setModal(false); setForm(blankForm); notify('Resource added to the library') },
  })
  const remove = useMutation({
    mutationFn: deleteResource,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['resources'] }); setDeleteTarget(null); notify('Resource removed') },
  })

  const submit = () => save.mutate({ courseId: Number(form.courseId), title: form.title, type: form.type, unitNo: Number(form.unitNo) || 1 })

  const stats = [
    { label: 'Resources', value: resources.length, icon: Book, tone: 'navy' },
    { label: 'Courses', value: new Set(resources.map(r => r.courseId)).size, icon: BookOpen, tone: 'blue' },
    { label: 'Published', value: resources.filter(r => r.status === 'Published').length, icon: FileText, tone: 'green' },
    { label: 'Videos', value: resources.filter(r => ['VIDEO', 'Video'].includes(r.type)).length, icon: Video, tone: 'amber' },
  ]

  return (
    <div className="sc-page">
      <PageHeader title="Library — Resources Catalog" subtitle="Manage course learning materials across the institution" icon={Book}>
        <button onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')} className="sc-btn sc-btn-outline sc-btn-sm">{viewMode === 'grid' ? 'Table View' : 'Grid View'}</button>
        <button onClick={() => setModal(true)} className="sc-btn sc-btn-primary sc-btn-sm"><Plus size={16} /> Add Resource</button>
      </PageHeader>

      <StatGrid items={stats} />

      {viewMode === 'grid' ? (
        <div className="sc-card-grid">
          {resources.map(r => {
            const Icon = typeIcon[r.type] || FileText
            return (
              <div key={r.id} className="sc-card">
                <div className="flex h-32 items-center justify-center bg-[var(--sc-primary)] text-[var(--sc-on-primary)]"><Icon size={44} strokeWidth={1.3} /></div>
                <div className="sc-card-body">
                  <h3 className="font-bold text-slate-800 text-sm leading-snug">{r.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{r.course}</p>
                  <div className="mt-2 text-xs text-slate-400">Unit {r.unitNo ?? '—'} • {r.type}</div>
                  <div className="mt-2"><span className={`px-2 py-0.5 rounded text-xs font-bold ${r.status === 'Published' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{r.status}</span></div>
                </div>
                <div className="sc-card-footer"><button onClick={() => setPreview(r)} className="sc-btn sc-btn-outline sc-btn-sm flex-1 mr-2"><Eye size={14} /> View</button><button onClick={() => setDeleteTarget(r)} className="p-1 text-slate-400 hover:text-red-600" title="Delete resource"><Trash2 size={16} /></button></div>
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
                  <td><RowActions actions={[
                    { icon: Eye, label: 'Preview resource', tone: 'view', onClick: () => setPreview(r) },
                    { icon: Trash2, label: 'Delete resource', tone: 'danger', onClick: () => setDeleteTarget(r) },
                  ]} /></td>
                </tr>
              ))}
              {isLoading && <tr><td colSpan={8} className="sc-empty">Loading resources…</td></tr>}
              {!isLoading && !resources.length && <TableEmpty colSpan={8} title="No resources yet" message="Add a resource to get started." />}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Add Resource">
        <div className="space-y-4">
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Course</span><select value={form.courseId} onChange={e => setForm({ ...form, courseId: e.target.value })} className="sc-select sc-input"><option value="">Select course</option>{courseData.map(c => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}</select></label>
          <FormField label="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Resource title" />
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Type</span><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="sc-select sc-input"><option>PDF</option><option>DOCX</option><option>PPT</option><option>VIDEO</option></select></label>
            <FormField label="Unit" type="number" min="1" value={form.unitNo} onChange={e => setForm({ ...form, unitNo: e.target.value })} />
          </div>
        </div>
        <div className="mt-6 flex gap-3"><button onClick={() => setModal(false)} className="sc-btn sc-btn-outline flex-1">Cancel</button><button onClick={submit} disabled={!form.courseId || !form.title || save.isPending} className="sc-btn sc-btn-primary flex-1">{save.isPending ? 'Saving…' : 'Add Resource'}</button></div>
      </Modal>

      <Modal open={Boolean(preview)} onClose={() => setPreview(null)} title={preview?.title || 'Resource preview'}>
        {preview && (
          <div className="space-y-3 text-sm">
            <div className="flex h-28 items-center justify-center rounded-lg bg-[var(--sc-primary)] text-[var(--sc-on-primary)]">{(() => { const Icon = typeIcon[preview.type] || FileText; return <Icon size={40} strokeWidth={1.3} /> })()}</div>
            {[['Course', preview.course], ['Type', preview.type], ['Unit', preview.unitNo ?? '—'], ['Uploaded by', preview.teacher], ['Uploaded', preview.uploaded], ['Status', preview.status]].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-slate-100 pb-2"><span className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span><span className="font-medium text-slate-700">{value || '—'}</span></div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} onCancel={() => setDeleteTarget(null)} onConfirm={() => remove.mutate(deleteTarget.id)} message={`Remove “${deleteTarget?.title || 'this resource'}” from the library?`} />
      <Toast message={toast} />
    </div>
  )
}
