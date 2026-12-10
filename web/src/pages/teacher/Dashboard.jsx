import { useQuery } from '@tanstack/react-query'
import { BookOpen, Users } from 'lucide-react'
import { listCourses } from '../../api/courses'
import { useAuth } from '../../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const { data: myCourses = [], isLoading } = useQuery({
    queryKey: ['teacher-courses'],
    queryFn: listCourses,
  })

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500">
        Loading dashboard data...
      </div>
    )
  }

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <h1 className="sc-page-title">Teacher Dashboard</h1>
        <p className="sc-page-subtitle">Welcome, {user?.name}</p>
      </div>

      <div className="sc-stat-grid">
        <div className="sc-stat-card">
          <div className="sc-stat-icon">
            <Users size={24} className="text-sc-accent" />
          </div>
          <div>
            <div className="sc-stat-label">Total Courses</div>
            <div className="sc-stat-value">{myCourses.length}</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon">
            <BookOpen size={24} className="text-sc-accent" />
          </div>
          <div>
            <div className="sc-stat-label">Active Students</div>
            <div className="sc-stat-value">1250</div>
          </div>
        </div>
      </div>

      <div className="sc-section-title">Today's Classes</div>
      <div className="sc-card-grid">
        {myCourses.map((course, index) => (
          <div key={index} className="sc-card">
            <div className="sc-card-img" style={{ background: "#1e293b" }}>
              <h3 className="sc-card-title">{course.name}</h3>
              <p className="sc-card-subtitle">Class {course.grade}</p>
            </div>
            <div className="sc-card-body">
              <div className="sc-btn sc-btn-primary sc-btn-sm">
                View Details
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
