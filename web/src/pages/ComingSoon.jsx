import { useParams, useNavigate } from 'react-router-dom'
import { useConfig } from '../context/ConfigContext'
import { Lock, ArrowLeft } from 'lucide-react'

export default function ComingSoonPage() {
  const { moduleKey } = useParams()
  const navigate = useNavigate()
  const config = useConfig()

  const comingSoonConfig = config?.comingSoon || []
  const themeColor = config?.institution?.themeColor || '#2563eb'

  let moduleInfo = null
  let groupName = ''

  for (const group of comingSoonConfig) {
    const found = group.items.find(item => item.key === moduleKey)
    if (found) {
      moduleInfo = found
      groupName = group.group
      break
    }
  }

  const handleBack = () => {
    if (config?.user?.role === 'ADMIN') navigate('/admin/dashboard')
    else if (config?.user?.role === 'TEACHER') navigate('/teacher/dashboard')
    else navigate('/student/dashboard')
  }

  if (!moduleInfo) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <Lock className="w-16 h-16 mx-auto text-gray-300 mb-4" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Module Not Found</h1>
        <p className="text-gray-600 mb-6">The requested coming soon module does not exist for your role.</p>
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white transition-colors"
          style={{ backgroundColor: themeColor }}
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto py-12">
      <div className="mb-6">
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          <span className="font-medium">Back to Dashboard</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-8" style={{ borderColor: `${themeColor}30` }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${themeColor}20` }}>
            <Lock className="w-6 h-6" style={{ color: themeColor }} aria-hidden="true" />
          </div>
          <div>
            <span className="px-2 py-0.5 text-xs font-medium rounded bg-gray-100 text-gray-600 mb-1">{groupName}</span>
            <h1 className="text-2xl font-bold text-gray-900">{moduleInfo.label}</h1>
          </div>
        </div>

        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-gray-700">{moduleInfo.description}</p>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <span className="px-3 py-1 text-sm font-medium rounded-full bg-amber-100 text-amber-800">Planned for v2</span>
        </div>

        <div className="text-sm text-gray-500">
          <p>This feature is currently under development and will be available in a future release.</p>
          <p className="mt-2">Enable the corresponding feature flag in Institution Settings to unlock this module when ready.</p>
        </div>

        <div className="mt-8 pt-6 border-t" style={{ borderColor: themeColor }}>
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-white transition-colors"
            style={{ backgroundColor: themeColor }}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}