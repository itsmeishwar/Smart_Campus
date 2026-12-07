import { useState } from 'react'
import { Plus, Eye, Edit, Trash2, Search, Filter } from 'lucide-react'

export default function Students() {
  const [activeTab, setActiveTab] = useState('ALL')
  const [search, setSearch] = useState('')
  const [selectedClass, setSelectedClass] = useState('ALL')

  const students = [
    { admNo: '2024-00000001', name: 'Aarav Shrestha', rollNo: 'Roll 1 ♂', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'NATIVE', class: 'Class 1 A (2024-2025)', status: 'ACTIVE', house: 'RED', allergies: '—' },
    { admNo: '2024-00000002', name: 'Sita Karki', rollNo: 'Roll 2 ♀', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'C1', class: 'Class 1 A (2024-2025)', status: 'ACTIVE', house: 'BLUE', allergies: '—' },
    { admNo: '2024-00000003', name: 'Bikash Gurung', rollNo: 'Roll 3 ♂', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'NATIVE', class: 'Class 1 A (2024-2025)', status: 'ACTIVE', house: 'GREEN', allergies: '—' },
    { admNo: '2024-00000004', name: 'Maya Poudel', rollNo: 'Roll 4 ♀', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'B2', class: 'Class 1 A (2024-2025)', status: 'ACTIVE', house: 'YELLOW', allergies: '—' },
    { admNo: '2024-00000005', name: 'Rohan Chaudhary', rollNo: 'Roll 1 ♂', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'C1', class: 'Class 1 B (2024-2025)', status: 'ACTIVE', house: 'RED', allergies: '⚠️ Allergy' },
    { admNo: '2024-00000006', name: 'Pooja Thapa', rollNo: 'Roll 2 ♀', nationality: 'Nepali', curriculum: 'IB PYP', eal: 'B1', class: 'Class 1 B (2024-2025)', status: 'ACTIVE', house: 'BLUE', allergies: '—' },
  ]

  const tabs = [
    { id: 'ALL', label: 'ALL (12)', bg: 'bg-slate-900' },
    { id: 'ACTIVE', label: 'ACTIVE (10)', bg: 'bg-emerald-600' },
    { id: 'INACTIVE', label: 'INACTIVE (0)', bg: 'bg-slate-500' },
    { id: 'TRANSFERRED', label: 'TRANSFERRED (1)', bg: 'bg-purple-600' },
    { id: 'PASSED_OUT', label: 'PASSED OUT (1)', bg: 'bg-pink-600' },
    { id: 'SUSPENDED', label: 'SUSPENDED (0)', bg: 'bg-red-600' },
  ]

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title">Students Management</h1>
          <p className="sc-page-subtitle">Manage campus student directory, enrollments, and status</p>
        </div>
        <button className="sc-btn sc-btn-primary sc-btn-sm">
          <Plus size={16} /> Add Student
        </button>
      </div>

      {/* Tabs Row */}
      <div className="flex overflow-x-auto gap-1 mb-4 pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-bold text-white rounded-md whitespace-nowrap transition-opacity ${tab.bg} ${activeTab === tab.id ? 'ring-2 ring-offset-2 ring-blue-500' : 'opacity-80 hover:opacity-100'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter bar */}
      <div className="sc-filter-section">
        <h3 className="flex items-center gap-2">
          <Filter size={14} /> Filters
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="text-xs text-slate-500 mb-1 block">SEARCH</label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search students..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs border rounded-md"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">CLASS</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-3 py-1.5 text-xs border rounded-md bg-white"
            >
              <option value="ALL">All Classes</option>
              <option value="1A">Class 1 A</option>
              <option value="1B">Class 1 B</option>
              <option value="2A">Class 2 A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="sc-table-wrap">
        <table className="sc-table">
          <thead>
            <tr>
              <th>ADM #</th>
              <th>STUDENT</th>
              <th>NATIONALITY</th>
              <th>CURRICULUM</th>
              <th>EAL</th>
              <th>CLASS</th>
              <th>STATUS</th>
              <th>HOUSE</th>
              <th>ALLERGIES</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.admNo}>
                <td className="font-mono text-xs text-blue-600 font-semibold">{s.admNo}</td>
                <td>
                  <div>
                    <span className="font-semibold text-slate-900 block">{s.name}</span>
                    <span className="text-[11px] text-slate-400">{s.rollNo}</span>
                  </div>
                </td>
                <td className="text-slate-600">{s.nationality}</td>
                <td><span className="sc-badge sc-badge-success">{s.curriculum}</span></td>
                <td><span className="sc-badge sc-badge-info">{s.eal}</span></td>
                <td className="text-slate-700 font-medium">{s.class}</td>
                <td><span className="sc-badge sc-badge-success">{s.status}</span></td>
                <td>
                  <span className={`sc-badge ${
                    s.house === 'RED' ? 'bg-red-600 text-white' :
                    s.house === 'BLUE' ? 'bg-blue-600 text-white' :
                    s.house === 'GREEN' ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'
                  }`}>
                    {s.house}
                  </span>
                </td>
                <td className="text-xs">{s.allergies}</td>
                <td>
                  <div className="sc-actions">
                    <button className="bg-slate-100 text-slate-600 hover:bg-slate-200"><Eye size={14} /></button>
                    <button className="bg-blue-50 text-blue-600 hover:bg-blue-100"><Edit size={14} /></button>
                    <button className="bg-red-50 text-red-600 hover:bg-red-100"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

