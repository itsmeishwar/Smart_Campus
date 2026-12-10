import { useState, useEffect } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { CheckCircle2, Clock, StopCircle, Users, Wifi } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, Panel, StatGrid, StatusBadge } from '../admin/modules/_shared'

const seedStudents = ['Aarav Shrestha', 'Sita Karki', 'Bikash Gurung', 'Maya Poudel', 'Rohan Chaudhary', 'Pooja Thapa', 'Suman Karki', 'Anjali Basnet', 'Deepak Maharjan', 'Prakash Tamang']

export default function LiveSession() {
  const navigate = useNavigate()
  const [countdown, setCountdown] = useState(30)
  const [present, setPresent] = useState(seedStudents.slice(0, 3).map((name, i) => ({ id: i + 1, name, time: '07:01 AM' })))
  const [running, setRunning] = useState(true)
  const sessionCode = `SC-ATT-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-A`

  useEffect(() => {
    if (!running) return
    const tick = setInterval(() => setCountdown(c => (c <= 1 ? 30 : c - 1)), 1000)
    const add = setInterval(() => {
      setPresent(current => {
        if (current.length >= seedStudents.length) return current
        const nextName = seedStudents[current.length]
        const now = new Date()
        const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        return [...current, { id: current.length + 1, name: nextName, time }]
      })
    }, 5000)
    return () => { clearInterval(tick); clearInterval(add) }
  }, [running])

  const total = seedStudents.length
  const absent = Math.max(0, total - present.length)
  const rate = Math.round((present.length / total) * 100)

  return (
    <div className="sc-page">
      <PageHeader title="Live Attendance Session" subtitle="Data Structures • BSc CSIT Sem IV A • 07:00 - 07:45" icon={Wifi}>
        <span className={`sc-badge ${running ? 'sc-badge-success' : 'sc-badge-warning'}`}>{running ? '● Live' : 'Session ended'}</span>
      </PageHeader>

      <StatGrid items={[
        { label: 'Present', value: present.length, icon: CheckCircle2, tone: 'green', note: `Out of ${total} students` },
        { label: 'Absent', value: absent, icon: Users, tone: 'red', note: 'Not marked yet' },
        { label: 'Attendance Rate', value: `${rate}%`, icon: CheckCircle2, tone: 'blue', note: 'Current session' },
        { label: 'QR Refresh', value: `${countdown}s`, icon: Clock, tone: 'amber', note: 'Auto-refresh timer' },
      ]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Scan to mark attendance" subtitle="Students scan this QR code from their portal/app" bodyClass="p-6">
          <div className="flex flex-col items-center">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <QRCodeSVG value={`${sessionCode}-${countdown}`} size={220} />
            </div>
            <p className="mt-4 font-mono text-xs font-semibold text-blue-600">{sessionCode}</p>
            <p className="mt-2 text-sm text-slate-500">QR refreshes in <span className="font-bold text-slate-800">{countdown}s</span></p>
            <div className="mt-5 flex w-full gap-3">
              <button onClick={() => setRunning(r => !r)} className={`sc-btn flex-1 ${running ? 'sc-btn-outline' : 'sc-btn-primary'}`}>
                {running ? 'Pause' : 'Resume'}
              </button>
              <button onClick={() => { setRunning(false); navigate('/teacher/attendance-records') }} className="sc-btn flex-1 bg-red-600 text-white hover:bg-red-700">
                <StopCircle size={16} /> End session
              </button>
            </div>
          </div>
        </Panel>

        <Panel title="Live attendance list" subtitle={`${present.length} students marked present`} className="xl:col-span-2" bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="sc-table">
              <thead><tr><th>#</th><th>Student</th><th>Time</th><th>Status</th></tr></thead>
              <tbody>
                {present.map((s, i) => (
                  <tr key={s.id}>
                    <td className="text-slate-400">{i + 1}</td>
                    <td className="font-medium text-slate-800">{s.name}</td>
                    <td className="text-xs text-slate-500">{s.time}</td>
                    <td><StatusBadge status="Present" tone="green" /></td>
                  </tr>
                ))}
                {seedStudents.slice(present.length).map((name, i) => (
                  <tr key={name} className="opacity-60">
                    <td className="text-slate-400">{present.length + i + 1}</td>
                    <td className="font-medium text-slate-700">{name}</td>
                    <td className="text-xs text-slate-400">—</td>
                    <td><StatusBadge status="Waiting" tone="default" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  )
}
