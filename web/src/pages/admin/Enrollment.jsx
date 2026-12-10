import { useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, UserCheck, Users, Edit, Trash2, Search, X } from 'lucide-react'
import { PageHeader, SearchInput, StatGrid, StatusBadge, TableEmpty, InitialAvatar, inputClass } from './modules/_shared'
import { departments as departmentsApi, programs as programsApi, terms as termsApi, sections as sectionsApi, courses as coursesApi } from '../../api/academic'
import { listTeachers } from '../../api/teachers'
import { listStudents } from '../../api/students'
import { listAssignments, createAssignment, updateAssignment, deleteAssignment, listEnrollments, createEnrollment, deleteEnrollment } from '../../api/enrollment'

const tabs = [
  { id: 'teacher-assignment', label: 'Teacher Assignment', icon: UserCheck },
  { id: 'student-enrollment', label: 'Student Enrollment', icon: Users },
]

export default function Enrollment() {
  const [activeTab, setActiveTab] = useState('teacher-assignment')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [editing, setEditing] = useState(null)
  const [assignForm, setAssignForm] = useState({ courseId: '', sectionId: '', teacherId: '' })
  const [enrollForm, setEnrollForm] = useState({ courseId: '', studentIds: [] })
  const qc = useQueryClient()

  const { data: assignments = [] } = useQuery({ queryKey: ['course-assignments'], queryFn: listAssignments })
  const { data: enrollments = [] } = useQuery({ queryKey: ['enrollments'], queryFn: () => listEnrollments() })
  const { data: courses = [] } = useQuery({ queryKey: ['courses'], queryFn: coursesApi.list })
  const { data: sections = [] } = useQuery({ queryKey: ['sections'], queryFn: sectionsApi.list })
  const { data: terms = [] } = useQuery({ queryKey: ['terms'], queryFn: termsApi.list })
  const { data: programs = [] } = useQuery({ queryKey: ['programs'], queryFn: programsApi.list })
  const { data: departments = [] } = useQuery({ queryKey: ['departments'], queryFn: departmentsApi.list })
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => listTeachers() })
  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => listStudents() })

  const sectionOf = id => sections.find(s => s.id === id)
  const termOf = id => terms.find(t => t.id === id)
  const programOf = id => programs.find(p => p.id === id)
  const deptOf = id => departments.find(d => d.id === id)
  const teacherOf = id => teachers.find(t => t.id === id)
  const studentOf = id => students.find(s => s.id === id)
  const courseOf = id => courses.find(c => c.id === id)

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['course-assignments'] })
    qc.invalidateQueries({ queryKey: ['enrollments'] })
    qc.invalidateQueries({ queryKey: ['my-courses'] })
  }

  const saveAssignment = useMutation({
    mutationFn: () => {
      const payload = {
        courseId: Number(assignForm.courseId),
        sectionId: assignForm.sectionId ? Number(assignForm.sectionId) : null,
        teacherId: assignForm.teacherId ? Number(assignForm.teacherId) : null,
      }
      return editing ? updateAssignment(editing.id, payload) : createAssignment(payload)
    },
    onSuccess: () => { invalidate(); setModal(null) },
  })
  const removeAssignment = useMutation({ mutationFn: deleteAssignment, onSuccess: invalidate })
  const saveEnrollment = useMutation({
    mutationFn: () => createEnrollment({ courseId: Number(enrollForm.courseId), studentIds: enrollForm.studentIds.map(Number) }),
    onSuccess: () => { invalidate(); setModal(null) },
  })
  const removeEnrollment = useMutation({
    mutationFn: ({ studentId, courseId }) => deleteEnrollment(studentId, courseId),
    onSuccess: invalidate,
  })

  const assignmentRows = useMemo(() => assignments.map(a => {
    const course = courseOf(a.courseId)
    const section = sectionOf(a.sectionId)
    const term = section ? termOf(section.termId) : null
    const program = term ? programOf(term.programId) : null
    const dept = program ? deptOf(program.departmentId) : null
    const teacher = teacherOf(a.teacherId)
    return {
      ...a,
      courseName: course?.name || a.course || 'Unknown',
      courseCode: course?.code || '',
      sectionName: section?.name || '—',
      programName: program?.name || '—',
      termName: term?.name || '—',
      department: dept?.name || teacher?.department || '—',
      teacherName: teacher?.name || a.teacher || 'Unassigned',
      teacherCode: teacher ? `TCH-${String(teacher.id).padStart(4, '0')}` : '—',
      designation: teacher?.designation || 'Faculty',
    }
  }), [assignments, courses, sections, terms, programs, departments, teachers])

  const enrollmentRows = useMemo(() => enrollments.map(e => {
    const student = studentOf(e.studentId)
    const section = student ? sectionOf(student.sectionId) : null
    const program = student ? programOf(student.programId) : null
    const course = courseOf(e.courseId)
    return {
      ...e,
      studentName: student?.name || e.student || 'Unknown',
      studentAdmNo: student?.admNo || '',
      programName: program?.name || student?.program || '—',
      sectionName: section?.name || student?.section || '—',
      courseName: course?.name || e.course || 'Unknown',
      courseCode: course?.code || '',
    }
  }), [enrollments, students, sections, programs, courses])

  const q = search.toLowerCase()
  const filteredAssignments = assignmentRows.filter(a => `${a.courseName} ${a.courseCode} ${a.teacherName} ${a.sectionName}`.toLowerCase().includes(q))
  const filteredEnrollments = enrollmentRows.filter(e => `${e.studentName} ${e.studentAdmNo} ${e.courseName}`.toLowerCase().includes(q))

  const openAddAssignment = () => {
    setEditing(null)
    setAssignForm({ courseId: '', sectionId: '', teacherId: '' })
    setModal('assignment')
  }
  const openEditAssignment = a => {
    setEditing(a)
    setAssignForm({ courseId: a.courseId, sectionId: a.sectionId || '', teacherId: a.teacherId || '' })
    setModal('assignment')
  }
  const openEnroll = () => {
    setEnrollForm({ courseId: '', studentIds: [] })
    setModal('enrollment')
  }

  const sectionsForCourse = courseId => {
    const course = courseOf(Number(courseId))
    if (!course) return []
    return sections.filter(s => s.termId === course.termId)
  }

  const toggleStudent = id => setEnrollForm(prev => ({
    ...prev,
    studentIds: prev.studentIds.includes(id) ? prev.studentIds.filter(x => x !== id) : [...prev.studentIds, id],
  }))

  return (
    <div className="sc-page">
      <PageHeader title="Enrollment Management" subtitle="Assign teachers to courses and enroll students in sections" icon={UserCheck} />

      <StatGrid items={[
        { label: 'Teacher Assignments', value: assignments.length, icon: UserCheck, tone: 'navy', note: 'Active course mappings' },
        { label: 'Student Enrollments', value: enrollments.length, icon: Users, tone: 'blue', note: 'Across all courses' },
        { label: 'Sections', value: sections.length, icon: Users, tone: 'green', note: 'Academic sections' },
        { label: 'Courses', value: courses.length, icon: UserCheck, tone: 'purple', note: 'In catalog' },
      ]} />

      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition ${activeTab === tab.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </div>

      <div className="sc-filter-section">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1"><SearchInput value={search} onChange={setSearch} placeholder="Search course, teacher, section..." /></div>
          <button onClick={activeTab === 'teacher-assignment' ? openAddAssignment : openEnroll} className="sc-btn sc-btn-primary sc-btn-sm">
            <Plus size={16} /> {activeTab === 'teacher-assignment' ? 'Assign Teacher' : 'Enroll Students'}
          </button>
        </div>
      </div>

      {activeTab === 'teacher-assignment' && (
        <div className="sc-table-wrap">
          <table className="sc-table min-w-[1000px]">
            <thead><tr><th>Course</th><th>Section</th><th>Program / Term</th><th>Assigned Teacher</th><th>Department</th><th>Actions</th></tr></thead>
            <tbody>
              {filteredAssignments.map(a => (
                <tr key={a.id}>
                  <td><p className="font-semibold text-slate-900">{a.courseName}</p><p className="mt-1 font-mono text-xs text-blue-600">{a.courseCode}</p></td>
                  <td className="font-medium text-slate-700">{a.sectionName}</td>
                  <td><p className="text-sm text-slate-700">{a.programName}</p><p className="mt-1 text-xs text-slate-400">{a.termName}</p></td>
                  <td>
                    <div className="flex items-center gap-2">
                      <InitialAvatar name={a.teacherName} />
                      <div><p className="font-medium text-slate-900">{a.teacherName}</p><p className="mt-0.5 text-xs text-slate-400">{a.designation}</p></div>
                    </div>
                  </td>
                  <td className="text-slate-600">{a.department}</td>
                  <td>
                    <div className="sc-actions">
                      <button onClick={() => openEditAssignment(a)} className="bg-blue-50 text-blue-600 hover:bg-blue-100" title="Edit"><Edit size={14} /></button>
                      <button onClick={() => removeAssignment.mutate(a.id)} className="bg-red-50 text-red-600 hover:bg-red-100" title="Remove"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filteredAssignments.length && <TableEmpty colSpan={6} />}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'student-enrollment' && (
        <div className="sc-table-wrap">
          <table className="sc-table min-w-[1000px]">
            <thead><tr><th>Student</th><th>Adm No</th><th>Program / Section</th><th>Course</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filteredEnrollments.map(e => (
                <tr key={e.id}>
                  <td><p className="font-semibold text-slate-900">{e.studentName}</p></td>
                  <td className="font-mono text-xs font-semibold text-blue-600">{e.studentAdmNo || '—'}</td>
                  <td><p className="text-sm text-slate-700">{e.programName}</p><p className="mt-1 text-xs text-slate-400">{e.sectionName}</p></td>
                  <td><p className="font-medium text-slate-900">{e.courseName}</p><p className="mt-1 font-mono text-xs text-blue-600">{e.courseCode}</p></td>
                  <td><StatusBadge status="Enrolled" tone="green" /></td>
                  <td>
                    <div className="sc-actions">
                      <button onClick={() => removeEnrollment.mutate({ studentId: e.studentId, courseId: e.courseId })} className="bg-red-50 text-red-600 hover:bg-red-100" title="Remove enrollment"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filteredEnrollments.length && <TableEmpty colSpan={6} />}
            </tbody>
          </table>
        </div>
      )}

      {modal === 'assignment' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setModal(null)} />
          <div className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">{editing ? 'Edit Teacher Assignment' : 'Assign Teacher to Course'}</h2>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Course *</span>
                <select value={assignForm.courseId} onChange={e => setAssignForm({ ...assignForm, courseId: e.target.value, sectionId: '' })} className={`${inputClass} sc-select`}>
                  <option value="">Select course</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
                </select>
              </label>
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Section</span>
                <select value={assignForm.sectionId} onChange={e => setAssignForm({ ...assignForm, sectionId: e.target.value })} className={`${inputClass} sc-select`}>
                  <option value="">Select section</option>
                  {sectionsForCourse(assignForm.courseId).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Teacher</span>
                <select value={assignForm.teacherId} onChange={e => setAssignForm({ ...assignForm, teacherId: e.target.value })} className={`${inputClass} sc-select`}>
                  <option value="">Select teacher</option>
                  {teachers.filter(t => t.active).map(t => <option key={t.id} value={t.id}>{t.name} ({t.department || 'Faculty'})</option>)}
                </select>
              </label>
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setModal(null)} className="sc-btn sc-btn-outline flex-1">Cancel</button>
              <button onClick={() => saveAssignment.mutate()} disabled={!assignForm.courseId || saveAssignment.isPending} className="sc-btn sc-btn-primary flex-1">{saveAssignment.isPending ? 'Saving…' : editing ? 'Update Assignment' : 'Create Assignment'}</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'enrollment' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setModal(null)} />
          <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Enroll Students</h2>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <label className="mb-4 block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Course *</span>
              <select value={enrollForm.courseId} onChange={e => setEnrollForm({ ...enrollForm, courseId: e.target.value })} className={`${inputClass} sc-select`}>
                <option value="">Select course</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
              </select>
            </label>
            <div className="mb-2 flex items-center justify-between"><span className="text-xs font-bold text-slate-700">Students</span><span className="text-xs text-slate-500">{enrollForm.studentIds.length} selected</span></div>
            <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-slate-200">
              {students.map(s => (
                <label key={s.id} className="flex cursor-pointer items-center gap-3 border-b border-slate-100 px-3 py-2 text-sm last:border-0 hover:bg-slate-50">
                  <input type="checkbox" checked={enrollForm.studentIds.includes(s.id)} onChange={() => toggleStudent(s.id)} />
                  <span className="min-w-0 flex-1"><span className="block font-medium text-slate-800">{s.name}</span><span className="block text-xs text-slate-400">{s.admNo} • {s.program}</span></span>
                </label>
              ))}
              {!students.length && <p className="p-4 text-center text-sm text-slate-500">No students found.</p>}
            </div>
            <div className="mt-5 flex gap-3">
              <button onClick={() => setModal(null)} className="sc-btn sc-btn-outline flex-1">Cancel</button>
              <button onClick={() => saveEnrollment.mutate()} disabled={!enrollForm.courseId || !enrollForm.studentIds.length || saveEnrollment.isPending} className="sc-btn sc-btn-primary flex-1">{saveEnrollment.isPending ? 'Enrolling…' : 'Enroll Students'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
