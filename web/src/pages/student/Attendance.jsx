import { useQuery } from '@tanstack/react-query'
import { getAttendanceSummary } from '../../api/roadmap'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
export default function Attendance() {
  const { data } = useQuery({ queryKey: ['attSummary'], queryFn: () => getAttendanceSummary(1) })
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Attendance</h1>
      <p className="text-sm text-gray-500 mb-4">QR scanning is done in the mobile app.</p>
      <div className="bg-white rounded shadow p-4 mb-4">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data?.courses || []}><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="percent" fill="#2563eb" /></BarChart>
        </ResponsiveContainer>
      </div>
      <div className="bg-white rounded shadow p-4">
        <h2 className="font-bold mb-2">History</h2>
        <div className="text-sm">2026-12-01 Programming - Present</div>
        <div className="text-sm">2026-12-02 Database - Absent</div>
        <div className="text-sm">2026-12-03 Programming - Late</div>
      </div>
    </div>
  )
}
