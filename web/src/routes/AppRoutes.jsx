import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Login from '../pages/admin/Login'
import VerifyIdCard from '../pages/VerifyIdCard'
import AdminLayout from '../layouts/AdminLayout'
import TeacherLayout from '../layouts/TeacherLayout'
import StudentLayout from '../layouts/StudentLayout'
import Dashboard from '../pages/admin/Dashboard'
import Teachers from '../pages/admin/Teachers'
import Placeholder from '../pages/admin/Placeholder'
import TDashboard from '../pages/teacher/Dashboard'
import TMyCourses from '../pages/teacher/MyCourses'
import TCourseDetail from '../pages/teacher/CourseDetail'
import TStartAttendance from '../pages/teacher/StartAttendance'
import TLiveSession from '../pages/teacher/LiveSession'
import TAttendanceRecords from '../pages/teacher/AttendanceRecords'
import TLibrary from '../pages/teacher/Library'
import TStudents from '../pages/teacher/Students'
import TNotices from '../pages/teacher/Notices'
import TPlaceholder from '../pages/teacher/Placeholder'
import TTimetable from '../pages/teacher/modules/Timetable'
import TLessonPlans from '../pages/teacher/modules/LessonPlans'
import TLogBook from '../pages/teacher/modules/LogBook'
import TExams from '../pages/teacher/modules/Exams'
import TMarksEntry from '../pages/teacher/modules/MarksEntry'
import TResults from '../pages/teacher/modules/Results'
import TQuizAssignments from '../pages/teacher/modules/QuizAssignments'
import TSalarySlip from '../pages/teacher/modules/SalarySlip'
import TParentMeetings from '../pages/teacher/modules/ParentMeetings'
import SDashboard from '../pages/student/Dashboard'
import SAttendance from '../pages/student/Attendance'
import SLibrary from '../pages/student/Library'
import SRoadmap from '../pages/student/Roadmap'
import STimetable from '../pages/student/modules/Timetable'
import SExams from '../pages/student/modules/Exams'
import SResults from '../pages/student/modules/Results'
import SHallTickets from '../pages/student/modules/HallTickets'
import SAssignments from '../pages/student/modules/Assignments'
import SQuizPractice from '../pages/student/modules/QuizPractice'
import SFeeBalance from '../pages/student/modules/FeeBalance'
import SEventsCalendar from '../pages/student/modules/EventsCalendar'
import InstitutionSettings from '../pages/admin/InstitutionSettings'
import AcademicStructure from '../pages/admin/AcademicStructure'
import AdminStudents from '../pages/admin/Students'
import Enrollment from '../pages/admin/Enrollment'
import AdminLibrary from '../pages/admin/Library'
import AttendanceReports from '../pages/admin/AttendanceReports'
import SkillsCatalog from '../pages/admin/SkillsCatalog'
import AdminNotices from '../pages/admin/Notices'
import AuditLog from '../pages/admin/AuditLog'
import SNotices from '../pages/student/Notices'
import SProfile from '../pages/student/Profile'
import SMyCourses from '../pages/student/MyCourses'
import Timetable from '../pages/admin/modules/Timetable'
import Exams from '../pages/admin/modules/Exams'
import Results from '../pages/admin/modules/Results'
import TeacherLogBook from '../pages/admin/modules/TeacherLogBook'
import StudentActivities from '../pages/admin/modules/StudentActivities'
import IdCards from '../pages/admin/modules/IdCards'
import QuizPractice from '../pages/admin/modules/QuizPractice'
import Assignments from '../pages/admin/modules/Assignments'
import FeeStructure from '../pages/admin/modules/FeeStructure'
import Payroll from '../pages/admin/modules/Payroll'
import FinancialReports from '../pages/admin/modules/FinancialReports'
import ParentMeetings from '../pages/admin/modules/ParentMeetings'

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
          <Route path="teachers" element={<Teachers />} />
          <Route path="institution-settings" element={<InstitutionSettings />} />
          <Route path="academic-structure" element={<AcademicStructure />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="enrollment" element={<Enrollment />} />
          <Route path="library" element={<AdminLibrary />} />
          <Route path="attendance-reports" element={<AttendanceReports />} />
          <Route path="skills-catalog" element={<SkillsCatalog />} />
          <Route path="notices" element={<AdminNotices />} />
          <Route path="audit-log" element={<AuditLog />} />
          <Route path="timetable" element={<Timetable />} />
          <Route path="exams" element={<Exams />} />
          <Route path="results-report-cards" element={<Results />} />
          <Route path="teacher-log-book" element={<TeacherLogBook />} />
          <Route path="student-activities" element={<StudentActivities />} />
          <Route path="id-cards" element={<IdCards />} />
          <Route path="quiz-practice" element={<QuizPractice />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="fee-structure" element={<FeeStructure />} />
          <Route path="payroll-salary-slips" element={<Payroll />} />
          <Route path="financial-reports" element={<FinancialReports />} />
          <Route path="parent-teacher-meetings" element={<ParentMeetings />} />
          <Route path="*" element={<Placeholder title="Admin page not found" />} />
        </Route>
        <Route path="/teacher" element={<Guard role="TEACHER"><TeacherLayout /></Guard>}>
          <Route index element={<TDashboard />} />
          <Route path="dashboard" element={<TDashboard />} />
          <Route path="my-courses" element={<TMyCourses />} />
          <Route path="course-detail" element={<TCourseDetail />} />
          <Route path="start-attendance" element={<TStartAttendance />} />
          <Route path="live" element={<TLiveSession />} />
          <Route path="attendance-records" element={<TAttendanceRecords />} />
          <Route path="library" element={<TLibrary />} />
          <Route path="students" element={<TStudents />} />
          <Route path="notices" element={<TNotices />} />
          <Route path="timetable" element={<TTimetable />} />
          <Route path="lesson-plans" element={<TLessonPlans />} />
          <Route path="log-book" element={<TLogBook />} />
          <Route path="exams" element={<TExams />} />
          <Route path="marks-entry" element={<TMarksEntry />} />
          <Route path="results" element={<TResults />} />
          <Route path="quiz-assignments" element={<TQuizAssignments />} />
          <Route path="my-salary-slip" element={<TSalarySlip />} />
          <Route path="parent-teacher-meetings" element={<TParentMeetings />} />
          <Route path="*" element={<TPlaceholder title="Teacher page not found" />} />
        </Route>
        <Route path="/student" element={<Guard role="STUDENT"><StudentLayout /></Guard>}>
          <Route index element={<SDashboard />} />
          <Route path="dashboard" element={<SDashboard />} />
          <Route path="attendance" element={<SAttendance />} />
          <Route path="library" element={<SLibrary />} />
          <Route path="roadmap" element={<SRoadmap />} />
          <Route path="notices" element={<SNotices />} />
          <Route path="profile" element={<SProfile />} />
          <Route path="my-courses" element={<SMyCourses />} />
          <Route path="timetable" element={<STimetable />} />
          <Route path="exams" element={<SExams />} />
          <Route path="results" element={<SResults />} />
          <Route path="hall-tickets" element={<SHallTickets />} />
          <Route path="assignments" element={<SAssignments />} />
          <Route path="quiz-practice" element={<SQuizPractice />} />
          <Route path="fee-balance" element={<SFeeBalance />} />
          <Route path="events-calendar" element={<SEventsCalendar />} />
          <Route path="*" element={<Placeholder title="Student page not found" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}