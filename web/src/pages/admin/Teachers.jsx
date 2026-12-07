import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listTeachers, createTeacher, updateTeacher, toggleTeacher, resetPassword } from '../../api/teachers'
import { DataTable, Modal, FormField, EmptyState, Toast } from '../../components'

export default function Teachers() {
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', department: '' })
  const [toast, setToast] = useState('')
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['teachers', search], queryFn: () => listTeachers(search) })
  const save = useMutation({
    mutationFn: (p) => editing ? updateTeacher(editing.id, p) : createTeacher(p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['teachers'] }); setModal(false); setToast('Saved') },
  })
  const toggle = useMutation({ mutationFn: toggleTeacher, onSuccess: () => qc.invalidateQueries({ queryKey: ['teachers'] }) })
  const reset = useMutation({ mutationFn: resetPassword, onSuccess: () => setToast('Password reset') })

  const openAdd = () => { setEditing(null); setForm({ name: '', email: '', phone: '', department: '' }); setModal(true) }
  const openEdit = (t) => { setEditing(t); setForm({ name: t.name, email: t.email, phone: t.phone, department: t.department }); setModal(true) }

  const columns = [
    { key: 'name', label: 'Name', render: (r) => (
      <div>
        <p className="font-medium text-slate-900">{r.name}</p>
        <p className="text-[11px] text-slate-500">{r.designation || 'Faculty'}</p>
      </div>
    )},
    { key: 'email', label: 'Contact', render: (r) => (
      <div>
        <p className="text-sm text-slate-600">{r.email}</p>
        <p className="text-[11px] text-slate-400">{r.phone}</p>
      </div>
    )},
    { key: 'department', label: 'Department' },
    { key: 'active', label: 'Status', render: (r) => (
      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${r.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
        {r.active ? 'Active' : 'Inactive'}
      </span>
    )},
    { key: 'actions', label: 'Actions', render: (r) => (
      <div className="flex gap-2">
        <button onClick={() => openEdit(r)} className="text-blue-600 text-sm">Edit</button>
        <button onClick={() => toggle.mutate(r.id)} className="text-gray-600 text-sm">{r.active ? 'Deactivate' : 'Activate'}</button>
        <button onClick={() => reset.mutate(r.id)} className="text-red-600 text-sm">Reset PW</button>
      </div>
    )},
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Teachers</h1>
        <button onClick={openAdd} className="bg-blue-600 text-white px-4 py-2 rounded">Add Teacher</button>
      </div>
      <input className="border rounded px-3 py-2 mb-4 w-full" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
      {isLoading ? <p>Loading...</p> : (data?.length ? <DataTable columns={columns} data={data} /> : <EmptyState text="No teachers" />)}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Teacher' : 'Add Teacher'}>
        <FormField label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <FormField label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <FormField label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <FormField label="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
        <button onClick={() => save.mutate(form)} className="bg-blue-600 text-white px-4 py-2 rounded w-full">Save</button>
      </Modal>
      <Toast message={toast} />
    </div>
  )
}
