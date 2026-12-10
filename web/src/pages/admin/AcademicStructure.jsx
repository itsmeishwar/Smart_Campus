import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Plus, Edit, Trash2, GraduationCap, Calendar, Users, BookOpen } from 'lucide-react'
import { departments, programs, terms, sections, courses } from '../../api/academic'
import { mockDepartments, mockPrograms, mockTerms, mockSections, mockCourses } from '../../api/mock/data'

export default function AcademicStructure() {
  const [activeTab, setActiveTab] = useState('departments')
  const [expandedItems, setExpandedItems] = useState({})

  // Use mock data directly for now
  const departmentsData = mockDepartments
  const programsData = mockPrograms
  const termsData = mockTerms
  const sectionsData = mockSections
  const coursesData = mockCourses

  const tabs = [
    { id: 'departments', label: 'Departments', icon: 'Building2' },
    { id: 'programs', label: 'Programs', icon: 'GraduationCap' },
    { id: 'terms', label: 'Terms', icon: 'Calendar' },
    { id: 'sections', label: 'Sections', icon: 'Users' },
    { id: 'courses', label: 'Courses', icon: 'BookOpen' },
  ]

  const getDepartmentName = (id) => departmentsData.find(d => d.id === id)?.name || 'Unknown'
  const getProgramName = (id) => programsData.find(p => p.id === id)?.name || 'Unknown'
  const getTermName = (id) => termsData.find(t => t.id === id)?.name || 'Unknown'
  const getSectionName = (id) => sectionsData.find(s => s.id === id)?.name || 'Unknown'

  const renderDepartments = () => (
    <div className="space-y-3">
      {departmentsData.map((dept) => (
        <div key={dept.id} className="bg-white rounded-xl border p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${dept.active ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                <span className="font-bold text-lg">{dept.code}</span>
              </div>
              <div>
                <p className="font-semibold text-slate-900">{dept.name}</p>
                <p className="text-sm text-slate-500">{dept.code} • {dept.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-2 py-1 rounded text-xs font-bold ${dept.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                {dept.active ? 'Active' : 'Inactive'}
              </span>
              <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded"><Edit size={16} /></button>
              <button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )

  const renderPrograms = () => (
    <div className="space-y-3">
      {programsData.map((prog) => {
        const dept = departmentsData.find(d => d.id === prog.departmentId)
        return (
          <div key={prog.id} className="bg-white rounded-xl border p-4 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${prog.active ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                  <GraduationCap size={20} />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{prog.name}</p>
                  <p className="text-sm text-slate-500">{prog.code} • {prog.durationTerms} terms • Dept: {dept?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-2 py-1 rounded text-xs font-bold ${prog.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                  {prog.active ? 'Active' : 'Inactive'}
                </span>
                <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded"><Edit size={16} /></button>
                <button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )

  const renderTerms = () => (
    <div className="space-y-3">
      {programsData.map((prog) => {
        const progTerms = termsData.filter(t => t.programId === prog.id)
        if (progTerms.length === 0) return null
        return (
          <div key={prog.id} className="bg-white rounded-xl border p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
                  <Calendar size={18} />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{prog.name}</p>
                  <p className="text-sm text-slate-500">{prog.code} • {prog.durationTerms} terms</p>
                </div>
              </div>
              <span className="text-xs text-slate-500">{progTerms.length} terms</span>
            </div>
            <div className="space-y-2 ml-11">
              {progTerms.map((term) => (
                <div key={term.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-50">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${term.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {term.active ? 'Active' : 'Inactive'}
                    </span>
                    <span className="font-medium text-slate-900">{term.name}</span>
                    <span className="text-sm text-slate-500">Order: {term.orderNo}</span>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded"><Edit size={14} /></button>
                    <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )

  const renderSections = () => (
    <div className="space-y-3">
      {programsData.map((prog) => {
        const progTerms = termsData.filter(t => t.programId === prog.id)
        const progSections = sectionsData.filter(s => progTerms.some(t => t.id === s.termId))
        if (progSections.length === 0) return null
        return (
          <div key={prog.id} className="bg-white rounded-xl border p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100 text-teal-600">
                  <Users size={18} />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{prog.name}</p>
                  <p className="text-sm text-slate-500">{prog.code}</p>
                </div>
              </div>
              <span className="text-xs text-slate-500">{progSections.length} sections</span>
            </div>
            <div className="space-y-2 ml-11">
              {progSections.map((section) => {
                const term = termsData.find(t => t.id === section.termId)
                return (
                  <div key={section.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${section.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                        {section.active ? 'Active' : 'Inactive'}
                      </span>
                      <span className="font-medium text-slate-900">{section.name}</span>
                      <span className="text-sm text-slate-500">{term?.name}</span>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded"><Edit size={14} /></button>
                      <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )

  const renderCourses = () => (
    <div className="space-y-3">
      {termsData.map((term) => {
        const termCourses = coursesData.filter(c => c.termId === term.id)
        if (termCourses.length === 0) return null
        const program = programsData.find(p => p.id === term.programId)
        return (
          <div key={term.id} className="bg-white rounded-xl border p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                  <BookOpen size={18} />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{program?.name} - {term.name}</p>
                  <p className="text-sm text-slate-500">{program?.code} • Term {term.orderNo}</p>
                </div>
              </div>
              <span className="text-xs text-slate-500">{termCourses.length} courses</span>
            </div>
            <div className="space-y-2 ml-11">
              {termCourses.map((course) => (
                <div key={course.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-50">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${course.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {course.active ? 'Active' : 'Inactive'}
                    </span>
                    <div>
                      <p className="font-medium text-slate-900">{course.name}</p>
                      <p className="text-xs text-slate-500">{course.code} • {course.creditHours} credits</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded"><Edit size={14} /></button>
                    <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Academic Structure</h1>
          <p className="sc-page-subtitle">Manage departments, programs, terms, sections, and courses</p>
        </div>
        <button className="sc-btn sc-btn-primary sc-btn-sm">
          <Plus size={16} /> Add
        </button>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-1 mb-6 pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-bold text-white rounded-md whitespace-nowrap transition-opacity flex items-center gap-2
              ${activeTab === tab.id ? 'bg-slate-900 ring-2 ring-offset-2 ring-blue-500' : 'bg-slate-600 opacity-80 hover:opacity-100'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl border shadow-sm">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold text-slate-800 capitalize">{activeTab}</h3>
        </div>
        <div className="p-4">
          {activeTab === 'departments' && renderDepartments()}
          {activeTab === 'programs' && renderPrograms()}
          {activeTab === 'terms' && renderTerms()}
          {activeTab === 'sections' && renderSections()}
          {activeTab === 'courses' && renderCourses()}
        </div>
      </div>
    </div>
  )
}
