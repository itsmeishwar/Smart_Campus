import { delay } from '../client'
import { loadDb } from './db'
import { mockConfig, adminSidebar, adminComingSoon, teacherSidebar, teacherComingSoon, studentSidebar, studentComingSoon } from './data'

export async function login(username, password) {
  await delay()
  const db = loadDb()
  const u = db.users.find((x) => x.username === username && x.password === password)
  if (!u) throw new Error('Invalid credentials')
  const token = 'mock-jwt-' + u.role
  localStorage.setItem('mock_role', u.role)
  localStorage.setItem('mock_name', u.name)
  return { token, user: { id: 1, name: u.name, role: u.role } }
}
export async function me() { await delay(); return { id: 1, name: localStorage.getItem('mock_name') || 'User', role: localStorage.getItem('mock_role') || 'ADMIN' } }
export async function getConfig() {
  await delay()
  const role = localStorage.getItem('mock_role') || 'ADMIN'
  const name = localStorage.getItem('mock_name') || 'User'
  
  let sidebar = adminSidebar
  let comingSoon = adminComingSoon
  
  if (role === 'TEACHER') {
    sidebar = teacherSidebar
    comingSoon = teacherComingSoon
  } else if (role === 'STUDENT') {
    sidebar = studentSidebar
    comingSoon = studentComingSoon
  }
  
  return {
    user: { id: 1, name, role },
    institution: { name: 'Smart Campus Institute', type: 'College', themeColor: '#2563eb' },
    labels: { department: 'Department', program: 'Program', term: 'Semester', section: 'Section', course: 'Course' },
    features: { attendance: true, library: true, notices: true, roadmap: true, quiz: false, exam: false, assignments: false, results: false, timetable: false, fees: false },
    sidebar,
    comingSoon,
  }
}
export async function changePassword() { await delay(); return { success: true } }
