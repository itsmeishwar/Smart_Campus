import { useQuery } from '@tanstack/react-query'
import { BookOpen } from 'lucide-react'
import { listCourses } from '../../api/courses'

export default function MyCourses({ courses = [] }) {
  const shouldFetchCourses = courses.length === 0
  const { data: fetchedCourses = [] } = useQuery({
    queryKey: ['teacher-courses'],
    queryFn: listCourses,
    enabled: shouldFetchCourses,
  })
  const displayedCourses = shouldFetchCourses ? fetchedCourses : courses

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <h1 className="sc-page-title">My Courses</h1>
        <p className="sc-page-subtitle">Your teaching schedule</p>
      </div>

      <div className="sc-stat-grid">
        <div className="sc-stat-card">
          <div className="sc-stat-icon">
            <BookOpen size={24} className="text-sc-accent" />
          </div>
          <div>
            <div className="sc-stat-label">My Courses</div>
            <div className="sc-stat-value">{displayedCourses.length}</div>
          </div>
        </div>
      </div>

      <div className="sc-section-title">Teaching Schedule</div>
      <div className="sc-card-grid">
        {displayedCourses.map((course, index) => (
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
