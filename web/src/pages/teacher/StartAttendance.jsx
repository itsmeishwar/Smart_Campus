import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { CalendarDays, Clock, PlayCircle, QrCode, Users } from 'lucide-react'
import { PageHeader, Panel, StatGrid, inputClass } from '../admin/modules/_shared'
import { listMyCourses } from '../../api/courses'
import { createSession, listSessions } from '../../api/attendance'

export default function StartAttendance() {
  const [courseId, setCourseId] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [period, setPeriod] = useState('07:00 - 07:45')
  const [mode, setMode] = useState('QR Code')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const { data: courses = [] } = useQuery({ queryKey: ['my-courses'], queryFn: listMyCourses })
  const { data: sessions = [] } = useQuery({ queryKey: ['attendance-sessions'], queryFn: listSessions })

  useEffect(() => {
    if (!courseId && courses.length) setCourseId(courses[0].id)
  }, [courses, courseId])

  const selected = courses.find(c => c.id === Number(courseId))
  const today = new Date().toISOString().slice(0, 10)
  const todaysSessions = sessions.filter(s => (s.date || s.startTime || '').startsWith(today))
  const avg = sessions.length ? Math.round(sessions.reduce((sum, s) => sum + (s.rate || 0), 0) / sessions.length) : 0

  const start = async () => {
    if (!courseId) return
    setBusy(true); setError('')
    try {
      const session = await createSession({ courseId: Number(courseId), radiusM: 100 })
      navigate('/teacher/live', { state: { sessionId: session.id } })
    } catch (e) {
      setError(e?.response?.data?.detail?.message || 'Could not start session')
      setBusy(false)
    }
  }

  return (
    <div className="sc-page">
      <PageHeader title="Start Attendance" subtitle="Create a live attendance session for your class" icon={QrCode} />

      {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}

      <StatGrid items={[
        { label: 'Assigned Courses', value: courses.length, icon: Users, tone: 'navy', note: 'This semester' },
        { label: "Today's Sessions", value: todaysSessions.length, icon: CalendarDays, tone: 'blue', note: 'Scheduled today' },
        { label: 'Avg Attendance', value: `${avg}%`, icon: Clock, tone: 'green', note: 'Across sessions' },
        { label: 'Mode', value: mode, icon: QrCode, tone: 'purple', note: 'Selected method' },
      ]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Session setup" subtitle="Configure and launch attendance" className="xl:col-span-2" bodyClass="p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">Course / Class</span>
              <select value={courseId} onChange={e => setCourseId(e.target.value)} className={inputClass}>
                {!courses.length && <option value="">No assigned courses</option>}
                {courses.map(c => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">Date</span>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputClass} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">Period</span>
              <select value={period} onChange={e => setPeriod(e.target.value)} className={inputClass}>
                {['07:00 - 07:45', '07:45 - 08:30', '08:30 - 09:15', '09:15 - 10:00', '10:15 - 11:00'].map(p => <option key={p}>{p}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">Attendance Mode</span>
              <select value={mode} onChange={e => setMode(e.target.value)} className={inputClass}>
                {['QR Code', 'Manual Roll Call', 'QR + Manual'].map(m => <option key={m}>{m}</option>)}
              </select>
            </label>
          </div>

          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
            <p className="font-semibold">Session preview</p>
            <p className="mt-1 text-blue-700">{selected ? `${selected.code} — ${selected.name}` : 'Select a course'} • {date} • {period} • {mode}</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={start} disabled={!courseId || busy} className="sc-btn sc-btn-primary"><PlayCircle size={16} /> {busy ? 'Starting…' : 'Start live session'}</button>
            <button onClick={() => navigate('/teacher/attendance-records')} className="sc-btn sc-btn-outline">View past records</button>
          </div>
        </Panel>

        <Panel title="Quick tips" subtitle="For a smooth session" bodyClass="p-5">
          <ul className="space-y-3 text-sm text-slate-600">
            {['Confirm the correct course and period before starting.', 'Ask students to scan the QR within the session time.', 'Use manual mode for late arrivals or device issues.', 'End the session to lock the attendance record.'].map((tip, i) => (
              <li key={i} className="flex gap-3"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">{i + 1}</span><span>{tip}</span></li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
