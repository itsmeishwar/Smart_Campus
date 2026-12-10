import { useEffect, useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Eye, Edit, Trash2, Search, Filter, UserCheck, UserX, Users } from 'lucide-react'
import { listStudents, createStudent, updateStudent, deleteStudent } from '../../api/students'
import { programs as programsApi, sections as sectionsApi } from '../../api/academic'
import { DataTable, Modal, FormField, EmptyState, Toast, ConfirmDialog } from '../../components'

const blankForm = {
  name: '', admNo: '', rollNo: '', email: '', phone: '', parentPhone: '',
  programId: '', sectionId: '', dob: '', blood: '', address: '',
  gender: 'Male', password: 'student123', active: true,
}

export default function Students() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [program, setProgram] = useState('ALL')
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(blankForm)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState('')
  const qc = useQueryClient()

  const { data = [], isLoading } = useQuery({ queryKey: ['students'], queryFn: () => listStudents() })
  const { data: programList = [] } = useQuery({ queryKey: ['programs'], queryFn: programsApi.list })
  const { data: sectionList = [] } = useQuery({ queryKey: ['sections'], queryFn: sectionsApi.list })

  const save = useMutation({
    mutationFn: (payload) => modal === 'edit' ? updateStudent(selected.id, payload) : createStudent(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] })
      setModal(null)
      setToast(modal === 'edit' ? 'Student profile updated' : 'Student added successfully')
    },
    onError: (error) => setToast(error?.response?.data?.detail?.message || 'Could not save student'),
  })

  const remove = useMutation({
    mutationFn: deleteStudent,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] })
      setDeleteTarget(null)
      setToast('Student deactivated')
    },
  })

  useEffect(() => {
    if (!toast) return undefined
    const timeout = setTimeout(() => setToast(''), 2800)
    return () => clearTimeout(timeout)
  }, [toast])

  const programs = useMemo(() => [...new Set(data.map(s => s.program).filter(Boolean))], [data])
  const filtered = data.filter(s => {
    const term = search.toLowerCase()
    const matchesSearch = `${s.name} ${s.admNo} ${s.email} ${s.rollNo}`.toLowerCase().includes(term)
    const matchesStatus = status === 'ALL' || (status === 'ACTIVE' ? s.active : !s.active)
    const matchesProgram = program === 'ALL' || s.program === program
    return matchesSearch && matchesStatus && matchesProgram
  })

  const openAdd = () => {
    setSelected(null)
    setForm({ ...blankForm, admNo: `2024-${String(data.length + 1).padStart(8, '0')}`, programId: programList[0]?.id || '', sectionId: sectionList[0]?.id || '' })
    setModal('add')
  }
  const openEdit = (student) => {
    setSelected(student)
    setForm({
      name: student.name || '', admNo: student.admNo || '', rollNo: student.rollNo || '',
      email: student.email || '', phone: student.phone || '', parentPhone: student.parentPhone || '',
      programId: student.programId || '', sectionId: student.sectionId || '',
      dob: student.dob || '', blood: student.blood || '', address: student.address || '',
      gender: student.gender || 'Male', password: '', active: !!student.active,
    })
    setModal('edit')
  }

  const submit = () => {
    const payload = {
      ...form,
      programId: form.programId ? Number(form.programId) : null,
      sectionId: form.sectionId ? Number(form.sectionId) : null,
    }
    if (!payload.password) delete payload.password
    save.mutate(payload)
  }

  const columns = [
    {
      key: 'admNo', label: 'ADM #', render: s => (
        <span className="font-mono text-[11px] font-semibold text-blue-600">{s.admNo || s.idNo}</span>
      ),
    },
    {
      key: 'name', label: 'Student', render: s => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-blue-700">{(s.name || '?').charAt(0)}</div>
          <div>
            <p className="font-semibold text-slate-900">{s.name}</p>
            <p className="mt-0.5 text-[10px] text-slate-400">Roll {s.rollNo || '—'}</p>
          </div>
        </div>
      ),
    },
    { key: 'program', label: 'Program', render: s => <span className="sc-badge sc-badge-info">{s.program || '—'}</span> },
    { key: 'section', label: 'Section', render: s => <span className="text-sm text-slate-700">{s.section || '—'}</span> },
    { key: 'email', label: 'Contact', render: s => (<div><p className="text-xs text-slate-700">{s.email || '—'}</p><p className="mt-1 text-[11px] text-slate-400">{s.phone || '—'}</p></div>) },
    { key: 'attendance', label: 'Attendance', render: s => <span className={`font-semibold ${s.attendance >= 75 ? 'text-emerald-600' : 'text-amber-600'}`}>{s.attendance}%</span> },
    { key: 'active', label: 'Status', render: s => <span className={`sc-badge ${s.active ? 'sc-badge-success' : 'sc-badge-neutral'}`}>{s.active ? 'Active' : 'Inactive'}</span> },
    {
      key: 'actions', label: 'Actions', render: s => (
        <div className="sc-actions">
          <button type="button" onClick={() => { setSelected(s); setModal('view') }} className="bg-slate-100 text-slate-600 hover:bg-slate-200" title="View profile"><Eye size={14} /></button>
          <button type="button" onClick={() => openEdit(s)} className="bg-blue-50 text-blue-600 hover:bg-blue-100" title="Edit student"><Edit size={14} /></button>
          <button type="button" onClick={() => setDeleteTarget(s)} className="bg-red-50 text-red-600 hover:bg-red-100" title="Deactivate student"><Trash2 size={14} /></button>
        </div>
      ),
    },
  ]

  const activeCount = data.filter(s => s.active).length

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Students Management</h1>
          <p className="sc-page-subtitle">Manage the campus student directory, programs, and account status</p>
        </div>
        <button type="button" className="sc-btn sc-btn-primary sc-btn-sm" onClick={openAdd}><Plus size={16} /> Add Student</button>
      </div>

      <div className="sc-stat-grid">
        <div className="sc-stat-card"><div className="sc-stat-icon bg-slate-900 text-white"><Users size={21} /></div><div><div className="sc-stat-label">Total students</div><div className="sc-stat-value">{data.length}</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-emerald-500 text-white"><UserCheck size={21} /></div><div><div className="sc-stat-label">Active</div><div className="sc-stat-value">{activeCount}</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-slate-400 text-white"><UserX size={21} /></div><div><div className="sc-stat-label">Inactive</div><div className="sc-stat-value">{data.length - activeCount}</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-blue-600 text-white"><Filter size={21} /></div><div><div className="sc-stat-label">Programs</div><div className="sc-stat-value">{programs.length}</div></div></div>
      </div>

      <div className="sc-status-tabs">
        {[
          { id: 'ALL', label: `ALL (${data.length})`, className: 'sc-status-tab-all' },
          { id: 'ACTIVE', label: `ACTIVE (${activeCount})`, className: 'sc-status-tab-active' },
          { id: 'INACTIVE', label: `INACTIVE (${data.length - activeCount})`, className: 'sc-status-tab-inactive' },
        ].map(tab => <button type="button" key={tab.id} onClick={() => setStatus(tab.id)} className={`sc-status-tab ${tab.className} ${status === tab.id ? 'active' : ''}`}>{tab.label}</button>)}
      </div>

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="sc-filter-label">Search</label>
            <div className="sc-search"><Search size={14} /><input type="text" placeholder="Search name, admission number, email..." value={search} onChange={e => setSearch(e.target.value)} className="sc-input" /></div>
          </div>
          <div>
            <label className="sc-filter-label">Program</label>
            <select value={program} onChange={e => setProgram(e.target.value)} className="sc-select">
              <option value="ALL">All Programs</option>
              {programs.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>
      </div>

      {isLoading ? <div className="sc-panel p-10 text-center text-slate-500">Loading students...</div> : filtered.length ? <DataTable columns={columns} data={filtered} /> : <div className="sc-panel"><EmptyState text="No students match the selected filters" /></div>}

      <Modal open={modal === 'view'} onClose={() => setModal(null)} title="Student Profile" size="lg">
        {selected && (
          <div>
            <div className="mb-6 flex items-center gap-4 rounded-xl bg-slate-50 p-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">{selected.name.charAt(0)}</div>
              <div><h3 className="text-lg font-bold text-slate-900">{selected.name}</h3><p className="text-sm text-slate-500">{selected.admNo} • {selected.program} {selected.section}</p></div>
              <div className="ml-auto"><span className={`sc-badge ${selected.active ? 'sc-badge-success' : 'sc-badge-neutral'}`}>{selected.active ? 'Active' : 'Inactive'}</span></div>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm md:grid-cols-3">
              {[['Email', selected.email], ['Phone', selected.phone], ['Parent phone', selected.parentPhone], ['Roll no', selected.rollNo], ['Attendance', `${selected.attendance}%`], ['Blood group', selected.blood], ['Gender', selected.gender], ['Date of birth', selected.dob], ['Address', selected.address]].map(([label, value]) => <div key={label}><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-1 font-medium text-slate-700">{value || '—'}</p></div>)}
            </div>
            <button type="button" className="sc-btn sc-btn-primary mt-6 w-full" onClick={() => openEdit(selected)}><Edit size={15} /> Edit Profile</button>
          </div>
        )}
      </Modal>

      <Modal open={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)} title={modal === 'edit' ? 'Edit Student' : 'Add New Student'} size="lg">
        <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
          <FormField label="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Student full name" />
          <FormField label="Admission number" value={form.admNo} onChange={e => setForm({ ...form, admNo: e.target.value })} />
          <FormField label="Roll number" value={form.rollNo} onChange={e => setForm({ ...form, rollNo: e.target.value })} />
          <FormField label="Email address" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <FormField label="Phone number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <FormField label="Parent phone" value={form.parentPhone} onChange={e => setForm({ ...form, parentPhone: e.target.value })} />
          <div className="mb-4"><label className="mb-1.5 block text-xs font-semibold text-slate-700">Program</label><select className="sc-select" value={form.programId} onChange={e => setForm({ ...form, programId: e.target.value })}><option value="">Select program</option>{programList.filter(p => p.active).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
          <div className="mb-4"><label className="mb-1.5 block text-xs font-semibold text-slate-700">Section</label><select className="sc-select" value={form.sectionId} onChange={e => setForm({ ...form, sectionId: e.target.value })}><option value="">Select section</option>{sectionList.filter(s => s.active).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
          <FormField label="Date of birth" type="date" value={form.dob} onChange={e => setForm({ ...form, dob: e.target.value })} />
          <FormField label="Blood group" value={form.blood} onChange={e => setForm({ ...form, blood: e.target.value })} placeholder="O+" />
          <FormField label="Address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
          <div className="mb-4"><label className="mb-1.5 block text-xs font-semibold text-slate-700">Gender</label><select className="sc-select" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>{['Male', 'Female', 'Other'].map(g => <option key={g}>{g}</option>)}</select></div>
          <div className="mb-4"><label className="mb-1.5 block text-xs font-semibold text-slate-700">Status</label><select className="sc-select" value={form.active ? 'ACTIVE' : 'INACTIVE'} onChange={e => setForm({ ...form, active: e.target.value === 'ACTIVE' })}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></div>
          {modal === 'add' && <FormField label="Temporary password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />}
        </div>
        <div className="flex gap-3"><button type="button" className="sc-btn sc-btn-outline flex-1" onClick={() => setModal(null)}>Cancel</button><button type="button" className="sc-btn sc-btn-primary flex-1" disabled={!form.name || save.isPending} onClick={submit}>{save.isPending ? 'Saving...' : modal === 'edit' ? 'Save Changes' : 'Add Student'}</button></div>
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} onCancel={() => setDeleteTarget(null)} onConfirm={() => remove.mutate(deleteTarget.id)} message={`Deactivate ${deleteTarget?.name || 'this student'}? Their account will no longer be able to sign in.`} />
      <Toast message={toast} />
    </div>
  )
}
