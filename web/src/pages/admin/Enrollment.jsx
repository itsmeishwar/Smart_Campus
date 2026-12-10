import { useState } from 'react'
import { Plus, UserCheck, Users, Edit, Trash2, Search } from 'lucide-react'
import { mockStudents, mockCourses, mockTeachers, mockSections, mockCourseAssignments, mockEnrollments, mockPrograms, mockTerms, mockDepartments } from '../../api/mock/data'

export default function Enrollment() {
  const [activeTab, setActiveTab] = useState('teacher-assignment')
  const [search, setSearch] = useState('')
  const [selectedCourse, setSelectedCourse] = useState('')
  const [selectedSection, setSelectedSection] = useState('')
  const [selectedTeacher, setSelectedTeacher] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingAssignment, setEditingAssignment] = useState(null)

  const tabs = [
    { id: 'teacher-assignment', label: 'Teacher Assignment', icon: UserCheck },
    { id: 'student-enrollment', label: 'Student Enrollment', icon: Users },
  ]

  // Teacher Assignment Data
  const teacherAssignments = mockCourseAssignments.map(ca => {
    const course = mockCourses.find(c => c.id === ca.courseId)
    const teacher = mockTeachers.find(t => t.id === ca.teacherId)
    const section = mockSections.find(s => s.id === ca.sectionId)
    const term = section ? mockTerms.find(t => t.id === section.termId) : null
    const program = term ? mockPrograms.find(p => p.id === term.programId) : null
    return {
      ...ca,
      courseName: course?.name || 'Unknown',
      courseCode: course?.code || '',
      teacherName: teacher?.name || 'Unknown',
      sectionName: section?.name || 'Unknown',
      programName: program?.name || 'Unknown',
      termName: term?.name || 'Unknown',
    }
  })

  // Student Enrollment Data
  const studentEnrollments = mockEnrollments.map(e => {
    const student = mockStudents.find(s => s.id === e.studentId)
    const course = mockCourses.find(c => c.id === e.courseId)
    const section = mockSections.find(s => s.id === e.sectionId)
    return {
      ...e,
      studentName: student?.name || 'Unknown',
      studentAdmNo: student?.admNo || '',
      courseName: course?.name || 'Unknown',
      courseCode: course?.code || '',
      sectionName: section?.name || 'Unknown',
    }
  })

  const filteredTeacherAssignments = teacherAssignments.filter(a =>
    a.courseName.toLowerCase().includes(search.toLowerCase()) ||
    a.teacherName.toLowerCase().includes(search.toLowerCase()) ||
    a.courseCode.toLowerCase().includes(search.toLowerCase())
  )

  const filteredStudentEnrollments = studentEnrollments.filter(e =>
    e.studentName.toLowerCase().includes(search.toLowerCase()) ||
    e.studentAdmNo.toLowerCase().includes(search.toLowerCase()) ||
    e.courseName.toLowerCase().includes(search.toLowerCase())
  )

  const handleAddTeacherAssignment = () => {
    setEditingAssignment(null)
    setSelectedCourse('')
    setSelectedSection('')
    setSelectedTeacher('')
    setModalOpen(true)
  }

  const handleEditTeacherAssignment = (assignment) => {
    setEditingAssignment(assignment)
    setSelectedCourse(assignment.courseId)
    setSelectedSection(assignment.sectionId)
    setSelectedTeacher(assignment.teacherId)
    setModalOpen(true)
  }

  const getSectionsForCourse = (courseId) => {
    const course = mockCourses.find(c => c.id === courseId)
    if (!course) return []
    return mockSections.filter(s => s.termId === course.termId)
  }

  const getTeachersForDepartment = (courseId) => {
    const course = mockCourses.find(c => c.id === courseId)
    if (!course) return []
    const term = mockTerms.find(t => t.id === course.termId)
    const program = term ? mockPrograms.find(p => p.id === term.programId) : null
    const department = program ? mockDepartments.find(d => d.id === program.departmentId) : null // wait, mockDepartments not imported
    return mockTeachers.filter(t => t.active)
  }

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Enrollment Management</h1>
          <p className="sc-page-subtitle">Assign teachers to courses and enroll students in sections</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition
              ${activeTab === tab.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="sc-filter-section mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="px-4 py-2 text-sm border rounded-lg bg-white min-w-[200px]"
            >
              <option value="">All Courses</option>
              {mockCourses.map(c => (
                <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
              ))}
            </select>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="px-4 py-2 text-sm border rounded-lg bg-white min-w-[150px]"
            >
              <option value="">All Sections</option>
              {mockSections.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <button
              onClick={activeTab === 'teacher-assignment' ? handleAddTeacherAssignment : () => {}}
              className="sc-btn sc-btn-primary sc-btn-sm"
            >
              <Plus size={16} /> {activeTab === 'teacher-assignment' ? 'Assign Teacher' : 'Enroll Students'}
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'teacher-assignment' && (
        <div className="sc-table-wrap">
          <table className="sc-table">
            <thead>
              <tr>
                <th>COURSE</th>
                <th>SECTION</th>
                <th>PROGRAM / TERM</th>
                <th>ASSIGNED TEACHER</th>
                <th>DEPARTMENT</th>
                <th>ASSIGNED DATE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeacherAssignments.map((a) => (
                <tr key={a.id}>
                  <td>
                    <div>
                      <p className="font-semibold text-slate-900">{a.courseName}</p>
                      <p className="text-xs text-slate-500 font-mono text-blue-600">{a.courseCode}</p>
                    </div>
                  </td>
                  <td className="font-medium text-slate-700">{a.sectionName}</td>
                  <td>
                    <p className="text-sm text-slate-700">{a.programName}</p>
                    <p className="text-xs text-slate-500">{a.termName}</p>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 font-medium text-sm">
                        {a.teacherName?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{a.teacherName}</p>
                        <p className="text-xs text-slate-500">{mockTeachers.find(t => t.id === a.teacherId)?.designation}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-slate-600">{mockTeachers.find(t => t.id === a.teacherId)?.department}</td>
                  <td className="text-sm text-slate-600">{a.assignedAt}</td>
                  <td>
                    <div className="sc-actions">
                      <button onClick={() => handleEditTeacherAssignment(a)} className="bg-blue-50 text-blue-600 hover:bg-blue-100"><Edit size={14} /></button>
                      <button className="bg-red-50 text-red-600 hover:bg-red-100"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTeacherAssignments.length === 0 && (
            <div className="p-8 text-center text-slate-500">No teacher assignments found</div>
          )}
        </div>
      )}

      {activeTab === 'student-enrollment' && (
        <div className="sc-table-wrap">
          <table className="sc-table">
            <thead>
              <tr>
                <th>STUDENT</th>
                <th>ADM NO</th>
                <th>PROGRAM / SECTION</th>
                <th>COURSE</th>
                <th>ENROLLED DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudentEnrollments.map((e) => (
                <tr key={e.id}>
                  <td>
                    <div>
                      <p className="font-semibold text-slate-900">{e.studentName}</p>
                    </div>
                  </td>
                  <td className="font-mono text-xs text-blue-600 font-semibold">{e.studentAdmNo}</td>
                  <td>
                    <p className="text-sm text-slate-700">{mockStudents.find(s => s.id === e.studentId)?.program}</p>
                    <p className="text-xs text-slate-500">Section {e.sectionName}</p>
                  </td>
                  <td>
                    <p className="font-medium text-slate-900">{e.courseName}</p>
                    <p className="text-xs text-slate-500 font-mono text-blue-600">{e.courseCode}</p>
                  </td>
                  <td className="text-sm text-slate-600">{e.enrolledAt}</td>
                  <td>
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                      e.status === 'ENROLLED' ? 'bg-green-100 text-green-700' :
                      e.status === 'DROPPED' ? 'bg-red-100 text-red-700' :
                      'bg-slate-100 text-slate-500'
                    }`}>
                      {e.status}
                    </span>
                  </td>
                  <td>
                    <div className="sc-actions">
                      <button className="bg-slate-100 text-slate-600 hover:bg-slate-200"><Edit size={14} /></button>
                      <button className="bg-red-50 text-red-600 hover:bg-red-100"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredStudentEnrollments.length === 0 && (
            <div className="p-8 text-center text-slate-500">No student enrollments found</div>
          )}
        </div>
      )}

      {/* Add/Edit Teacher Assignment Modal */}
      <div className={`fixed inset-0 z-50 flex items-center justify-center ${modalOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black/40" onClick={() => setModalOpen(false)} />
        <div className="relative bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-xl animate-slide-down">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-900">{editingAssignment ? 'Edit Teacher Assignment' : 'Assign Teacher to Course'}</h2>
            <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">×</button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Course *</label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
                required
              >
                <option value="">Select Course</option>
                {mockCourses.map(c => (
                  <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Section *</label>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
                required
              >
                <option value="">Select Section</option>
                {getSectionsForCourse(selectedCourse).map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Teacher *</label>
              <select
                value={selectedTeacher}
                onChange={(e) => setSelectedTeacher(e.target.value)}
                className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
                required
              >
                <option value="">Select Teacher</option>
                {mockTeachers.filter(t => t.active).map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.department})</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => {
                // Save logic here
                setModalOpen(false)
              }}
              className="sc-btn sc-btn-primary w-full mt-4"
            >
              {editingAssignment ? 'Update Assignment' : 'Create Assignment'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
