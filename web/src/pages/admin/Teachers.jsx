import { useEffect, useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Edit, KeyRound, Plus, Power, Search, Users, UserCheck, UserX, Building2 } from 'lucide-react'
import { listTeachers, createTeacher, updateTeacher, toggleTeacher, resetPassword } from '../../api/teachers'
import { mockCourseAssignments } from '../../api/mock/data'
import { DataTable, Modal, FormField, EmptyState, Toast } from '../../components'

const emptyForm = { name: '', email: '', phone: '', department: '', designation: '' }

export default function Teachers() {
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('ALL')
  const [status, setStatus] = useState('ALL')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [toast, setToast] = useState('')
  const qc = useQueryClient()
  const { data = [], isLoading } = useQuery({ queryKey: ['teachers', search], queryFn: () => listTeachers(search) })

  const save = useMutation({
    mutationFn: payload => editing ? updateTeacher(editing.id, payload) : createTeacher(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['teachers'] })
      setModal(false)
      setToast(editing ? 'Teacher updated successfully' : 'Teacher added successfully')
    },
  })
  const toggle = useMutation({
    mutationFn: toggleTeacher,
    onSuccess: teacher => {
      qc.invalidateQueries({ queryKey: ['teachers'] })
      setToast(`${teacher.name} is now ${teacher.active ? 'active' : 'inactive'}`)
    },
  })
  const reset = useMutation({ mutationFn: resetPassword, onSuccess: () => setToast('Password reset link sent') })

  useEffect(() => {
    if (!toast) return undefined
    const timeout = setTimeout(() => setToast(''), 2800)
    return () => clearTimeout(timeout)
  }, [toast])

  const departments = useMemo(() => [...new Set(data.map(teacher => teacher.department).filter(Boolean))], [data])
  const filteredTeachers = data.filter(teacher => {
    const matchesDepartment = department === 'ALL' || teacher.department === department
    const matchesStatus = status === 'ALL' || (status === 'ACTIVE' ? teacher.active : !teacher.active)
    return matchesDepartment && matchesStatus
  })

  const openAdd = () => {
    setEditing(null)
    setForm(emptyForm)
    setModal(true)
  }
  const openEdit = teacher => {
    setEditing(teacher)
    setForm({
      name: teacher.name || '',
      email: teacher.email || '',
      phone: teacher.phone || '',
      department: teacher.department || '',
      designation: teacher.designation || '',
    })
    setModal(true)
  }

  const columns = [
    {
      key: 'name', label: 'Teacher', render: teacher => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-blue-700">{teacher.name.charAt(0)}</div>
          <div>
            <p className="font-semibold text-slate-900">{teacher.name}</p>
            <p className="mt-0.5 font-mono text-[10px] text-blue-600">TCH-{String(teacher.id).padStart(4, '0')}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'email', label: 'Contact', render: teacher => (
        <div>
          <p className="text-xs text-slate-700">{teacher.email}</p>
          <p className="mt-1 text-[11px] text-slate-400">{teacher.phone}</p>
        </div>
      ),
    },
    { key: 'department', label: 'Department', render: teacher => <span className="sc-badge sc-badge-info">{teacher.department}</span> },
    { key: 'designation', label: 'Designation', render: teacher => teacher.designation || 'Faculty' },
    {
      key: 'courses', label: 'Assigned courses', render: teacher => {
        const count = mockCourseAssignments.filter(assignment => assignment.teacherId === teacher.id).length
        return <span className="font-semibold text-slate-800">{count} course{count === 1 ? '' : 's'}</span>
      },
    },
    {
      key: 'active', label: 'Status', render: teacher => (
        <span className={`sc-badge ${teacher.active ? 'sc-badge-success' : 'sc-badge-neutral'}`}>{teacher.active ? 'Active' : 'Inactive'}</span>
      ),
    },
    {
      key: 'actions', label: 'Actions', render: teacher => (
        <div className="sc-actions">
          <button type="button" onClick={() => openEdit(teacher)} className="bg-blue-50 text-blue-600 hover:bg-blue-100" title="Edit teacher"><Edit size={14} /></button>
          <button type="button" onClick={() => reset.mutate(teacher.id)} className="bg-amber-50 text-amber-600 hover:bg-amber-100" title="Reset password"><KeyRound size={14} /></button>
          <button type="button" onClick={() => toggle.mutate(teacher.id)} className={teacher.active ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'} title={teacher.active ? 'Deactivate' : 'Activate'}><Power size={14} /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Teachers Management</h1>
          <p className="sc-page-subtitle">Manage faculty profiles, departments, course assignments, and account access</p>
        </div>
        <button type="button" onClick={openAdd} className="sc-btn sc-btn-primary sc-btn-sm"><Plus size={16} /> Add Teacher</button>
      </div>

      <div className="sc-stat-grid">
        <div className="sc-stat-card"><div className="sc-stat-icon bg-slate-900 text-white"><Users size={21} /></div><div><div className="sc-stat-label">Total teachers</div><div className="sc-stat-value">{data.length}</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-emerald-500 text-white"><UserCheck size={21} /></div><div><div className="sc-stat-label">Active faculty</div><div className="sc-stat-value">{data.filter(teacher => teacher.active).length}</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-slate-400 text-white"><UserX size={21} /></div><div><div className="sc-stat-label">Inactive faculty</div><div className="sc-stat-value">{data.filter(teacher => !teacher.active).length}</div></div></div>
        <div className="sc-stat-card"><div className="sc-stat-icon bg-blue-600 text-white"><Building2 size={21} /></div><div><div className="sc-stat-label">Departments</div><div className="sc-stat-value">{departments.length}</div></div></div>
      </div>

      <div className="sc-status-tabs">
        {[
          { id: 'ALL', label: `ALL (${data.length})`, className: 'sc-status-tab-all' },
          { id: 'ACTIVE', label: `ACTIVE (${data.filter(teacher => teacher.active).length})`, className: 'sc-status-tab-active' },
          { id: 'INACTIVE', label: `INACTIVE (${data.filter(teacher => !teacher.active).length})`, className: 'sc-status-tab-inactive' },
        ].map(tab => <button type="button" key={tab.id} onClick={() => setStatus(tab.id)} className={`sc-status-tab ${tab.className} ${status === tab.id ? 'active' : ''}`}>{tab.label}</button>)}
      </div>

      <div className="sc-filter-section">
        <h3>Filters</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="sc-filter-label">Search</label>
            <div className="sc-search"><Search size={15} /><input className="sc-input" placeholder="Search by teacher name..." value={search} onChange={event => setSearch(event.target.value)} /></div>
          </div>
          <div>
            <label className="sc-filter-label">Department</label>
            <select className="sc-select" value={department} onChange={event => setDepartment(event.target.value)}>
              <option value="ALL">All Departments</option>
              {departments.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>
      </div>

      {isLoading ? <div className="sc-panel p-10 text-center text-slate-500">Loading teachers...</div> : filteredTeachers.length ? <DataTable columns={columns} data={filteredTeachers} /> : <div className="sc-panel"><EmptyState text="No teachers match the selected filters" /></div>}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Teacher' : 'Add New Teacher'}>
        <FormField label="Full name" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="e.g. Dr. Rajesh Sharma" />
        <FormField label="Email address" type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} placeholder="teacher@smartcampus.edu" />
        <FormField label="Phone number" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} placeholder="+977-98XXXXXXXX" />
        <FormField label="Department" value={form.department} onChange={event => setForm({ ...form, department: event.target.value })} placeholder="Computer Science" />
        <FormField label="Designation" value={form.designation} onChange={event => setForm({ ...form, designation: event.target.value })} placeholder="Senior Lecturer" />
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={() => setModal(false)} className="sc-btn sc-btn-outline flex-1">Cancel</button>
          <button type="button" onClick={() => save.mutate(form)} disabled={!form.name || !form.email || save.isPending} className="sc-btn sc-btn-primary flex-1">{save.isPending ? 'Saving...' : editing ? 'Save Changes' : 'Add Teacher'}</button>
        </div>
      </Modal>
      <Toast message={toast} />
    </div>
  )
}
