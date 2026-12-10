import { useEffect, useState } from 'react'
import { CheckCircle2, Circle, Clock, MapPin, Sparkles, Target } from 'lucide-react'
import { PageHeader, Panel, StatGrid, StatusBadge } from '../admin/modules/_shared'
import { getRoadmapMe, generateRoadmap, completeStage } from '../../api/roadmap'

export default function Roadmap() {
  const [data, setData] = useState(null)
  const [pathId, setPathId] = useState('')
  const [hours, setHours] = useState(5)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await getRoadmapMe()
      setData(res)
      if (res.pathId) setPathId(res.pathId)
      else if (res.careerPaths?.length) setPathId(res.careerPaths[0].id)
      if (res.hoursPerWeek) setHours(res.hoursPerWeek)
    } catch (e) {
      setError(e?.response?.data?.detail?.message || 'Could not load roadmap')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const generate = async () => {
    setBusy(true); setError('')
    try {
      const res = await generateRoadmap({ pathId: Number(pathId), hoursPerWeek: Number(hours) })
      setData(res)
    } catch (e) {
      setError(e?.response?.data?.detail?.message || 'Could not generate roadmap')
    } finally { setBusy(false) }
  }

  const complete = async (id) => {
    try {
      await completeStage(id)
      setData(current => {
        const stages = current.stages.map(s => s.id === id ? { ...s, completed: true } : s)
        const done = stages.filter(s => s.completed).length
        return { ...current, stages, completedStages: done, progress: stages.length ? Math.round(done * 100 / stages.length) : 0 }
      })
    } catch (e) {
      setError(e?.response?.data?.detail?.message || 'Could not update stage')
    }
  }

  const stages = data?.stages || []
  const completed = stages.filter(s => s.completed).length
  const progress = data?.progress || 0
  const totalWeeks = data?.totalWeeks || stages.reduce((s, x) => s + (x.estWeeks || 0), 0)
  const pathLabel = data?.path || 'No path selected'
  const careerPaths = data?.careerPaths || []

  return (
    <div className="sc-page">
      <PageHeader title="Learning Roadmap" subtitle="Plan your skill path and track progress" icon={MapPin}>
        <span className="sc-badge sc-badge-info"><Sparkles size={12} /> Personalized plan</span>
      </PageHeader>

      {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}

      <StatGrid items={[
        { label: 'Progress', value: `${progress}%`, icon: Target, tone: 'blue', note: `${completed}/${stages.length} stages done` },
        { label: 'Current Path', value: pathLabel, icon: MapPin, tone: 'navy', note: pathLabel },
        { label: 'Estimated Time', value: `${totalWeeks} wks`, icon: Clock, tone: 'purple', note: `~${hours} hrs/week` },
        { label: 'Completed Stages', value: completed, icon: CheckCircle2, tone: 'green', note: 'Keep going!' },
      ]} />

      <Panel title="Generate roadmap" subtitle="Choose a career path and weekly study time" className="mb-6" bodyClass="p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <label className="block flex-1">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">Career path</span>
            <select value={pathId} onChange={e => setPathId(e.target.value)} className="sc-select sc-input">
              <option value="">Select a path…</option>
              {careerPaths.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label className="block w-full md:w-40">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">Hours / week</span>
            <input type="number" min="1" max="40" value={hours} onChange={e => setHours(Number(e.target.value))} className="sc-input" />
          </label>
          <button onClick={generate} disabled={!pathId || busy} className="sc-btn sc-btn-primary"><Sparkles size={15} /> {busy ? 'Generating…' : 'Generate roadmap'}</button>
        </div>
      </Panel>

      <Panel title={stages.length ? `${pathLabel} roadmap` : 'Your roadmap'} subtitle="Complete stages in order to build your skills" bodyClass="p-5">
        {loading ? <p className="py-8 text-center text-slate-500">Loading roadmap…</p> : !stages.length ? (
          <div className="py-10 text-center text-slate-500">Choose a career path above and generate your personalised roadmap.</div>
        ) : (
          <>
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
                    <div className={`mt-0.5 ${s.completed ? 'text-emerald-600' : 'text-slate-300'}`}>{s.completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}</div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-slate-800">{index + 1}. {s.skill}</p>
                        <StatusBadge status={s.completed ? 'Completed' : 'Pending'} tone={s.completed ? 'green' : 'default'} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{s.estWeeks} weeks • Stage {s.order}</p>
                    </div>
                  </div>
                  {!s.completed && <button onClick={() => complete(s.id)} className="sc-btn sc-btn-outline sc-btn-sm">Mark complete</button>}
                </div>
              ))}
            </div>
          </>
        )}
      </Panel>
    </div>
  )
}
