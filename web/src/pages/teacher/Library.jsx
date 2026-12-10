import { useState } from 'react'
import { BookOpen, Download, Eye, FileText, Filter, Plus, Search, Video } from 'lucide-react'
import { PageHeader, StatGrid, StatusBadge } from '../admin/modules/_shared'

const resources = [
  { id: 'RES-001', title: 'Data Structures - Lecture Notes (Week 12)', course: 'Data Structures', type: 'PDF', size: '2.4 MB', uploaded: '2026-12-09', downloads: 38, status: 'Published' },
  { id: 'RES-002', title: 'BFS/DFS Lab Sheet', course: 'Data Structures', type: 'PDF', size: '1.1 MB', uploaded: '2026-12-08', downloads: 41, status: 'Published' },
  { id: 'RES-003', title: 'Normalization Practice Set', course: 'Database Systems', type: 'DOCX', size: '860 KB', uploaded: '2026-12-07', downloads: 29, status: 'Published' },
  { id: 'RES-004', title: 'SQL Joins Demo', course: 'Database Systems', type: 'Video', size: '48 MB', uploaded: '2026-12-05', downloads: 22, status: 'Published' },
  { id: 'RES-005', title: 'CPU Scheduling Slides', course: 'Operating Systems', type: 'PPT', size: '5.8 MB', uploaded: '2026-12-04', downloads: 35, status: 'Published' },
  { id: 'RES-006', title: 'Project Proposal Template', course: 'Project Mentoring', type: 'DOCX', size: '120 KB', uploaded: '2026-12-03', downloads: 18, status: 'Draft' },
]

const typeIcon = { PDF: FileText, DOCX: FileText, PPT: FileText, Video: Video }

export default function Library() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All Types')
  const rows = resources.filter(r =>
    `${r.title} ${r.course}`.toLowerCase().includes(search.toLowerCase()) &&
    (type === 'All Types' || r.type === type)
  )

  return (
    <div className="sc-page">
      <PageHeader title="Library & Resources" subtitle="Upload and manage course learning materials" icon={BookOpen}>
        <button className="sc-btn sc-btn-primary sc-btn-sm"><Plus size={15} /> Upload resource</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Total Resources', value: resources.length, icon: BookOpen, tone: 'navy', note: 'Your uploads' },
        { label: 'Published', value: resources.filter(r=>r.status==='Published').length, icon: FileText, tone: 'green', note: 'Visible to students' },
        { label: 'Total Downloads', value: resources.reduce((s,r)=>s+r.downloads,0), icon: Download, tone: 'blue', note: 'By students' },
        { label: 'Drafts', value: resources.filter(r=>r.status==='Draft').length, icon: FileText, tone: 'amber', note: 'Not published' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search resources..." className="sc-input pl-9" />
          </div>
          <select value={type} onChange={e => setType(e.target.value)} className="sc-select sc-input">
            <option>All Types</option><option>PDF</option><option>DOCX</option><option>PPT</option><option>Video</option>
          </select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1000px]">
          <thead><tr><th>Resource</th><th>Course</th><th>Type</th><th>Size</th><th>Uploaded</th><th>Downloads</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {rows.map(r => {
              const Icon = typeIcon[r.type] || FileText
              return (
                <tr key={r.id}>
                  <td><div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600"><Icon size={16} /></div><div><p className="font-semibold text-slate-800">{r.title}</p><p className="mt-1 font-mono text-xs text-slate-400">{r.id}</p></div></div></td>
                  <td className="text-sm text-slate-700">{r.course}</td>
                  <td><StatusBadge status={r.type} tone="info" /></td>
                  <td className="text-xs text-slate-500">{r.size}</td>
                  <td className="text-xs text-slate-500">{r.uploaded}</td>
                  <td className="font-semibold text-slate-700">{r.downloads}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td><button className="sc-btn sc-btn-outline sc-btn-sm"><Eye size={13} /> View</button></td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan={8} className="sc-empty">No resources found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
