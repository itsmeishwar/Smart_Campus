const adminSidebar = [
  { section: 'OVERVIEW', items: [{ key: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', path: '/admin/dashboard' }] },
  { section: 'ACADEMIC', items: [
    { key: 'academic-structure', label: 'Academic Structure', icon: 'GraduationCap', path: '/admin/academic-structure' },
    { key: 'teachers', label: 'Teachers', icon: 'Users', path: '/admin/teachers' },
    { key: 'students', label: 'Students', icon: 'GraduationCap', path: '/admin/students' },
    { key: 'enrollment', label: 'Enrollment', icon: 'UserPlus', path: '/admin/enrollment' },
    { key: 'timetable', label: 'Time Tables', icon: 'Calendar', path: '/admin/timetable' },
    { key: 'exams', label: 'Exams', icon: 'FileText', path: '/admin/exams' },
    { key: 'results-report-cards', label: 'Results & Report Cards', icon: 'FileText', path: '/admin/results-report-cards' },
    { key: 'teacher-log-book', label: 'Teacher Log Book', icon: 'BookOpen', path: '/admin/teacher-log-book' },
    { key: 'student-activities', label: 'Student Activities', icon: 'Users', path: '/admin/student-activities' },
    { key: 'id-cards', label: 'ID Cards', icon: 'CreditCard', path: '/admin/id-cards' },
  ]},
  { section: 'ATTENDANCE', items: [
    { key: 'attendance-reports', label: 'Attendance Reports', icon: 'FileText', path: '/admin/attendance-reports' },
  ]},
  { section: 'LEARNING TOOLS', items: [
    { key: 'library', label: 'Learning Library', icon: 'BookOpen', path: '/admin/library' },
    { key: 'skills-catalog', label: 'Skills Catalog', icon: 'BookOpen', path: '/admin/skills-catalog' },
    { key: 'quiz-practice', label: 'Quiz & Practice', icon: 'HelpCircle', path: '/admin/quiz-practice' },
    { key: 'assignments', label: 'Assignments', icon: 'FileText', path: '/admin/assignments' },
  ]},
  { section: 'FINANCE', items: [
    { key: 'fee-structure', label: 'Fee Structure', icon: 'CreditCard', path: '/admin/fee-structure' },
    { key: 'payroll-salary-slips', label: 'Payroll & Salary Slips', icon: 'CreditCard', path: '/admin/payroll-salary-slips' },
    { key: 'financial-reports', label: 'Financial Reports', icon: 'BarChart', path: '/admin/financial-reports' },
  ]},
  { section: 'COMMUNICATION', items: [
    { key: 'notices', label: 'Notices', icon: 'FileText', path: '/admin/notices' },
    { key: 'parent-teacher-meetings', label: 'Parent-Teacher Meetings', icon: 'Users', path: '/admin/parent-teacher-meetings' },
  ]},
  { section: 'SYSTEM', items: [
    { key: 'institution-settings', label: 'Institution Settings', icon: 'Settings', path: '/admin/institution-settings' },
    { key: 'audit-log', label: 'Audit Log', icon: 'FileText', path: '/admin/audit-log' },
  ]},
]

const teacherSidebar = [
  { section: 'OVERVIEW', items: [{ key: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', path: '/teacher/dashboard' }] },
  { section: 'TEACHING', items: [
    { key: 'my-courses', label: 'My Courses', icon: 'BookOpen', path: '/teacher/my-courses' },
    { key: 'students', label: 'Students', icon: 'Users', path: '/teacher/students' },
    { key: 'timetable', label: 'Time Table', icon: 'Calendar', path: '/teacher/timetable' },
    { key: 'lesson-plans', label: 'Lesson Plans', icon: 'BookOpen', path: '/teacher/lesson-plans' },
    { key: 'log-book', label: 'Log Book', icon: 'BookOpen', path: '/teacher/log-book' },
    { key: 'exams', label: 'Exams', icon: 'FileText', path: '/teacher/exams' },
    { key: 'marks-entry', label: 'Marks Entry', icon: 'FileText', path: '/teacher/marks-entry' },
    { key: 'results', label: 'Exam Results', icon: 'FileText', path: '/teacher/results' },
  ]},
  { section: 'ATTENDANCE', items: [
    { key: 'start-attendance', label: 'Start Attendance', icon: 'LayoutDashboard', path: '/teacher/start-attendance' },
    { key: 'attendance-records', label: 'Attendance Records', icon: 'FileText', path: '/teacher/attendance-records' },
  ]},
  { section: 'LEARNING TOOLS', items: [
    { key: 'library', label: 'Library', icon: 'BookOpen', path: '/teacher/library' },
    { key: 'quiz-assignments', label: 'Quiz & Assignments', icon: 'HelpCircle', path: '/teacher/quiz-assignments' },
  ]},
  { section: 'FINANCE', items: [
    { key: 'my-salary-slip', label: 'My Salary Slip', icon: 'CreditCard', path: '/teacher/my-salary-slip' },
  ]},
  { section: 'COMMUNICATION', items: [
    { key: 'notices', label: 'Notices', icon: 'FileText', path: '/teacher/notices' },
    { key: 'parent-teacher-meetings', label: 'Parent-Teacher Meetings', icon: 'Users', path: '/teacher/parent-teacher-meetings' },
  ]},
]

const studentSidebar = [
  { section: 'OVERVIEW', items: [{ key: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', path: '/student/dashboard' }] },
  { section: 'LEARNING', items: [
    { key: 'my-courses', label: 'My Courses', icon: 'BookOpen', path: '/student/my-courses' },
    { key: 'library', label: 'Library', icon: 'BookOpen', path: '/student/library' },
    { key: 'roadmap', label: 'Roadmap', icon: 'MapPin', path: '/student/roadmap' },
    { key: 'timetable', label: 'Time Table', icon: 'Calendar', path: '/student/timetable' },
    { key: 'exams', label: 'Exams', icon: 'FileText', path: '/student/exams' },
    { key: 'results', label: 'Exam Results', icon: 'FileText', path: '/student/results' },
    { key: 'hall-tickets', label: 'Hall Tickets', icon: 'FileText', path: '/student/hall-tickets' },
    { key: 'assignments', label: 'Assignments', icon: 'FileText', path: '/student/assignments' },
    { key: 'quiz-practice', label: 'Quiz & Practice', icon: 'HelpCircle', path: '/student/quiz-practice' },
  ]},
  { section: 'ATTENDANCE', items: [
    { key: 'attendance', label: 'Attendance', icon: 'FileText', path: '/student/attendance' },
  ]},
  { section: 'FINANCE', items: [
    { key: 'fee-balance', label: 'Fee Balance', icon: 'CreditCard', path: '/student/fee-balance' },
  ]},
  { section: 'COMMUNICATION', items: [
    { key: 'notices', label: 'Notices', icon: 'FileText', path: '/student/notices' },
    { key: 'events-calendar', label: 'Events Calendar', icon: 'Calendar', path: '/student/events-calendar' },
  ]},
  { section: 'ACCOUNT', items: [
    { key: 'profile', label: 'Profile', icon: 'User', path: '/student/profile' },
  ]},
]

export {
  adminSidebar,
  teacherSidebar,
  studentSidebar,
}

export const mockDepartments = [
  { id: 1, name: 'Computer Science', code: 'CS', active: true, description: 'Department of Computer Science and Engineering' },
  { id: 2, name: 'Information Technology', code: 'IT', active: true, description: 'Department of Information Technology' },
  { id: 3, name: 'Software Engineering', code: 'SE', active: true, description: 'Department of Software Engineering' },
  { id: 4, name: 'Data Science', code: 'DS', active: true, description: 'Department of Data Science and Analytics' },
  { id: 5, name: 'Electronics & Communication', code: 'EC', active: false, description: 'Department of Electronics and Communication' },
]

export const mockPrograms = [
  { id: 1, departmentId: 1, name: 'Bachelor of Computer Applications', code: 'BCA', durationTerms: 6, active: true },
  { id: 2, departmentId: 1, name: 'Bachelor of Science in Computer Science', code: 'BSc CS', durationTerms: 6, active: true },
  { id: 3, departmentId: 2, name: 'Bachelor of Information Technology', code: 'BIT', durationTerms: 6, active: true },
  { id: 4, departmentId: 3, name: 'Bachelor of Engineering in Software', code: 'BE Software', durationTerms: 8, active: true },
  { id: 5, departmentId: 4, name: 'Bachelor of Science in Data Science', code: 'BSc DS', durationTerms: 6, active: true },
  { id: 6, departmentId: 5, name: 'Bachelor of Engineering in Electronics', code: 'BE ECE', durationTerms: 8, active: false },
]

export const mockTerms = [
  { id: 1, programId: 1, name: 'Semester 1', orderNo: 1, active: true },
  { id: 2, programId: 1, name: 'Semester 2', orderNo: 2, active: true },
  { id: 3, programId: 1, name: 'Semester 3', orderNo: 3, active: true },
  { id: 4, programId: 1, name: 'Semester 4', orderNo: 4, active: true },
  { id: 5, programId: 1, name: 'Semester 5', orderNo: 5, active: true },
  { id: 6, programId: 1, name: 'Semester 6', orderNo: 6, active: true },
  { id: 7, programId: 2, name: 'Semester 1', orderNo: 1, active: true },
  { id: 8, programId: 2, name: 'Semester 2', orderNo: 2, active: true },
  { id: 9, programId: 3, name: 'Semester 1', orderNo: 1, active: true },
  { id: 10, programId: 3, name: 'Semester 2', orderNo: 2, active: true },
  { id: 11, programId: 4, name: 'Semester 1', orderNo: 1, active: true },
  { id: 12, programId: 4, name: 'Semester 2', orderNo: 2, active: true },
]

export const mockSections = [
  { id: 1, programId: 1, termId: 1, name: 'Section A', active: true },
  { id: 2, programId: 1, termId: 1, name: 'Section B', active: true },
  { id: 3, programId: 1, termId: 2, name: 'Section A', active: true },
  { id: 4, programId: 1, termId: 2, name: 'Section B', active: true },
  { id: 5, programId: 2, termId: 1, name: 'Section A', active: true },
  { id: 6, programId: 3, termId: 1, name: 'Section A', active: true },
  { id: 7, programId: 4, termId: 1, name: 'Section A', active: true },
  { id: 8, programId: 5, termId: 1, name: 'Section A', active: true },
]

export const mockCourses = [
  { id: 1, termId: 1, code: 'CS101', name: 'Programming Fundamentals', creditHours: 3, syllabusFile: null, active: true },
  { id: 2, termId: 1, code: 'CS102', name: 'Computer Architecture', creditHours: 3, syllabusFile: null, active: true },
  { id: 3, termId: 1, code: 'CS103', name: 'Mathematics for Computing', creditHours: 4, syllabusFile: null, active: true },
  { id: 4, termId: 1, code: 'CS104', name: 'Digital Logic Design', creditHours: 3, syllabusFile: null, active: true },
  { id: 5, termId: 2, code: 'CS201', name: 'Data Structures & Algorithms', creditHours: 4, syllabusFile: null, active: true },
  { id: 6, termId: 2, code: 'CS202', name: 'Database Management Systems', creditHours: 3, syllabusFile: null, active: true },
  { id: 7, termId: 2, code: 'CS203', name: 'Operating Systems', creditHours: 3, syllabusFile: null, active: true },
  { id: 8, termId: 2, code: 'CS204', name: 'Computer Networks', creditHours: 3, syllabusFile: null, active: true },
  { id: 9, termId: 3, code: 'CS301', name: 'Software Engineering', creditHours: 3, syllabusFile: null, active: true },
  { id: 10, termId: 3, code: 'CS302', name: 'Web Technologies', creditHours: 3, syllabusFile: null, active: true },
  { id: 11, termId: 3, code: 'CS303', name: 'Artificial Intelligence', creditHours: 4, syllabusFile: null, active: true },
  { id: 12, termId: 4, code: 'CS401', name: 'Machine Learning', creditHours: 4, syllabusFile: null, active: true },
  { id: 13, termId: 4, code: 'CS402', name: 'Cloud Computing', creditHours: 3, syllabusFile: null, active: true },
  { id: 14, termId: 4, code: 'CS403', name: 'Cybersecurity', creditHours: 3, syllabusFile: null, active: true },
  { id: 15, termId: 5, code: 'CS501', name: 'Capstone Project', creditHours: 6, syllabusFile: null, active: true },
  { id: 16, termId: 5, code: 'CS502', name: 'Internship', creditHours: 6, syllabusFile: null, active: true },
]

export const mockTeachers = [
  { id: 1, name: 'Dr. Rajesh Sharma', email: 'rajesh.sharma@smartcampus.edu', phone: '+977-9841234567', department: 'Computer Science', active: true, designation: 'Head of Department', userId: 101 },
  { id: 2, name: 'Prof. Anjali Thapa', email: 'anjali.thapa@smartcampus.edu', phone: '+977-9851098765', department: 'Information Technology', active: true, designation: 'Senior Lecturer', userId: 102 },
  { id: 3, name: 'Mr. Binod Rai', email: 'binod.rai@smartcampus.edu', phone: '+977-9812345678', department: 'Software Engineering', active: false, designation: 'Assistant Professor', userId: 103 },
  { id: 4, name: 'Ms. Sunita Gurung', email: 'sunita.g@smartcampus.edu', phone: '+977-9801122334', department: 'Data Science', active: true, designation: 'Lecturer', userId: 104 },
  { id: 5, name: 'Dr. Prakash Adhikari', email: 'prakash.a@smartcampus.edu', phone: '+977-9845678901', department: 'Computer Science', active: true, designation: 'Associate Professor', userId: 105 },
  { id: 6, name: 'Ms. Priya Shrestha', email: 'priya.s@smartcampus.edu', phone: '+977-9856789012', department: 'Information Technology', active: true, designation: 'Assistant Professor', userId: 106 },
  { id: 7, name: 'Mr. Suman KC', email: 'suman.kc@smartcampus.edu', phone: '+977-9867890123', department: 'Software Engineering', active: true, designation: 'Lecturer', userId: 107 },
  { id: 8, name: 'Dr. Nisha Bhandari', email: 'nisha.b@smartcampus.edu', phone: '+977-9878901234', department: 'Data Science', active: true, designation: 'Senior Lecturer', userId: 108 },
]

export const mockStudents = [
  { id: 1, admNo: '2024-00000001', name: 'Aarav Shrestha', rollNo: 'Roll 1 ♂', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'NATIVE', class: 'Class 1 A (2024-2025)', status: 'ACTIVE', house: 'RED', allergies: '—', email: 'aarav.s@student.sc.edu', program: 'BCA', section: 'A', attendance: 85.5, phone: '+977-9811111111', parentPhone: '+977-9811111112', address: 'Kathmandu, Nepal', dob: '2006-03-15', gender: 'Male' },
  { id: 2, admNo: '2024-00000002', name: 'Sita Karki', rollNo: 'Roll 2 ♀', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'C1', class: 'Class 1 A (2024-2025)', status: 'ACTIVE', house: 'BLUE', allergies: '—', email: 'sita.k@student.sc.edu', program: 'BCA', section: 'A', attendance: 64.2, phone: '+977-9822222222', parentPhone: '+977-9822222223', address: 'Lalitpur, Nepal', dob: '2006-07-22', gender: 'Female' },
  { id: 3, admNo: '2024-00000003', name: 'Bikash Gurung', rollNo: 'Roll 3 ♂', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'NATIVE', class: 'Class 1 A (2024-2025)', status: 'ACTIVE', house: 'GREEN', allergies: '—', email: 'bikash.g@student.sc.edu', program: 'BCA', section: 'A', attendance: 92.0, phone: '+977-9833333333', parentPhone: '+977-9833333334', address: 'Bhaktapur, Nepal', dob: '2006-11-08', gender: 'Male' },
  { id: 4, admNo: '2024-00000004', name: 'Maya Poudel', rollNo: 'Roll 4 ♀', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'B2', class: 'Class 1 A (2024-2025)', status: 'ACTIVE', house: 'YELLOW', allergies: '—', email: 'maya.p@student.sc.edu', program: 'BCA', section: 'A', attendance: 78.8, phone: '+977-9844444444', parentPhone: '+977-9844444445', address: 'Kathmandu, Nepal', dob: '2006-01-30', gender: 'Female' },
  { id: 5, admNo: '2024-00000005', name: 'Rohan Chaudhary', rollNo: 'Roll 1 ♂', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'C1', class: 'Class 1 B (2024-2025)', status: 'ACTIVE', house: 'RED', allergies: '⚠️ Allergy', email: 'rohan.c@student.sc.edu', program: 'BCA', section: 'B', attendance: 45.5, phone: '+977-9855555555', parentPhone: '+977-9855555556', address: 'Pokhara, Nepal', dob: '2006-05-18', gender: 'Male' },
  { id: 6, admNo: '2024-00000006', name: 'Pooja Thapa', rollNo: 'Roll 2 ♀', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'B1', class: 'Class 1 B (2024-2025)', status: 'ACTIVE', house: 'BLUE', allergies: '—', email: 'pooja.t@student.sc.edu', program: 'BCA', section: 'B', attendance: 88.3, phone: '+977-9866666666', parentPhone: '+977-9866666667', address: 'Biratnagar, Nepal', dob: '2006-09-12', gender: 'Female' },
  { id: 7, admNo: '2024-00000007', name: 'Suman Karki', rollNo: 'Roll 3 ♂', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'NATIVE', class: 'Class 1 B (2024-2025)', status: 'ACTIVE', house: 'GREEN', allergies: '—', email: 'suman.k@student.sc.edu', program: 'BIT', section: 'A', attendance: 76.5, phone: '+977-9877777777', parentPhone: '+977-9877777778', address: 'Dharan, Nepal', dob: '2006-12-03', gender: 'Male' },
  { id: 8, admNo: '2024-00000008', name: 'Rita Shah', rollNo: 'Roll 4 ♀', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'C1', class: 'Class 1 B (2024-2025)', status: 'INACTIVE', house: 'YELLOW', allergies: '—', email: 'rita.s@student.sc.edu', program: 'BIT', section: 'A', attendance: 32.1, phone: '+977-9888888888', parentPhone: '+977-9888888889', address: 'Butwal, Nepal', dob: '2006-04-25', gender: 'Female' },
  { id: 9, admNo: '2024-00000009', name: 'Deepak Maharjan', rollNo: 'Roll 1 ♂', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'B2', class: 'Class 2 A (2024-2025)', status: 'ACTIVE', house: 'RED', allergies: '—', email: 'deepak.m@student.sc.edu', program: 'BE Software', section: 'A', attendance: 91.2, phone: '+977-9899999999', parentPhone: '+977-9899999990', address: 'Kathmandu, Nepal', dob: '2005-08-14', gender: 'Male' },
  { id: 10, admNo: '2024-00000010', name: 'Anjali Basnet', rollNo: 'Roll 2 ♀', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'NATIVE', class: 'Class 2 A (2024-2025)', status: 'ACTIVE', house: 'BLUE', allergies: '—', email: 'anjali.b@student.sc.edu', program: 'BE Software', section: 'A', attendance: 83.7, phone: '+977-9800000000', parentPhone: '+977-9800000001', address: 'Lalitpur, Nepal', dob: '2005-10-30', gender: 'Female' },
  { id: 11, admNo: '2024-00000011', name: 'Prakash Tamang', rollNo: 'Roll 3 ♂', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'C1', class: 'Class 2 A (2024-2025)', status: 'TRANSFERRED', house: 'GREEN', allergies: '—', email: 'prakash.t@student.sc.edu', program: 'BSc DS', section: 'A', attendance: 55.0, phone: '+977-9812345678', parentPhone: '+977-9812345679', address: 'Kavre, Nepal', dob: '2005-06-17', gender: 'Male' },
  { id: 12, admNo: '2024-00000012', name: 'Sunita Limbu', rollNo: 'Roll 4 ♀', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'B1', class: 'Class 2 A (2024-2025)', status: 'PASSED OUT', house: 'YELLOW', allergies: '—', email: 'sunita.l@student.sc.edu', program: 'BSc DS', section: 'A', attendance: 94.5, phone: '+977-9823456789', parentPhone: '+977-9823456790', address: 'Ilam, Nepal', dob: '2005-02-21', gender: 'Female' },
]

export const mockDashboard = {
  totalStudents: 1250,
  totalTeachers: 85,
  activeCourses: 42,
  todayAttendance: 91.5,
  trend: [
    { day: 'Mon', value: 92 }, { day: 'Tue', value: 88 }, { day: 'Wed', value: 94 },
    { day: 'Thu', value: 91 }, { day: 'Fri', value: 89 }, { day: 'Sat', value: 45 }, { day: 'Sun', value: 0 },
  ],
  lowAttendance: mockStudents.filter((s) => s.attendance < 75),
  recentNotices: [
    { id: 1, title: 'Final Examination Schedule', body: 'The final examination for Fall 2026 starts from Dec 15. Check the portal for details.', date: '2026-12-05' },
    { id: 2, title: 'Winter Vacation Announcement', body: 'The institute will remain closed from Dec 24 to Jan 2 for winter break.', date: '2026-12-06' },
    { id: 3, title: 'Guest Lecture: AI in Education', body: 'Join us for an insightful session by Dr. Smith on Dec 10 at the main hall.', date: '2026-12-07' },
  ],
}

export const mockEnrollments = [
  { id: 1, studentId: 1, courseId: 1, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 2, studentId: 1, courseId: 2, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 3, studentId: 1, courseId: 3, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 4, studentId: 1, courseId: 4, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 5, studentId: 2, courseId: 1, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 6, studentId: 2, courseId: 2, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 7, studentId: 2, courseId: 3, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 8, studentId: 2, courseId: 4, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 9, studentId: 3, courseId: 1, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 10, studentId: 3, courseId: 2, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 11, studentId: 3, courseId: 3, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 12, studentId: 3, courseId: 4, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 13, studentId: 4, courseId: 1, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 14, studentId: 4, courseId: 2, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 15, studentId: 4, courseId: 3, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 16, studentId: 4, courseId: 4, sectionId: 1, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 17, studentId: 5, courseId: 1, sectionId: 2, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 18, studentId: 5, courseId: 2, sectionId: 2, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 19, studentId: 5, courseId: 3, sectionId: 2, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 20, studentId: 5, courseId: 4, sectionId: 2, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 21, studentId: 6, courseId: 1, sectionId: 2, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 22, studentId: 6, courseId: 2, sectionId: 2, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 23, studentId: 6, courseId: 3, sectionId: 2, enrolledAt: '2024-08-01', status: 'ENROLLED' },
  { id: 24, studentId: 6, courseId: 4, sectionId: 2, enrolledAt: '2024-08-01', status: 'ENROLLED' },
]

export const mockCourseAssignments = [
  { id: 1, courseId: 1, teacherId: 1, sectionId: 1, assignedAt: '2024-08-01' },
  { id: 2, courseId: 2, teacherId: 1, sectionId: 1, assignedAt: '2024-08-01' },
  { id: 3, courseId: 3, teacherId: 5, sectionId: 1, assignedAt: '2024-08-01' },
  { id: 4, courseId: 4, teacherId: 5, sectionId: 1, assignedAt: '2024-08-01' },
  { id: 5, courseId: 1, teacherId: 2, sectionId: 2, assignedAt: '2024-08-01' },
  { id: 6, courseId: 2, teacherId: 2, sectionId: 2, assignedAt: '2024-08-01' },
  { id: 7, courseId: 3, teacherId: 6, sectionId: 2, assignedAt: '2024-08-01' },
  { id: 8, courseId: 4, teacherId: 6, sectionId: 2, assignedAt: '2024-08-01' },
  { id: 9, courseId: 5, teacherId: 1, sectionId: 3, assignedAt: '2024-01-15' },
  { id: 10, courseId: 6, teacherId: 5, sectionId: 3, assignedAt: '2024-01-15' },
  { id: 11, courseId: 7, teacherId: 7, sectionId: 3, assignedAt: '2024-01-15' },
  { id: 12, courseId: 8, teacherId: 4, sectionId: 3, assignedAt: '2024-01-15' },
]

export const mockAttendanceSessions = [
  { id: 1, courseId: 1, sectionId: 1, teacherId: 1, startTime: '2024-12-02T09:00:00', endTime: '2024-12-02T10:30:00', secretKey: 'abc123', status: 'COMPLETED', classLat: 27.7172, classLng: 85.3240, radiusM: 50 },
  { id: 2, courseId: 2, sectionId: 1, teacherId: 1, startTime: '2024-12-02T10:45:00', endTime: '2024-12-02T12:15:00', secretKey: 'def456', status: 'COMPLETED', classLat: 27.7172, classLng: 85.3240, radiusM: 50 },
  { id: 3, courseId: 1, sectionId: 1, teacherId: 1, startTime: '2024-12-03T09:00:00', endTime: '2024-12-03T10:30:00', secretKey: 'ghi789', status: 'COMPLETED', classLat: 27.7172, classLng: 85.3240, radiusM: 50 },
  { id: 4, courseId: 5, sectionId: 3, teacherId: 1, startTime: '2024-12-04T09:00:00', endTime: '2024-12-04T10:30:00', secretKey: 'jkl012', status: 'ACTIVE', classLat: 27.7172, classLng: 85.3240, radiusM: 50 },
]

export const mockAttendanceRecords = [
  { id: 1, sessionId: 1, studentId: 1, status: 'PRESENT', markedAt: '2024-12-02T09:05:00', lat: 27.7172, lng: 85.3240, deviceHash: 'dev1' },
  { id: 2, sessionId: 1, studentId: 2, status: 'PRESENT', markedAt: '2024-12-02T09:07:00', lat: 27.7173, lng: 85.3241, deviceHash: 'dev2' },
  { id: 3, sessionId: 1, studentId: 3, status: 'PRESENT', markedAt: '2024-12-02T09:03:00', lat: 27.7171, lng: 85.3239, deviceHash: 'dev3' },
  { id: 4, sessionId: 1, studentId: 4, status: 'ABSENT', markedAt: '2024-12-02T10:30:00', lat: null, lng: null, deviceHash: null },
  { id: 5, sessionId: 2, studentId: 1, status: 'PRESENT', markedAt: '2024-12-02T10:50:00', lat: 27.7172, lng: 85.3240, deviceHash: 'dev1' },
  { id: 6, sessionId: 2, studentId: 2, status: 'LATE', markedAt: '2024-12-02T11:05:00', lat: 27.7173, lng: 85.3241, deviceHash: 'dev2' },
  { id: 7, sessionId: 2, studentId: 3, status: 'PRESENT', markedAt: '2024-12-02T10:48:00', lat: 27.7171, lng: 85.3239, deviceHash: 'dev3' },
  { id: 8, sessionId: 2, studentId: 4, status: 'PRESENT', markedAt: '2024-12-02T10:52:00', lat: 27.7174, lng: 85.3242, deviceHash: 'dev4' },
  { id: 9, sessionId: 3, studentId: 1, status: 'PRESENT', markedAt: '2024-12-03T09:02:00', lat: 27.7172, lng: 85.3240, deviceHash: 'dev1' },
  { id: 10, sessionId: 3, studentId: 2, status: 'PRESENT', markedAt: '2024-12-03T09:04:00', lat: 27.7173, lng: 85.3241, deviceHash: 'dev2' },
  { id: 11, sessionId: 3, studentId: 3, status: 'ABSENT', markedAt: '2024-12-03T10:30:00', lat: null, lng: null, deviceHash: null },
  { id: 12, sessionId: 3, studentId: 4, status: 'PRESENT', markedAt: '2024-12-03T09:06:00', lat: 27.7174, lng: 85.3242, deviceHash: 'dev4' },
]

export const mockResources = [
  { id: 1, courseId: 1, unitNo: 1, title: 'Introduction to Programming', type: 'PDF', filePath: '/resources/cs101_unit1.pdf', link: null, visibility: 'ENROLLED', uploadedBy: 1, createdAt: '2024-08-15' },
  { id: 2, courseId: 1, unitNo: 2, title: 'Variables and Data Types', type: 'PDF', filePath: '/resources/cs101_unit2.pdf', link: null, visibility: 'ENROLLED', uploadedBy: 1, createdAt: '2024-08-20' },
  { id: 3, courseId: 1, unitNo: 3, title: 'Control Structures', type: 'VIDEO', filePath: null, link: 'https://youtube.com/watch?v=abc123', visibility: 'ENROLLED', uploadedBy: 1, createdAt: '2024-08-25' },
  { id: 4, courseId: 2, unitNo: 1, title: 'CPU Architecture', type: 'PDF', filePath: '/resources/cs102_unit1.pdf', link: null, visibility: 'ENROLLED', uploadedBy: 5, createdAt: '2024-08-15' },
  { id: 5, courseId: 2, unitNo: 2, title: 'Memory Hierarchy', type: 'PDF', filePath: '/resources/cs102_unit2.pdf', link: null, visibility: 'ENROLLED', uploadedBy: 5, createdAt: '2024-08-20' },
  { id: 6, courseId: 5, unitNo: 1, title: 'Arrays and Linked Lists', type: 'PDF', filePath: '/resources/cs201_unit1.pdf', link: null, visibility: 'ENROLLED', uploadedBy: 1, createdAt: '2024-01-20' },
  { id: 7, courseId: 5, unitNo: 2, title: 'Stacks and Queues', type: 'VIDEO', filePath: null, link: 'https://youtube.com/watch?v=def456', visibility: 'ENROLLED', uploadedBy: 1, createdAt: '2024-01-25' },
  { id: 8, courseId: 6, unitNo: 1, title: 'Relational Model', type: 'PDF', filePath: '/resources/cs202_unit1.pdf', link: null, visibility: 'ENROLLED', uploadedBy: 5, createdAt: '2024-01-20' },
]

export const mockNotices = [
  { id: 1, title: 'Final Examination Schedule', body: 'The final examination for Fall 2026 starts from Dec 15. Check the portal for details.', targetType: 'ALL', targetId: null, createdBy: 1, expiresAt: '2026-12-20', createdAt: '2026-12-05' },
  { id: 2, title: 'Winter Vacation Announcement', body: 'The institute will remain closed from Dec 24 to Jan 2 for winter break.', targetType: 'ALL', targetId: null, createdBy: 1, expiresAt: '2027-01-05', createdAt: '2026-12-06' },
  { id: 3, title: 'Guest Lecture: AI in Education', body: 'Join us for an insightful session by Dr. Smith on Dec 10 at the main hall.', targetType: 'ALL', targetId: null, createdBy: 1, expiresAt: '2026-12-15', createdAt: '2026-12-07' },
  { id: 4, title: 'Assignment 3 Due Date Extended', body: 'The due date for Assignment 3 (Data Structures) has been extended to Dec 18.', targetType: 'COURSE', targetId: 5, createdBy: 1, expiresAt: '2026-12-18', createdAt: '2026-12-08' },
  { id: 5, title: 'Lab Schedule Change', body: 'Computer Lab 2 will be unavailable on Dec 12. All lab sessions moved to Lab 3.', targetType: 'PROGRAM', targetId: 1, createdBy: 1, expiresAt: '2026-12-13', createdAt: '2026-12-09' },
]

export const mockSkills = [
  { id: 1, name: 'Programming Fundamentals', category: 'Technical' },
  { id: 2, name: 'Data Structures', category: 'Technical' },
  { id: 3, name: 'Algorithms', category: 'Technical' },
  { id: 4, name: 'Database Design', category: 'Technical' },
  { id: 5, name: 'SQL', category: 'Technical' },
  { id: 6, name: 'Web Development', category: 'Technical' },
  { id: 7, name: 'HTML/CSS', category: 'Technical' },
  { id: 8, name: 'JavaScript', category: 'Technical' },
  { id: 9, name: 'React', category: 'Technical' },
  { id: 10, name: 'Node.js', category: 'Technical' },
  { id: 11, name: 'Machine Learning', category: 'Technical' },
  { id: 12, name: 'Python', category: 'Technical' },
  { id: 13, name: 'Data Visualization', category: 'Technical' },
  { id: 14, name: 'Communication', category: 'Soft Skills' },
  { id: 15, name: 'Teamwork', category: 'Soft Skills' },
  { id: 16, name: 'Problem Solving', category: 'Soft Skills' },
  { id: 17, name: 'Critical Thinking', category: 'Soft Skills' },
  { id: 18, name: 'Time Management', category: 'Soft Skills' },
]

export const mockSkillPrerequisites = [
  { skillId: 2, prerequisiteSkillId: 1 },
  { skillId: 3, prerequisiteSkillId: 2 },
  { skillId: 4, prerequisiteSkillId: 1 },
  { skillId: 5, prerequisiteSkillId: 4 },
  { skillId: 6, prerequisiteSkillId: 1 },
  { skillId: 7, prerequisiteSkillId: 6 },
  { skillId: 8, prerequisiteSkillId: 7 },
  { skillId: 9, prerequisiteSkillId: 8 },
  { skillId: 10, prerequisiteSkillId: 8 },
  { skillId: 11, prerequisiteSkillId: 12 },
  { skillId: 12, prerequisiteSkillId: 1 },
  { skillId: 13, prerequisiteSkillId: 11 },
]

export const mockCareerPaths = [
  { id: 1, name: 'Full Stack Developer' },
  { id: 2, name: 'Data Scientist' },
  { id: 3, name: 'Software Engineer' },
  { id: 4, name: 'DevOps Engineer' },
  { id: 5, name: 'Mobile App Developer' },
]

export const mockCareerPathSkills = [
  { pathId: 1, skillId: 1, targetLevel: 4, relevance: 0.9, estHours: 40 },
  { pathId: 1, skillId: 2, targetLevel: 4, relevance: 0.8, estHours: 60 },
  { pathId: 1, skillId: 3, targetLevel: 3, relevance: 0.7, estHours: 50 },
  { pathId: 1, skillId: 6, targetLevel: 5, relevance: 0.95, estHours: 80 },
  { pathId: 1, skillId: 7, targetLevel: 4, relevance: 0.9, estHours: 40 },
  { pathId: 1, skillId: 8, targetLevel: 5, relevance: 0.95, estHours: 60 },
  { pathId: 1, skillId: 9, targetLevel: 4, relevance: 0.8, estHours: 50 },
  { pathId: 1, skillId: 10, targetLevel: 3, relevance: 0.6, estHours: 40 },
  { pathId: 1, skillId: 14, targetLevel: 3, relevance: 0.5, estHours: 20 },
  { pathId: 1, skillId: 15, targetLevel: 3, relevance: 0.5, estHours: 20 },
  { pathId: 2, skillId: 1, targetLevel: 3, relevance: 0.6, estHours: 30 },
  { pathId: 2, skillId: 11, targetLevel: 5, relevance: 0.95, estHours: 100 },
  { pathId: 2, skillId: 12, targetLevel: 5, relevance: 0.95, estHours: 80 },
  { pathId: 2, skillId: 13, targetLevel: 4, relevance: 0.8, estHours: 50 },
  { pathId: 2, skillId: 4, targetLevel: 3, relevance: 0.7, estHours: 40 },
  { pathId: 2, skillId: 5, targetLevel: 4, relevance: 0.8, estHours: 40 },
  { pathId: 2, skillId: 16, targetLevel: 4, relevance: 0.6, estHours: 30 },
  { pathId: 2, skillId: 17, targetLevel: 4, relevance: 0.6, estHours: 30 },
]

export const mockAuditLog = [
  { id: 1, userId: 1, action: 'CREATE', entity: 'STUDENT', entityId: 1, details: 'Created student Aarav Shrestha', createdAt: '2024-08-01T10:00:00' },
  { id: 2, userId: 1, action: 'CREATE', entity: 'STUDENT', entityId: 2, details: 'Created student Sita Karki', createdAt: '2024-08-01T10:05:00' },
  { id: 3, userId: 1, action: 'CREATE', entity: 'TEACHER', entityId: 1, details: 'Created teacher Dr. Rajesh Sharma', createdAt: '2024-08-01T11:00:00' },
  { id: 4, userId: 1, action: 'UPDATE', entity: 'STUDENT', entityId: 2, details: 'Updated attendance status to On Probation', createdAt: '2024-10-15T09:30:00' },
  { id: 5, userId: 1, action: 'UPDATE', entity: 'TEACHER', entityId: 3, details: 'Deactivated teacher Mr. Binod Rai', createdAt: '2024-09-20T14:00:00' },
  { id: 6, userId: 1, action: 'CREATE', entity: 'COURSE', entityId: 5, details: 'Created course Data Structures & Algorithms', createdAt: '2024-01-10T10:00:00' },
  { id: 7, userId: 1, action: 'CREATE', entity: 'NOTICE', entityId: 1, details: 'Posted notice: Final Examination Schedule', createdAt: '2026-12-05T08:00:00' },
  { id: 8, userId: 1, action: 'UPDATE', entity: 'ATTENDANCE', entityId: 4, details: 'Corrected attendance for Sita Karki from ABSENT to PRESENT (medical leave)', createdAt: '2024-12-03T11:00:00' },
  { id: 9, userId: 2, action: 'CREATE', entity: 'RESOURCE', entityId: 1, details: 'Uploaded resource: Introduction to Programming', createdAt: '2024-08-15T10:00:00' },
  { id: 10, userId: 1, action: 'DELETE', entity: 'STUDENT', entityId: 999, details: 'Deleted test student record', createdAt: '2024-07-15T15:00:00' },
]

export const mockConfig = {
  user: { id: 1, name: 'Admin User', role: 'ADMIN' },
  institution: { name: 'Smart Campus Institute', type: 'College', themeColor: '#2563eb' },
  labels: { department: 'Department', program: 'Program', term: 'Semester', section: 'Section', course: 'Course' },
  features: { attendance: true, library: true, notices: true, roadmap: true, quiz: true, exam: true, assignments: true, results: true, timetable: true, fees: true },
  sidebar: adminSidebar,
}

export const mockUsers = [
  { id: 1, username: 'admin', password: 'admin123', role: 'ADMIN', name: 'Admin User' },
  { id: 2, username: 'teacher', password: 'teacher123', role: 'TEACHER', name: 'Teacher User' },
  { id: 3, username: 'student', password: 'student123', role: 'STUDENT', name: 'Student User' },
]