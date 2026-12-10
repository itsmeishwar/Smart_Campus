import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit, Trash2, Building2, GraduationCap, Calendar, Users, BookOpen, X } from 'lucide-react'
import { departments, programs, terms, sections, courses } from '../../api/academic'

const tabs = [
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'programs', label: 'Programs', icon: GraduationCap },
  { id: 'terms', label: 'Terms', icon: Calendar },
  { id: 'sections', label: 'Sections', icon: Users },
  { id: 'courses', label: 'Courses', icon: BookOpen },
]

const apiMap = { departments, programs, terms, sections, courses }

const blankForms = {
  departments: { name: '', code: '', description: '', active: true },
  programs: { name: '', code: '', departmentId: '', durationTerms: 6, active: true },
  terms: { name: '', programId: '', orderNo: 1, active: true },
  sections: { name: 'Section A', programId: '', termId: '', active: true },
  courses: { name: '', code: '', termId: '', creditHours: 3, active: true },
}

export default function AcademicStructure() {
  const [activeTab, setActiveTab] = useState('departments')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(blankForms.departments)
  const qc = useQueryClient()

  const deptQ = useQuery({ queryKey: ['departments'], queryFn: departments.list })
  const progQ = useQuery({ queryKey: ['programs'], queryFn: programs.list })
  const termQ = useQuery({ queryKey: ['terms'], queryFn: terms.list })
  const secQ = useQuery({ queryKey: ['sections'], queryFn: sections.list })
  const courseQ = useQuery({ queryKey: ['courses'], queryFn: courses.list })

  const deptData = deptQ.data || []
  const progData = progQ.data || []
  const termData = termQ.data || []
  const secData = secQ.data || []
  const courseData = courseQ.data || []

  const save = useMutation({
    mutationFn: ({ type, id, payload }) => id ? apiMap[type].update(id, payload) : apiMap[type].create(payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: [vars.type] })
      setModal(null)
    },
  })

  const remove = useMutation({
    mutationFn: ({ type, id }) => apiMap[type].remove(id),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: [vars.type] }),
  })

  const openAdd = () => {
    setForm({ ...blankForms[activeTab] })
    setModal({ type: activeTab, id: null })
  }
  const openEdit = (type, row) => {
    const base = { ...blankForms[type] }
    Object.keys(base).forEach(k => { if (row[k] !== undefined && row[k] !== null) base[k] = row[k] })
    setForm(base)
    setModal({ type, id: row.id })
  }

  const submit = () => {
    const type = modal.type
    const payload = { ...form }
    if (type === 'programs') payload.departmentId = payload.departmentId ? Number(payload.departmentId) : null
    if (type === 'terms') { payload.programId = payload.programId ? Number(payload.programId) : null; payload.orderNo = Number(payload.orderNo) }
    if (type === 'sections') { payload.programId = payload.programId ? Number(payload.programId) : null; payload.termId = payload.termId ? Number(payload.termId) : null }
    if (type === 'courses') { payload.termId = payload.termId ? Number(payload.termId) : null; payload.creditHours = Number(payload.creditHours) }
    save.mutate({ type, id: modal.id, payload })
  }

  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const deptName = id => deptData.find(d => d.id === id)?.name || '—'
  const progName = id => progData.find(p => p.id === id)?.name || '—'
  const termName = id => termData.find(t => t.id === id)?.name || '—'

  const Row = ({ children, onEdit, onDelete }) => (
    <div className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-lg hover:bg-slate-50">
      {children}
      <div className="flex shrink-0 gap-2">
        <button onClick={onEdit} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="Edit"><Edit size={15} /></button>
        <button onClick={onDelete} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded" title="Deactivate"><Trash2 size={15} /></button>
      </div>
    </div>
  )

  const Status = ({ active }) => (
    <span className={`px-2 py-1 rounded text-xs font-bold ${active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{active ? 'Active' : 'Inactive'}</span>
  )

  const renderDepartments = () => (
    <div className="space-y-3">
      {deptData.map(d => (
        <div key={d.id} className="bg-white rounded-xl border p-4 shadow-sm">
          <Row onEdit={() => openEdit('departments', d)} onDelete={() => remove.mutate({ type: 'departments', id: d.id })}>
            <div className="flex items-center gap-4">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${d.active ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}><span className="font-bold text-sm">{d.code}</span></div>
              <div><p className="font-semibold text-slate-900">{d.name}</p><p className="text-sm text-slate-500">{d.description}</p></div>
            </div>
          </Row>
          <div className="px-3 pb-1"><Status active={d.active} /></div>
        </div>
      ))}
      {!deptData.length && <p className="p-6 text-center text-slate-500">No departments yet.</p>}
    </div>
  )

  const renderPrograms = () => (
    <div className="space-y-3">
      {progData.map(p => (
        <div key={p.id} className="bg-white rounded-xl border p-4 shadow-sm">
          <Row onEdit={() => openEdit('programs', p)} onDelete={() => remove.mutate({ type: 'programs', id: p.id })}>
            <div className="flex items-center gap-4">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${p.active ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}><GraduationCap size={20} /></div>
              <div><p className="font-semibold text-slate-900">{p.name}</p><p className="text-sm text-slate-500">{p.code} • {p.durationTerms} terms • {deptName(p.departmentId)}</p></div>
            </div>
          </Row>
          <div className="px-3 pb-1"><Status active={p.active} /></div>
        </div>
      ))}
      {!progData.length && <p className="p-6 text-center text-slate-500">No programs yet.</p>}
    </div>
  )

  const renderTerms = () => (
    <div className="space-y-3">
      {progData.map(prog => {
        const progTerms = termData.filter(t => t.programId === prog.id)
        if (!progTerms.length) return null
        return (
          <div key={prog.id} className="bg-white rounded-xl border p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 text-purple-600"><Calendar size={18} /></div><div><p className="font-semibold text-slate-900">{prog.name}</p><p className="text-sm text-slate-500">{progTerms.length} terms</p></div></div>
            </div>
            <div className="space-y-1 ml-11">
              {progTerms.map(t => (
                <Row key={t.id} onEdit={() => openEdit('terms', t)} onDelete={() => remove.mutate({ type: 'terms', id: t.id })}>
                  <div className="flex items-center gap-3"><Status active={t.active} /><span className="font-medium text-slate-900">{t.name}</span><span className="text-sm text-slate-500">Order {t.orderNo}</span></div>
                </Row>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )

  const renderSections = () => (
    <div className="space-y-3">
      {progData.map(prog => {
        const progTerms = termData.filter(t => t.programId === prog.id)
        const progSections = secData.filter(s => progTerms.some(t => t.id === s.termId))
        if (!progSections.length) return null
        return (
          <div key={prog.id} className="bg-white rounded-xl border p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100 text-teal-600"><Users size={18} /></div><div><p className="font-semibold text-slate-900">{prog.name}</p><p className="text-sm text-slate-500">{progSections.length} sections</p></div></div>
            <div className="space-y-1 ml-11">
              {progSections.map(s => (
                <Row key={s.id} onEdit={() => openEdit('sections', s)} onDelete={() => remove.mutate({ type: 'sections', id: s.id })}>
                  <div className="flex items-center gap-3"><Status active={s.active} /><span className="font-medium text-slate-900">{s.name}</span><span className="text-sm text-slate-500">{termName(s.termId)}</span></div>
                </Row>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )

  const renderCourses = () => (
    <div className="space-y-3">
      {termData.map(term => {
        const termCourses = courseData.filter(c => c.termId === term.id)
        if (!termCourses.length) return null
        const prog = progData.find(p => p.id === term.programId)
        return (
          <div key={term.id} className="bg-white rounded-xl border p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-600"><BookOpen size={18} /></div><div><p className="font-semibold text-slate-900">{prog?.name} — {term.name}</p><p className="text-sm text-slate-500">{termCourses.length} courses</p></div></div>
            <div className="space-y-1 ml-11">
              {termCourses.map(c => (
                <Row key={c.id} onEdit={() => openEdit('courses', c)} onDelete={() => remove.mutate({ type: 'courses', id: c.id })}>
                  <div className="flex items-center gap-3"><Status active={c.active} /><div><p className="font-medium text-slate-900">{c.name}</p><p className="text-xs text-slate-500">{c.code} • {c.creditHours} credits</p></div></div>
                </Row>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )

  const field = (label, key, props = {}) => (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-slate-700">{label}</span>
      <input value={form[key] ?? ''} onChange={e => set(key, e.target.value)} className="sc-input" {...props} />
    </label>
  )
  const select = (label, key, options) => (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-slate-700">{label}</span>
      <select value={form[key] ?? ''} onChange={e => set(key, e.target.value)} className="sc-select sc-input">
        <option value="">Select…</option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  )

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Academic Structure</h1>
          <p className="sc-page-subtitle">Manage departments, programs, terms, sections, and courses</p>
        </div>
        <button onClick={openAdd} className="sc-btn sc-btn-primary sc-btn-sm"><Plus size={16} /> Add {activeTab.slice(0, -1)}</button>
      </div>

      <div className="flex overflow-x-auto gap-1 mb-6 pb-1">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-4 py-2 text-xs font-bold text-white rounded-md whitespace-nowrap transition-opacity flex items-center gap-2 ${activeTab === tab.id ? 'bg-slate-900 ring-2 ring-offset-2 ring-blue-500' : 'bg-slate-600 opacity-80 hover:opacity-100'}`}>
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border shadow-sm">
        <div className="p-4 border-b"><h3 className="text-lg font-semibold text-slate-800 capitalize">{activeTab}</h3></div>
        <div className="p-4">
          {activeTab === 'departments' && renderDepartments()}
          {activeTab === 'programs' && renderPrograms()}
          {activeTab === 'terms' && renderTerms()}
          {activeTab === 'sections' && renderSections()}
          {activeTab === 'courses' && renderCourses()}
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setModal(null)} />
          <div className="relative w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">{modal.id ? 'Edit' : 'Add'} {modal.type.slice(0, -1)}</h2>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              {field('Name', 'name')}
              {modal.type === 'departments' && field('Code', 'code')}
              {modal.type === 'departments' && field('Description', 'description')}
              {modal.type === 'programs' && field('Code', 'code')}
              {modal.type === 'programs' && select('Department', 'departmentId', deptData.map(d => ({ value: d.id, label: d.name })))}
              {modal.type === 'programs' && field('Duration (terms)', 'durationTerms', { type: 'number', min: 1 })}
              {modal.type === 'terms' && select('Program', 'programId', progData.map(p => ({ value: p.id, label: p.name })))}
              {modal.type === 'terms' && field('Order number', 'orderNo', { type: 'number', min: 1 })}
              {modal.type === 'sections' && select('Program', 'programId', progData.map(p => ({ value: p.id, label: p.name })))}
              {modal.type === 'sections' && select('Term', 'termId', termData.map(t => ({ value: t.id, label: `${progName(t.programId)} — ${t.name}` })))}
              {modal.type === 'courses' && field('Code', 'code')}
              {modal.type === 'courses' && select('Term', 'termId', termData.map(t => ({ value: t.id, label: `${progName(t.programId)} — ${t.name}` })))}
              {modal.type === 'courses' && field('Credit hours', 'creditHours', { type: 'number', min: 1 })}
              <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={!!form.active} onChange={e => set('active', e.target.checked)} /> Active</label>
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setModal(null)} className="sc-btn sc-btn-outline flex-1">Cancel</button>
              <button onClick={submit} disabled={!form.name || save.isPending} className="sc-btn sc-btn-primary flex-1">{save.isPending ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
