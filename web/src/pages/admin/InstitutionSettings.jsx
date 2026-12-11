import { useEffect, useRef, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getInstitution, updateInstitution, getFeatures, updateFeature } from '../../api/institution'
import { FormField, Toast } from '../../components'
import { useTheme } from '../../context/ThemeContext'
import { PALETTES, themeColors } from '../../theme/palettes'
import { Palette, Bell, BookOpen, Calendar, Shield, Save, HelpCircle, FileText, BarChart, CreditCard, Target, QrCode, Check, Moon, Sun } from 'lucide-react'

function Swatch({ paletteId, mode }) {
  const c = themeColors(paletteId, mode)
  return (
    <span className="flex h-10 overflow-hidden rounded-md border border-[var(--sc-border)]">
      <span className="w-1/2" style={{ backgroundColor: c.primary }} />
      <span className="w-1/2" style={{ backgroundColor: c.accent }} />
    </span>
  )
}

export default function InstitutionSettings() {
  const { data: institution } = useQuery({ queryKey: ['inst'], queryFn: getInstitution })
  const { data: features } = useQuery({ queryKey: ['features'], queryFn: getFeatures })
  const { palette, mode, setPalette, toggleMode } = useTheme()
  const qc = useQueryClient()
  const [name, setName] = useState(institution?.name || '')
  const [type, setType] = useState(institution?.type || 'College')
  const [academicYear, setAcademicYear] = useState(institution?.academicYear || '2026-2027')
  const [qrValidity, setQrValidity] = useState('30')
  const [minimumAttendance, setMinimumAttendance] = useState('75')
  const [geofenceRadius, setGeofenceRadius] = useState('50')
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  const notify = message => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2600)
  }

  useEffect(() => {
    if (!institution) return
    setName(institution.name || '')
    setType(institution.type || 'College')
    setAcademicYear(institution.academicYear || '2026-2027')
  }, [institution])

  // Selecting a palette applies instantly and saves institution-wide, so the
  // teacher and student portals pick it up on their next load.
  const save = useMutation({
    mutationFn: payload => updateInstitution(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inst'] })
      qc.invalidateQueries({ queryKey: ['config'] })
      notify('Colour theme applied to all portals')
    },
  })

  const choosePalette = nextPalette => {
    if (nextPalette === palette) return
    setPalette(nextPalette)
    save.mutate({ name, type, academicYear, themeColor: themeColors(nextPalette, mode).accent, theme: { palette: nextPalette } })
  }

  const saveProfile = () => {
    save.mutate({ name, type, academicYear, themeColor: themeColors(palette, mode).accent, theme: { palette } })
  }

  const featureMutation = useMutation({
    mutationFn: ({ key, enabled }) => updateFeature(key, enabled),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['features'] }),
  })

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

  const activePalette = PALETTES.find(item => item.id === palette) || PALETTES[0]

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Institution Settings</h1>
          <p className="sc-page-subtitle">Configure institution profile, appearance and feature toggles</p>
        </div>
      </div>

      {/* Appearance — three colour combinations + one light/dark toggle */}
      <section className="mb-6 rounded-[10px] border border-[var(--sc-border)] bg-[var(--sc-card)] p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-[15px] font-extrabold text-[var(--sc-text-strong)]">
              <Palette size={18} className="text-[var(--sc-accent)]" /> Appearance
            </h2>
            <p className="mt-1 text-xs text-[var(--sc-text-muted)]">
              The colour combination applies to <strong className="font-semibold text-[var(--sc-text)]">admin, teacher and student</strong> portals.
            </p>
          </div>

          {/* Single light / dark switch */}
          <button
            type="button"
            onClick={toggleMode}
            aria-pressed={mode === 'dark'}
            aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex items-center gap-2 rounded-lg border border-[var(--sc-border-strong)] bg-[var(--sc-card)] px-3 py-2 text-xs font-bold text-[var(--sc-text)] transition hover:bg-[var(--sc-card-subtle)]"
          >
            <span className={`grid h-6 w-6 place-items-center rounded-md ${mode === 'dark' ? 'bg-[var(--sc-primary)] text-[var(--sc-on-primary)]' : 'bg-[var(--sc-card-subtle)] text-[var(--sc-text-muted)]'}`}>
              {mode === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
            </span>
            <span className="capitalize">{mode} mode</span>
            <span className="ml-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--sc-text-faint)]">Switch</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {PALETTES.map(item => {
            const selected = palette === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => choosePalette(item.id)}
                aria-pressed={selected}
                className={`rounded-lg border p-3 text-left transition ${selected
                  ? 'border-[var(--sc-accent)] bg-[var(--sc-accent-soft)]'
                  : 'border-[var(--sc-border)] hover:border-[var(--sc-border-strong)]'}`}
              >
                <Swatch paletteId={item.id} mode={mode} />
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--sc-text-strong)]">{item.name}</p>
                    <p className="mt-0.5 truncate text-[10px] text-[var(--sc-text-faint)]">{item.description}</p>
                  </div>
                  {selected && <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--sc-accent)] text-white"><Check size={12} /></span>}
                </div>
              </button>
            )
          })}
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-[11px] text-[var(--sc-text-muted)]">
          <Check size={13} className="text-[var(--sc-success)]" />
          Active: <strong className="font-bold text-[var(--sc-text-strong)]">{activePalette.name}</strong> • {mode} mode
        </p>
      </section>

      {/* Institution Profile */}
      <div className="mb-6 rounded-[10px] border border-[var(--sc-border)] bg-[var(--sc-card)] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-[15px] font-extrabold text-[var(--sc-text-strong)]">
          <Shield size={18} className="text-[var(--sc-accent)]" /> Institution Profile
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FormField label="Institution Name" value={name} onChange={(e) => setName(e.target.value)} />
          <FormField label="Institution Type" value={type} onChange={(e) => setType(e.target.value)} />
          <FormField label="Academic Year" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} />
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--sc-text)]">Active scheme</label>
            <div className="flex items-center gap-3 rounded-lg border border-[var(--sc-border)] bg-[var(--sc-card-subtle)] px-3 py-2.5">
              <Swatch paletteId={palette} mode={mode} />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[var(--sc-text-strong)]">{activePalette.name} • {mode}</p>
                <p className="text-[10px] text-[var(--sc-text-faint)]">Change it in the Appearance panel above</p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={saveProfile} className="sc-btn sc-btn-primary" disabled={save.isPending}>
            <Save size={16} /> {save.isPending ? 'Saving...' : 'Save Changes'}
          </button>
          <a href="/verify-id" target="_blank" rel="noreferrer" className="sc-btn sc-btn-outline"><QrCode size={16} /> Preview public verifier</a>
        </div>
      </div>

      {/* Feature Toggles */}
      <div className="mb-6 rounded-[10px] border border-[var(--sc-border)] bg-[var(--sc-card)] p-6">
        <h2 className="mb-2 flex items-center gap-2 text-[15px] font-extrabold text-[var(--sc-text-strong)]">
          <Shield size={18} className="text-[var(--sc-accent)]" /> Feature Modules
        </h2>
        <p className="mb-4 text-xs text-[var(--sc-text-muted)]">Enable or disable modules. Disabled modules appear as &quot;Coming Soon&quot; in dashboards.</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featureList.map((feat) => {
            const enabled = features?.[feat.key] ?? true
            const Icon = feat.icon
            return (
              <label key={feat.key} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition ${enabled ? 'border-[var(--sc-border)]' : 'border-dashed border-[var(--sc-border-strong)]'} hover:border-[var(--sc-border-strong)]`}>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => featureMutation.mutate({ key: feat.key, enabled: e.target.checked })}
                  className="mt-1 h-4 w-4 accent-[var(--sc-accent)]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Icon size={16} className={enabled ? 'text-[var(--sc-accent)]' : 'text-[var(--sc-text-faint)]'} />
                    <span className="text-xs font-semibold text-[var(--sc-text-strong)]">{feat.label}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-5 text-[var(--sc-text-muted)]">{feat.desc}</p>
                </div>
              </label>
            )
          })}
        </div>
      </div>

      {/* Attendance Rules */}
      <div className="rounded-[10px] border border-[var(--sc-border)] bg-[var(--sc-card)] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-[15px] font-extrabold text-[var(--sc-text-strong)]">
          <Calendar size={18} className="text-[var(--sc-accent)]" /> Attendance Rules
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <FormField label="QR Validity (seconds)" type="number" min="10" value={qrValidity} onChange={event => setQrValidity(event.target.value)} />
          <FormField label="Minimum Attendance %" type="number" min="0" max="100" value={minimumAttendance} onChange={event => setMinimumAttendance(event.target.value)} />
          <FormField label="Geofence Radius (meters)" type="number" min="0" value={geofenceRadius} onChange={event => setGeofenceRadius(event.target.value)} />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" className="h-4 w-4 accent-[var(--sc-accent)]" defaultChecked />
            <span className="text-xs text-[var(--sc-text)]">Enable Geofence Check</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" className="h-4 w-4 accent-[var(--sc-accent)]" />
            <span className="text-xs text-[var(--sc-text)]">Allow Manual Attendance Override</span>
          </label>
        </div>
      </div>
      <Toast message={toast} />
    </div>
  )
}
