import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Login from '../pages/admin/Login'
import VerifyIdCard from '../pages/VerifyIdCard'
import AdminLayout from '../layouts/AdminLayout'
import TeacherLayout from '../layouts/TeacherLayout'
import StudentLayout from '../layouts/StudentLayout'

// Admin
import Dashboard from '../pages/admin/Dashboard'
import Teachers from '../pages/admin/Teachers'
import AdminStudents from '../pages/admin/Students'
import AcademicStructure from '../pages/admin/AcademicStructure'
import Enrollment from '../pages/admin/Enrollment'
import AdminLibrary from '../pages/admin/Library'
import AttendanceReports from '../pages/admin/AttendanceReports'
import SkillsCatalog from '../pages/admin/SkillsCatalog'
import AdminNotices from '../pages/admin/Notices'
import AuditLog from '../pages/admin/AuditLog'
import IdCards from '../pages/admin/modules/IdCards'
import InstitutionSettings from '../pages/admin/InstitutionSettings'

// Teacher
import TDashboard from '../pages/teacher/Dashboard'
import TMyCourses from '../pages/teacher/MyCourses'
import TCourseDetail from '../pages/teacher/CourseDetail'
import TStartAttendance from '../pages/teacher/StartAttendance'
import TLiveSession from '../pages/teacher/LiveSession'
import TAttendanceRecords from '../pages/teacher/AttendanceRecords'
import TLibrary from '../pages/teacher/Library'
import TStudents from '../pages/teacher/Students'
import TNotices from '../pages/teacher/Notices'

// Student
import SDashboard from '../pages/student/Dashboard'
import SAttendance from '../pages/student/Attendance'
import SLibrary from '../pages/student/Library'
import SRoadmap from '../pages/student/Roadmap'
import SNotices from '../pages/student/Notices'
import SProfile from '../pages/student/Profile'
import SMyCourses from '../pages/student/MyCourses'

function Guard({ role, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) {
    const destination = user.role === 'TEACHER' ? '/teacher' : user.role === 'STUDENT' ? '/student' : '/admin'
    return <Navigate to={destination} replace />
  }
  return children
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-id" element={<VerifyIdCard />} />

        <Route path="/admin" element={<Guard role="ADMIN"><AdminLayout /></Guard>}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="academic-structure" element={<AcademicStructure />} />
          <Route path="teachers" element={<Teachers />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="enrollment" element={<Enrollment />} />
          <Route path="attendance-reports" element={<AttendanceReports />} />
          <Route path="library" element={<AdminLibrary />} />
          <Route path="skills-catalog" element={<SkillsCatalog />} />
          <Route path="notices" element={<AdminNotices />} />
          <Route path="id-cards" element={<IdCards />} />
          <Route path="institution-settings" element={<InstitutionSettings />} />
          <Route path="audit-log" element={<AuditLog />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>

        <Route path="/teacher" element={<Guard role="TEACHER"><TeacherLayout /></Guard>}>
          <Route index element={<TDashboard />} />
          <Route path="dashboard" element={<TDashboard />} />
          <Route path="my-courses" element={<TMyCourses />} />
          <Route path="course-detail" element={<TCourseDetail />} />
          <Route path="students" element={<TStudents />} />
          <Route path="start-attendance" element={<TStartAttendance />} />
          <Route path="live" element={<TLiveSession />} />
          <Route path="attendance-records" element={<TAttendanceRecords />} />
          <Route path="library" element={<TLibrary />} />
          <Route path="notices" element={<TNotices />} />
          <Route path="*" element={<Navigate to="/teacher/dashboard" replace />} />
        </Route>

        <Route path="/student" element={<Guard role="STUDENT"><StudentLayout /></Guard>}>
          <Route index element={<SDashboard />} />
          <Route path="dashboard" element={<SDashboard />} />
          <Route path="my-courses" element={<SMyCourses />} />
          <Route path="library" element={<SLibrary />} />
          <Route path="roadmap" element={<SRoadmap />} />
          <Route path="attendance" element={<SAttendance />} />
          <Route path="notices" element={<SNotices />} />
          <Route path="profile" element={<SProfile />} />
          <Route path="*" element={<Navigate to="/student/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
