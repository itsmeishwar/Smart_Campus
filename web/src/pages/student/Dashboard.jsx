import { useQuery } from '@tanstack/react-query'
import { getAttendanceSummary } from '../../api/roadmap'
export default function Dashboard() {
  const { data } = useQuery({ queryKey: ['attSummary'], queryFn: () => getAttendanceSummary(1) })
  const overall = data ? Math.round(data.courses.reduce((a, c) => a + c.percent, 0) / data.courses.length) : 0
  const min = 75
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Student Dashboard</h1>
      {overall < min && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">Warning: attendance below {min}%</div>}
      <div className="bg-white rounded shadow p-4 mb-4">Overall attendance: {overall}%</div>
      <div className="bg-white rounded shadow p-4 mb-4">
        <h2 className="font-bold mb-2">Today's courses</h2>
        <div>Programming, Database</div>
      </div>
      <div className="bg-white rounded shadow p-4">
        <h2 className="font-bold mb-2">Latest notices</h2>
        <div>Welcome to new semester</div>
      </div>
      <div className="mt-4 text-sm text-gray-500">Coming Soon: Quiz, Exam</div>
    </div>
  )
}
