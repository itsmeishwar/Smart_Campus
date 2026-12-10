import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { CheckCircle2, Clock, StopCircle, Users, Wifi } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PageHeader, Panel, StatGrid, StatusBadge } from '../admin/modules/_shared'
import { getQr, getRecords, endSession, listSessions, getSession } from '../../api/attendance'

export default function LiveSession() {
  const navigate = useNavigate()
  const location = useLocation()
  const [sessionId, setSessionId] = useState(location.state?.sessionId || null)
  const [session, setSession] = useState(null)
  const [qr, setQr] = useState(null)
  const [records, setRecords] = useState([])
  const [countdown, setCountdown] = useState(30)
  const [running, setRunning] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (sessionId) return
    listSessions().then(list => {
      const active = list.find(s => s.status === 'active')
      if (active) setSessionId(active.id)
    }).catch(() => setError('Could not load attendance sessions.'))
  }, [sessionId])

  useEffect(() => {
    if (!sessionId) return
    getSession(sessionId).then(setSession).catch(() => {})
  }, [sessionId])

  useEffect(() => {
    if (!sessionId || !running) return
    let alive = true
    const tick = async () => {
      try {
        const q = await getQr(sessionId)
        if (!alive) return
        setQr(q)
        setCountdown(q.expiresIn)
      } catch (e) {
        if (alive && e?.response?.status >= 400) setRunning(false)
      }
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => { alive = false; clearInterval(id) }
  }, [sessionId, running])

  useEffect(() => {
    if (!sessionId) return
    let alive = true
    const tick = async () => {
      try {
        const recs = await getRecords(sessionId)
        if (alive) setRecords(recs)
      } catch { /* ignore */ }
    }
    tick()
    const id = setInterval(tick, 3000)
    return () => { alive = false; clearInterval(id) }
  }, [sessionId])

  const present = records.filter(r => ['PRESENT', 'LATE'].includes(r.status))
  const total = records.length
  const rate = total ? Math.round(present.length * 100 / total) : 0

  const end = async () => {
    if (!sessionId) return
    try {
      await endSession(sessionId)
      navigate('/teacher/attendance-records')
    } catch (e) {
      setError(e?.response?.data?.detail?.message || 'Could not end session')
    }
  }

  return (
    <div className="sc-page">
      <PageHeader title="Live Attendance Session" subtitle={session ? `${session.course}${session.section ? ` • ${session.section}` : ''}` : sessionId ? 'Loading session…' : 'No active attendance session'} icon={Wifi}>
        {sessionId && <span className={`sc-badge ${running ? 'sc-badge-success' : 'sc-badge-warning'}`}>{running ? '● Live' : 'Session paused'}</span>}
      </PageHeader>

      {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}

      {!sessionId ? (
        <Panel title="No active session" subtitle="Start a new attendance session to display a QR code" bodyClass="p-10">
          <div className="flex flex-col items-center text-center">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-blue-50 text-blue-600"><Wifi size={26} /></div>
            <p className="mt-4 text-sm text-slate-600">There is no live session running right now. Start one from the Start Attendance page.</p>
            <button onClick={() => navigate('/teacher/start-attendance')} className="sc-btn sc-btn-primary mt-5">Start attendance session</button>
          </div>
        </Panel>
      ) : (
        <>
      <StatGrid items={[
        { label: 'Present', value: present.length, icon: CheckCircle2, tone: 'green', note: `Out of ${total} marked` },
        { label: 'Absent', value: records.filter(r => r.status === 'ABSENT').length, icon: Users, tone: 'red', note: 'Marked absent' },
        { label: 'Attendance Rate', value: `${rate}%`, icon: CheckCircle2, tone: 'blue', note: 'Current session' },
        { label: 'QR Refresh', value: `${countdown}s`, icon: Clock, tone: 'amber', note: 'Auto-refresh timer' },
      ]} />


      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Scan to mark attendance" subtitle="Students scan this QR code from their portal/app" bodyClass="p-6">
          <div className="flex flex-col items-center">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              {qr?.payload ? <QRCodeSVG value={qr.payload} size={220} /> : <div className="grid h-[220px] w-[220px] place-items-center text-sm text-slate-400">Waiting for QR…</div>}
            </div>
            <p className="mt-4 font-mono text-xs font-semibold text-blue-600">{session ? `ATT-${String(session.id).padStart(4, '0')}` : '—'}</p>
            <p className="mt-2 text-sm text-slate-500">QR refreshes in <span className="font-bold text-slate-800">{countdown}s</span></p>
            <div className="mt-5 flex w-full gap-3">
              <button onClick={() => setRunning(r => !r)} className={`sc-btn flex-1 ${running ? 'sc-btn-outline' : 'sc-btn-primary'}`}>{running ? 'Pause' : 'Resume'}</button>
              <button onClick={end} className="sc-btn flex-1 bg-red-600 text-white hover:bg-red-700"><StopCircle size={16} /> End session</button>
            </div>
          </div>
        </Panel>

        <Panel title="Live attendance list" subtitle={`${present.length} students marked present`} className="xl:col-span-2" bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="sc-table">
              <thead><tr><th>#</th><th>Student</th><th>Roll</th><th>Time</th><th>Status</th></tr></thead>
              <tbody>
                {records.map((r, i) => (
                  <tr key={r.id}>
                    <td className="text-slate-400">{i + 1}</td>
                    <td className="font-medium text-slate-800">{r.studentName}</td>
                    <td className="text-xs text-slate-500">{r.rollNo || '—'}</td>
                    <td className="text-xs text-slate-500">{r.markedAt ? new Date(r.markedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                    <td><StatusBadge status={r.status === 'PRESENT' ? 'Present' : r.status === 'LATE' ? 'Late' : r.status === 'ABSENT' ? 'Absent' : r.status} tone={r.status === 'PRESENT' ? 'green' : r.status === 'LATE' ? 'warning' : 'danger'} /></td>
                  </tr>
                ))}
                {!records.length && <tr><td colSpan={5} className="sc-empty">Waiting for students to scan the QR code…</td></tr>}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
        </>
      )}
    </div>
  )
}
