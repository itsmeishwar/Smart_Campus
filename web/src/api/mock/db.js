const KEY = 'smartcampus_mock_db'
const seed = {
  users: [
    { username: 'admin', password: 'admin123', role: 'ADMIN', name: 'Admin User' },
    { username: 'teacher', password: 'teacher123', role: 'TEACHER', name: 'Teacher User' },
    { username: 'student', password: 'student123', role: 'STUDENT', name: 'Student User' },
  ],
  teachers: [
    { id: 1, name: 'Dr. Sharma', email: 'sharma@sc.edu', phone: '9800000001', department: 'Computer Science', active: true },
  ],
  courses: [
    { id: 1, name: 'Programming', code: 'CS101', active: true },
    { id: 2, name: 'Database', code: 'CS201', active: true },
  ],
  enrollments: { 1: Array.from({ length: 10 }, (_, i) => ({ id: i + 1, name: `Student ${i + 1}`, status: 'enrolled' })) },
  notices: [{ id: 1, title: 'Welcome', body: 'New semester' }],
  sessions: [],
  audit: [],
}
export function loadDb() {
  const raw = localStorage.getItem(KEY)
  if (!raw) { localStorage.setItem(KEY, JSON.stringify(seed)); return structuredClone(seed) }
  try {
    const db = JSON.parse(raw)
    db.users = [...seed.users, ...(db.users || []).filter((user) => !seed.users.some((seedUser) => seedUser.username === user.username))]
    localStorage.setItem(KEY, JSON.stringify(db))
    return db
  } catch { localStorage.setItem(KEY, JSON.stringify(seed)); return structuredClone(seed) }
}
export function saveDb(db) { localStorage.setItem(KEY, JSON.stringify(db)) }
export function resetDb() { localStorage.removeItem(KEY); return loadDb() }
