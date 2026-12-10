import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getInstitution, updateInstitution, getFeatures, updateFeature, resetDemoData } from '../../api/institution'
import { FormField } from '../../components'
import { Palette, Bell, BookOpen, Calendar, Shield, Save, RefreshCw, HelpCircle, FileText, BarChart, CreditCard, Target } from 'lucide-react'

export default function InstitutionSettings() {
  const { data: institution } = useQuery({ queryKey: ['inst'], queryFn: getInstitution })
  const { data: features } = useQuery({ queryKey: ['features'], queryFn: getFeatures })
  const qc = useQueryClient()
  const [name, setName] = useState(institution?.name || '')
  const [themeColor, setThemeColor] = useState(institution?.themeColor || '#2563eb')
  const [type, setType] = useState(institution?.type || 'College')
  const [academicYear, setAcademicYear] = useState(institution?.academicYear || '2026-2027')
  const [qrValidity, setQrValidity] = useState('30')
  const [minimumAttendance, setMinimumAttendance] = useState('75')
  const [geofenceRadius, setGeofenceRadius] = useState('50')

  useEffect(() => {
    if (!institution) return
    setName(institution.name || '')
    setThemeColor(institution.themeColor || '#2563eb')
    setType(institution.type || 'College')
    setAcademicYear(institution.academicYear || '2026-2027')
  }, [institution])

  const save = useMutation({
    mutationFn: () => updateInstitution({ name, themeColor, type, academicYear }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['inst'] }); qc.invalidateQueries({ queryKey: ['config'] }) }
  })
  const featureMutation = useMutation({
    mutationFn: ({ key, enabled }) => updateFeature(key, enabled),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['features'] }),
  })
  const reset = useMutation({ mutationFn: resetDemoData, onSuccess: () => { qc.invalidateQueries(); window.location.reload() } })

  const featureList = [
    { key: 'attendance', label: 'QR Attendance', icon: Calendar, desc: 'Enable QR code-based attendance tracking' },
    { key: 'library', label: 'Learning Library', icon: BookOpen, desc: 'Course materials and resource management' },
    { key: 'notices', label: 'Notices & Announcements', icon: Bell, desc: 'Institution-wide and course-specific notices' },
    { key: 'roadmap', label: 'Student Roadmap', icon: Target, desc: 'Skill-based learning paths for students' },
    { key: 'quiz', label: 'Quiz & Practice', icon: HelpCircle, desc: 'Interactive quizzes and practice tests' },
    { key: 'exam', label: 'Online Exams', icon: FileText, desc: 'Conduct and manage online examinations' },
    { key: 'assignments', label: 'Assignments', icon: FileText, desc: 'Assignment creation and submission' },
    { key: 'results', label: 'Results & Reports', icon: BarChart, desc: 'Grade reports and academic transcripts' },
    { key: 'timetable', label: 'Timetable', icon: Calendar, desc: 'Class scheduling and timetable management' },
    { key: 'fees', label: 'Fee Management', icon: CreditCard, desc: 'Fee structure and payment tracking' },
  ]

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Institution Settings</h1>
          <p className="sc-page-subtitle">Configure institution profile, branding, and feature toggles</p>
        </div>
      </div>

      {/* Institution Profile */}
      <div className="bg-white rounded-xl border p-6 shadow-sm mb-6">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Palette size={20} className="text-blue-600" />
          Institution Profile
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField label="Institution Name" value={name} onChange={(e) => setName(e.target.value)} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Theme Color</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={themeColor}
                onChange={(e) => setThemeColor(e.target.value)}
                className="h-10 w-14 rounded-lg border cursor-pointer"
              />
              <input
                type="text"
                value={themeColor}
                onChange={(e) => setThemeColor(e.target.value)}
                className="flex-1 px-3 py-2 text-sm border rounded-lg font-mono"
                placeholder="#2563eb"
              />
            </div>
          </div>
          <FormField label="Institution Type" value={type} onChange={(e) => setType(e.target.value)} />
          <FormField label="Academic Year" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} />
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={() => save.mutate()} className="sc-btn sc-btn-primary" disabled={save.isPending}>
            <Save size={16} /> {save.isPending ? 'Saving...' : 'Save Changes'}
          </button>
          <button onClick={() => reset.mutate()} className="sc-btn sc-btn-outline text-red-600 border-red-200 hover:bg-red-50" disabled={reset.isPending}>
            <RefreshCw size={16} /> Reset Demo Data
          </button>
        </div>
      </div>

      {/* Feature Toggles */}
      <div className="bg-white rounded-xl border p-6 shadow-sm mb-6">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Shield size={20} className="text-indigo-600" />
          Feature Modules
        </h2>
        <p className="text-sm text-slate-500 mb-4">Enable or disable modules. Disabled modules appear as "Coming Soon" in dashboards.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featureList.map((feat) => {
            const enabled = features?.[feat.key] ?? true
            const Icon = feat.icon
            return (
              <label key={feat.key} className="flex items-start gap-3 p-4 rounded-lg border hover:bg-slate-50 transition cursor-pointer">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => featureMutation.mutate({ key: feat.key, enabled: e.target.checked })}
                  className="mt-1 h-4 w-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Icon size={18} className={enabled ? 'text-blue-600' : 'text-slate-400'} />
                    <span className="font-medium text-slate-900">{feat.label}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{feat.desc}</p>
                </div>
              </label>
            )
          })}
        </div>
      </div>

      {/* Attendance Rules */}
      <div className="bg-white rounded-xl border p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Calendar size={20} className="text-amber-600" />
          Attendance Rules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField label="QR Validity (seconds)" type="number" min="10" value={qrValidity} onChange={event => setQrValidity(event.target.value)} />
          <FormField label="Minimum Attendance %" type="number" min="0" max="100" value={minimumAttendance} onChange={event => setMinimumAttendance(event.target.value)} />
          <FormField label="Geofence Radius (meters)" type="number" min="0" value={geofenceRadius} onChange={event => setGeofenceRadius(event.target.value)} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded border-slate-300" defaultChecked />
            <span className="text-sm text-slate-700">Enable Geofence Check</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded border-slate-300" />
            <span className="text-sm text-slate-700">Allow Manual Attendance Override</span>
          </label>
        </div>
      </div>
    </div>
  )
}
