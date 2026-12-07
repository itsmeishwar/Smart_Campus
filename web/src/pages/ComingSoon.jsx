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
      <div className="mx-auto max-w-2xl py-12 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
          <Lock className="h-8 w-8 text-slate-400" aria-hidden="true" />
        </div>
        <h1 className="mb-2 text-2xl font-bold text-slate-900">Module Not Found</h1>
        <p className="mb-6 text-slate-600">The requested coming soon module does not exist for your role.</p>
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          style={{ backgroundColor: themeColor }}
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl py-6 sm:py-12">
      <div className="mb-6">
        <button
          onClick={handleBack}
          className="mb-4 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          <span className="font-medium">Back to Dashboard</span>
        </button>
      </div>

      <div className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8" style={{ borderColor: `${themeColor}30` }}>
        <div className="mb-6 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${themeColor}18` }}>
            <Lock className="h-6 w-6" style={{ color: themeColor }} aria-hidden="true" />
          </div>
          <div>
            <span className="mb-1 inline-flex rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{groupName}</span>
            <h1 className="text-2xl font-bold text-slate-900">{moduleInfo.label}</h1>
          </div>
        </div>

        <div className="mb-6 rounded-xl bg-slate-50 p-4">
          <p className="leading-6 text-slate-700">{moduleInfo.description}</p>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">Planned for v2</span>
        </div>

        <div className="text-sm leading-6 text-slate-500">
          <p>This feature is currently under development and will be available in a future release.</p>
          <p className="mt-2">Enable the corresponding feature flag in Institution Settings to unlock this module when ready.</p>
        </div>

        <div className="mt-8 pt-6 border-t" style={{ borderColor: themeColor }}>
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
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
