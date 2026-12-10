import { useState } from 'react'
import { CheckCircle2, Circle, Clock, MapPin, Sparkles, Target } from 'lucide-react'
import { PageHeader, Panel, StatGrid, StatusBadge } from '../admin/modules/_shared'

const roadmaps = {
  'Software Developer': [
    { id: 1, skill: 'Programming Fundamentals', estWeeks: 4, resources: ['CS101 Notes', 'Practice Problems'], completed: true },
    { id: 2, skill: 'Data Structures & Algorithms', estWeeks: 6, resources: ['DSA Book', 'LeetCode Basics'], completed: true },
    { id: 3, skill: 'Database & SQL', estWeeks: 3, resources: ['SQL Notes', 'Mini Project'], completed: false },
    { id: 4, skill: 'Web Development (HTML/CSS/JS)', estWeeks: 5, resources: ['Frontend Course', 'Portfolio Project'], completed: false },
    { id: 5, skill: 'Backend Development', estWeeks: 5, resources: ['Node/Spring Basics', 'API Project'], completed: false },
    { id: 6, skill: 'Version Control & Collaboration', estWeeks: 2, resources: ['Git Docs', 'Team Workflow'], completed: false },
  ],
  'Data Analyst': [
    { id: 1, skill: 'Excel & Spreadsheets', estWeeks: 2, resources: ['Excel Practice', 'Dashboards'], completed: true },
    { id: 2, skill: 'SQL for Analysis', estWeeks: 3, resources: ['SQL Notes', 'Case Queries'], completed: false },
    { id: 3, skill: 'Statistics Basics', estWeeks: 4, resources: ['Stats Course', 'Problem Sets'], completed: false },
    { id: 4, skill: 'Python for Data', estWeeks: 5, resources: ['Pandas', 'Notebooks'], completed: false },
    { id: 5, skill: 'Data Visualization', estWeeks: 3, resources: ['Charts', 'Dashboard Project'], completed: false },
  ],
}

export default function Roadmap() {
  const [path, setPath] = useState('Software Developer')
  const [hours, setHours] = useState(5)
  const [stages, setStages] = useState(roadmaps['Software Developer'])

  const generate = () => setStages(roadmaps[path].map(s => ({ ...s })))
  const complete = (id) => setStages(current => current.map(s => s.id === id ? { ...s, completed: true } : s))

  const completed = stages.filter(s => s.completed).length
  const progress = Math.round((completed / stages.length) * 100)
  const totalWeeks = stages.reduce((s, x) => s + x.estWeeks, 0)

  return (
    <div className="sc-page">
      <PageHeader title="Learning Roadmap" subtitle="Plan your skill path and track progress" icon={MapPin}>
        <span className="sc-badge sc-badge-info"><Sparkles size={12} /> Personalized plan</span>
      </PageHeader>

      <StatGrid items={[
        { label: 'Progress', value: `${progress}%`, icon: Target, tone: 'blue', note: `${completed}/${stages.length} stages done` },
        { label: 'Current Path', value: path === 'Software Developer' ? 'Developer' : 'Data Analyst', icon: MapPin, tone: 'navy', note: path },
        { label: 'Estimated Time', value: `${totalWeeks} wks`, icon: Clock, tone: 'purple', note: `~${hours} hrs/week` },
        { label: 'Completed Stages', value: completed, icon: CheckCircle2, tone: 'green', note: 'Keep going!' },
      ]} />

      <Panel title="Generate roadmap" subtitle="Choose a career path and weekly study time" className="mb-6" bodyClass="p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <label className="block flex-1">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">Career path</span>
            <select value={path} onChange={e => setPath(e.target.value)} className="sc-select sc-input">
              {Object.keys(roadmaps).map(p => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label className="block w-full md:w-40">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">Hours / week</span>
            <input type="number" min="1" max="40" value={hours} onChange={e => setHours(Number(e.target.value))} className="sc-input" />
          </label>
          <button onClick={generate} className="sc-btn sc-btn-primary"><Sparkles size={15} /> Generate roadmap</button>
        </div>
      </Panel>

      <Panel title={`${path} roadmap`} subtitle="Complete stages in order to build your skills" bodyClass="p-5">
        <div className="mb-5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-500">Overall progress</span>
            <span className="font-bold text-slate-700">{progress}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100"><div className="h-2.5 rounded-full bg-blue-600 transition-all" style={{ width: `${progress}%` }} /></div>
        </div>

        <div className="space-y-3">
          {stages.map((s, index) => (
            <div key={s.id} className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${s.completed ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 bg-white'}`}>
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 ${s.completed ? 'text-emerald-600' : 'text-slate-300'}`}>
                  {s.completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-800">{index + 1}. {s.skill}</p>
                    <StatusBadge status={s.completed ? 'Completed' : 'Pending'} tone={s.completed ? 'green' : 'default'} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{s.estWeeks} weeks • Resources: {s.resources.join(', ')}</p>
                </div>
              </div>
              {!s.completed && <button onClick={() => complete(s.id)} className="sc-btn sc-btn-outline sc-btn-sm">Mark complete</button>}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}
