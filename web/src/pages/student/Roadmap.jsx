import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getRoadmapMe, generateRoadmap, completeStage } from '../../api/roadmap'
export default function Roadmap() {
  const [path, setPath] = useState('Software Developer')
  const [hours, setHours] = useState(5)
  const { data } = useQuery({ queryKey: ['roadmap'], queryFn: getRoadmapMe })
  const qc = useQueryClient()
  const gen = useMutation({ mutationFn: () => generateRoadmap({ path, hours }), onSuccess: () => qc.invalidateQueries({ queryKey: ['roadmap'] }) })
  const comp = useMutation({ mutationFn: completeStage, onSuccess: () => qc.invalidateQueries({ queryKey: ['roadmap'] }) })
  // real algorithm (skill gap, prerequisite graph, Kahn's topological sort) will be implemented in backend later
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Roadmap</h1>
      <div className="flex gap-2 mb-4">
        <select value={path} onChange={(e) => setPath(e.target.value)} className="border rounded px-3 py-2"><option>Software Developer</option><option>Data Analyst</option></select>
        <input type="number" value={hours} onChange={(e) => setHours(Number(e.target.value))} className="border rounded px-3 py-2 w-20" />
        <button onClick={() => gen.mutate()} className="bg-blue-600 text-white px-4 py-2 rounded">Generate</button>
      </div>
      <div className="bg-white rounded shadow p-4 mb-4">Progress: {data?.progress || 0}%</div>
      <div className="space-y-2">
        {data?.stages?.map((s) => (
          <div key={s.id} className="bg-white rounded shadow p-3 flex justify-between">
            <div>{s.order}. {s.skill} - {s.estWeeks} weeks - {s.resources.join(', ')}</div>
            {!s.completed && <button onClick={() => comp.mutate(s.id)} className="text-green-600 text-sm">Mark complete</button>}
            {s.completed && <span className="text-green-600 text-sm">Done</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
