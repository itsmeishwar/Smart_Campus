import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, Clock, PlayCircle, QrCode, Users } from 'lucide-react'
import { PageHeader, Panel, StatGrid, inputClass } from '../admin/modules/_shared'

const courses = ['Data Structures (BSc CSIT Sem IV A)', 'Database Systems (BCA Sem III A)', 'Operating Systems (BSc CSIT Sem VI A)', 'Project Mentoring (BSc CSIT Sem VI A)']

export default function StartAttendance() {
  const [course, setCourse] = useState(courses[0])
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [period, setPeriod] = useState('07:00 - 07:45')
  const [mode, setMode] = useState('QR Code')
  const navigate = useNavigate()

  return (
    <div className="sc-page">
      <PageHeader title="Start Attendance" subtitle="Create a live attendance session for your class" icon={QrCode} />

      <StatGrid items={[
        { label: 'Assigned Courses', value: courses.length, icon: Users, tone: 'navy', note: 'This semester' },
        { label: 'Today\'s Sessions', value: 2, icon: CalendarDays, tone: 'blue', note: 'Scheduled today' },
        { label: 'Avg Attendance', value: '89%', icon: Clock, tone: 'green', note: 'Last 30 days' },
        { label: 'Mode', value: mode, icon: QrCode, tone: 'purple', note: 'Selected method' },
      ]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Session setup" subtitle="Configure and launch attendance" className="xl:col-span-2" bodyClass="p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">Course / Class</span>
              <select value={course} onChange={e => setCourse(e.target.value)} className={inputClass}>{courses.map(c => <option key={c}>{c}</option>)}</select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">Date</span>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputClass} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">Period</span>
              <select value={period} onChange={e => setPeriod(e.target.value)} className={inputClass}>
                {['07:00 - 07:45','07:45 - 08:30','08:30 - 09:15','09:15 - 10:00','10:15 - 11:00'].map(p => <option key={p}>{p}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">Attendance Mode</span>
              <select value={mode} onChange={e => setMode(e.target.value)} className={inputClass}>
                {['QR Code','Manual Roll Call','QR + Manual'].map(m => <option key={m}>{m}</option>)}
              </select>
            </label>
          </div>

          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
            <p className="font-semibold">Session preview</p>
            <p className="mt-1 text-blue-700">{course} • {date} • {period} • {mode}</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => navigate('/teacher/live')} className="sc-btn sc-btn-primary"><PlayCircle size={16} /> Start live session</button>
            <button onClick={() => navigate('/teacher/attendance-records')} className="sc-btn sc-btn-outline">View past records</button>
          </div>
        </Panel>

        <Panel title="Quick tips" subtitle="For a smooth session" bodyClass="p-5">
          <ul className="space-y-3 text-sm text-slate-600">
            {[
              'Confirm the correct course and period before starting.',
              'Ask students to scan the QR within the session time.',
              'Use manual mode for late arrivals or device issues.',
              'End the session to lock the attendance record.',
            ].map((tip, i) => (
              <li key={i} className="flex gap-3"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">{i+1}</span><span>{tip}</span></li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
