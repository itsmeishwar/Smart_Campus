import { useState, useEffect } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { createSession, getQr, endSession } from '../../api/attendance'
export default function LiveSession() {
  const [sessionId, setSessionId] = useState(null)
  const [payload, setPayload] = useState('')
  const [countdown, setCountdown] = useState(30)
  const [present, setPresent] = useState([])
  useEffect(() => {
    if (!sessionId) return
    const iv = setInterval(async () => {
      const q = await getQr(sessionId)
      setPayload(q.payload)
      setCountdown(30)
      // mock: randomly mark a student present every few seconds
      if (Math.random() > 0.7) setPresent((p) => [...p, { id: Date.now(), name: 'Student ' + (p.length + 1) }])
    }, 4000)
    const cd = setInterval(() => setCountdown((c) => (c <= 1 ? 30 : c - 1)), 1000)
    return () => { clearInterval(iv); clearInterval(cd) }
  }, [sessionId])
  const start = async () => { const s = await createSession({ course: 'Programming', section: 'A', date: new Date().toISOString().slice(0, 10) }); setSessionId(s.id); const q = await getQr(s.id); setPayload(q.payload) }
  const end = async () => { await endSession(sessionId); alert('Session ended') }
  if (!sessionId) return <div><button onClick={start} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition cursor-pointer">Start Session</button></div>
  return (
    <div className="text-center">
      <h1 className="text-2xl font-bold mb-4">Live Session</h1>
      <div className="bg-white rounded shadow p-6 inline-block">
        <QRCodeSVG value={payload} size={220} />
        <div className="mt-2 text-sm">Changes in {countdown}s</div>
      </div>
      <div className="mt-4">Present: {present.length} | Absent: {10 - present.length}</div>
      <ul className="mt-2">{present.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
      <button onClick={end} className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition cursor-pointer">End Session</button>
    </div>
  )
}
