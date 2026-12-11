import {
  mockAuditLog,
  mockAttendanceRecords,
  mockAttendanceSessions,
  mockCareerPathSkills,
  mockCareerPaths,
  mockCourseAssignments,
  mockCourses,
  mockDepartments,
  mockEnrollments,
  mockNotices,
  mockPrograms,
  mockResources,
  mockSections,
  mockSkillPrerequisites,
  mockSkills,
  mockStudents,
  mockTeachers,
  mockTerms,
  mockDashboard,
  mockConfig,
} from './data'
import { mockIdCards } from './modules'

const STORAGE_KEY = 'smartcampus_offline_db'
const clone = value => value == null ? value : JSON.parse(JSON.stringify(value))

const seed = {
  departments: mockDepartments,
  programs: mockPrograms,
  terms: mockTerms,
  sections: mockSections,
  courses: mockCourses,
  teachers: mockTeachers,
  students: mockStudents,
  dashboard: mockDashboard,
  enrollments: mockEnrollments,
  courseAssignments: mockCourseAssignments,
  attendanceSessions: mockAttendanceSessions,
  attendanceRecords: mockAttendanceRecords,
  resources: mockResources,
  notices: mockNotices,
  skills: mockSkills,
  prerequisites: mockSkillPrerequisites,
  careerPaths: mockCareerPaths,
  careerPathSkills: mockCareerPathSkills,
  auditLog: mockAuditLog,
  idCards: mockIdCards,
  bookmarks: [],
  institution: mockConfig.institution,
  features: mockConfig.features,
  roadmap: null,
}

function readDatabase() {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored) return JSON.parse(stored)
  const initial = clone(seed)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial))
  return initial
}

function writeDatabase(database) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(database))
}

function changeDatabase(change) {
  const database = readDatabase()
  const result = change(database)
  writeDatabase(database)
  return clone(result)
}

const nextId = rows => rows.reduce((max, row) => Math.max(max, Number(row.id) || 0), 0) + 1
const currentRole = () => localStorage.getItem('mock_role') || 'ADMIN'
const currentStudent = database => database.students.find(student => student.id === 1) || database.students[0]
const currentTeacher = database => database.teachers.find(teacher => teacher.id === 1) || database.teachers[0]
const courseById = (database, id) => database.courses.find(course => course.id === Number(id))
const studentById = (database, id) => database.students.find(student => student.id === Number(id))
const pathById = (database, id) => database.careerPaths.find(path => path.id === Number(id))

function attendanceSummary(database, studentId) {
  const enrollments = database.enrollments.filter(item => item.studentId === Number(studentId))
  const courses = enrollments.map(enrollment => {
    const course = courseById(database, enrollment.courseId)
    if (!course) return null
    const sessions = database.attendanceSessions.filter(session => session.courseId === course.id)
    const records = database.attendanceRecords.filter(record =>
      record.studentId === Number(studentId) && sessions.some(session => session.id === record.sessionId))
    const present = records.filter(record => record.status === 'PRESENT' || record.status === 'LATE').length
    return {
      courseId: course.id,
      name: course.name,
      code: course.code,
      total: sessions.length,
      present,
      percent: sessions.length ? Math.round((present / sessions.length) * 100) : 0,
    }
  }).filter(Boolean)
  const total = courses.reduce((sum, course) => sum + course.total, 0)
  const present = courses.reduce((sum, course) => sum + course.present, 0)
  return { overall: total ? Math.round((present / total) * 100) : 0, courses }
}

function courseListForCurrentUser(database) {
  const role = currentRole()
  let courseIds
  if (role === 'TEACHER') {
    const teacher = currentTeacher(database)
    courseIds = database.courseAssignments.filter(item => item.teacherId === teacher?.id).map(item => item.courseId)
  } else if (role === 'STUDENT') {
    const student = currentStudent(database)
    courseIds = database.enrollments.filter(item => item.studentId === student?.id).map(item => item.courseId)
  } else {
    courseIds = database.courses.map(course => course.id)
  }
  return [...new Set(courseIds)].map(id => {
    const course = courseById(database, id)
    if (!course) return null
    const assignment = database.courseAssignments.find(item => item.courseId === id)
    const teacher = database.teachers.find(item => item.id === assignment?.teacherId)
    const section = database.sections.find(item => item.id === assignment?.sectionId)
    const program = database.programs.find(item => item.id === section?.programId)
    const enrolled = database.enrollments.filter(item => item.courseId === id)
    return {
      ...course,
      teacher: teacher?.name || 'Faculty',
      section: section?.name || 'Section A',
      sectionId: section?.id,
      class: [program?.code, section?.name].filter(Boolean).join(' • '),
      students: enrolled.length,
      attendance: 85,
    }
  }).filter(Boolean)
}

function sessionWithStats(database, session) {
  const course = courseById(database, session.courseId)
  const records = database.attendanceRecords.filter(record => record.sessionId === session.id)
  const present = records.filter(record => record.status === 'PRESENT').length
  const late = records.filter(record => record.status === 'LATE').length
  const absent = records.filter(record => record.status === 'ABSENT').length
  return {
    ...session,
    status: session.status === 'COMPLETED' ? 'ended' : session.status?.toLowerCase(),
    date: session.startTime?.slice(0, 10),
    period: course?.name || 'Class session',
    course: course?.name || '',
    present,
    late,
    absent,
    total: records.length,
    rate: records.length ? Math.round(((present + late) / records.length) * 100) : 0,
  }
}

function roadmapData(database) {
  const roadmap = database.roadmap
  const selectedPath = roadmap && pathById(database, roadmap.pathId)
  const stages = roadmap?.stages || []
  const completedStages = stages.filter(stage => stage.completed).length
  return {
    pathId: selectedPath?.id || null,
    path: selectedPath?.name || '',
    hoursPerWeek: roadmap?.hoursPerWeek || 5,
    totalWeeks: stages.reduce((sum, stage) => sum + (stage.estWeeks || 0), 0),
    completedStages,
    progress: stages.length ? Math.round((completedStages / stages.length) * 100) : 0,
    careerPaths: database.careerPaths,
    stages,
  }
}

function get(database, path, params = {}) {
  if (['/departments', '/programs', '/terms', '/sections', '/courses'].includes(path)) {
    return database[path.slice(1)]
  }
  if (path === '/me/courses') return courseListForCurrentUser(database)
  if (path === '/dashboard/stats') {
    const dashboard = clone(database.dashboard)
    dashboard.attendanceByCourse = database.courses.slice(0, 5).map(course => ({
      course: course.code,
      present: 85,
      absent: 15,
    }))
    dashboard.recentActivity = [
      { id: 1, type: 'student', action: 'Student enrolled', entity: 'BCA program', time: 'Today' },
      { id: 2, type: 'notice', action: 'Campus notice published', entity: 'Final Examination Schedule', time: 'Yesterday' },
    ]
    dashboard.libraryResources = database.resources.length
    dashboard.pendingApprovals = 2
    return dashboard
  }
  if (path === '/dashboard/audit') return database.auditLog
  if (path === '/course-assignments') return database.courseAssignments
  if (path === '/enrollments') {
    return params.courseId ? database.enrollments.filter(item => item.courseId === Number(params.courseId)) : database.enrollments
  }
  if (path === '/id-cards') return database.idCards
  if (path === '/id-cards/me') {
    const student = currentStudent(database)
    return database.idCards.find(card => card.studentId === student?.admNo) || database.idCards[0] || null
  }
  if (path === '/id-cards/verify') {
    const token = String(params.data || '')
    const student = database.students.find(item => token.includes(item.admNo) || token === String(item.id)) || database.students[0]
    return {
      valid: Boolean(student),
      issuer: { name: database.institution.name, academicYear: '2026/27' },
      student: student ? {
        name: student.name,
        idNo: student.admNo,
        status: student.status === 'INACTIVE' ? 'Inactive' : 'Active',
        rollNo: student.rollNo,
        section: student.section,
        program: student.program,
        blood: 'O+',
        validUntil: '31 Dec 2027',
      } : null,
    }
  }
  if (path === '/notices') return database.notices
  if (path === '/resources') {
    const resources = params.courseId
      ? database.resources.filter(item => item.courseId === Number(params.courseId))
      : database.resources
    return resources.map(resource => ({
      ...resource,
      course: courseById(database, resource.courseId)?.name || 'Course',
      teacher: database.teachers.find(teacher => teacher.id === resource.uploadedBy)?.name || 'Faculty',
      size: '—',
      uploaded: resource.createdAt,
    }))
  }
  if (path === '/bookmarks') return database.bookmarks.map(id => ({ id }))
  if (path === '/students' || path === '/me/students') return database.students
  if (path === '/students/me') {
    const student = currentStudent(database)
    return student ? {
      ...student,
      active: student.status !== 'INACTIVE',
      section: student.section || 'A',
      blood: 'O+',
    } : null
  }
  if (path === '/roadmap/me') return roadmapData(database)
  if (path === '/roadmap/skills') return database.skills
  if (path === '/roadmap/career-paths') return database.careerPaths
  if (path === '/roadmap/prerequisites') return database.prerequisites
  if (path === '/institution') return database.institution
  if (path === '/features') return database.features
  if (path === '/settings') return {}

  let match = path.match(/^\/courses\/(\d+)\/students$/)
  if (match) {
    const enrolledIds = database.enrollments.filter(item => item.courseId === Number(match[1])).map(item => item.studentId)
    return database.students.filter(student => enrolledIds.includes(student.id))
  }
  match = path.match(/^\/students\/(\d+)\/attendance-summary$/)
  if (match) return attendanceSummary(database, match[1])
  match = path.match(/^\/students\/(\d+)\/id-card$/)
  if (match) return database.idCards.find(card => card.studentId === studentById(database, match[1])?.admNo) || null
  match = path.match(/^\/students\/(\d+)$/)
  if (match) return studentById(database, match[1]) || null
  match = path.match(/^\/attendance\/sessions\/(\d+)\/qr$/)
  if (match) return { qr: `smart-campus-session-${match[1]}` }
  match = path.match(/^\/attendance\/sessions\/(\d+)\/records$/)
  if (match) {
    return database.attendanceRecords.filter(record => record.sessionId === Number(match[1])).map(record => ({
      ...record,
      name: studentById(database, record.studentId)?.name || 'Student',
    }))
  }
  match = path.match(/^\/attendance\/sessions\/(\d+)$/)
  if (match) {
    const session = database.attendanceSessions.find(item => item.id === Number(match[1]))
    return session ? sessionWithStats(database, session) : null
  }
  if (path === '/attendance/sessions') return database.attendanceSessions.map(session => sessionWithStats(database, session))
  if (path === '/attendance/me/records') {
    const student = currentStudent(database)
    return database.attendanceRecords.filter(record => record.studentId === student?.id).map(record => {
      const session = database.attendanceSessions.find(item => item.id === record.sessionId)
      const course = courseById(database, session?.courseId)
      return { ...record, course: course?.name || 'Course', date: session?.startTime?.slice(0, 10) || '' }
    })
  }
  match = path.match(/^\/roadmap\/skills\/(\d+)$/)
  if (match) return database.skills.find(skill => skill.id === Number(match[1])) || null
  throw new Error(`Offline data is not configured for GET ${path}`)
}

function add(database, path, payload = {}) {
  const tableNames = {
    '/departments': 'departments',
    '/programs': 'programs',
    '/terms': 'terms',
    '/sections': 'sections',
    '/courses': 'courses',
    '/notices': 'notices',
    '/resources': 'resources',
    '/students': 'students',
    '/course-assignments': 'courseAssignments',
    '/roadmap/skills': 'skills',
  }
  const table = tableNames[path]
  if (table) {
    const item = { id: nextId(database[table]), ...payload }
    database[table].push(item)
    return item
  }
  if (path === '/enrollments') {
    const item = { id: nextId(database.enrollments), status: 'ENROLLED', ...payload }
    database.enrollments.push(item)
    return item
  }
  if (path === '/attendance/sessions') {
    const item = { id: nextId(database.attendanceSessions), status: 'ACTIVE', startTime: new Date().toISOString(), ...payload }
    database.attendanceSessions.push(item)
    return item
  }
  if (path === '/attendance/check-in') {
    const item = { id: nextId(database.attendanceRecords), status: 'PRESENT', markedAt: new Date().toISOString(), ...payload }
    database.attendanceRecords.push(item)
    return item
  }
  let match = path.match(/^\/resources\/(\d+)\/bookmark$/)
  if (match) {
    const id = Number(match[1])
    database.bookmarks = database.bookmarks.includes(id)
      ? database.bookmarks.filter(bookmark => bookmark !== id)
      : [...database.bookmarks, id]
    return { id }
  }
  if (path === '/bookmarks') {
    const id = Number(payload.resource_id)
    if (!database.bookmarks.includes(id)) database.bookmarks.push(id)
    return { id }
  }
  match = path.match(/^\/attendance\/sessions\/(\d+)\/end$/)
  if (match) {
    const session = database.attendanceSessions.find(item => item.id === Number(match[1]))
    if (!session) return null
    session.status = 'ended'
    session.endTime = new Date().toISOString()
    return session
  }
  if (path === '/roadmap/generate') {
    const selectedPath = pathById(database, payload.pathId)
    const pathSkills = database.careerPathSkills.filter(item => item.pathId === Number(payload.pathId))
    const stages = pathSkills.map((item, index) => {
      const skill = database.skills.find(entry => entry.id === item.skillId)
      return {
        id: index + 1,
        skill: skill?.name || 'Skill',
        order: index + 1,
        estWeeks: Math.max(1, Math.ceil((item.estHours || 20) / Math.max(1, Number(payload.hoursPerWeek) || 5))),
        completed: false,
      }
    })
    database.roadmap = { pathId: selectedPath?.id || Number(payload.pathId), hoursPerWeek: Number(payload.hoursPerWeek) || 5, stages }
    return roadmapData(database)
  }
  if (path === '/roadmap/prerequisites') {
    const item = { skillId: Number(payload.skillId), prerequisiteSkillId: Number(payload.prerequisiteSkillId) }
    database.prerequisites.push(item)
    return item
  }
  throw new Error(`Offline data is not configured for POST ${path}`)
}

function update(database, path, payload = {}) {
  let match = path.match(/^\/(departments|programs|terms|sections|courses|notices|resources|students|course-assignments|roadmap\/skills)\/(\d+)$/)
  if (match) {
    const table = match[1].replace('roadmap/', '')
    const row = database[table].find(item => item.id === Number(match[2]))
    if (!row) return null
    Object.assign(row, payload)
    return row
  }
  match = path.match(/^\/students\/(\d+)\/toggle$/)
  if (match) {
    const student = studentById(database, match[1])
    if (!student) return null
    student.status = student.status === 'INACTIVE' ? 'ACTIVE' : 'INACTIVE'
    return student
  }
  if (path === '/students/me/profile') {
    const student = currentStudent(database)
    if (!student) return null
    Object.assign(student, payload, { name: payload.name || student.name })
    return student
  }
  match = path.match(/^\/attendance\/records\/(\d+)$/)
  if (match) {
    const record = database.attendanceRecords.find(item => item.id === Number(match[1]))
    if (!record) return null
    Object.assign(record, payload)
    return record
  }
  match = path.match(/^\/attendance\/sessions\/(\d+)\/end$/)
  if (match) {
    const session = database.attendanceSessions.find(item => item.id === Number(match[1]))
    if (!session) return null
    session.status = 'ended'
    session.endTime = new Date().toISOString()
    return session
  }
  match = path.match(/^\/roadmap\/stages\/(\d+)\/complete$/)
  if (match) {
    const stage = database.roadmap?.stages.find(item => item.id === Number(match[1]))
    if (!stage) return null
    stage.completed = true
    return stage
  }
  if (path === '/institution') {
    database.institution = { ...database.institution, ...payload }
    return database.institution
  }
  match = path.match(/^\/features\/([^/]+)$/)
  if (match) {
    database.features[match[1]] = Boolean(payload.enabled)
    return { key: match[1], enabled: database.features[match[1]] }
  }
  if (path === '/settings') return payload
  throw new Error(`Offline data is not configured for PUT ${path}`)
}

function remove(database, path, params = {}) {
  let match = path.match(/^\/(departments|programs|terms|sections|courses|notices|resources|students|course-assignments|roadmap\/skills)\/(\d+)$/)
  if (match) {
    const table = match[1].replace('roadmap/', '')
    database[table] = database[table].filter(item => item.id !== Number(match[2]))
    return { id: Number(match[2]) }
  }
  if (path === '/enrollments') {
    database.enrollments = database.enrollments.filter(item =>
      item.studentId !== Number(params.studentId) || item.courseId !== Number(params.courseId))
    return { studentId: Number(params.studentId), courseId: Number(params.courseId) }
  }
  if (path === '/roadmap/prerequisites') {
    database.prerequisites = database.prerequisites.filter(item =>
      item.skillId !== Number(params.skillId) || item.prerequisiteSkillId !== Number(params.prerequisiteSkillId))
    return { skillId: Number(params.skillId), prerequisiteSkillId: Number(params.prerequisiteSkillId) }
  }
  if (path.startsWith('/bookmarks/')) {
    const id = Number(path.split('/').pop())
    database.bookmarks = database.bookmarks.filter(bookmark => bookmark !== id)
    return { id }
  }
  throw new Error(`Offline data is not configured for DELETE ${path}`)
}

export function offlineRequest(method, path, options = {}) {
  const normalizedPath = path.split('?')[0]
  const params = options?.params || {}
  const payload = options?.data || {}
  const action = () => {
    if (method === 'GET') return get(readDatabase(), normalizedPath, params)
    if (method === 'POST') return changeDatabase(database => add(database, normalizedPath, payload))
    if (method === 'PUT' || method === 'PATCH') return changeDatabase(database => update(database, normalizedPath, payload))
    if (method === 'DELETE') return changeDatabase(database => remove(database, normalizedPath, params))
    throw new Error(`Offline data does not support ${method} ${normalizedPath}`)
  }
  const result = action()
  return Promise.resolve({ data: clone(result) })
}
