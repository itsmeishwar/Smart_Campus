const adminSidebar = [
  { section: 'OVERVIEW', items: [{ key: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', path: '/admin/dashboard' }] },
  { section: 'ACADEMIC', items: [
    { key: 'academic-structure', label: 'Academic Structure', icon: 'GraduationCap', path: '/admin/academic-structure' },
    { key: 'teachers', label: 'Teachers', icon: 'Users', path: '/admin/teachers' },
    { key: 'students', label: 'Students', icon: 'GraduationCap', path: '/admin/students' },
    { key: 'enrollment', label: 'Enrollment', icon: 'UserPlus', path: '/admin/enrollment' },
  ]},
  { section: 'ATTENDANCE', items: [
    { key: 'attendance-reports', label: 'Attendance Reports', icon: 'FileText', path: '/admin/attendance-reports' },
  ]},
  { section: 'LEARNING', items: [
    { key: 'library', label: 'Learning Library', icon: 'BookOpen', path: '/admin/library' },
    { key: 'skills-catalog', label: 'Skills Catalog', icon: 'BookOpen', path: '/admin/skills-catalog' },
  ]},
  { section: 'COMMUNICATION', items: [
    { key: 'notices', label: 'Notices', icon: 'FileText', path: '/admin/notices' },
  ]},
  { section: 'SYSTEM', items: [
    { key: 'institution-settings', label: 'Institution Settings', icon: 'Settings', path: '/admin/institution-settings' },
    { key: 'audit-log', label: 'Audit Log', icon: 'FileText', path: '/admin/audit-log' },
  ]},
]

const adminComingSoon = [
  { group: 'ACADEMIC', items: [
    { key: 'timetable', label: 'Timetable', description: 'Class and exam scheduling' },
    { key: 'subjects-marks', label: 'Subjects with Marks', description: 'Subject-wise marks management' },
    { key: 'exams', label: 'Exams', description: 'Exam creation and management' },
    { key: 'marks-entry', label: 'Marks Entry', description: 'Enter and manage student marks' },
    { key: 'results-report-cards', label: 'Results and Report Cards', description: 'Generate results and report cards' },
    { key: 'hall-tickets', label: 'Hall Tickets', description: 'Generate and manage hall tickets' },
    { key: 'lesson-planning', label: 'Lesson Planning', description: 'Teacher lesson planning tools' },
    { key: 'teacher-log-book', label: 'Teacher Log Book', description: 'Daily teacher activity logs' },
    { key: 'substitute-teachers', label: 'Substitute Teachers', description: 'Manage substitute teacher assignments' },
    { key: 'discipline-conduct', label: 'Discipline and Conduct', description: 'Student discipline tracking' },
    { key: 'student-activities', label: 'Student Activities', description: 'Extracurricular activity management' },
    { key: 'admissions', label: 'Admissions', description: 'Student admission process' },
    { key: 'id-cards', label: 'ID Cards', description: 'Generate student and staff ID cards' },
  ]},
  { group: 'LEARNING TOOLS', items: [
    { key: 'quiz-practice', label: 'Quiz and Practice', description: 'Interactive quizzes and practice tests' },
    { key: 'online-exam', label: 'Online Exam', description: 'Conduct online examinations' },
    { key: 'assignments', label: 'Assignments', description: 'Assignment creation and submission' },
  ]},
  { group: 'FINANCE', items: [
    { key: 'fee-structure', label: 'Fee Structure', description: 'Define fee structures and categories' },
    { key: 'fee-collection', label: 'Fee Collection', description: 'Collect and track fee payments' },
    { key: 'payroll-salary-slips', label: 'Payroll and Salary Slips', description: 'Staff payroll and salary management' },
    { key: 'daily-accounts', label: 'Daily Accounts', description: 'Daily financial transaction records' },
  ]},
  { group: 'OPERATIONS', items: [
    { key: 'assets', label: 'Assets', description: 'Institution asset management' },
    { key: 'stock-inventory', label: 'Stock and Inventory', description: 'Inventory and stock control' },
    { key: 'book-lending-library', label: 'Book Lending Library', description: 'Library book lending system' },
    { key: 'help-desk', label: 'Help Desk', description: 'Support ticket management' },
    { key: 'documents', label: 'Documents', description: 'Document management system' },
  ]},
  { group: 'COMMUNICATION', items: [
    { key: 'parent-teacher-meetings', label: 'Parent-Teacher Meetings', description: 'Schedule and manage PTMs' },
    { key: 'events-calendar', label: 'Events Calendar', description: 'Institution events and calendar' },
    { key: 'push-notifications', label: 'Push Notifications', description: 'Send push notifications to users' },
  ]},
  { group: 'PEOPLE AND TOOLS', items: [
    { key: 'parent-portal', label: 'Parent Portal', description: 'Parent access portal' },
    { key: 'clerk-portal', label: 'Clerk Portal', description: 'Clerk administration portal' },
    { key: 'supervisor-portal', label: 'Supervisor Portal', description: 'Supervisor management portal' },
    { key: 'pdf-excel-export', label: 'PDF and Excel Export', description: 'Export data to PDF and Excel' },
    { key: 'dark-mode-search', label: 'Dark Mode and Advanced Search', description: 'UI themes and global search' },
  ]},
]

const teacherSidebar = [
  { section: 'OVERVIEW', items: [{ key: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', path: '/teacher/dashboard' }] },
  { section: 'TEACHING', items: [
    { key: 'my-courses', label: 'My Courses', icon: 'BookOpen', path: '/teacher/my-courses' },
    { key: 'students', label: 'Students', icon: 'Users', path: '/teacher/students' },
  ]},
  { section: 'ATTENDANCE', items: [
    { key: 'start-attendance', label: 'Start Attendance', icon: 'LayoutDashboard', path: '/teacher/start-attendance' },
    { key: 'attendance-records', label: 'Attendance Records', icon: 'FileText', path: '/teacher/attendance-records' },
  ]},
  { section: 'LEARNING', items: [
    { key: 'library', label: 'Library', icon: 'BookOpen', path: '/teacher/library' },
  ]},
  { section: 'COMMUNICATION', items: [
    { key: 'notices', label: 'Notices', icon: 'FileText', path: '/teacher/notices' },
  ]},
]

const teacherComingSoon = [
  { group: 'ACADEMIC', items: [
    { key: 'mark-sheets', label: 'Mark Sheets', description: 'View and manage mark sheets' },
    { key: 'timetable', label: 'Timetable', description: 'Class timetable view' },
    { key: 'lesson-plans', label: 'Lesson Plans', description: 'Create and manage lesson plans' },
    { key: 'log-book', label: 'Log Book', description: 'Daily teaching log book' },
    { key: 'exam-results', label: 'Exam Results', description: 'View exam results' },
    { key: 'discipline-conduct', label: 'Discipline and Conduct', description: 'Student discipline records' },
    { key: 'substitute-cover', label: 'Substitute Cover', description: 'Substitute teaching assignments' },
  ]},
  { group: 'LEARNING TOOLS', items: [
    { key: 'quiz-assignments', label: 'Quiz and Assignments', description: 'Quizzes and assignment tools' },
  ]},
  { group: 'FINANCE', items: [
    { key: 'my-salary-slip', label: 'My Salary Slip', description: 'View personal salary slips' },
  ]},
  { group: 'OPERATIONS', items: [
    { key: 'book-lending-view', label: 'Book Lending (view)', description: 'View library lending records' },
    { key: 'help-desk', label: 'Help Desk', description: 'Access support tickets' },
    { key: 'documents', label: 'Documents', description: 'View shared documents' },
  ]},
  { group: 'COMMUNICATION', items: [
    { key: 'meetings', label: 'Meetings', description: 'Schedule and view meetings' },
    { key: 'calendar', label: 'Calendar', description: 'Personal and institutional calendar' },
  ]},
]

const studentSidebar = [
  { section: 'OVERVIEW', items: [{ key: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', path: '/student/dashboard' }] },
  { section: 'LEARNING', items: [
    { key: 'my-courses', label: 'My Courses', icon: 'BookOpen', path: '/student/my-courses' },
    { key: 'library', label: 'Library', icon: 'BookOpen', path: '/student/library' },
    { key: 'roadmap', label: 'Roadmap', icon: 'MapPin', path: '/student/roadmap' },
  ]},
  { section: 'ATTENDANCE', items: [
    { key: 'attendance', label: 'Attendance', icon: 'FileText', path: '/student/attendance' },
  ]},
  { section: 'COMMUNICATION', items: [
    { key: 'notices', label: 'Notices', icon: 'FileText', path: '/student/notices' },
  ]},
  { section: 'ACCOUNT', items: [
    { key: 'profile', label: 'Profile', icon: 'User', path: '/student/profile' },
  ]},
]

const studentComingSoon = [
  { group: 'ACADEMIC', items: [
    { key: 'timetable', label: 'Timetable', description: 'Class and exam timetable' },
    { key: 'exam-results', label: 'Exam Results', description: 'View exam results' },
    { key: 'hall-tickets', label: 'Hall Tickets', description: 'Download hall tickets' },
  ]},
  { group: 'LEARNING TOOLS', items: [
    { key: 'quiz-practice', label: 'Quiz and Practice', description: 'Practice quizzes and tests' },
    { key: 'online-exam', label: 'Online Exam', description: 'Take online examinations' },
    { key: 'assignments', label: 'Assignments', description: 'View and submit assignments' },
    { key: 'progress-analytics', label: 'Progress Analytics', description: 'Track learning progress' },
  ]},
  { group: 'FINANCE', items: [
    { key: 'fee-balance', label: 'Fee Balance', description: 'View outstanding fee balance' },
  ]},
  { group: 'OPERATIONS', items: [
    { key: 'book-lending-fines', label: 'Book Lending and Fines', description: 'Library loans and fines' },
    { key: 'help-desk', label: 'Help Desk', description: 'Submit support requests' },
    { key: 'documents', label: 'Documents', description: 'Access shared documents' },
  ]},
  { group: 'COMMUNICATION', items: [
    { key: 'events-calendar', label: 'Events Calendar', description: 'Institution events calendar' },
  ]},
]

export {
  adminSidebar,
  adminComingSoon,
  teacherSidebar,
  teacherComingSoon,
  studentSidebar,
  studentComingSoon,
}

export const mockConfig = {
  user: { id: 1, name: 'Admin User', role: 'ADMIN' },
  institution: { name: 'Smart Campus Institute', type: 'College', themeColor: '#2563eb' },
  labels: { department: 'Department', program: 'Program', term: 'Semester', section: 'Section', course: 'Course' },
  features: { attendance: true, library: true, notices: true, roadmap: true, quiz: false, exam: false, assignments: false, results: false, timetable: false, fees: false },
  sidebar: adminSidebar,
  comingSoon: adminComingSoon,
}

export const mockTeachers = [
  { id: 1, name: 'Dr. Sharma', email: 'sharma@sc.edu', phone: '9800000001', department: 'Computer Science', active: true },
  { id: 2, name: 'Prof. Thapa', email: 'thapa@sc.edu', phone: '9800000002', department: 'Mathematics', active: true },
  { id: 3, name: 'Ms. Rai', email: 'rai@sc.edu', phone: '9800000003', department: 'English', active: false },
]

export const mockStudents = [
  { id: 1, name: 'Aarav Shrestha', rollNo: 'BCA001', program: 'BCA', section: 'A', attendance: 82 },
  { id: 2, name: 'Sita Karki', rollNo: 'BCA002', program: 'BCA', section: 'A', attendance: 65 },
  { id: 3, name: 'Bikash Gurung', rollNo: 'BCA003', program: 'BCA', section: 'B', attendance: 90 },
]

export const mockDashboard = {
  totalStudents: 30,
  totalTeachers: 3,
  activeCourses: 4,
  todayAttendance: 78,
  trend: [
    { day: 'Mon', value: 72 }, { day: 'Tue', value: 75 }, { day: 'Wed', value: 80 },
    { day: 'Thu', value: 76 }, { day: 'Fri', value: 78 }, { day: 'Sat', value: 70 }, { day: 'Sun', value: 68 },
  ],
  lowAttendance: mockStudents.filter((s) => s.attendance < 75),
  recentNotices: [
    { id: 1, title: 'Welcome to new semester', body: 'Classes start Monday.' },
    { id: 2, title: 'Library hours updated', body: 'Open 8am-6pm.' },
  ],
}
