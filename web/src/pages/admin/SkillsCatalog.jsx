import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit, Trash2, Search, BookOpen, Target, Users, Layers, X } from 'lucide-react'
import { listSkills, createSkill, updateSkill, deleteSkill, listCareerPaths, listPrerequisites, deletePrerequisite, addPrerequisite } from '../../api/roadmap'

const tabs = [
  { id: 'skills', label: 'Skills', icon: BookOpen },
  { id: 'prerequisites', label: 'Prerequisites', icon: Layers },
  { id: 'career-paths', label: 'Career Paths', icon: Target },
  { id: 'path-skills', label: 'Path Skills', icon: Users },
]

export default function SkillsCatalog() {
  const [activeTab, setActiveTab] = useState('skills')
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [modal, setModal] = useState(null)
  const [formData, setFormData] = useState({ name: '', category: 'Technical' })
  const [prereqForm, setPrereqForm] = useState({ skillId: '', prerequisiteSkillId: '' })
  const qc = useQueryClient()

  const skillsQ = useQuery({ queryKey: ['skills'], queryFn: listSkills })
  const pathsQ = useQuery({ queryKey: ['career-paths'], queryFn: listCareerPaths })
  const prereqQ = useQuery({ queryKey: ['prerequisites'], queryFn: listPrerequisites })

  const skills = skillsQ.data || []
  const paths = pathsQ.data || []
  const prereqs = prereqQ.data || []

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['skills'] })
    qc.invalidateQueries({ queryKey: ['career-paths'] })
    qc.invalidateQueries({ queryKey: ['prerequisites'] })
  }

  const save = useMutation({
    mutationFn: () => modal?.id ? updateSkill(modal.id, formData) : createSkill(formData),
    onSuccess: () => { invalidate(); setModal(null) },
  })
  const removeSkill = useMutation({ mutationFn: deleteSkill, onSuccess: invalidate })
  const removePrereq = useMutation({ mutationFn: ({ skillId, prerequisiteSkillId }) => deletePrerequisite(skillId, prerequisiteSkillId), onSuccess: invalidate })
  const addPrereq = useMutation({
    mutationFn: () => addPrerequisite({ skillId: Number(prereqForm.skillId), prerequisiteSkillId: Number(prereqForm.prerequisiteSkillId) }),
    onSuccess: () => { invalidate(); setModal(null) },
  })

  const categories = [...new Set(skills.map(s => s.category))]
  const filteredSkills = skills.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) &&
    (selectedCategory === '' || s.category === selectedCategory)
  )
  const skillName = id => skills.find(s => s.id === id)?.name || 'Unknown'

  const openAddSkill = () => { setFormData({ name: '', category: 'Technical' }); setModal({ type: 'skill', id: null }) }
  const openEditSkill = (skill) => { setFormData({ name: skill.name, category: skill.category }); setModal({ type: 'skill', id: skill.id }) }

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Skills Catalog</h1>
          <p className="sc-page-subtitle">Manage skills, prerequisites, career paths, and skill mappings</p>
        </div>
        <button onClick={openAddSkill} className="sc-btn sc-btn-primary sc-btn-sm"><Plus size={16} /> Add Skill</button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition ${activeTab === tab.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'skills' && (
        <>
          <div className="sc-filter-section mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input type="text" placeholder="Search skills..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg" /></div>
              <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className="px-4 py-2 text-sm border rounded-lg bg-white min-w-[180px]"><option value="">All Categories</option>{categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}</select>
            </div>
          </div>

          <div className="sc-stat-grid mb-6">
            <div className="sc-stat-card"><div className="sc-stat-icon bg-blue-600 text-white"><BookOpen size={24} /></div><div><div className="sc-stat-label">Total Skills</div><div className="sc-stat-value">{skills.length}</div></div></div>
            <div className="sc-stat-card"><div className="sc-stat-icon bg-green-600 text-white"><Target size={24} /></div><div><div className="sc-stat-label">Technical Skills</div><div className="sc-stat-value">{skills.filter(s => s.category === 'Technical').length}</div></div></div>
            <div className="sc-stat-card"><div className="sc-stat-icon bg-purple-600 text-white"><Users size={24} /></div><div><div className="sc-stat-label">Soft Skills</div><div className="sc-stat-value">{skills.filter(s => s.category === 'Soft Skills').length}</div></div></div>
            <div className="sc-stat-card"><div className="sc-stat-icon bg-amber-500 text-white"><Layers size={24} /></div><div><div className="sc-stat-label">Prerequisites</div><div className="sc-stat-value">{prereqs.length}</div></div></div>
          </div>

          <div className="bg-white rounded-xl border shadow-sm">
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead><tr><th>SKILL NAME</th><th>CATEGORY</th><th>PREREQUISITES</th><th>USED IN PATHS</th><th>ACTIONS</th></tr></thead>
                <tbody>
                  {filteredSkills.map(skill => {
                    const skillPrereqs = prereqs.filter(p => p.skillId === skill.id)
                    const pathSkills = skill.paths || []
                    return (
                      <tr key={skill.id}>
                        <td className="font-semibold text-slate-900">{skill.name}</td>
                        <td><span className={`px-2 py-1 rounded text-xs font-bold ${skill.category === 'Technical' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>{skill.category}</span></td>
                        <td>{!skillPrereqs.length ? <span className="text-slate-400 text-sm">None</span> : <div className="flex flex-wrap gap-1">{skillPrereqs.map(p => <span key={p.prerequisiteSkillId} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs">{p.prerequisite || skillName(p.prerequisiteSkillId)}</span>)}</div>}</td>
                        <td>{!pathSkills.length ? <span className="text-slate-400 text-sm">Not mapped</span> : <div className="flex flex-wrap gap-1">{pathSkills.map(ps => { const path = paths.find(cp => cp.id === ps.pathId); return <span key={ps.pathId} className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs">{path?.name} (L{ps.targetLevel})</span> })}</div>}</td>
                        <td><div className="sc-actions"><button onClick={() => openEditSkill(skill)} className="bg-blue-50 text-blue-600 hover:bg-blue-100"><Edit size={14} /></button><button onClick={() => removeSkill.mutate(skill.id)} className="bg-red-50 text-red-600 hover:bg-red-100"><Trash2 size={14} /></button></div></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {!filteredSkills.length && <div className="p-8 text-center text-slate-500">No skills found</div>}
            </div>
          </div>
        </>
      )}

      {activeTab === 'prerequisites' && (
        <div className="bg-white rounded-xl border shadow-sm">
          <div className="p-4 border-b flex justify-between items-center">
            <h3 className="text-lg font-semibold text-slate-800">Skill Prerequisites</h3>
            <button onClick={() => { setPrereqForm({ skillId: '', prerequisiteSkillId: '' }); setModal({ type: 'prerequisite' }) }} className="sc-btn sc-btn-primary sc-btn-sm"><Plus size={14} /> Add Prerequisite</button>
          </div>
          <div className="p-4">
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead><tr><th>SKILL</th><th>PREREQUISITE</th><th>ACTIONS</th></tr></thead>
                <tbody>
                  {prereqs.map((p, i) => (
                    <tr key={`${p.skillId}-${p.prerequisiteSkillId}-${i}`}>
                      <td className="font-semibold text-slate-900">{p.skill || skillName(p.skillId)}</td>
                      <td className="font-medium text-slate-700">{p.prerequisite || skillName(p.prerequisiteSkillId)}</td>
                      <td><div className="sc-actions"><button onClick={() => removePrereq.mutate({ skillId: p.skillId, prerequisiteSkillId: p.prerequisiteSkillId })} className="bg-red-50 text-red-600 hover:bg-red-100"><Trash2 size={14} /></button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!prereqs.length && <div className="p-8 text-center text-slate-500">No prerequisites mapped yet.</div>}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'career-paths' && (
        <div className="space-y-4">
          {paths.map(path => (
            <div key={path.id} className="bg-white rounded-xl border p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4"><div className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600"><Target size={28} /></div><div><h3 className="text-lg font-bold text-slate-900">{path.name}</h3><p className="text-sm text-slate-500">{(path.skills || []).length} skills • ~{path.totalHours || 0} hours estimated</p></div></div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <h4 className="text-sm font-semibold text-slate-700 mb-3">Skills in this path:</h4>
                <div className="flex flex-wrap gap-2">
                  {(path.skills || []).map(ps => (
                    <span key={ps.skillId} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-sm flex items-center gap-1">{ps.skill || skillName(ps.skillId)}<span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs">L{ps.targetLevel}</span><span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded text-xs">{ps.estHours}h</span></span>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {!paths.length && <div className="p-8 text-center text-slate-500">No career paths yet.</div>}
        </div>
      )}

      {activeTab === 'path-skills' && (
        <div className="bg-white rounded-xl border shadow-sm">
          <div className="p-4 border-b"><h3 className="text-lg font-semibold text-slate-800">Career Path Skill Mappings</h3></div>
          <div className="p-4">
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead><tr><th>CAREER PATH</th><th>SKILL</th><th>CATEGORY</th><th>TARGET LEVEL</th><th>RELEVANCE</th><th>EST. HOURS</th></tr></thead>
                <tbody>
                  {paths.flatMap(path => (path.skills || []).map(ps => {
                    const skill = skills.find(s => s.id === ps.skillId)
                    return (
                      <tr key={`${path.id}-${ps.skillId}`}>
                        <td className="font-medium text-indigo-700">{path.name}</td>
                        <td className="font-semibold text-slate-900">{ps.skill || skill?.name}</td>
                        <td><span className={`px-2 py-0.5 rounded text-xs ${skill?.category === 'Technical' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>{skill?.category}</span></td>
                        <td><span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-bold">Level {ps.targetLevel}</span></td>
                        <td><div className="w-24 h-2 bg-slate-200 rounded overflow-hidden"><div className="h-full bg-indigo-600 rounded" style={{ width: `${(ps.relevance || 0) * 100}%` }} /></div><span className="text-xs text-slate-500 ml-1">{Math.round((ps.relevance || 0) * 100)}%</span></td>
                        <td className="text-slate-600">{ps.estHours}h</td>
                      </tr>
                    )
                  }))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {modal?.type === 'skill' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-4"><h2 className="text-lg font-bold text-slate-900">{modal.id ? 'Edit Skill' : 'Add New Skill'}</h2><button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button></div>
            <div className="space-y-4">
              <label className="block"><span className="block text-sm font-medium text-slate-700 mb-1">Skill Name *</span><input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Enter skill name" className="w-full px-3 py-2 text-sm border rounded-lg" /></label>
              <label className="block"><span className="block text-sm font-medium text-slate-700 mb-1">Category *</span><select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg bg-white"><option>Technical</option><option>Soft Skills</option></select></label>
              <button onClick={() => save.mutate()} disabled={!formData.name || save.isPending} className="sc-btn sc-btn-primary w-full mt-4">{save.isPending ? 'Saving…' : modal.id ? 'Update Skill' : 'Create Skill'}</button>
            </div>
          </div>
        </div>
      )}

      {modal?.type === 'prerequisite' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-4"><h2 className="text-lg font-bold text-slate-900">Add Prerequisite</h2><button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button></div>
            <div className="space-y-4">
              <label className="block"><span className="block text-sm font-medium text-slate-700 mb-1">Skill</span><select value={prereqForm.skillId} onChange={e => setPrereqForm({ ...prereqForm, skillId: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg bg-white"><option value="">Select skill</option>{skills.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
              <label className="block"><span className="block text-sm font-medium text-slate-700 mb-1">Prerequisite of</span><select value={prereqForm.prerequisiteSkillId} onChange={e => setPrereqForm({ ...prereqForm, prerequisiteSkillId: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg bg-white"><option value="">Select prerequisite</option>{skills.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
              <button onClick={() => addPrereq.mutate()} disabled={!prereqForm.skillId || !prereqForm.prerequisiteSkillId || addPrereq.isPending} className="sc-btn sc-btn-primary w-full mt-4">Add Prerequisite</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
