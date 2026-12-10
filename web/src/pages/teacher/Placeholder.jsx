import { Construction } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, Panel } from '../admin/modules/_shared'

export default function Placeholder({ title }) {
  const navigate = useNavigate()
  return (
    <div className="sc-page">
      <PageHeader title={title || 'Teacher Page'} subtitle="This module is being prepared" icon={Construction} />
      <Panel title="Module coming soon" subtitle="The page is in the teacher workspace but content is not configured yet." bodyClass="p-8">
        <div className="max-w-lg">
          <p className="text-sm leading-6 text-slate-600">This section will include the relevant teacher workflow, mock data, and actions. Use the sidebar to open available modules like Dashboard, My Courses, Timetable, Marks Entry, or Attendance.</p>
          <button onClick={() => navigate('/teacher/dashboard')} className="sc-btn sc-btn-primary mt-5">Go to dashboard</button>
        </div>
      </Panel>
    </div>
  )
}
