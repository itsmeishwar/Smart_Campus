import { useState } from 'react'
import { Plus, Edit, Trash2, Search, Filter, ChevronRight, BookOpen, Target, Users, Layers } from 'lucide-react'
import { mockSkills, mockSkillPrerequisites, mockCareerPaths, mockCareerPathSkills } from '../../api/mock/data'

export default function SkillsCatalog() {
  const [activeTab, setActiveTab] = useState('skills')
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingSkill, setEditingSkill] = useState(null)
  const [formData, setFormData] = useState({ name: '', category: 'Technical' })

  const tabs = [
    { id: 'skills', label: 'Skills', icon: BookOpen },
    { id: 'prerequisites', label: 'Prerequisites', icon: Layers },
    { id: 'career-paths', label: 'Career Paths', icon: Target },
    { id: 'path-skills', label: 'Path Skills', icon: Users },
  ]

  const categories = [...new Set(mockSkills.map(s => s.category))]

  const filteredSkills = mockSkills.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) &&
    (selectedCategory === '' || s.category === selectedCategory)
  )

  const handleAddSkill = () => {
    setEditingSkill(null)
    setFormData({ name: '', category: 'Technical' })
    setModalOpen(true)
  }

  const handleEditSkill = (skill) => {
    setEditingSkill(skill)
    setFormData({ name: skill.name, category: skill.category })
    setModalOpen(true)
  }

  const getPrerequisiteName = (id) => mockSkills.find(s => s.id === id)?.name || 'Unknown'

  const getSkillName = (id) => mockSkills.find(s => s.id === id)?.name || 'Unknown'

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Skills Catalog</h1>
          <p className="sc-page-subtitle">Manage skills, prerequisites, career paths, and skill mappings</p>
        </div>
        <button onClick={handleAddSkill} className="sc-btn sc-btn-primary sc-btn-sm">
          <Plus size={16} /> Add Skill
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition
              ${activeTab === tab.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Skills Tab */}
      {activeTab === 'skills' && (
        <>
          {/* Filters */}
          <div className="sc-filter-section mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search skills..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 text-sm border rounded-lg bg-white min-w-[180px]"
              >
                <option value="">All Categories</option>
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>

          {/* Stats */}
          <div className="sc-stat-grid mb-6">
            <div className="sc-stat-card">
              <div className="sc-stat-icon bg-blue-600 text-white"><BookOpen size={24} /></div>
              <div><div className="sc-stat-label">Total Skills</div><div className="sc-stat-value">{mockSkills.length}</div></div>
            </div>
            <div className="sc-stat-card">
              <div className="sc-stat-icon bg-green-600 text-white"><Target size={24} /></div>
              <div><div className="sc-stat-label">Technical Skills</div><div className="sc-stat-value">{mockSkills.filter(s => s.category === 'Technical').length}</div></div>
            </div>
            <div className="sc-stat-card">
              <div className="sc-stat-icon bg-purple-600 text-white"><Users size={24} /></div>
              <div><div className="sc-stat-label">Soft Skills</div><div className="sc-stat-value">{mockSkills.filter(s => s.category === 'Soft Skills').length}</div></div>
            </div>
            <div className="sc-stat-card">
              <div className="sc-stat-icon bg-amber-500 text-white"><Layers size={24} /></div>
              <div><div className="sc-stat-label">Prerequisites</div><div className="sc-stat-value">{mockSkillPrerequisites.length}</div></div>
            </div>
          </div>

          {/* Skills Table */}
          <div className="bg-white rounded-xl border shadow-sm">
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>SKILL NAME</th>
                    <th>CATEGORY</th>
                    <th>PREREQUISITES</th>
                    <th>USED IN PATHS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSkills.map(skill => {
                    const prereqs = mockSkillPrerequisites.filter(p => p.skillId === skill.id)
                    const pathSkills = mockCareerPathSkills.filter(ps => ps.skillId === skill.id)
                    return (
                      <tr key={skill.id}>
                        <td className="font-semibold text-slate-900">{skill.name}</td>
                        <td>
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            skill.category === 'Technical' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                          }`}>
                            {skill.category}
                          </span>
                        </td>
                        <td>
                          {prereqs.length === 0 ? (
                            <span className="text-slate-400 text-sm">None</span>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {prereqs.map(p => (
                                <span key={p.prerequisiteSkillId} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs">
                                  {getPrerequisiteName(p.prerequisiteSkillId)}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td>
                          {pathSkills.length === 0 ? (
                            <span className="text-slate-400 text-sm">Not mapped</span>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {pathSkills.map(ps => {
                                const path = mockCareerPaths.find(cp => cp.id === ps.pathId)
                                return (
                                  <span key={ps.pathId} className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs">
                                    {path?.name} (L{ps.targetLevel})
                                  </span>
                                )
                              })}
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="sc-actions">
                            <button onClick={() => handleEditSkill(skill)} className="bg-blue-50 text-blue-600 hover:bg-blue-100"><Edit size={14} /></button>
                            <button className="bg-red-50 text-red-600 hover:bg-red-100"><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {filteredSkills.length === 0 && <div className="p-8 text-center text-slate-500">No skills found</div>}
            </div>
          </div>
        </>
      )}

      {/* Prerequisites Tab */}
      {activeTab === 'prerequisites' && (
        <div className="bg-white rounded-xl border shadow-sm">
          <div className="p-4 border-b flex justify-between items-center">
            <h3 className="text-lg font-semibold text-slate-800">Skill Prerequisites</h3>
            <button className="sc-btn sc-btn-primary sc-btn-sm"><Plus size={14} /> Add Prerequisite</button>
          </div>
          <div className="p-4">
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>SKILL</th>
                    <th>CATEGORY</th>
                    <th>PREREQUISITE</th>
                    <th>PREREQ CATEGORY</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {mockSkillPrerequisites.map((p, i) => {
                    const skill = mockSkills.find(s => s.id === p.skillId)
                    const prereq = mockSkills.find(s => s.id === p.prerequisiteSkillId)
                    return (
                      <tr key={i}>
                        <td className="font-semibold text-slate-900">{skill?.name}</td>
                        <td><span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">{skill?.category}</span></td>
                        <td className="font-medium text-slate-700">{prereq?.name}</td>
                        <td><span className={`px-2 py-0.5 rounded text-xs ${prereq?.category === 'Technical' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>{prereq?.category}</span></td>
                        <td><div className="sc-actions"><button className="bg-red-50 text-red-600 hover:bg-red-100"><Trash2 size={14} /></button></div></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Career Paths Tab */}
      {activeTab === 'career-paths' && (
        <div className="space-y-4">
          {mockCareerPaths.map(path => {
            const pathSkills = mockCareerPathSkills.filter(ps => ps.pathId === path.id)
            const totalHours = pathSkills.reduce((sum, ps) => sum + ps.estHours, 0)
            return (
              <div key={path.id} className="bg-white rounded-xl border p-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                      <Target size={28} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{path.name}</h3>
                      <p className="text-sm text-slate-500">{pathSkills.length} skills • ~{totalHours} hours estimated</p>
                    </div>
                  </div>
                  <button className="sc-btn sc-btn-outline sc-btn-sm"><Edit size={14} /> Edit Path</button>
                </div>
                <div className="mt-4 pt-4 border-t">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Skills in this path:</h4>
                  <div className="flex flex-wrap gap-2">
                    {pathSkills.map(ps => {
                      const skill = mockSkills.find(s => s.id === ps.skillId)
                      return (
                        <span key={ps.skillId} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-sm flex items-center gap-1">
                          {skill?.name}
                          <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs">L{ps.targetLevel}</span>
                          <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded text-xs">{ps.estHours}h</span>
                        </span>
                      )
                    })}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Path Skills Tab */}
      {activeTab === 'path-skills' && (
        <div className="bg-white rounded-xl border shadow-sm">
          <div className="p-4 border-b flex justify-between items-center">
            <h3 className="text-lg font-semibold text-slate-800">Career Path Skill Mappings</h3>
            <button className="sc-btn sc-btn-primary sc-btn-sm"><Plus size={14} /> Add Mapping</button>
          </div>
          <div className="p-4">
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>CAREER PATH</th>
                    <th>SKILL</th>
                    <th>CATEGORY</th>
                    <th>TARGET LEVEL</th>
                    <th>RELEVANCE</th>
                    <th>EST. HOURS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {mockCareerPathSkills.map((ps, i) => {
                    const path = mockCareerPaths.find(cp => cp.id === ps.pathId)
                    const skill = mockSkills.find(s => s.id === ps.skillId)
                    return (
                      <tr key={i}>
                        <td className="font-medium text-indigo-700">{path?.name}</td>
                        <td className="font-semibold text-slate-900">{skill?.name}</td>
                        <td><span className={`px-2 py-0.5 rounded text-xs ${skill?.category === 'Technical' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>{skill?.category}</span></td>
                        <td><span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-bold">Level {ps.targetLevel}</span></td>
                        <td>
                          <div className="w-24 h-2 bg-slate-200 rounded overflow-hidden">
                            <div className="h-full bg-indigo-600 rounded" style={{ width: `${ps.relevance * 100}%` }} />
                          </div>
                          <span className="text-xs text-slate-500 ml-1">{Math.round(ps.relevance * 100)}%</span>
                        </td>
                        <td className="text-slate-600">{ps.estHours}h</td>
                        <td><div className="sc-actions"><button className="bg-red-50 text-red-600 hover:bg-red-100"><Trash2 size={14} /></button></div></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Skill Modal */}
      <div className={`fixed inset-0 z-50 flex items-center justify-center ${modalOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black/40" onClick={() => setModalOpen(false)} />
        <div className="relative bg-white rounded-xl p-6 w-full max-w-md shadow-xl animate-slide-down">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-900">{editingSkill ? 'Edit Skill' : 'Add New Skill'}</h2>
            <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">×</button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Skill Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Enter skill name"
                className="w-full px-3 py-2 text-sm border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
              >
                <option value="Technical">Technical</option>
                <option value="Soft Skills">Soft Skills</option>
              </select>
            </div>
            <button
              onClick={() => {
                // Save logic
                setModalOpen(false)
              }}
              className="sc-btn sc-btn-primary w-full mt-4"
            >
              {editingSkill ? 'Update Skill' : 'Create Skill'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
