import { useEffect, useMemo, useState } from 'react'
import { Plus, Eye, Edit, Trash2, Search, Filter, GraduationCap } from 'lucide-react'
import { mockStudents } from '../../api/mock/data'
import { ConfirmDialog, FormField, Modal, Toast } from '../../components'

const blankStudent = {
  name: '', email: '', phone: '', program: 'BCA', section: 'A', class: 'Class 1 A (2024-2025)',
  rollNo: '', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'NATIVE', status: 'ACTIVE', house: 'BLUE', allergies: '—', attendance: 100,
}

export default function Students() {
  const [students, setStudents] = useState(() => mockStudents.map(student => ({ ...student })))
  const [activeTab, setActiveTab] = useState('ALL')
  const [search, setSearch] = useState('')
  const [selectedClass, setSelectedClass] = useState('ALL')
  const [modal, setModal] = useState(null)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [form, setForm] = useState(blankStudent)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return undefined
    const timeout = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(timeout)
  }, [toast])

  const classes = useMemo(() => [...new Set(students.map(student => student.class))], [students])
  const countStatus = status => status === 'ALL' ? students.length : students.filter(student => student.status === status).length
  const tabs = [
    { id: 'ALL', label: `ALL (${countStatus('ALL')})`, className: 'sc-status-tab-all' },
    { id: 'ACTIVE', label: `ACTIVE (${countStatus('ACTIVE')})`, className: 'sc-status-tab-active' },
    { id: 'INACTIVE', label: `INACTIVE (${countStatus('INACTIVE')})`, className: 'sc-status-tab-inactive' },
    { id: 'TRANSFERRED', label: `TRANSFERRED (${countStatus('TRANSFERRED')})`, className: 'sc-status-tab-transferred' },
    { id: 'PASSED OUT', label: `PASSED OUT (${countStatus('PASSED OUT')})`, className: 'sc-status-tab-passed' },
    { id: 'SUSPENDED', label: `SUSPENDED (${countStatus('SUSPENDED')})`, className: 'sc-status-tab-suspended' },
  ]

  const filteredStudents = students.filter(student => {
    const matchesTab = activeTab === 'ALL' || student.status === activeTab
    const matchesClass = selectedClass === 'ALL' || student.class === selectedClass
    const term = search.toLowerCase()
    const matchesSearch = student.name.toLowerCase().includes(term) || student.admNo.toLowerCase().includes(term) || student.email?.toLowerCase().includes(term)
    return matchesTab && matchesClass && matchesSearch
  })

  const openView = student => { setSelectedStudent(student); setModal('view') }
  const openEdit = student => { setSelectedStudent(student); setForm({ ...student }); setModal('edit') }
  const openAdd = () => {
    setSelectedStudent(null)
    setForm({ ...blankStudent, admNo: `2024-${String(students.length + 1).padStart(8, '0')}` })
    setModal('add')
  }

  const saveStudent = () => {
    if (modal === 'edit') {
      setStudents(current => current.map(student => student.id === selectedStudent.id ? { ...student, ...form } : student))
      setToast('Student profile updated')
    } else {
      setStudents(current => [...current, { ...form, id: Date.now(), rollNo: form.rollNo || `Roll ${current.length + 1}` }])
      setToast('Student added successfully')
    }
    setModal(null)
  }

  const deleteStudent = () => {
    setStudents(current => current.filter(student => student.id !== deleteTarget.id))
    setDeleteTarget(null)
    setToast('Student record removed')
  }

  const statusBadge = status => {
    const variant = status === 'ACTIVE' ? 'sc-badge-success' : status === 'INACTIVE' || status === 'SUSPENDED' ? 'sc-badge-danger' : status === 'TRANSFERRED' ? 'sc-badge-purple' : 'sc-badge-info'
    return <span className={`sc-badge ${variant}`}>{status}</span>
  }

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Students Management</h1>
          <p className="sc-page-subtitle">Manage campus student directory, enrollments, and status</p>
        </div>
        <button type="button" className="sc-btn sc-btn-primary sc-btn-sm" onClick={openAdd}><Plus size={16} /> Add Student</button>
      </div>

      <div className="sc-status-tabs">
        {tabs.map(tab => (
          <button type="button" key={tab.id} onClick={() => setActiveTab(tab.id)} className={`sc-status-tab ${tab.className} ${activeTab === tab.id ? 'active' : ''}`}>{tab.label}</button>
        ))}
      </div>

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="sc-filter-label">Search</label>
            <div className="sc-search"><Search size={14} /><input type="text" placeholder="Search students..." value={search} onChange={event => setSearch(event.target.value)} className="sc-input" /></div>
          </div>
          <div>
            <label className="sc-filter-label">Class</label>
            <select value={selectedClass} onChange={event => setSelectedClass(event.target.value)} className="sc-select">
              <option value="ALL">All Classes</option>
              {classes.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table">
          <thead><tr><th>ADM #</th><th>Student</th><th>Nationality</th><th>Curriculum</th><th>EAL</th><th>Class</th><th>Status</th><th>House</th><th>Allergies</th><th>Actions</th></tr></thead>
          <tbody>
            {filteredStudents.map(student => (
              <tr key={student.id}>
                <td className="font-mono text-[11px] font-semibold text-blue-600">{student.admNo}</td>
                <td><div><span className="block font-semibold text-slate-900">{student.name}</span><span className="mt-1 block text-[10px] text-slate-400">{student.rollNo}</span></div></td>
                <td>{student.nationality}</td>
                <td><span className="sc-badge sc-badge-success">{student.curriculum}</span></td>
                <td><span className="sc-badge sc-badge-info">{student.eal}</span></td>
                <td className="font-medium text-slate-700">{student.class}</td>
                <td>{statusBadge(student.status)}</td>
                <td><span className={`sc-badge text-white ${student.house === 'RED' ? 'bg-red-600' : student.house === 'BLUE' ? 'bg-blue-600' : student.house === 'GREEN' ? 'bg-emerald-600' : 'bg-amber-500'}`}>{student.house}</span></td>
                <td className="text-xs">{student.allergies}</td>
                <td>
                  <div className="sc-actions">
                    <button type="button" onClick={() => openView(student)} className="bg-slate-100 text-slate-600 hover:bg-slate-200" title="View profile"><Eye size={14} /></button>
                    <button type="button" onClick={() => openEdit(student)} className="bg-blue-50 text-blue-600 hover:bg-blue-100" title="Edit student"><Edit size={14} /></button>
                    <button type="button" onClick={() => setDeleteTarget(student)} className="bg-red-50 text-red-600 hover:bg-red-100" title="Delete student"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {!filteredStudents.length && <tr><td colSpan="10" className="sc-table-empty">No students match the selected filters.</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal open={modal === 'view'} onClose={() => setModal(null)} title="Student Profile" size="lg">
        {selectedStudent && (
          <div>
            <div className="mb-6 flex items-center gap-4 rounded-xl bg-slate-50 p-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">{selectedStudent.name.charAt(0)}</div>
              <div><h3 className="text-lg font-bold text-slate-900">{selectedStudent.name}</h3><p className="text-sm text-slate-500">{selectedStudent.admNo} • {selectedStudent.program} Section {selectedStudent.section}</p></div>
              <div className="ml-auto">{statusBadge(selectedStudent.status)}</div>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm md:grid-cols-3">
              {[['Email', selectedStudent.email], ['Phone', selectedStudent.phone], ['Class', selectedStudent.class], ['Attendance', `${selectedStudent.attendance}%`], ['Nationality', selectedStudent.nationality], ['House', selectedStudent.house], ['Gender', selectedStudent.gender || '—'], ['Date of birth', selectedStudent.dob || '—'], ['Address', selectedStudent.address || '—']].map(([label, value]) => <div key={label}><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-1 font-medium text-slate-700">{value}</p></div>)}
            </div>
            <button type="button" className="sc-btn sc-btn-primary mt-6 w-full" onClick={() => openEdit(selectedStudent)}><Edit size={15} /> Edit Profile</button>
          </div>
        )}
      </Modal>

      <Modal open={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)} title={modal === 'edit' ? 'Edit Student' : 'Add New Student'} size="lg">
        <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
          <FormField label="Full name" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="Student full name" />
          <FormField label="Admission number" value={form.admNo || ''} onChange={event => setForm({ ...form, admNo: event.target.value })} />
          <FormField label="Email address" type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} />
          <FormField label="Phone number" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} />
          <FormField label="Class" value={form.class} onChange={event => setForm({ ...form, class: event.target.value })} />
          <FormField label="Program" value={form.program} onChange={event => setForm({ ...form, program: event.target.value })} />
          <FormField label="Section" value={form.section} onChange={event => setForm({ ...form, section: event.target.value })} />
          <div className="mb-4"><label className="mb-1.5 block text-xs font-semibold text-slate-700">Status</label><select className="sc-select" value={form.status} onChange={event => setForm({ ...form, status: event.target.value })}>{['ACTIVE', 'INACTIVE', 'TRANSFERRED', 'PASSED OUT', 'SUSPENDED'].map(status => <option key={status}>{status}</option>)}</select></div>
        </div>
        <div className="flex gap-3"><button type="button" className="sc-btn sc-btn-outline flex-1" onClick={() => setModal(null)}>Cancel</button><button type="button" className="sc-btn sc-btn-primary flex-1" disabled={!form.name || !form.admNo} onClick={saveStudent}>{modal === 'edit' ? 'Save Changes' : 'Add Student'}</button></div>
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} onCancel={() => setDeleteTarget(null)} onConfirm={deleteStudent} message={`Remove ${deleteTarget?.name || 'this student'} from the directory? This demo action cannot be undone.`} />
      <Toast message={toast} />
    </div>
  )
}
