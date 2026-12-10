import { useState } from 'react'
import { BookOpen, Bookmark, BookmarkCheck, Download, FileText, Filter, Search, Video } from 'lucide-react'
import { PageHeader, StatGrid, StatusBadge } from '../admin/modules/_shared'

const resources = [
  { id: 1, title: 'Introduction to Data Structures', course: 'Data Structures', type: 'PDF', size: '2.4 MB', uploaded: '2026-12-09', teacher: 'Dr. Prakash Adhikari' },
  { id: 2, title: 'BFS & DFS Lab Sheet', course: 'Data Structures', type: 'PDF', size: '1.1 MB', uploaded: '2026-12-08', teacher: 'Dr. Prakash Adhikari' },
  { id: 3, title: 'SQL Joins Practice Notes', course: 'Database Systems', type: 'DOCX', size: '860 KB', uploaded: '2026-12-07', teacher: 'Nabin Shrestha' },
  { id: 4, title: 'SQL Joins Demo Video', course: 'Database Systems', type: 'Video', size: '48 MB', uploaded: '2026-12-05', teacher: 'Nabin Shrestha' },
  { id: 5, title: 'CPU Scheduling Slides', course: 'Operating Systems', type: 'PPT', size: '5.8 MB', uploaded: '2026-12-04', teacher: 'Dr. Prakash Adhikari' },
  { id: 6, title: 'Responsive Web Design Guide', course: 'Web Technologies', type: 'PDF', size: '3.2 MB', uploaded: '2026-12-03', teacher: 'Ramesh Bhandari' },
]

const typeIcon = { PDF: FileText, DOCX: FileText, PPT: FileText, Video: Video }

export default function Library() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All Types')
  const [bookmarks, setBookmarks] = useState([1, 5])

  const rows = resources.filter(r =>
    `${r.title} ${r.course} ${r.teacher}`.toLowerCase().includes(search.toLowerCase()) &&
    (type === 'All Types' || r.type === type)
  )

  const toggle = (id) => setBookmarks(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  return (
    <div className="sc-page">
      <PageHeader title="Library" subtitle="Access course materials and learning resources" icon={BookOpen} />

      <StatGrid items={[
        { label: 'Total Resources', value: resources.length, icon: BookOpen, tone: 'navy', note: 'Available to you' },
        { label: 'Bookmarked', value: bookmarks.length, icon: BookmarkCheck, tone: 'blue', note: 'Saved resources' },
        { label: 'Courses Covered', value: new Set(resources.map(r=>r.course)).size, icon: FileText, tone: 'green', note: 'Your subjects' },
        { label: 'Videos', value: resources.filter(r=>r.type==='Video').length, icon: Video, tone: 'purple', note: 'Media resources' },
      ]} />

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search resources, course, teacher..." className="sc-input pl-9" />
          </div>
          <select value={type} onChange={e => setType(e.target.value)} className="sc-select sc-input">
            <option>All Types</option><option>PDF</option><option>DOCX</option><option>PPT</option><option>Video</option>
          </select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1000px]">
          <thead><tr><th>Resource</th><th>Course</th><th>Teacher</th><th>Type</th><th>Size</th><th>Uploaded</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.map(r => {
              const Icon = typeIcon[r.type] || FileText
              const saved = bookmarks.includes(r.id)
              return (
                <tr key={r.id}>
                  <td><div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600"><Icon size={16} /></div><span className="font-semibold text-slate-800">{r.title}</span></div></td>
                  <td className="text-sm text-slate-700">{r.course}</td>
                  <td className="text-xs text-slate-500">{r.teacher}</td>
                  <td><StatusBadge status={r.type} tone="info" /></td>
                  <td className="text-xs text-slate-500">{r.size}</td>
                  <td className="text-xs text-slate-500">{r.uploaded}</td>
                  <td>
                    <div className="flex gap-2">
                      <button className="sc-btn sc-btn-outline sc-btn-sm"><Download size={13} /> Download</button>
                      <button onClick={() => toggle(r.id)} className={`sc-btn sc-btn-sm ${saved ? 'sc-btn-primary' : 'sc-btn-outline'}`}>
                        {saved ? <BookmarkCheck size={13} /> : <Bookmark size={13} />} {saved ? 'Saved' : 'Save'}
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan={7} className="sc-empty">No resources found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
