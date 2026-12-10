import { Construction } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, Panel } from '../admin/modules/_shared'

export default function ComingSoon() {
  const navigate = useNavigate()
  return (
    <div className="sc-page">
      <PageHeader title="Coming Soon" subtitle="This feature is being prepared" icon={Construction} />
      <Panel title="Module coming soon" subtitle="We are working on this section." bodyClass="p-8">
        <p className="text-sm text-slate-600">This student module will be available soon. Use the sidebar to access other available features.</p>
        <button onClick={() => navigate('/student/dashboard')} className="sc-btn sc-btn-primary mt-4">Go to dashboard</button>
      </Panel>
    </div>
  )
}
