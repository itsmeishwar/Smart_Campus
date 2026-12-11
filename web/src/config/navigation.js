// Role-based navigation. Only routes backed by the API/MySQL are listed here.

export const adminSidebar = [
  { section: 'OVERVIEW', items: [
    { key: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', path: '/admin/dashboard' },
  ] },
  { section: 'ACADEMIC', items: [
    { key: 'academic-structure', label: 'Academic Structure', icon: 'Library', path: '/admin/academic-structure' },
    { key: 'teachers', label: 'Teachers', icon: 'Users', path: '/admin/teachers' },
    { key: 'students', label: 'Students', icon: 'UserCheck', path: '/admin/students' },
    { key: 'enrollment', label: 'Enrollment', icon: 'UserPlus', path: '/admin/enrollment' },
    { key: 'id-cards', label: 'ID Cards', icon: 'CreditCard', path: '/admin/id-cards' },
  ] },
  { section: 'ATTENDANCE', items: [
    { key: 'attendance-reports', label: 'Attendance Reports', icon: 'CalendarCheck', path: '/admin/attendance-reports' },
  ] },
  { section: 'LEARNING TOOLS', items: [
    { key: 'library', label: 'Learning Library', icon: 'BookOpen', path: '/admin/library' },
    { key: 'skills-catalog', label: 'Skills Catalog', icon: 'Sparkles', path: '/admin/skills-catalog' },
  ] },
  { section: 'COMMUNICATION', items: [
    { key: 'notices', label: 'Notices', icon: 'Megaphone', path: '/admin/notices' },
  ] },
  { section: 'SYSTEM', items: [
    { key: 'institution-settings', label: 'Institution Settings', icon: 'Settings', path: '/admin/institution-settings' },
    { key: 'audit-log', label: 'Audit Log', icon: 'ScrollText', path: '/admin/audit-log' },
  ] },
]

export const teacherSidebar = [
  { section: 'OVERVIEW', items: [
    { key: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', path: '/teacher/dashboard' },
  ] },
  { section: 'TEACHING', items: [
    { key: 'my-courses', label: 'My Courses', icon: 'BookOpen', path: '/teacher/my-courses' },
    { key: 'students', label: 'Students', icon: 'Users', path: '/teacher/students' },
  ] },
  { section: 'ATTENDANCE', items: [
    { key: 'start-attendance', label: 'Start Attendance', icon: 'LayoutDashboard', path: '/teacher/start-attendance' },
    { key: 'attendance-records', label: 'Attendance Records', icon: 'FileText', path: '/teacher/attendance-records' },
  ] },
  { section: 'LEARNING TOOLS', items: [
    { key: 'library', label: 'Library', icon: 'BookOpen', path: '/teacher/library' },
  ] },
  { section: 'COMMUNICATION', items: [
    { key: 'notices', label: 'Notices', icon: 'FileText', path: '/teacher/notices' },
  ] },
]

export const studentSidebar = [
  { section: 'OVERVIEW', items: [
    { key: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', path: '/student/dashboard' },
  ] },
  { section: 'LEARNING', items: [
    { key: 'my-courses', label: 'My Courses', icon: 'BookOpen', path: '/student/my-courses' },
    { key: 'library', label: 'Library', icon: 'BookOpen', path: '/student/library' },
    { key: 'roadmap', label: 'Roadmap', icon: 'MapPin', path: '/student/roadmap' },
  ] },
  { section: 'ATTENDANCE', items: [
    { key: 'attendance', label: 'Attendance', icon: 'FileText', path: '/student/attendance' },
  ] },
  { section: 'COMMUNICATION', items: [
    { key: 'notices', label: 'Notices', icon: 'FileText', path: '/student/notices' },
  ] },
  { section: 'ACCOUNT', items: [
    { key: 'profile', label: 'Profile', icon: 'User', path: '/student/profile' },
  ] },
]

export function navigationForRole(role) {
  if (role === 'TEACHER') return teacherSidebar
  if (role === 'STUDENT') return studentSidebar
  return adminSidebar
}
