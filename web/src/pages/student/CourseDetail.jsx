import { BookOpen } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, Panel } from '../admin/modules/_shared'

export default function CourseDetail() {
  const navigate = useNavigate()
  return (
    <div className="sc-page">
      <PageHeader title="Course Detail" subtitle="Detailed course view" icon={BookOpen} />
      <Panel title="Select a course" subtitle="Course details are available from My Courses." bodyClass="p-8">
        <p className="text-sm text-slate-600">Open the My Courses page to view your enrolled courses, progress, and attendance.</p>
        <button onClick={() => navigate('/student/my-courses')} className="sc-btn sc-btn-primary mt-4">Go to My Courses</button>
      </Panel>
    </div>
  )
}
